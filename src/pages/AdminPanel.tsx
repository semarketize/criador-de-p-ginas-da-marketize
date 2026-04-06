import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useIsSuperAdmin } from '@/hooks/useAdminRole';
import {
  useAdminPages, useAdminProfiles, useAdminSubmissions,
  useAdminPageViews, useAdminRoles, useAddRole, useRemoveRole, useAdminDeletePage,
} from '@/hooks/useAdminData';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft, Users, FileText, BarChart, Mail, Shield, Trash2, Loader2, Search, Plus, Eye,
} from 'lucide-react';
import { formatDistanceToNow, format, subDays, isAfter } from 'date-fns';
import { pt } from 'date-fns/locale';
import { toast } from 'sonner';
import { Navigate } from 'react-router-dom';

export default function AdminPanel() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: isSuperAdmin, isLoading: roleLoading } = useIsSuperAdmin();

  if (roleLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isSuperAdmin) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-7xl flex items-center justify-between px-6 h-14">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <h1 className="font-display text-lg font-bold tracking-tight text-foreground">
                Painel Super Admin
              </h1>
            </div>
          </div>
          <span className="text-sm text-muted-foreground">{user?.email}</span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 max-w-2xl">
            <TabsTrigger value="overview" className="gap-1.5 text-xs">
              <BarChart className="h-3.5 w-3.5" /> Visão Geral
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-1.5 text-xs">
              <Users className="h-3.5 w-3.5" /> Utilizadores
            </TabsTrigger>
            <TabsTrigger value="pages" className="gap-1.5 text-xs">
              <FileText className="h-3.5 w-3.5" /> Páginas
            </TabsTrigger>
            <TabsTrigger value="submissions" className="gap-1.5 text-xs">
              <Mail className="h-3.5 w-3.5" /> Submissões
            </TabsTrigger>
            <TabsTrigger value="roles" className="gap-1.5 text-xs">
              <Shield className="h-3.5 w-3.5" /> Papéis
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview"><OverviewTab /></TabsContent>
          <TabsContent value="users"><UsersTab /></TabsContent>
          <TabsContent value="pages"><PagesTab /></TabsContent>
          <TabsContent value="submissions"><SubmissionsTab /></TabsContent>
          <TabsContent value="roles"><RolesTab /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// ── Overview ──
function OverviewTab() {
  const { data: pages } = useAdminPages();
  const { data: profiles } = useAdminProfiles();
  const { data: submissions } = useAdminSubmissions();
  const { data: pageViews } = useAdminPageViews();

  const now = new Date();
  const last7 = subDays(now, 7);
  const last30 = subDays(now, 30);

  const views7d = pageViews?.filter(v => isAfter(new Date(v.created_at), last7)).length || 0;
  const views30d = pageViews?.filter(v => isAfter(new Date(v.created_at), last30)).length || 0;
  const subs7d = submissions?.filter(s => isAfter(new Date(s.created_at), last7)).length || 0;
  const publishedPages = pages?.filter(p => p.status === 'published').length || 0;

  const stats = [
    { label: 'Total Utilizadores', value: profiles?.length || 0, icon: Users },
    { label: 'Total Páginas', value: pages?.length || 0, icon: FileText },
    { label: 'Páginas Publicadas', value: publishedPages, icon: Eye },
    { label: 'Visitas (7 dias)', value: views7d, icon: BarChart },
    { label: 'Visitas (30 dias)', value: views30d, icon: BarChart },
    { label: 'Submissões (7 dias)', value: subs7d, icon: Mail },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {stats.map((s, i) => (
        <Card key={i}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <s.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ── Users ──
function UsersTab() {
  const { data: profiles, isLoading } = useAdminProfiles();
  const { data: pages } = useAdminPages();
  const { data: roles } = useAdminRoles();
  const [search, setSearch] = useState('');

  const filtered = profiles?.filter(p =>
    !search || p.display_name?.toLowerCase().includes(search.toLowerCase()) || p.user_id.includes(search)
  ) || [];

  const pageCountByUser: Record<string, number> = {};
  pages?.forEach(p => { pageCountByUser[p.user_id] = (pageCountByUser[p.user_id] || 0) + 1; });

  const rolesByUser: Record<string, string[]> = {};
  roles?.forEach(r => {
    if (!rolesByUser[r.user_id]) rolesByUser[r.user_id] = [];
    rolesByUser[r.user_id].push(r.role);
  });

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Pesquisar utilizadores..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>User ID</TableHead>
              <TableHead>Páginas</TableHead>
              <TableHead>Papel</TableHead>
              <TableHead>Registado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.display_name || '—'}</TableCell>
                <TableCell className="text-xs font-mono text-muted-foreground">{p.user_id.slice(0, 8)}...</TableCell>
                <TableCell>{pageCountByUser[p.user_id] || 0}</TableCell>
                <TableCell>
                  {rolesByUser[p.user_id]?.map(r => (
                    <Badge key={r} variant={r === 'super_admin' ? 'default' : 'secondary'} className="mr-1 text-[10px]">
                      {r}
                    </Badge>
                  )) || <span className="text-muted-foreground text-xs">user</span>}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(p.created_at), { addSuffix: true, locale: pt })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

// ── Pages ──
function PagesTab() {
  const { data: pages, isLoading } = useAdminPages();
  const { data: profiles } = useAdminProfiles();
  const deletePage = useAdminDeletePage();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const navigate = useNavigate();

  const profileMap: Record<string, string> = {};
  profiles?.forEach(p => { profileMap[p.user_id] = p.display_name || p.user_id.slice(0, 8); });

  const filtered = pages?.filter(p =>
    !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.slug.toLowerCase().includes(search.toLowerCase())
  ) || [];

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Pesquisar páginas..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Dono</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Criada</TableHead>
              <TableHead className="w-[60px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(p => (
              <TableRow key={p.id} className="cursor-pointer" onClick={() => navigate(`/editor/${p.id}`)}>
                <TableCell className="font-medium">{p.title}</TableCell>
                <TableCell className="text-xs font-mono text-muted-foreground">/p/{p.slug}</TableCell>
                <TableCell className="text-xs">{profileMap[p.user_id] || p.user_id.slice(0, 8)}</TableCell>
                <TableCell>
                  <Badge variant={p.status === 'published' ? 'default' : 'secondary'} className="text-[10px]">
                    {p.status === 'published' ? 'Publicada' : 'Rascunho'}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {format(new Date(p.created_at), 'dd/MM/yyyy')}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={e => { e.stopPropagation(); setDeleteTarget(p.id); }}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar página?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação é irreversível.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => { if (deleteTarget) { deletePage.mutate(deleteTarget); setDeleteTarget(null); toast.success('Página eliminada'); } }}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ── Submissions ──
function SubmissionsTab() {
  const { data: submissions, isLoading } = useAdminSubmissions();
  const { data: pages } = useAdminPages();
  const [search, setSearch] = useState('');

  const pageMap: Record<string, string> = {};
  pages?.forEach(p => { pageMap[p.id] = p.title; });

  const filtered = submissions?.filter(s => {
    if (!search) return true;
    const pageName = pageMap[s.page_id] || '';
    return pageName.toLowerCase().includes(search.toLowerCase()) || JSON.stringify(s.data).toLowerCase().includes(search.toLowerCase());
  }) || [];

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Pesquisar submissões..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Página</TableHead>
              <TableHead>Dados</TableHead>
              <TableHead>Referrer</TableHead>
              <TableHead>Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">Sem submissões</TableCell></TableRow>
            ) : filtered.map(s => (
              <TableRow key={s.id}>
                <TableCell className="font-medium text-sm">{pageMap[s.page_id] || s.page_id.slice(0, 8)}</TableCell>
                <TableCell className="text-xs max-w-xs truncate">
                  {Object.entries(s.data as Record<string, any>).map(([k, v]) => `${k}: ${v}`).join(', ')}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{s.referrer || '—'}</TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {format(new Date(s.created_at), "dd/MM/yyyy HH:mm")}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

// ── Roles Management ──
function RolesTab() {
  const { data: roles, isLoading } = useAdminRoles();
  const { data: profiles } = useAdminProfiles();
  const addRole = useAddRole();
  const removeRole = useRemoveRole();
  const [newUserId, setNewUserId] = useState('');
  const [newRole, setNewRole] = useState<string>('admin');

  const profileMap: Record<string, string> = {};
  profiles?.forEach(p => { profileMap[p.user_id] = p.display_name || p.user_id.slice(0, 8); });

  const handleAdd = () => {
    if (!newUserId.trim()) { toast.error('Indique um User ID'); return; }
    addRole.mutate(
      { userId: newUserId.trim(), role: newRole },
      {
        onSuccess: () => { toast.success('Papel adicionado!'); setNewUserId(''); },
        onError: (e) => toast.error('Erro: ' + e.message),
      }
    );
  };

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Adicionar Papel</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="text-xs text-muted-foreground mb-1 block">User ID</label>
              <Input value={newUserId} onChange={e => setNewUserId(e.target.value)} placeholder="UUID do utilizador" className="font-mono text-sm" />
            </div>
            <div className="w-40">
              <label className="text-xs text-muted-foreground mb-1 block">Papel</label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleAdd} disabled={addRole.isPending} className="gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Adicionar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Utilizador</TableHead>
              <TableHead>User ID</TableHead>
              <TableHead>Papel</TableHead>
              <TableHead>Atribuído</TableHead>
              <TableHead className="w-[60px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles?.map(r => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{profileMap[r.user_id] || '—'}</TableCell>
                <TableCell className="text-xs font-mono text-muted-foreground">{r.user_id.slice(0, 8)}...</TableCell>
                <TableCell>
                  <Badge variant={r.role === 'super_admin' ? 'default' : 'secondary'} className="text-[10px]">
                    {r.role}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(r.created_at), { addSuffix: true, locale: pt })}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost" size="icon" className="h-7 w-7 text-destructive"
                    onClick={() => removeRole.mutate(r.id, { onSuccess: () => toast.success('Papel removido') })}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
