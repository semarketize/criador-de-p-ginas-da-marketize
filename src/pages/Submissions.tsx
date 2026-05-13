import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePages } from '@/hooks/usePages';
import { useAllSubmissions, useDeleteSubmission, FormSubmission } from '@/hooks/useFormSubmissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Loader2, Inbox, Trash2, Mail } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { pt } from 'date-fns/locale';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { PageHead } from '@/components/PageHead';

export default function Submissions() {
  const { pageId } = useParams();
  const navigate = useNavigate();
  const { data: pages } = usePages();
  const { data: submissions, isLoading } = useAllSubmissions();
  const deleteSubmission = useDeleteSubmission();
  const [filterPage, setFilterPage] = useState<string>(pageId || 'all');

  const filtered = submissions?.filter(s =>
    filterPage === 'all' ? true : s.page_id === filterPage
  ) || [];

  const getPageTitle = (pid: string) =>
    pages?.find(p => p.id === pid)?.title || 'Página desconhecida';

  return (
    <div className="min-h-screen bg-background">
      <PageHead title="Submissões" description="Consultar e gerir submissões de formulários das suas páginas publicadas." path="/submissions" noindex />
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-4xl flex items-center gap-3 px-6 h-14">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" />
            <h1 className="font-display text-lg font-bold tracking-tight text-foreground">Submissões</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8">
        <div className="flex items-center gap-4 mb-6">
          <Select value={filterPage} onValueChange={setFilterPage}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Filtrar por página" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as páginas</SelectItem>
              {pages?.map(p => (
                <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-sm text-muted-foreground">{filtered.length} submissões</span>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : !filtered.length ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-muted mb-4">
              <Inbox className="h-7 w-7 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-1">Sem submissões</h3>
            <p className="text-sm text-muted-foreground">As submissões dos formulários de contacto aparecerão aqui.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((sub) => (
              <Card key={sub.id} className="border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground mb-2">
                        {getPageTitle(sub.page_id)} · {formatDistanceToNow(new Date(sub.created_at), { addSuffix: true, locale: pt })}
                      </p>
                      <div className="space-y-1">
                        {Object.entries(sub.data).map(([key, value]) => (
                          <div key={key} className="text-sm">
                            <span className="font-medium text-foreground">{key}: </span>
                            <span className="text-muted-foreground">{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Eliminar submissão?</AlertDialogTitle>
                          <AlertDialogDescription>Esta ação não pode ser revertida.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteSubmission.mutate(sub.id)}>Eliminar</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
