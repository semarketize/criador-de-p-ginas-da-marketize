import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { usePages, useDeletePage, useDuplicatePage, useUpdatePage } from '@/hooks/usePages';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Plus, MoreHorizontal, Copy, Trash2, ExternalLink, LogOut, FileText, Loader2, Settings, Pencil } from 'lucide-react';
import { Page } from '@/types/editor';
import { NewPageDialog } from '@/components/editor/NewPageDialog';
import { formatDistanceToNow } from 'date-fns';
import { pt } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const SLUG_REGEX = /^[a-z0-9-]+$/;

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const { data: pages, isLoading } = usePages();
  const deletePage = useDeletePage();
  const duplicatePage = useDuplicatePage();
  const updatePage = useUpdatePage();
  const navigate = useNavigate();
  const [newPageOpen, setNewPageOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<{ id: string; slug: string } | null>(null);
  const [slugInput, setSlugInput] = useState('');
  const [slugError, setSlugError] = useState('');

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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-6 h-14">
          <h1 className="font-display text-lg font-bold tracking-tight text-foreground">
            Construtor de Sites da Marketize
          </h1>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground hidden sm:block">{user?.email}</span>
            <Button variant="ghost" size="icon" onClick={() => navigate('/settings')} title="Definições">
              <Settings className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={signOut} title="Sair">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">As suas páginas</h2>
            <p className="text-sm text-muted-foreground mt-1">Crie e gira as suas landing pages</p>
          </div>
          <Button onClick={() => setNewPageOpen(true)} className="gap-2" style={{ borderRadius: 'var(--pf-radius-ui)' }}>
            <Plus className="h-4 w-4" />
            Nova Página
          </Button>
        </div>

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
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pages.map((page: Page, i: number) => (
              <motion.div key={page.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card
                  className="group cursor-pointer hover:shadow-[var(--pf-shadow-md)] transition-all duration-200 border-border/50"
                  style={{ borderRadius: 'var(--pf-radius-card)' }}
                  onClick={() => navigate(`/editor/${page.id}`)}
                >
                  <CardContent className="p-4">
                    <div className="aspect-[16/10] rounded-lg bg-muted mb-3 flex items-center justify-center overflow-hidden">
                      <div className="text-xs text-muted-foreground flex flex-col items-center gap-1">
                        <FileText className="h-5 w-5" />
                        <span>{page.content.length} secções</span>
                      </div>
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
                          <DropdownMenuItem onClick={() => duplicatePage.mutate(page)}>
                            <Copy className="h-4 w-4 mr-2" />
                            Duplicar
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => deletePage.mutate(page.id)}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <NewPageDialog open={newPageOpen} onOpenChange={setNewPageOpen} />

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
    </div>
  );
}
