import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Copy, Check, Globe, Server, ShieldCheck, HelpCircle, ChevronRight, AlertCircle, Loader2, Search, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const DOMAIN_REGEX = /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;

type RecordType = 'root' | 'subdomain';
type DomainStatus = 'idle' | 'pending' | 'verifying' | 'active' | 'error';

interface DnsRecord {
  type: string;
  name: string;
  value: string;
  ttl?: number;
}

interface VerifyResult {
  domain: string;
  type: string;
  records: DnsRecord[];
  configured: boolean;
  status: 'active' | 'misconfigured' | 'not_found';
  checkedAt: string;
}

const STATUS_CONFIG: Record<DomainStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  idle: { label: 'Não configurado', variant: 'outline' },
  pending: { label: 'Pendente', variant: 'secondary' },
  verifying: { label: 'A verificar...', variant: 'default' },
  active: { label: 'Ativo', variant: 'default' },
  error: { label: 'Erro', variant: 'destructive' },
};

export default function DomainSettings() {
  const [domain, setDomain] = useState('');
  const [recordType, setRecordType] = useState<RecordType>('root');
  const [status, setStatus] = useState<DomainStatus>('idle');
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [domainError, setDomainError] = useState('');
  const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const isSubdomain = recordType === 'subdomain';

  const handleDomainChange = (value: string) => {
    setDomain(value);
    setVerifyResult(null);
    setStatus('idle');
    if (value && !DOMAIN_REGEX.test(value)) {
      setDomainError('Formato inválido. Ex: meusite.com ou blog.meusite.com');
    } else {
      setDomainError('');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedValue(text);
    setTimeout(() => setCopiedValue(null), 2000);
    toast.success('Copiado!');
  };

  const handleVerifyDns = async () => {
    if (!domain || !DOMAIN_REGEX.test(domain)) {
      setDomainError('Insira um domínio válido antes de verificar');
      return;
    }

    setIsVerifying(true);
    setStatus('verifying');
    setVerifyResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('verify-dns', {
        body: { domain, type: isSubdomain ? 'CNAME' : 'A' },
      });

      if (error) throw error;

      const result = data as VerifyResult;
      setVerifyResult(result);

      if (result.configured) {
        setStatus('active');
        toast.success('DNS configurado corretamente! O domínio está a apontar para o endereço correto.');
      } else if (result.status === 'misconfigured') {
        setStatus('error');
        toast.error('DNS encontrado mas a apontar para endereço incorreto.');
      } else {
        setStatus('pending');
        toast.warning('Nenhum registo DNS encontrado. Verifique se configurou os registos no seu registrador.');
      }
    } catch (err) {
      setStatus('error');
      toast.error('Erro ao verificar DNS: ' + (err as Error).message);
    } finally {
      setIsVerifying(false);
    }
  };

  const CopyBtn = ({ value }: { value: string }) => (
    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copyToClipboard(value)}>
      {copiedValue === value ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
    </Button>
  );

  const dnsRecords = isSubdomain
    ? [
        { type: 'CNAME', name: domain || 'subdomínio', value: 'cname.lovable.app' },
      ]
    : [
        { type: 'A', name: '@', value: '185.158.133.1' },
        { type: 'A', name: 'www', value: '185.158.133.1' },
      ];

  const steps = [
    {
      number: 1,
      title: 'Inserir domínio',
      description: 'Introduza o seu domínio ou subdomínio personalizado',
      icon: Globe,
    },
    {
      number: 2,
      title: 'Configurar DNS',
      description: isSubdomain
        ? 'Adicione um registo CNAME no seu registrador'
        : 'Adicione registos A no seu registrador de domínio',
      icon: Server,
    },
    {
      number: 3,
      title: 'Verificação e SSL',
      description: 'Verifique o DNS e o certificado SSL será emitido automaticamente',
      icon: ShieldCheck,
    },
  ];

  const statusConfig = STATUS_CONFIG[status];

  return (
    <div className="space-y-6">
      {/* Status Badge */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Domínio Personalizado</h3>
          <p className="text-sm text-muted-foreground">Conecte o seu próprio domínio ou subdomínio às suas páginas</p>
        </div>
        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
      </div>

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
          <ToggleGroup type="single" value={recordType} onValueChange={(v) => { if (v) { setRecordType(v as RecordType); setVerifyResult(null); setStatus('idle'); } }} className="justify-start">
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
            <Input
              value={domain}
              onChange={(e) => handleDomainChange(e.target.value)}
              placeholder={isSubdomain ? 'blog.meusite.com' : 'meusite.com'}
              className={domainError ? 'border-destructive' : ''}
            />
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
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-xs">{record.type}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{record.name}</TableCell>
                    <TableCell className="font-mono text-sm">{record.value}</TableCell>
                    <TableCell>
                      <CopyBtn value={record.value} />
                    </TableCell>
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
                  <li>Pode manter o proxy (nuvem laranja) ativo</li>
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
            Verificação DNS
          </CardTitle>
          <CardDescription>Verifique se os registos DNS estão corretamente configurados</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={handleVerifyDns}
            disabled={isVerifying || !domain || !!domainError}
            className="gap-2"
          >
            {isVerifying ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            {isVerifying ? 'A verificar...' : 'Verificar DNS agora'}
          </Button>

          {verifyResult && (
            <div className={`rounded-lg border p-4 space-y-3 ${
              verifyResult.configured
                ? 'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/30'
                : verifyResult.status === 'misconfigured'
                  ? 'border-destructive/30 bg-destructive/5'
                  : 'border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950/30'
            }`}>
              <div className="flex items-center gap-2">
                {verifyResult.configured ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                ) : (
                  <XCircle className={`h-5 w-5 ${verifyResult.status === 'misconfigured' ? 'text-destructive' : 'text-yellow-600 dark:text-yellow-400'}`} />
                )}
                <p className="text-sm font-medium">
                  {verifyResult.configured
                    ? 'DNS configurado corretamente!'
                    : verifyResult.status === 'misconfigured'
                      ? 'Registos DNS encontrados, mas a apontar para endereço incorreto'
                      : 'Nenhum registo DNS encontrado'}
                </p>
              </div>

              {verifyResult.records.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground">Registos encontrados:</p>
                  <div className="rounded border border-border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs h-8">Tipo</TableHead>
                          <TableHead className="text-xs h-8">Valor</TableHead>
                          <TableHead className="text-xs h-8 w-16">TTL</TableHead>
                          <TableHead className="text-xs h-8 w-16">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {verifyResult.records.map((r, i) => {
                          const isCorrect = r.type === 'A'
                            ? r.value === '185.158.133.1'
                            : r.value.toLowerCase() === 'cname.lovable.app';
                          return (
                            <TableRow key={i}>
                              <TableCell className="text-xs font-mono py-1.5">
                                <Badge variant="outline" className="text-[10px]">{r.type}</Badge>
                              </TableCell>
                              <TableCell className="text-xs font-mono py-1.5">{r.value}</TableCell>
                              <TableCell className="text-xs py-1.5">{r.ttl ?? '—'}</TableCell>
                              <TableCell className="py-1.5">
                                {isCorrect ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                                ) : (
                                  <XCircle className="h-3.5 w-3.5 text-destructive" />
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              {!verifyResult.configured && (
                <p className="text-xs text-muted-foreground">
                  {verifyResult.status === 'not_found'
                    ? 'Os registos DNS ainda não foram propagados. Certifique-se de que os adicionou no seu registrador e aguarde até 72 horas.'
                    : `Os registos encontrados não apontam para o endereço correto. O valor esperado é ${isSubdomain ? 'cname.lovable.app' : '185.158.133.1'}.`}
                </p>
              )}

              <p className="text-[10px] text-muted-foreground">
                Última verificação: {new Date(verifyResult.checkedAt).toLocaleString('pt-PT')}
              </p>
            </div>
          )}

          <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <p className="text-sm font-medium text-foreground">SSL automático</p>
            </div>
            <p className="text-sm text-muted-foreground">
              Após a propagação DNS, o certificado HTTPS será provisionado automaticamente. Não é necessária nenhuma ação adicional.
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
                  Sim! O proxy do Cloudflare é compatível. Se usar proxy, ative a opção "Domínio usa Cloudflare ou proxy similar" durante a configuração para usar verificação por CNAME.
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
