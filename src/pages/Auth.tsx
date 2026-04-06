import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

type AuthMode = 'login' | 'register' | 'forgot';

export default function Auth() {
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { signIn, signUp } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    if (mode === 'forgot') {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setSubmitting(false);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success('Email enviado! Verifique a sua caixa de entrada.');
        setMode('login');
      }
      return;
    }

    if (mode === 'login') {
      const { error } = await signIn(email, password);
      if (error) toast.error(error.message);
    } else {
      const { error } = await signUp(email, password, name);
      if (error) toast.error(error.message);
      else toast.success('Verifique o seu email para confirmar a conta.');
    }
    setSubmitting(false);
  };

  const titles: Record<AuthMode, string> = {
    login: 'Entrar',
    register: 'Criar Conta',
    forgot: 'Recuperar Password',
  };

  const descriptions: Record<AuthMode, string> = {
    login: 'Aceda à sua conta para gerir as suas páginas',
    register: 'Registe-se para começar a criar páginas',
    forgot: 'Insira o seu email para receber o link de recuperação',
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">Marketize</h1>
          <p className="mt-1 text-sm text-muted-foreground">Construtor de Sites da Marketize</p>
        </div>

        <Card className="shadow-[var(--pf-shadow-lg)] border-border/50" style={{ borderRadius: 'var(--pf-radius-card)' }}>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">{titles[mode]}</CardTitle>
            <CardDescription>{descriptions[mode]}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div className="space-y-2">
                  <Label htmlFor="name">Nome</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="O seu nome" style={{ borderRadius: 'var(--pf-radius-ui)' }} />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@empresa.com" required style={{ borderRadius: 'var(--pf-radius-ui)' }} />
              </div>
              {mode !== 'forgot' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Palavra-passe</Label>
                    {mode === 'login' && (
                      <button type="button" className="text-xs text-primary hover:underline" onClick={() => setMode('forgot')}>
                        Esqueceu a password?
                      </button>
                    )}
                  </div>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required minLength={6} style={{ borderRadius: 'var(--pf-radius-ui)' }} />
                </div>
              )}
              <Button type="submit" className="w-full" disabled={submitting} style={{ borderRadius: 'var(--pf-radius-ui)' }}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {titles[mode]}
              </Button>
            </form>

            <div className="mt-4 text-center space-y-1">
              {mode === 'forgot' ? (
                <button type="button" className="text-sm text-muted-foreground hover:text-primary transition-colors" onClick={() => setMode('login')}>
                  Voltar ao login
                </button>
              ) : (
                <button type="button" className="text-sm text-muted-foreground hover:text-primary transition-colors" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
                  {mode === 'login' ? 'Não tem conta? Registe-se' : 'Já tem conta? Entre'}
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
