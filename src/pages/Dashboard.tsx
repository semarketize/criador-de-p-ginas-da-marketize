import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { usePages, useDeletePage, useDuplicatePage, useUpdatePage } from '@/hooks/usePages';
import { usePageViewStats } from '@/hooks/usePageViews';
import { useAllSubmissions } from '@/hooks/useFormSubmissions';
import { useIsSuperAdmin } from '@/hooks/useAdminRole';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, MoreHorizontal, Copy, Trash2, ExternalLink, LogOut, FileText, Loader2, Settings, Pencil, Search, Eye, Mail, Inbox, Shield, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import { Page } from '@/types/editor';
import { NewPageDialog } from '@/components/editor/NewPageDialog';
import { formatDistanceToNow } from 'date-fns';
import { pt } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { NotificationBell } from '@/components/NotificationBell';
import { PageHead } from '@/components/PageHead';

const SLUG_REGEX = /^[a-z0-9-]+$/;

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const { data: pages, isLoading } = usePages();
  const { data: viewStats } = usePageViewStats();
  const { data: submissions } = useAllSubmissions();
  const { data: isSuperAdmin } = useIsSuperAdmin();
  const deletePage = useDeletePage();
  const duplicatePage = useDuplicatePage();
  const updatePage = useUpdatePage();
  const navigate = useNavigate();
  const [newPageOpen, setNewPageOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<{ id: string; slug: string } | null>(null);
  const [slugInput, setSlugInput] = useState('');
  const [slugError, setSlugError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const openSlugEditor = (page: Page, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSlug({ id: page.id, slug: page.slug });
    setSlugInput(page.slug);
    setSlugError('');
  };

  const handleSaveSlug = () => {
    const trimmed = slugInput.trim();
    if (!trimmed) { setSlugError('O slug não pode estar vazio'); return; }
    if (!SLUG_REGEX.test(trimmed)) { setSlugError('Apenas letras minúsculas, números e hífens'); return; }
    if (trimmed === editingSlug?.slug) { setEditingSlug(null); return; }

    updatePage.mutate(
      { id: editingSlug!.id, slug: trimmed },
      {
        onSuccess: () => { toast.success('Slug atualizado!'); setEditingSlug(null); },
        onError: (err) => {
          if (err.message?.includes('duplicate') || err.message?.includes('unique')) {
            setSlugError('Este slug já está em uso. Escolha outro.');
          } else {
            toast.error('Erro ao atualizar slug: ' + err.message);
          }
        },
      }
    );
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      deletePage.mutate(deleteTarget);
      setDeleteTarget(null);
    }
  };

  const queryClient = useQueryClient();
  const handleRegenerateThumbnail = async (pageId: string) => {
    const t = toast.loading('A capturar miniatura...');
    try {
      const { data, error } = await supabase.functions.invoke('regenerate-thumbnail', {
        body: { page_id: pageId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      await queryClient.invalidateQueries({ queryKey: ['pages'] });
      toast.success('Miniatura atualizada!', { id: t });
    } catch (err: any) {
      toast.error('Erro ao atualizar miniatura: ' + (err.message || 'desconhecido'), { id: t });
    }
  };

  // Backfill automático: para páginas publicadas sem miniatura, dispara captura uma vez por sessão
  useEffect(() => {
    if (!pages?.length) return;
    pages.forEach((p) => {
      if (p.status !== 'published' || p.thumbnail_url) return;
      const key = `thumb_attempted_${p.id}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
      supabase.functions.invoke('regenerate-thumbnail', { body: { page_id: p.id } })
        .then(({ data, error }) => {
          if (error || data?.error) {
            console.warn('[thumbnail] backfill failed for', p.slug, error || data?.error);
            return;
          }
          queryClient.invalidateQueries({ queryKey: ['pages'] });
        });
    });
  }, [pages, queryClient]);

  const filteredPages = pages?.filter((page) => {
    const matchesSearch = !searchQuery || page.title.toLowerCase().includes(searchQuery.toLowerCase()) || page.slug.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || page.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const submissionCounts: Record<string, number> = {};
  submissions?.forEach(s => {
    submissionCounts[s.page_id] = (submissionCounts[s.page_id] || 0) + 1;
  });

  return (
    <div className="min-h-screen bg-background">
      <PageHead title="Dashboard" description="Gerir os seus projetos, páginas publicadas e estatísticas no Construtor de Sites da Marketize." path="/" noindex />
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-6 h-14">
          <h1 className="font-display text-lg font-bold tracking-tight text-foreground">
            Construtor de Sites da Marketize
          </h1>
          <div className="flex items-center gap-2">
            {isSuperAdmin && (
              <Button variant="outline" size="sm" className="gap-2 text-xs border-primary/30 text-primary hover:bg-primary/10" onClick={() => navigate('/admin')}>
                <Shield className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </Button>
            )}
            <Button variant="ghost" size="sm" className="gap-2 text-xs" onClick={() => navigate('/submissions')}>
              <Inbox className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Submissões</span>
              {submissions?.length ? (
                <span className="inline-flex items-center justify-center h-5 min-w-5 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold px-1">
                  {submissions.length}
                </span>
              ) : null}
            </Button>
            <span className="text-sm text-muted-foreground hidden sm:block">{user?.email}</span>
            <NotificationBell />
            <Button variant="ghost" size="icon" onClick={() => navigate('/settings')} title="Definições">
              <Settings className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={signOut} title="Sair">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">As suas páginas</h2>
            <p className="text-sm text-muted-foreground mt-1">Crie e gira as suas landing pages</p>
          </div>
          <Button onClick={() => setNewPageOpen(true)} className="gap-2" style={{ borderRadius: 'var(--pf-radius-ui)' }}>
            <Plus className="h-4 w-4" />
            Nova Página
          </Button>
        </div>

        {/* Search & Filter */}
        {pages && pages.length > 0 && (
          <div className="flex items-center gap-3 mb-6">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Pesquisar páginas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36 h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="draft">Rascunho</SelectItem>
                <SelectItem value="published">Publicadas</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : !pages?.length ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-muted mb-4">
              <FileText className="h-7 w-7 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-1">Nenhuma página criada</h3>
            <p className="text-sm text-muted-foreground mb-6">Comece criando a sua primeira landing page</p>
            <Button onClick={() => setNewPageOpen(true)} className="gap-2" style={{ borderRadius: 'var(--pf-radius-ui)' }}>
              <Plus className="h-4 w-4" />
              Criar Primeira Página
            </Button>
          </motion.div>
        ) : !filteredPages.length ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">Nenhuma página encontrada com esses filtros.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPages.map((page: Page, i: number) => {
              const stats = viewStats?.[page.id];
              const subCount = submissionCounts[page.id] || 0;
              return (
                <motion.div key={page.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <Card
                    className="group cursor-pointer hover:shadow-[var(--pf-shadow-md)] transition-all duration-200 border-border/50"
                    style={{ borderRadius: 'var(--pf-radius-card)' }}
                    onClick={() => navigate(`/editor/${page.id}`)}
                  >
                    <CardContent className="p-4">
                      {/* Thumbnail preview */}
                      <div className="aspect-[16/10] rounded-lg bg-muted mb-3 overflow-hidden relative">
                        {page.thumbnail_url ? (
                          <img
                            src={page.thumbnail_url}
                            alt={`Pré-visualização de ${page.title}`}
                            loading="lazy"
                            className="absolute inset-0 w-full h-full object-cover object-top"
                          />
                        ) : (
                          <div className="absolute inset-0 p-2 flex flex-col gap-1 pointer-events-none">
                            {page.content.slice(0, 4).map((section, idx) => (
                              <div
                                key={idx}
                                className="rounded bg-background/60 border border-border/30"
                                style={{ height: idx === 0 ? '40%' : '20%', flexShrink: 0 }}
                              >
                                <div className="px-2 py-1">
                                  <div className="h-1.5 w-12 bg-muted-foreground/20 rounded-full" />
                                  {idx === 0 && <div className="h-1 w-20 bg-muted-foreground/10 rounded-full mt-1" />}
                                </div>
                              </div>
                            ))}
                            {page.content.length === 0 && (
                              <div className="flex-1 flex items-center justify-center">
                                <FileText className="h-5 w-5 text-muted-foreground/40" />
                              </div>
                            )}
                          </div>
                        )}
                        <span className="absolute bottom-1.5 right-1.5 text-[10px] text-muted-foreground bg-background/80 rounded px-1.5 py-0.5">
                          {page.content.length} secções
                        </span>
                      </div>

                      <div className="flex items-start justify-between">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-medium text-sm text-foreground truncate">{page.title}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`inline-flex items-center text-[11px] font-medium px-1.5 py-0.5 rounded-full ${
                              page.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'
                            }`}>
                              {page.status === 'published' ? 'Publicada' : 'Rascunho'}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {formatDistanceToNow(new Date(page.updated_at), { addSuffix: true, locale: pt })}
                            </span>
                          </div>
                          {/* Stats row */}
                          <div className="flex items-center gap-3 mt-1.5">
                            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                              <Eye className="h-3 w-3" />
                              <span>{stats?.last30days || 0}</span>
                            </div>
                            {subCount > 0 && (
                              <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                <Mail className="h-3 w-3" />
                                <span>{subCount}</span>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            <a
                              href={`/p/${page.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-[11px] text-primary hover:underline inline-flex items-center gap-1"
                            >
                              {page.status === 'published' && <ExternalLink className="h-3 w-3" />}
                              /p/{page.slug}
                            </a>
                            <button
                              onClick={(e) => openSlugEditor(page, e)}
                              className="text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded"
                              title="Editar slug"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                            {page.status === 'published' && (
                              <DropdownMenuItem onClick={() => window.open(`/p/${page.slug}`, '_blank')}>
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Ver página
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onClick={() => navigate(`/submissions/${page.id}`)}>
                              <Mail className="h-4 w-4 mr-2" />
                              Submissões
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => duplicatePage.mutate(page)}>
                              <Copy className="h-4 w-4 mr-2" />
                              Duplicar
                            </DropdownMenuItem>
                            {page.status === 'published' && (
                              <DropdownMenuItem onClick={() => handleRegenerateThumbnail(page.id)}>
                                <ImageIcon className="h-4 w-4 mr-2" />
                                Atualizar miniatura
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => setDeleteTarget(page.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      <NewPageDialog open={newPageOpen} onOpenChange={setNewPageOpen} />

      {/* Slug editor dialog */}
      <Dialog open={!!editingSlug} onOpenChange={(open) => !open && setEditingSlug(null)}>
        <DialogContent className="sm:max-w-md" onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Editar slug da página</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>URL:</span>
              <span className="font-mono">/p/</span>
            </div>
            <Input
              value={slugInput}
              onChange={(e) => { setSlugInput(e.target.value.toLowerCase().replace(/\s/g, '-')); setSlugError(''); }}
              placeholder="meu-slug"
              className="font-mono"
              onKeyDown={(e) => e.key === 'Enter' && handleSaveSlug()}
            />
            {slugError && <p className="text-xs text-destructive">{slugError}</p>}
            <p className="text-xs text-muted-foreground">
              Apenas letras minúsculas, números e hífens. Ex: <span className="font-mono">minha-pagina-2025</span>
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingSlug(null)}>Cancelar</Button>
            <Button onClick={handleSaveSlug} disabled={updatePage.isPending}>
              {updatePage.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Guardar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar página?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação é irreversível. A página e todas as suas submissões serão permanentemente eliminadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
