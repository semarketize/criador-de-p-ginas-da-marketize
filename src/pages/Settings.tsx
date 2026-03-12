import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile, useUpdateProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Loader2, User, Globe, Shield, Copy, Check, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function Settings() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const [displayName, setDisplayName] = useState('');
  const [nameInitialized, setNameInitialized] = useState(false);
  const [copied, setCopied] = useState(false);

  if (profile && !nameInitialized) {
    setDisplayName(profile.display_name || '');
    setNameInitialized(true);
  }

  const handleSaveProfile = async () => {
    if (!profile) return;
    await updateProfile.mutateAsync({ id: profile.id, display_name: displayName });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Copiado!');
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-3xl flex items-center gap-3 px-6 h-14">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="font-display text-lg font-bold tracking-tight text-foreground">Definições</h1>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8">
        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : (
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList>
              <TabsTrigger value="profile" className="gap-2"><User className="h-3.5 w-3.5" />Perfil</TabsTrigger>
              <TabsTrigger value="domain" className="gap-2"><Globe className="h-3.5 w-3.5" />Domínio</TabsTrigger>
              <TabsTrigger value="account" className="gap-2"><Shield className="h-3.5 w-3.5" />Conta</TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Perfil</CardTitle>
                  <CardDescription>Gira as suas informações pessoais</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input value={user?.email || ''} disabled className="bg-muted/50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Nome de exibição</Label>
                    <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="O seu nome" />
                  </div>
                  <Button onClick={handleSaveProfile} disabled={updateProfile.isPending} className="gap-2">
                    {updateProfile.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Guardar alterações
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="domain">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Domínio Personalizado</CardTitle>
                  <CardDescription>Conecte o seu próprio domínio às suas páginas</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
                    <h4 className="text-sm font-semibold">Como configurar</h4>
                    <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                      <li>Aceda ao painel do seu registrador de domínio (GoDaddy, Cloudflare, Namecheap, etc.)</li>
                      <li>Adicione um registo <strong>A</strong> apontando para <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">185.158.133.1</code></li>
                      <li>Aguarde a propagação DNS (pode demorar até 72 horas)</li>
                      <li>O certificado SSL será emitido automaticamente</li>
                    </ol>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm">Endereço IP para registo A</Label>
                    <div className="flex items-center gap-2">
                      <Input value="185.158.133.1" readOnly className="font-mono text-sm bg-muted/50" />
                      <Button variant="outline" size="icon" onClick={() => copyToClipboard('185.158.133.1')}>
                        {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="rounded-lg border border-border bg-primary/5 p-4 flex items-start gap-3">
                    <ExternalLink className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-foreground">Precisa de ajuda?</p>
                      <p className="text-muted-foreground mt-1">
                        Consulte a <a href="https://docs.lovable.dev/features/custom-domain" target="_blank" rel="noopener noreferrer" className="text-primary underline">documentação completa</a> para instruções detalhadas.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="account">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Conta</CardTitle>
                  <CardDescription>Gira a sua conta e sessão</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Email da conta</Label>
                    <Input value={user?.email || ''} disabled className="bg-muted/50" />
                  </div>
                  <div className="pt-4 border-t border-border">
                    <Button variant="destructive" onClick={signOut} className="gap-2">
                      Terminar sessão
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}
