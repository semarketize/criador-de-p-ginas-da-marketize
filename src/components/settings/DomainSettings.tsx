import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Copy, Check, Globe, Server, ShieldCheck, HelpCircle, ChevronRight, AlertCircle, Loader2, Trash2, RefreshCw, Info } from 'lucide-react';
import { toast } from 'sonner';
import { useDomains, useSaveDomain, useDeleteDomain, useVerifyDomain, useUpdateDomainPage } from '@/hooks/useDomains';
import { usePages } from '@/hooks/usePages';

const DOMAIN_REGEX = /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;

type RecordType = 'root' | 'subdomain';

const STATUS_CONFIG: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; className?: string }> = {
  pending: { label: 'Pendente', variant: 'secondary' },
  dns_ok: { label: 'DNS OK — Aguardando ativação', variant: 'outline', className: 'border-yellow-500 text-yellow-600 bg-yellow-50 dark:bg-yellow-950 dark:text-yellow-400' },
  active: { label: 'Ativo', variant: 'default' },
  origin_unreachable: { label: 'Origem indisponível', variant: 'destructive', className: 'bg-orange-500 hover:bg-orange-500/80' },
  error: { label: 'Erro DNS', variant: 'destructive' },
};

export default function DomainSettings() {
  const [domain, setDomain] = useState('');
  const [recordType, setRecordType] = useState<RecordType>('root');
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [domainError, setDomainError] = useState('');

  const { data: savedDomains = [], isLoading } = useDomains();
  const saveDomain = useSaveDomain();
  const deleteDomain = useDeleteDomain();
  const verifyDomain = useVerifyDomain();
  const updateDomainPage = useUpdateDomainPage();
  const { data: pages = [] } = usePages();
  const publishedPages = pages.filter((p) => p.status === 'published');

  const isSubdomain = recordType === 'subdomain';
  const [pollingActive, setPollingActive] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pendingDomains = savedDomains.filter((d) => d.status === 'pending' || d.status === 'dns_ok' || d.status === 'origin_unreachable');

  useEffect(() => {
    if (!pollingActive || pendingDomains.length === 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    pendingDomains.forEach((d) => {
      verifyDomain.mutate({ id: d.id, domain: d.domain, recordType: d.record_type });
    });

    intervalRef.current = setInterval(() => {
      pendingDomains.forEach((d) => {
        verifyDomain.mutate({ id: d.id, domain: d.domain, recordType: d.record_type });
      });
    }, 30000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [pendingDomains.length, pollingActive]);

  const handleDomainChange = (value: string) => {
    setDomain(value);
    if (value && !DOMAIN_REGEX.test(value)) {
      setDomainError('Formato inválido. Ex: meusite.com ou blog.meusite.com');
    } else {
      setDomainError('');
    }
  };

  const handleSaveDomain = () => {
    if (!domain || !DOMAIN_REGEX.test(domain)) {
      setDomainError('Insira um domínio válido.');
      return;
    }
    saveDomain.mutate({ domain, recordType }, {
      onSuccess: () => {
        setDomain('');
        setDomainError('');
      },
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedValue(text);
    setTimeout(() => setCopiedValue(null), 2000);
    toast.success('Copiado!');
  };

  const CopyBtn = ({ value }: { value: string }) => (
    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copyToClipboard(value)}>
      {copiedValue === value ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
    </Button>
  );

  const dnsRecords = isSubdomain
    ? [{ type: 'CNAME', name: domain || 'subdomínio', value: 'proxy.semarketize.com' }]
    : [
        { type: 'CNAME', name: '@', value: 'proxy.semarketize.com' },
        { type: 'CNAME', name: 'www', value: 'proxy.semarketize.com' },
      ];

  const steps = [
    { number: 1, title: 'Inserir domínio', description: 'Introduza o seu domínio ou subdomínio personalizado', icon: Globe },
    { number: 2, title: 'Configurar DNS', description: 'Adicione um registo CNAME apontando para proxy.semarketize.com', icon: Server },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-foreground">Domínio Personalizado</h3>
        <p className="text-sm text-muted-foreground">Conecte o seu próprio domínio ou subdomínio — todas as suas páginas publicadas ficam automaticamente disponíveis como subpáginas</p>
      </div>

      {/* Info banner */}
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 flex items-start gap-3">
        <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div className="text-sm text-foreground">
          <p className="font-medium">Como funciona?</p>
          <p className="text-muted-foreground mt-1">
            Ao conectar um domínio, todas as suas páginas publicadas ficam acessíveis como subpáginas. Por exemplo: <code className="bg-muted px-1 rounded font-mono text-xs">seudominio.com/nome-da-pagina</code>. A página exibida na raiz do domínio é definida no seletor "Página raiz" abaixo.
          </p>
          <p className="text-muted-foreground mt-1">
            <strong>Importante:</strong> é necessário ter pelo menos uma página publicada para utilizar um domínio personalizado.
          </p>
        </div>
      </div>

      {/* Warning when no published pages */}
      {publishedPages.length === 0 && (
        <div className="rounded-lg border border-yellow-500/30 bg-yellow-50 dark:bg-yellow-950/30 p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-yellow-800 dark:text-yellow-300">Nenhuma página publicada</p>
            <p className="text-yellow-700 dark:text-yellow-400 mt-1">
              Para utilizar um domínio personalizado, precisa de ter pelo menos uma página publicada. Vá ao editor e publique uma página primeiro.
            </p>
          </div>
        </div>
      )}

      {/* Saved Domains List */}
      {savedDomains.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Domínios guardados</CardTitle>
                <CardDescription>Os seus domínios configurados e o respetivo estado</CardDescription>
              </div>
              {pendingDomains.length > 0 && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>A verificar automaticamente a cada 30s</span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Domínio</TableHead>
                    <TableHead className="w-24">Tipo</TableHead>
                     <TableHead className="w-28">Estado</TableHead>
                    <TableHead className="w-48">Página raiz</TableHead>
                    <TableHead className="w-28 text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {savedDomains.map((d) => {
                    const sc = STATUS_CONFIG[d.status] || STATUS_CONFIG.pending;
                    return (
                      <React.Fragment key={d.id}>
                        <TableRow>
                          <TableCell className="font-mono text-sm">{d.domain}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {d.record_type === 'subdomain' ? 'CNAME' : 'CNAME'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={sc.variant} className={`text-xs ${sc.className || ''}`}>{sc.label}</Badge>
                          </TableCell>
                          <TableCell>
                            <Select
                              value={d.page_id || '__none__'}
                              onValueChange={(val) => updateDomainPage.mutate({ id: d.id, pageId: val === '__none__' ? null : val })}
                            >
                              <SelectTrigger className="h-8 text-xs w-44">
                                <SelectValue placeholder="Selecionar página" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="__none__">Nenhuma selecionada</SelectItem>
                                {publishedPages.map((p) => (
                                  <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                disabled={verifyDomain.isPending}
                                onClick={() => verifyDomain.mutate({ id: d.id, domain: d.domain, recordType: d.record_type })}
                                title="Verificar DNS"
                              >
                                {verifyDomain.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                disabled={deleteDomain.isPending}
                                onClick={() => deleteDomain.mutate(d.id)}
                                title="Remover"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                        {d.status === 'dns_ok' && (
                          <TableRow>
                            <TableCell colSpan={5} className="bg-yellow-50 dark:bg-yellow-950/30 border-t-0 pt-0">
                              <p className="text-xs text-yellow-700 dark:text-yellow-400 flex items-center gap-1.5">
                                <AlertCircle className="h-3 w-3 shrink-0" />
                                O DNS está correto. O domínio pode demorar alguns minutos a ficar acessível.
                              </p>
                            </TableCell>
                          </TableRow>
                        )}
                        {d.status === 'origin_unreachable' && (
                          <TableRow>
                            <TableCell colSpan={5} className="bg-orange-50 dark:bg-orange-950/30 border-t-0 pt-0">
                              <div className="text-xs text-orange-700 dark:text-orange-400 space-y-1">
                                <p className="flex items-center gap-1.5">
                                  <AlertCircle className="h-3 w-3 shrink-0" />
                                  O DNS está correto, mas o servidor de origem não está a responder (erro 522).
                                </p>
                                <p className="pl-[18px]">
                                  <strong>Causa provável:</strong> O Cloudflare Worker pode estar a enviar o hostname errado. Verifique que o Worker usa <code className="bg-muted px-1 rounded font-mono">request.headers.get('Host')</code> em vez de <code className="bg-muted px-1 rounded font-mono">url.hostname</code>, e que o domínio está configurado como <strong>Custom Domain</strong> ou <strong>Route</strong> no Cloudflare Workers.
                                </p>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stepper */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-2">
            {steps.map((step) => (
              <div key={step.number} className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                  {step.number}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground leading-none">{step.title}</p>
                  <p className="text-xs text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Step 1: Domain Input */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">1</span>
            Tipo de domínio
          </CardTitle>
          <CardDescription>Escolha se pretende configurar um domínio raiz ou um subdomínio</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ToggleGroup type="single" value={recordType} onValueChange={(v) => v && setRecordType(v as RecordType)} className="justify-start">
            <ToggleGroupItem value="root" className="gap-2 px-4">
              <Globe className="h-4 w-4" />
              Domínio raiz
            </ToggleGroupItem>
            <ToggleGroupItem value="subdomain" className="gap-2 px-4">
              <ChevronRight className="h-4 w-4" />
              Subdomínio
            </ToggleGroupItem>
          </ToggleGroup>

          {isSubdomain && (
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-xs text-muted-foreground">
                Use um registo <strong>CNAME</strong> para subdomínios como <code className="bg-muted px-1 rounded text-xs font-mono">blog.seusite.com</code> ou <code className="bg-muted px-1 rounded text-xs font-mono">loja.seusite.com</code>.
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label>{isSubdomain ? 'Subdomínio' : 'Domínio'}</Label>
            <div className="flex gap-2">
              <Input
                value={domain}
                onChange={(e) => handleDomainChange(e.target.value)}
                placeholder={isSubdomain ? 'blog.meusite.com' : 'meusite.com'}
                className={domainError ? 'border-destructive' : ''}
              />
              <Button onClick={handleSaveDomain} disabled={saveDomain.isPending || !domain || publishedPages.length === 0}>
                {saveDomain.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Guardar
              </Button>
            </div>
            {domainError && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {domainError}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Step 2: DNS Records */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">2</span>
            Configuração DNS
          </CardTitle>
          <CardDescription>
            Adicione um registo CNAME no painel do seu registrador apontando para <code className="bg-muted px-1 rounded font-mono text-xs">proxy.semarketize.com</code>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Tipo</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dnsRecords.map((record, i) => (
                  <TableRow key={i}>
                    <TableCell><Badge variant="outline" className="font-mono text-xs">{record.type}</Badge></TableCell>
                    <TableCell className="font-mono text-sm">{record.name}</TableCell>
                    <TableCell className="font-mono text-sm">{record.value}</TableCell>
                    <TableCell><CopyBtn value={record.value} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Registrar Guides */}
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="godaddy">
              <AccordionTrigger className="text-sm">GoDaddy</AccordionTrigger>
              <AccordionContent>
                <ol className="text-sm text-muted-foreground space-y-1.5 list-decimal list-inside">
                  <li>Aceda ao painel <strong>DNS Management</strong> do seu domínio</li>
                  <li>Clique em <strong>Add Record</strong></li>
                  <li>Selecione o tipo <strong>CNAME</strong></li>
                  <li>Preencha o campo Name com <code className="bg-muted px-1 rounded font-mono text-xs">{isSubdomain ? domain.split('.')[0] || 'blog' : '@'}</code></li>
                  <li>Preencha o campo Value com <code className="bg-muted px-1 rounded font-mono text-xs">proxy.semarketize.com</code></li>
                  <li>Guarde as alterações</li>
                </ol>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="cloudflare">
              <AccordionTrigger className="text-sm">Cloudflare</AccordionTrigger>
              <AccordionContent>
                <ol className="text-sm text-muted-foreground space-y-1.5 list-decimal list-inside">
                  <li>Aceda ao dashboard do Cloudflare e selecione o seu domínio</li>
                  <li>Vá a <strong>DNS → Records → Add Record</strong></li>
                  <li>Selecione o tipo <strong>CNAME</strong></li>
                  <li>No campo Name, insira <code className="bg-muted px-1 rounded font-mono text-xs">{isSubdomain ? domain.split('.')[0] || 'blog' : '@'}</code></li>
                  <li>No campo Target, insira <code className="bg-muted px-1 rounded font-mono text-xs">proxy.semarketize.com</code></li>
                  <li>Pode manter o proxy ativo (nuvem laranja) — o SSL será gerido pelo Cloudflare</li>
                </ol>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="namecheap">
              <AccordionTrigger className="text-sm">Namecheap</AccordionTrigger>
              <AccordionContent>
                <ol className="text-sm text-muted-foreground space-y-1.5 list-decimal list-inside">
                  <li>Aceda a <strong>Domain List → Manage → Advanced DNS</strong></li>
                  <li>Clique em <strong>Add New Record</strong></li>
                  <li>Selecione <strong>CNAME Record</strong></li>
                  <li>Host: <code className="bg-muted px-1 rounded font-mono text-xs">{isSubdomain ? domain.split('.')[0] || 'blog' : '@'}</code></li>
                  <li>Value: <code className="bg-muted px-1 rounded font-mono text-xs">proxy.semarketize.com</code></li>
                  <li>Guarde o registo</li>
                </ol>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="other">
              <AccordionTrigger className="text-sm">Outro registrador</AccordionTrigger>
              <AccordionContent>
                <div className="text-sm text-muted-foreground space-y-2">
                  <p>No painel DNS do seu registrador, crie um registo CNAME apontando para <code className="bg-muted px-1 rounded font-mono text-xs">proxy.semarketize.com</code>.</p>
                  <p>Se tiver dúvidas, consulte a documentação do seu registrador ou contacte o suporte deles.</p>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>

      {/* How it works */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Como funciona
          </CardTitle>
          <CardDescription>Após configurar o DNS, o domínio personalizado estará pronto</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
            <p className="text-sm text-muted-foreground">
              Os seus clientes apontam o CNAME para <code className="bg-muted px-1 rounded font-mono text-xs">proxy.semarketize.com</code>. O proxy resolve o domínio, identifica a sua conta e serve automaticamente todas as suas páginas publicadas como subpáginas do domínio.
            </p>
            <div className="text-sm text-muted-foreground space-y-1.5 mt-2">
              <p>• <code className="bg-muted px-1 rounded font-mono text-xs">seudominio.com/</code> → primeira página publicada</p>
              <p>• <code className="bg-muted px-1 rounded font-mono text-xs">seudominio.com/nome-da-pagina</code> → página com esse slug</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-muted-foreground" />
            Perguntas frequentes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="time">
              <AccordionTrigger className="text-sm">Quanto tempo demora a propagação DNS?</AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-muted-foreground">
                  Normalmente entre 5 minutos e 48 horas, dependendo do registrador e do TTL configurado. Em casos raros, pode demorar até 72 horas.
                </p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="how-it-works">
              <AccordionTrigger className="text-sm">Como o domínio personalizado funciona?</AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-muted-foreground">
                  O cliente aponta o seu domínio (CNAME) para o nosso proxy. Quando alguém acede ao domínio, o proxy identifica a sua conta e serve a página correspondente ao slug da URL. O SSL é automático.
                </p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="registrars">
              <AccordionTrigger className="text-sm">Funciona com qualquer registrador?</AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-muted-foreground">
                  Sim! Funciona com Cloudflare, GoDaddy, Namecheap, Hostinger, e qualquer outro registrador que permita criar registos CNAME.
                </p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="pages">
              <AccordionTrigger className="text-sm">Preciso associar cada página ao domínio?</AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-muted-foreground">
                  Não! Todas as suas páginas publicadas ficam automaticamente disponíveis como subpáginas do seu domínio. Basta publicar uma página e ela estará acessível em <code className="bg-muted px-1 rounded font-mono text-xs">seudominio.com/slug-da-pagina</code>.
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
