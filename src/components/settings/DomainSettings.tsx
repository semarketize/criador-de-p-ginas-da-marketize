import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Copy, Check, Globe, Server, ShieldCheck, HelpCircle, ChevronRight, AlertCircle, Loader2, Trash2, RefreshCw, Link } from 'lucide-react';
import { toast } from 'sonner';
import { useDomains, useSaveDomain, useDeleteDomain, useVerifyDomain, useUpdateDomainPage } from '@/hooks/useDomains';
import { usePages } from '@/hooks/usePages';

const DOMAIN_REGEX = /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;

type RecordType = 'root' | 'subdomain';

const STATUS_CONFIG: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; className?: string }> = {
  pending: { label: 'Pendente', variant: 'secondary' },
  dns_ok: { label: 'DNS OK — Aguardando ativação', variant: 'outline', className: 'border-yellow-500 text-yellow-600 bg-yellow-50 dark:bg-yellow-950 dark:text-yellow-400' },
  active: { label: 'Ativo', variant: 'default' },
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

  const isSubdomain = recordType === 'subdomain';
  const [pollingActive, setPollingActive] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-poll pending domains every 30s
  const pendingDomains = savedDomains.filter((d) => d.status === 'pending' || d.status === 'dns_ok');

  useEffect(() => {
    if (!pollingActive || pendingDomains.length === 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Run immediately on first pending detection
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
    { number: 2, title: 'Configurar DNS', description: isSubdomain ? 'Adicione um registo CNAME no seu registrador' : 'Adicione registos A no seu registrador de domínio', icon: Server },
    { number: 3, title: 'Verificação e SSL', description: 'O certificado SSL será emitido automaticamente após a propagação DNS', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-foreground">Domínio Personalizado</h3>
        <p className="text-sm text-muted-foreground">Conecte o seu próprio domínio ou subdomínio às suas páginas</p>
      </div>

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
                    <TableHead className="w-48">Página</TableHead>
                    <TableHead className="w-28">Estado</TableHead>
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
                              {d.record_type === 'subdomain' ? 'CNAME' : 'A'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Select
                              value={d.page_id || 'none'}
                              onValueChange={(val) => updateDomainPage.mutate({ id: d.id, pageId: val === 'none' ? null : val })}
                            >
                              <SelectTrigger className="h-8 text-xs w-full">
                                <SelectValue placeholder="Selecionar página" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">Nenhuma</SelectItem>
                                {pages.filter(p => p.status === 'published').map(p => (
                                  <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Badge variant={sc.variant} className={`text-xs ${sc.className || ''}`}>{sc.label}</Badge>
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
                                O DNS está correto, mas o domínio ainda não está acessível. Certifique-se de que associou uma página publicada acima e que o seu proxy está configurado.
                              </p>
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
          <div className="grid gap-4 md:grid-cols-3">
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
                Use um registo <strong>CNAME</strong> em vez de A para subdomínios como <code className="bg-muted px-1 rounded text-xs font-mono">blog.seusite.com</code> ou <code className="bg-muted px-1 rounded text-xs font-mono">loja.seusite.com</code>.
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
              <Button onClick={handleSaveDomain} disabled={saveDomain.isPending || !domain}>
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
            {isSubdomain
              ? 'Adicione o seguinte registo CNAME no painel do seu registrador'
              : 'Adicione os seguintes registos A no painel do seu registrador de domínio'}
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
                  <li>Selecione o tipo <strong>{isSubdomain ? 'CNAME' : 'A'}</strong></li>
                  <li>Preencha o campo Name com <code className="bg-muted px-1 rounded font-mono text-xs">{isSubdomain ? domain.split('.')[0] || 'blog' : '@'}</code></li>
                  <li>Preencha o campo Value com <code className="bg-muted px-1 rounded font-mono text-xs">{isSubdomain ? 'cname.lovable.app' : '185.158.133.1'}</code></li>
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
                  <li>Selecione o tipo <strong>{isSubdomain ? 'CNAME' : 'A'}</strong></li>
                  <li>No campo Name, insira <code className="bg-muted px-1 rounded font-mono text-xs">{isSubdomain ? domain.split('.')[0] || 'blog' : '@'}</code></li>
                  <li>No campo {isSubdomain ? 'Target' : 'IPv4 address'}, insira <code className="bg-muted px-1 rounded font-mono text-xs">{isSubdomain ? 'cname.lovable.app' : '185.158.133.1'}</code></li>
                   <li>Recomendamos desativar o proxy (nuvem cinza — <strong>DNS only</strong>) para evitar conflitos</li>
                </ol>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="namecheap">
              <AccordionTrigger className="text-sm">Namecheap</AccordionTrigger>
              <AccordionContent>
                <ol className="text-sm text-muted-foreground space-y-1.5 list-decimal list-inside">
                  <li>Aceda a <strong>Domain List → Manage → Advanced DNS</strong></li>
                  <li>Clique em <strong>Add New Record</strong></li>
                  <li>Selecione <strong>{isSubdomain ? 'CNAME Record' : 'A Record'}</strong></li>
                  <li>Host: <code className="bg-muted px-1 rounded font-mono text-xs">{isSubdomain ? domain.split('.')[0] || 'blog' : '@'}</code></li>
                  <li>Value: <code className="bg-muted px-1 rounded font-mono text-xs">{isSubdomain ? 'cname.lovable.app' : '185.158.133.1'}</code></li>
                  <li>Guarde o registo</li>
                </ol>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="other">
              <AccordionTrigger className="text-sm">Outro registrador</AccordionTrigger>
              <AccordionContent>
                <div className="text-sm text-muted-foreground space-y-2">
                  <p>No painel DNS do seu registrador, crie {isSubdomain ? 'um registo CNAME' : 'registos A'} com os valores indicados na tabela acima.</p>
                  <p>Se tiver dúvidas, consulte a documentação do seu registrador ou contacte o suporte deles.</p>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>

      {/* Step 3: Verification */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">3</span>
            Verificação e SSL
          </CardTitle>
          <CardDescription>Após configurar o DNS, aguarde a propagação e o certificado SSL será emitido automaticamente</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <p className="text-sm font-medium text-foreground">SSL automático</p>
            </div>
            <p className="text-sm text-muted-foreground">
              Após a propagação DNS (pode demorar até 72 horas), o certificado HTTPS será provisionado automaticamente. Não é necessária nenhuma ação adicional.
            </p>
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
            <AccordionItem value="cloudflare-proxy">
              <AccordionTrigger className="text-sm">Posso usar o proxy do Cloudflare (nuvem laranja)?</AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-muted-foreground">
                  Recomendamos desativar o proxy do Cloudflare (nuvem cinza — <strong>DNS only</strong>) para evitar conflitos como o erro 1034. Se preferir manter o proxy ativo, ative a opção "Domínio usa Cloudflare ou proxy similar" durante a configuração para usar verificação por CNAME.
                </p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="www">
              <AccordionTrigger className="text-sm">Como adicionar o subdomínio www?</AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-muted-foreground">
                  Adicione um registo A separado com o nome <code className="bg-muted px-1 rounded font-mono text-xs">www</code> apontando para o mesmo IP <code className="bg-muted px-1 rounded font-mono text-xs">185.158.133.1</code>. Ambos os domínios (com e sem www) ficarão ativos.
                </p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="subdomain-explain">
              <AccordionTrigger className="text-sm">Qual a diferença entre domínio raiz e subdomínio?</AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-muted-foreground">
                  Um <strong>domínio raiz</strong> é como <code className="bg-muted px-1 rounded font-mono text-xs">meusite.com</code> e usa registos A.
                  Um <strong>subdomínio</strong> é como <code className="bg-muted px-1 rounded font-mono text-xs">blog.meusite.com</code> e usa um registo CNAME. Use subdomínios quando quiser manter o domínio principal noutra plataforma.
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
