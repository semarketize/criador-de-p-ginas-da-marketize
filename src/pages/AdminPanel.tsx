import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useIsSuperAdmin } from '@/hooks/useAdminRole';
import {
  useAdminPages, useAdminProfiles, useAdminSubmissions, useAdminPageViews,
  useAdminRoles, useAdminDomains, useAdminAuthUsers, useAdminCreateUser,
  useAdminDeleteUser, useAdminBanUser, useAdminUpdateUser,
  useAddRole, useRemoveRole, useAdminDeletePage, useAdminDeleteSubmission,
  useAdminUpdatePageStatus, AuthUser,
} from '@/hooks/useAdminData';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft, Users, FileText, BarChart3, Mail, Shield, Trash2, Loader2,
  Search, Plus, Eye, Globe, Ban, UserCheck, UserX, Pencil, Key,
  TrendingUp, Clock, CheckCircle, XCircle, ExternalLink, RefreshCw,
  Copy, MoreHorizontal, Bell, Send,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { formatDistanceToNow, format, subDays, isAfter, startOfDay, eachDayOfInterval } from 'date-fns';
import { pt } from 'date-fns/locale';
import { toast } from 'sonner';
import { Navigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useAdminNotifications, useCreateNotification, useDeleteNotification } from '@/hooks/useNotifications';
import { PageHead } from '@/components/PageHead';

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
      <PageHead title="Painel Super Admin" description="Gestão global de utilizadores, páginas, domínios e analytics da plataforma." path="/admin" noindex />
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-[90rem] flex items-center justify-between px-6 h-14">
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

      <main className="mx-auto max-w-[90rem] px-6 py-6">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="flex w-full max-w-4xl overflow-x-auto">
            <TabsTrigger value="overview" className="gap-1.5 text-xs"><BarChart3 className="h-3.5 w-3.5" /> Visão Geral</TabsTrigger>
            <TabsTrigger value="users" className="gap-1.5 text-xs"><Users className="h-3.5 w-3.5" /> Utilizadores</TabsTrigger>
            <TabsTrigger value="pages" className="gap-1.5 text-xs"><FileText className="h-3.5 w-3.5" /> Páginas</TabsTrigger>
            <TabsTrigger value="analytics" className="gap-1.5 text-xs"><TrendingUp className="h-3.5 w-3.5" /> Analytics</TabsTrigger>
            <TabsTrigger value="submissions" className="gap-1.5 text-xs"><Mail className="h-3.5 w-3.5" /> Submissões</TabsTrigger>
            <TabsTrigger value="domains" className="gap-1.5 text-xs"><Globe className="h-3.5 w-3.5" /> Domínios</TabsTrigger>
            <TabsTrigger value="roles" className="gap-1.5 text-xs"><Shield className="h-3.5 w-3.5" /> Papéis</TabsTrigger>
            <TabsTrigger value="notifications" className="gap-1.5 text-xs"><Bell className="h-3.5 w-3.5" /> Notificações</TabsTrigger>
          </TabsList>

          <TabsContent value="overview"><OverviewTab /></TabsContent>
          <TabsContent value="users"><UsersTab /></TabsContent>
          <TabsContent value="pages"><PagesTab /></TabsContent>
          <TabsContent value="analytics"><AnalyticsTab /></TabsContent>
          <TabsContent value="submissions"><SubmissionsTab /></TabsContent>
          <TabsContent value="domains"><DomainsTab /></TabsContent>
          <TabsContent value="roles"><RolesTab /></TabsContent>
          <TabsContent value="notifications"><NotificationsTab /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// ── Overview with charts ──
function OverviewTab() {
  const { data: pages } = useAdminPages();
  const { data: profiles } = useAdminProfiles();
  const { data: submissions } = useAdminSubmissions();
  const { data: pageViews } = useAdminPageViews();
  const { data: authUsers } = useAdminAuthUsers();
  const { data: domains } = useAdminDomains();

  const now = new Date();
  const last7 = subDays(now, 7);
  const last30 = subDays(now, 30);

  const views7d = pageViews?.filter(v => isAfter(new Date(v.created_at), last7)).length || 0;
  const views30d = pageViews?.filter(v => isAfter(new Date(v.created_at), last30)).length || 0;
  const subs7d = submissions?.filter(s => isAfter(new Date(s.created_at), last7)).length || 0;
  const subs30d = submissions?.filter(s => isAfter(new Date(s.created_at), last30)).length || 0;
  const publishedPages = pages?.filter(p => p.status === 'published').length || 0;
  const draftPages = (pages?.length || 0) - publishedPages;
  const verifiedDomains = domains?.filter(d => d.status === 'verified').length || 0;

  // Chart: views per day (last 14 days)
  const chartData = useMemo(() => {
    const days = eachDayOfInterval({ start: subDays(now, 13), end: now });
    return days.map(day => {
      const dayStart = startOfDay(day);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      const count = pageViews?.filter(v => {
        const d = new Date(v.created_at);
        return d >= dayStart && d < dayEnd;
      }).length || 0;
      return { date: format(day, 'dd/MM'), views: count };
    });
  }, [pageViews]);

  const stats = [
    { label: 'Total Utilizadores', value: authUsers?.length || profiles?.length || 0, icon: Users, color: 'text-blue-500' },
    { label: 'Total Páginas', value: pages?.length || 0, icon: FileText, color: 'text-emerald-500' },
    { label: 'Publicadas', value: publishedPages, icon: CheckCircle, color: 'text-green-500' },
    { label: 'Rascunhos', value: draftPages, icon: Clock, color: 'text-amber-500' },
    { label: 'Visitas (7d)', value: views7d, icon: Eye, color: 'text-violet-500' },
    { label: 'Visitas (30d)', value: views30d, icon: TrendingUp, color: 'text-indigo-500' },
    { label: 'Submissões (7d)', value: subs7d, icon: Mail, color: 'text-rose-500' },
    { label: 'Submissões (30d)', value: subs30d, icon: Mail, color: 'text-pink-500' },
    { label: 'Domínios Verificados', value: verifiedDomains, icon: Globe, color: 'text-teal-500' },
  ];

  // Recent activity
  const recentUsers = authUsers?.slice(0, 5) || [];
  const recentSubs = submissions?.slice(0, 5) || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9 gap-3">
        {stats.map((s, i) => (
          <Card key={i} className="border-border/50">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-1">
                <s.icon className={`h-4 w-4 ${s.color}`} />
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</span>
              </div>
              <p className="text-xl font-bold text-foreground">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Views chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Visitas (últimos 14 dias)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} className="text-muted-foreground" />
                  <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" allowDecimals={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Bar dataKey="views" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} name="Visitas" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Atividade Recente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">Novos utilizadores</p>
              {recentUsers.length === 0 ? (
                <p className="text-xs text-muted-foreground">Nenhum</p>
              ) : recentUsers.map(u => (
                <div key={u.id} className="flex items-center justify-between py-1">
                  <span className="text-xs truncate max-w-[180px]">{u.email}</span>
                  <span className="text-[10px] text-muted-foreground">{formatDistanceToNow(new Date(u.created_at), { addSuffix: true, locale: pt })}</span>
                </div>
              ))}
            </div>
            <Separator />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">Últimas submissões</p>
              {recentSubs.length === 0 ? (
                <p className="text-xs text-muted-foreground">Nenhuma</p>
              ) : recentSubs.map(s => (
                <div key={s.id} className="flex items-center justify-between py-1">
                  <span className="text-xs text-muted-foreground truncate max-w-[180px]">
                    {Object.values(s.data as Record<string, any>).slice(0, 2).join(' · ')}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{formatDistanceToNow(new Date(s.created_at), { addSuffix: true, locale: pt })}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ── Users (full CRUD) ──
function UsersTab() {
  const { data: authUsers, isLoading } = useAdminAuthUsers();
  const { data: profiles } = useAdminProfiles();
  const { data: pages } = useAdminPages();
  const { data: roles } = useAdminRoles();
  const createUser = useAdminCreateUser();
  const deleteUser = useAdminDeleteUser();
  const banUser = useAdminBanUser();
  const updateUser = useAdminUpdateUser();
  const { user: currentUser } = useAuth();

  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ email: '', password: '', full_name: '' });
  const [deleteTarget, setDeleteTarget] = useState<AuthUser | null>(null);
  const [editTarget, setEditTarget] = useState<AuthUser | null>(null);
  const [editForm, setEditForm] = useState({ email: '', password: '', full_name: '' });

  const pageCountByUser: Record<string, number> = {};
  pages?.forEach(p => { pageCountByUser[p.user_id] = (pageCountByUser[p.user_id] || 0) + 1; });

  const rolesByUser: Record<string, string[]> = {};
  roles?.forEach(r => {
    if (!rolesByUser[r.user_id]) rolesByUser[r.user_id] = [];
    rolesByUser[r.user_id].push(r.role);
  });

  const filtered = authUsers?.filter(u =>
    !search || u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.user_metadata?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.id.includes(search)
  ) || [];

  const handleCreate = () => {
    if (!createForm.email || !createForm.password) { toast.error('Email e password obrigatórios'); return; }
    if (createForm.password.length < 6) { toast.error('Password deve ter pelo menos 6 caracteres'); return; }
    createUser.mutate(createForm, {
      onSuccess: () => { toast.success('Utilizador criado!'); setShowCreate(false); setCreateForm({ email: '', password: '', full_name: '' }); },
      onError: (e) => toast.error('Erro: ' + e.message),
    });
  };

  const handleEdit = () => {
    if (!editTarget) return;
    const params: any = { user_id: editTarget.id };
    if (editForm.email && editForm.email !== editTarget.email) params.email = editForm.email;
    if (editForm.password) params.password = editForm.password;
    if (editForm.full_name !== (editTarget.user_metadata?.full_name || '')) params.full_name = editForm.full_name;
    updateUser.mutate(params, {
      onSuccess: () => { toast.success('Utilizador atualizado!'); setEditTarget(null); },
      onError: (e) => toast.error('Erro: ' + e.message),
    });
  };

  const openEdit = (u: AuthUser) => {
    setEditTarget(u);
    setEditForm({ email: u.email || '', password: '', full_name: u.user_metadata?.full_name || '' });
  };

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Pesquisar por email, nome ou ID..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Button onClick={() => setShowCreate(true)} className="gap-1.5">
          <Plus className="h-3.5 w-3.5" /> Criar Utilizador
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Páginas</TableHead>
              <TableHead>Papel</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Último Login</TableHead>
              <TableHead>Registado</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">Nenhum utilizador encontrado</TableCell></TableRow>
            ) : filtered.map(u => {
              const isSelf = u.id === currentUser?.id;
              return (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium">{u.email}</span>
                      <button onClick={() => { navigator.clipboard.writeText(u.id); toast.success('ID copiado!'); }} className="text-muted-foreground hover:text-foreground" title="Copiar User ID">
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{u.user_metadata?.full_name || '—'}</TableCell>
                  <TableCell className="text-sm">{pageCountByUser[u.id] || 0}</TableCell>
                  <TableCell>
                    {rolesByUser[u.id]?.map(r => (
                      <Badge key={r} variant={r === 'super_admin' ? 'default' : 'secondary'} className="mr-1 text-[10px]">{r}</Badge>
                    )) || <span className="text-muted-foreground text-xs">user</span>}
                  </TableCell>
                  <TableCell>
                    {u.banned ? (
                      <Badge variant="destructive" className="text-[10px]"><Ban className="h-2.5 w-2.5 mr-0.5" /> Banido</Badge>
                    ) : u.email_confirmed_at ? (
                      <Badge variant="outline" className="text-[10px] text-green-600 border-green-200"><CheckCircle className="h-2.5 w-2.5 mr-0.5" /> Ativo</Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-200"><Clock className="h-2.5 w-2.5 mr-0.5" /> Pendente</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {u.last_sign_in_at ? formatDistanceToNow(new Date(u.last_sign_in_at), { addSuffix: true, locale: pt }) : 'Nunca'}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {format(new Date(u.created_at), 'dd/MM/yyyy')}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <MoreHorizontal className="h-3.5 w-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(u)}>
                          <Pencil className="h-3.5 w-3.5 mr-2" /> Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { navigator.clipboard.writeText(u.id); toast.success('ID copiado!'); }}>
                          <Copy className="h-3.5 w-3.5 mr-2" /> Copiar ID
                        </DropdownMenuItem>
                        {!isSelf && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => banUser.mutate({ userId: u.id, ban: !u.banned }, { onSuccess: () => toast.success(u.banned ? 'Utilizador desbanido' : 'Utilizador banido') })}>
                              {u.banned ? <UserCheck className="h-3.5 w-3.5 mr-2" /> : <Ban className="h-3.5 w-3.5 mr-2" />}
                              {u.banned ? 'Desbanir' : 'Banir'}
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => setDeleteTarget(u)}>
                              <Trash2 className="h-3.5 w-3.5 mr-2" /> Eliminar
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      {/* Create user dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Criar Novo Utilizador</DialogTitle>
            <DialogDescription>O utilizador será criado com o email já confirmado.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Nome completo</Label>
              <Input value={createForm.full_name} onChange={e => setCreateForm(p => ({ ...p, full_name: e.target.value }))} placeholder="João Silva" />
            </div>
            <div>
              <Label className="text-xs">Email</Label>
              <Input type="email" value={createForm.email} onChange={e => setCreateForm(p => ({ ...p, email: e.target.value }))} placeholder="email@exemplo.com" />
            </div>
            <div>
              <Label className="text-xs">Password</Label>
              <Input type="password" value={createForm.password} onChange={e => setCreateForm(p => ({ ...p, password: e.target.value }))} placeholder="Mín. 6 caracteres" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancelar</Button>
            <Button onClick={handleCreate} disabled={createUser.isPending}>
              {createUser.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Criar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit user dialog */}
      <Dialog open={!!editTarget} onOpenChange={open => !open && setEditTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Utilizador</DialogTitle>
            <DialogDescription>{editTarget?.email}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Nome completo</Label>
              <Input value={editForm.full_name} onChange={e => setEditForm(p => ({ ...p, full_name: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs">Email</Label>
              <Input type="email" value={editForm.email} onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs">Nova Password (deixe em branco para manter)</Label>
              <Input type="password" value={editForm.password} onChange={e => setEditForm(p => ({ ...p, password: e.target.value }))} placeholder="••••••" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTarget(null)}>Cancelar</Button>
            <Button onClick={handleEdit} disabled={updateUser.isPending}>
              {updateUser.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Guardar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar utilizador?</AlertDialogTitle>
            <AlertDialogDescription>
              O utilizador <strong>{deleteTarget?.email}</strong> será permanentemente eliminado, juntamente com todas as suas páginas e dados. Esta ação é irreversível.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => {
                if (deleteTarget) {
                  deleteUser.mutate(deleteTarget.id, {
                    onSuccess: () => { toast.success('Utilizador eliminado'); setDeleteTarget(null); },
                    onError: (e) => toast.error('Erro: ' + e.message),
                  });
                }
              }}
            >
              Eliminar Permanentemente
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ── Pages ──
function PagesTab() {
  const { data: pages, isLoading } = useAdminPages();
  const { data: profiles } = useAdminProfiles();
  const { data: pageViews } = useAdminPageViews();
  const deletePage = useAdminDeletePage();
  const updateStatus = useAdminUpdatePageStatus();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const navigate = useNavigate();

  const profileMap: Record<string, string> = {};
  profiles?.forEach(p => { profileMap[p.user_id] = p.display_name || p.user_id.slice(0, 8); });

  const viewCountByPage: Record<string, number> = {};
  pageViews?.forEach(v => { viewCountByPage[v.page_id] = (viewCountByPage[v.page_id] || 0) + 1; });

  const filtered = pages?.filter(p => {
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.slug.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  }) || [];

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Pesquisar páginas..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="draft">Rascunho</SelectItem>
            <SelectItem value="published">Publicadas</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-xs text-muted-foreground">{filtered.length} página(s)</span>
      </div>
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Dono</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Visitas</TableHead>
              <TableHead>Criada</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">Nenhuma página encontrada</TableCell></TableRow>
            ) : filtered.map(p => (
              <TableRow key={p.id} className="cursor-pointer" onClick={() => navigate(`/editor/${p.id}`)}>
                <TableCell className="font-medium">{p.title}</TableCell>
                <TableCell className="text-xs font-mono text-muted-foreground">/p/{p.slug}</TableCell>
                <TableCell className="text-xs">{profileMap[p.user_id] || p.user_id.slice(0, 8)}</TableCell>
                <TableCell>
                  <Badge variant={p.status === 'published' ? 'default' : 'secondary'} className="text-[10px]">
                    {p.status === 'published' ? 'Publicada' : 'Rascunho'}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs">{viewCountByPage[p.id] || 0}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{format(new Date(p.created_at), 'dd/MM/yyyy')}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-7 w-7"><MoreHorizontal className="h-3.5 w-3.5" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" onClick={e => e.stopPropagation()}>
                      <DropdownMenuItem onClick={() => navigate(`/editor/${p.id}`)}>
                        <Pencil className="h-3.5 w-3.5 mr-2" /> Editar
                      </DropdownMenuItem>
                      {p.status === 'published' && (
                        <DropdownMenuItem onClick={() => window.open(`/p/${p.slug}`, '_blank')}>
                          <ExternalLink className="h-3.5 w-3.5 mr-2" /> Ver página
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => updateStatus.mutate(
                        { pageId: p.id, status: p.status === 'published' ? 'draft' : 'published' },
                        { onSuccess: () => toast.success(p.status === 'published' ? 'Despublicada' : 'Publicada') }
                      )}>
                        {p.status === 'published' ? <XCircle className="h-3.5 w-3.5 mr-2" /> : <CheckCircle className="h-3.5 w-3.5 mr-2" />}
                        {p.status === 'published' ? 'Despublicar' : 'Publicar'}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive" onClick={() => setDeleteTarget(p.id)}>
                        <Trash2 className="h-3.5 w-3.5 mr-2" /> Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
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
            <AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={() => { if (deleteTarget) { deletePage.mutate(deleteTarget); setDeleteTarget(null); toast.success('Página eliminada'); } }}>
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ── Analytics ──
function AnalyticsTab() {
  const { data: pageViews } = useAdminPageViews();
  const { data: pages } = useAdminPages();
  const { data: submissions } = useAdminSubmissions();
  const [period, setPeriod] = useState<'7' | '14' | '30'>('14');

  const now = new Date();
  const startDate = subDays(now, parseInt(period));

  const filteredViews = pageViews?.filter(v => isAfter(new Date(v.created_at), startDate)) || [];
  const filteredSubs = submissions?.filter(s => isAfter(new Date(s.created_at), startDate)) || [];

  // Views per day chart
  const dailyData = useMemo(() => {
    const days = eachDayOfInterval({ start: startDate, end: now });
    return days.map(day => {
      const dayStart = startOfDay(day);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      const views = filteredViews.filter(v => { const d = new Date(v.created_at); return d >= dayStart && d < dayEnd; }).length;
      const subs = filteredSubs.filter(s => { const d = new Date(s.created_at); return d >= dayStart && d < dayEnd; }).length;
      return { date: format(day, 'dd/MM'), views, subs };
    });
  }, [filteredViews, filteredSubs, period]);

  // Top pages by views
  const pageViewCounts: Record<string, number> = {};
  filteredViews.forEach(v => { pageViewCounts[v.page_id] = (pageViewCounts[v.page_id] || 0) + 1; });
  const pageMap: Record<string, string> = {};
  pages?.forEach(p => { pageMap[p.id] = p.title; });
  const topPages = Object.entries(pageViewCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([id, count]) => ({ name: pageMap[id] || id.slice(0, 8), views: count }));

  // Top referrers
  const referrerCounts: Record<string, number> = {};
  filteredViews.forEach(v => {
    const ref = v.referrer || 'Direto';
    try { const u = new URL(ref); referrerCounts[u.hostname] = (referrerCounts[u.hostname] || 0) + 1; }
    catch { referrerCounts[ref] = (referrerCounts[ref] || 0) + 1; }
  });
  const topReferrers = Object.entries(referrerCounts).sort(([, a], [, b]) => b - a).slice(0, 8);

  // Country breakdown
  const countryCounts: Record<string, number> = {};
  filteredViews.forEach(v => {
    const c = v.country || 'Desconhecido';
    countryCounts[c] = (countryCounts[c] || 0) + 1;
  });
  const topCountries = Object.entries(countryCounts).sort(([, a], [, b]) => b - a).slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Select value={period} onValueChange={v => setPeriod(v as any)}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Últimos 7 dias</SelectItem>
            <SelectItem value="14">Últimos 14 dias</SelectItem>
            <SelectItem value="30">Últimos 30 dias</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-muted-foreground">Total: <strong className="text-foreground">{filteredViews.length}</strong> visitas</span>
          <span className="text-muted-foreground">Submissões: <strong className="text-foreground">{filteredSubs.length}</strong></span>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Visitas e Submissões por Dia</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="views" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} name="Visitas" />
                <Bar dataKey="subs" fill="hsl(var(--accent, var(--primary)))" radius={[3, 3, 0, 0]} name="Submissões" opacity={0.6} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Páginas Mais Visitadas</CardTitle>
          </CardHeader>
          <CardContent>
            {topPages.length === 0 ? <p className="text-xs text-muted-foreground">Sem dados</p> : topPages.map((p, i) => (
              <div key={i} className="flex items-center justify-between py-1.5 border-b border-border/30 last:border-0">
                <span className="text-xs truncate max-w-[200px]">{p.name}</span>
                <span className="text-xs font-semibold">{p.views}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Top Referrers</CardTitle>
          </CardHeader>
          <CardContent>
            {topReferrers.length === 0 ? <p className="text-xs text-muted-foreground">Sem dados</p> : topReferrers.map(([ref, count], i) => (
              <div key={i} className="flex items-center justify-between py-1.5 border-b border-border/30 last:border-0">
                <span className="text-xs truncate max-w-[200px]">{ref}</span>
                <span className="text-xs font-semibold">{count}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Top Países</CardTitle>
          </CardHeader>
          <CardContent>
            {topCountries.length === 0 ? <p className="text-xs text-muted-foreground">Sem dados</p> : topCountries.map(([country, count], i) => (
              <div key={i} className="flex items-center justify-between py-1.5 border-b border-border/30 last:border-0">
                <span className="text-xs">{country}</span>
                <span className="text-xs font-semibold">{count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ── Submissions ──
function SubmissionsTab() {
  const { data: submissions, isLoading } = useAdminSubmissions();
  const { data: pages } = useAdminPages();
  const deleteSub = useAdminDeleteSubmission();
  const [search, setSearch] = useState('');
  const [pageFilter, setPageFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const pageMap: Record<string, string> = {};
  pages?.forEach(p => { pageMap[p.id] = p.title; });

  const uniquePageIds = [...new Set(submissions?.map(s => s.page_id) || [])];

  const filtered = submissions?.filter(s => {
    const matchPage = pageFilter === 'all' || s.page_id === pageFilter;
    if (!matchPage) return false;
    if (!search) return true;
    const pageName = pageMap[s.page_id] || '';
    return pageName.toLowerCase().includes(search.toLowerCase()) || JSON.stringify(s.data).toLowerCase().includes(search.toLowerCase());
  }) || [];

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Pesquisar submissões..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={pageFilter} onValueChange={setPageFilter}>
          <SelectTrigger className="w-52"><SelectValue placeholder="Filtrar por página" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as páginas</SelectItem>
            {uniquePageIds.map(id => (
              <SelectItem key={id} value={id}>{pageMap[id] || id.slice(0, 8)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-xs text-muted-foreground">{filtered.length} submissão(ões)</span>
      </div>
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Página</TableHead>
              <TableHead>Dados</TableHead>
              <TableHead>Referrer</TableHead>
              <TableHead>Data</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Sem submissões</TableCell></TableRow>
            ) : filtered.map(s => (
              <TableRow key={s.id} className="cursor-pointer" onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}>
                <TableCell className="font-medium text-sm">{pageMap[s.page_id] || s.page_id.slice(0, 8)}</TableCell>
                <TableCell className="text-xs max-w-xs">
                  {expandedId === s.id ? (
                    <div className="space-y-1">
                      {Object.entries(s.data as Record<string, any>).map(([k, v]) => (
                        <div key={k}><strong>{k}:</strong> {String(v)}</div>
                      ))}
                    </div>
                  ) : (
                    <span className="truncate block">{Object.entries(s.data as Record<string, any>).map(([k, v]) => `${k}: ${v}`).join(', ')}</span>
                  )}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{s.referrer || '—'}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{format(new Date(s.created_at), "dd/MM/yyyy HH:mm")}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={e => { e.stopPropagation(); deleteSub.mutate(s.id, { onSuccess: () => toast.success('Submissão eliminada') }); }}>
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

// ── Domains ──
function DomainsTab() {
  const { data: domains, isLoading } = useAdminDomains();
  const { data: profiles } = useAdminProfiles();
  const { data: pages } = useAdminPages();

  const profileMap: Record<string, string> = {};
  profiles?.forEach(p => { profileMap[p.user_id] = p.display_name || p.user_id.slice(0, 8); });
  const pageMap: Record<string, string> = {};
  pages?.forEach(p => { pageMap[p.id] = p.title; });

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Domínio</TableHead>
              <TableHead>Dono</TableHead>
              <TableHead>Página</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Verificado</TableHead>
              <TableHead>Criado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!domains?.length ? (
              <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">Nenhum domínio configurado</TableCell></TableRow>
            ) : domains.map(d => (
              <TableRow key={d.id}>
                <TableCell className="font-medium text-sm">{d.domain}</TableCell>
                <TableCell className="text-xs">{profileMap[d.user_id] || d.user_id.slice(0, 8)}</TableCell>
                <TableCell className="text-xs">{d.page_id ? (pageMap[d.page_id] || d.page_id.slice(0, 8)) : '—'}</TableCell>
                <TableCell><Badge variant="outline" className="text-[10px]">{d.record_type}</Badge></TableCell>
                <TableCell>
                  <Badge variant={d.status === 'verified' ? 'default' : d.status === 'pending' ? 'secondary' : 'destructive'} className="text-[10px]">
                    {d.status === 'verified' ? 'Verificado' : d.status === 'pending' ? 'Pendente' : d.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{d.verified_at ? format(new Date(d.verified_at), 'dd/MM/yyyy') : '—'}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{format(new Date(d.created_at), 'dd/MM/yyyy')}</TableCell>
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
  const { data: authUsers } = useAdminAuthUsers();
  const addRole = useAddRole();
  const removeRole = useRemoveRole();
  const [selectedUserId, setSelectedUserId] = useState('');
  const [newRole, setNewRole] = useState<string>('admin');

  const userMap: Record<string, string> = {};
  authUsers?.forEach(u => { userMap[u.id] = u.email || u.id.slice(0, 8); });

  // Users without a role for the select
  const usersWithoutRole = authUsers?.filter(u => !roles?.some(r => r.user_id === u.id && r.role === newRole)) || [];

  const handleAdd = () => {
    if (!selectedUserId) { toast.error('Selecione um utilizador'); return; }
    addRole.mutate(
      { userId: selectedUserId, role: newRole },
      {
        onSuccess: () => { toast.success('Papel adicionado!'); setSelectedUserId(''); },
        onError: (e) => toast.error('Erro: ' + e.message),
      }
    );
  };

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Atribuir Papel</CardTitle>
          <CardDescription className="text-xs">Selecione um utilizador e o papel que pretende atribuir.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Label className="text-xs">Utilizador</Label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger><SelectValue placeholder="Selecionar utilizador..." /></SelectTrigger>
                <SelectContent>
                  {usersWithoutRole.map(u => (
                    <SelectItem key={u.id} value={u.id}>{u.email} ({u.user_metadata?.full_name || '—'})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <Label className="text-xs">Papel</Label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleAdd} disabled={addRole.isPending} className="gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Atribuir
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Utilizador</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Papel</TableHead>
              <TableHead>Atribuído</TableHead>
              <TableHead className="w-[60px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!roles?.length ? (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Nenhum papel atribuído</TableCell></TableRow>
            ) : roles.map(r => (
              <TableRow key={r.id}>
                <TableCell className="font-medium text-sm">{userMap[r.user_id]?.split('@')[0] || '—'}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{userMap[r.user_id] || r.user_id.slice(0, 8)}</TableCell>
                <TableCell>
                  <Badge variant={r.role === 'super_admin' ? 'default' : 'secondary'} className="text-[10px]">{r.role}</Badge>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(r.created_at), { addSuffix: true, locale: pt })}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"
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

// ── Notifications Tab ──

function NotificationsTab() {
  const { user } = useAuth();
  const { data: authUsers } = useAdminAuthUsers();
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('info');
  const [targetUserId, setTargetUserId] = useState('all');
  const [expiresIn, setExpiresIn] = useState('never');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const { data: notifications, isLoading } = useAdminNotifications();
  const createNotification = useCreateNotification();
  const deleteNotification = useDeleteNotification();

  const handleCreate = () => {
    if (!title.trim() || !message.trim() || !user) return;
    let expires_at: string | null = null;
    if (expiresIn === '1d') expires_at = new Date(Date.now() + 86400000).toISOString();
    else if (expiresIn === '7d') expires_at = new Date(Date.now() + 7 * 86400000).toISOString();
    else if (expiresIn === '30d') expires_at = new Date(Date.now() + 30 * 86400000).toISOString();

    createNotification.mutate(
      {
        title: title.trim(),
        message: message.trim(),
        type,
        target_user_id: targetUserId === 'all' ? null : targetUserId,
        expires_at,
        created_by: user.id,
      },
      {
        onSuccess: () => {
          toast.success('Notificação criada!');
          setCreateOpen(false);
          setTitle('');
          setMessage('');
          setType('info');
          setTargetUserId('all');
          setExpiresIn('never');
        },
        onError: (err) => toast.error('Erro: ' + err.message),
      }
    );
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteNotification.mutate(deleteTarget, {
      onSuccess: () => { toast.success('Notificação eliminada'); setDeleteTarget(null); },
    });
  };

  const typeBadge = (t: string) => {
    if (t === 'warning') return <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">Aviso</Badge>;
    if (t === 'success') return <Badge variant="outline" className="text-emerald-600 border-emerald-300 bg-emerald-50">Sucesso</Badge>;
    return <Badge variant="outline" className="text-blue-600 border-blue-300 bg-blue-50">Info</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Gestão de Notificações</h3>
          <p className="text-sm text-muted-foreground">Envie notificações e lembretes para os utilizadores</p>
        </div>
        <Button className="gap-2" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Nova Notificação
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
      ) : !notifications?.length ? (
        <Card><CardContent className="py-10 text-center text-muted-foreground">
          <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p>Nenhuma notificação criada</p>
        </CardContent></Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tipo</TableHead>
                <TableHead>Título</TableHead>
                <TableHead>Mensagem</TableHead>
                <TableHead>Destinatário</TableHead>
                <TableHead>Expira</TableHead>
                <TableHead>Criada</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {notifications.map((n) => {
                const targetUser = authUsers?.find((u) => u.id === n.target_user_id);
                const isExpired = n.expires_at && new Date(n.expires_at) < new Date();
                return (
                  <TableRow key={n.id} className={isExpired ? 'opacity-50' : ''}>
                    <TableCell>{typeBadge(n.type)}</TableCell>
                    <TableCell className="font-medium max-w-[160px] truncate">{n.title}</TableCell>
                    <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">{n.message}</TableCell>
                    <TableCell className="text-sm">
                      {n.target_user_id ? (
                        <span className="text-xs">{targetUser?.email || n.target_user_id.slice(0, 8)}</span>
                      ) : (
                        <Badge variant="secondary" className="text-xs">Todos</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {isExpired ? (
                        <span className="text-destructive">Expirada</span>
                      ) : n.expires_at ? (
                        formatDistanceToNow(new Date(n.expires_at), { addSuffix: true, locale: pt })
                      ) : (
                        'Nunca'
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(n.created_at), { addSuffix: true, locale: pt })}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteTarget(n.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Create notification dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Send className="h-4 w-4" /> Nova Notificação</DialogTitle>
            <DialogDescription>Envie uma notificação para todos ou para um utilizador específico.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Título</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Manutenção programada" />
            </div>
            <div className="space-y-2">
              <Label>Mensagem</Label>
              <Input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Descrição da notificação..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tipo</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">ℹ️ Informação</SelectItem>
                    <SelectItem value="warning">⚠️ Aviso</SelectItem>
                    <SelectItem value="success">✅ Sucesso</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Expiração</Label>
                <Select value={expiresIn} onValueChange={setExpiresIn}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="never">Nunca</SelectItem>
                    <SelectItem value="1d">1 dia</SelectItem>
                    <SelectItem value="7d">7 dias</SelectItem>
                    <SelectItem value="30d">30 dias</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Destinatário</Label>
              <Select value={targetUserId} onValueChange={setTargetUserId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os utilizadores</SelectItem>
                  {authUsers?.map((u) => (
                    <SelectItem key={u.id} value={u.id}>{u.email}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancelar</Button>
            <Button onClick={handleCreate} disabled={!title.trim() || !message.trim() || createNotification.isPending} className="gap-2">
              {createNotification.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Enviar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar notificação?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação é irreversível.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
