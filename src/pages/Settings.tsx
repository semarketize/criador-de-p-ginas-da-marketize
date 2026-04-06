import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useProfile, useUpdateProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Loader2, User, Globe, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DomainSettings from '@/components/settings/DomainSettings';

export default function Settings() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const [displayName, setDisplayName] = useState('');
  const [nameInitialized, setNameInitialized] = useState(false);

  if (profile && !nameInitialized) {
    setDisplayName(profile.display_name || '');
    setNameInitialized(true);
  }

  const handleSaveProfile = async () => {
    if (!profile) return;
    await updateProfile.mutateAsync({ id: profile.id, display_name: displayName });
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
              <DomainSettings />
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
                  <ChangePasswordForm />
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
