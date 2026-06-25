import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Page, Section, PageTheme } from '@/types/editor';
import { nanoid } from 'nanoid';
import { toast } from 'sonner';

function parsePageRow(row: any): Page {
  return {
    ...row,
    content: (row.content || []) as Section[],
    theme: (row.theme || { palette: 'slate', fonts: 'modern' }) as PageTheme,
  };
}

export function usePages() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['pages', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pages')
        .select('*')
        .eq('user_id', user!.id)
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(parsePageRow);
    },
    enabled: !!user,
  });
}

export function usePage(id: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['page', id, user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pages')
        .select('*')
        .eq('id', id!)
        .eq('user_id', user!.id)
        .single();
      if (error) throw error;
      return parsePageRow(data);
    },
    enabled: !!id && !!user,
  });
}

export function usePublicPage(slug: string | undefined) {
  return useQuery({
    queryKey: ['public-page', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pages')
        .select('*')
        .eq('slug', slug!)
        .eq('status', 'published')
        .single();
      if (error) throw error;
      return parsePageRow(data);
    },
    enabled: !!slug,
  });
}

export function useCreatePage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ title, content, theme }: { title: string; content: Section[]; theme?: PageTheme }) => {
      const slug = nanoid(10);
      const { data, error } = await supabase
        .from('pages')
        .insert({
          user_id: user!.id,
          title,
          slug,
          content: content as any,
          theme: (theme || { palette: 'slate', fonts: 'modern' }) as any,
        })
        .select()
        .single();
      if (error) throw error;
      return parsePageRow(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pages'] });
    },
    onError: (err: Error) => {
      toast.error('Erro ao criar página: ' + err.message);
    },
  });
}

export function useUpdatePage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Page> & { id: string }) => {
      // Snapshot do status anterior para detectar despublicação
      const { data: prev } = await supabase
        .from('pages')
        .select('status, slug')
        .eq('id', id)
        .maybeSingle();

      const payload: any = {};
      if (updates.title !== undefined) payload.title = updates.title;
      if (updates.slug !== undefined) payload.slug = updates.slug;
      if (updates.content !== undefined) payload.content = updates.content;
      if (updates.theme !== undefined) payload.theme = updates.theme;
      if (updates.status !== undefined) {
        payload.status = updates.status;
        if (updates.status === 'published') payload.published_at = new Date().toISOString();
      }

      const { data, error } = await supabase
        .from('pages')
        .update(payload)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;

      // Trigger static HTML generation on publish
      if (updates.status === 'published' || (updates.content !== undefined && payload.status === undefined)) {
        const pageData = parsePageRow(data);
        if (pageData.status === 'published') {
          supabase.functions.invoke('generate-static-html', {
            body: { page_id: id },
          }).then(res => {
            if (res.error) console.error('[static-html] Generation failed:', res.error);
            else console.log('[static-html] Generated successfully');
          }).catch(err => console.error('[static-html] Error:', err));
        }
      }

      // 🔒 Despublicação → remove HTML estático e thumbnail do bucket público
      if (
        updates.status !== undefined &&
        updates.status !== 'published' &&
        prev?.status === 'published'
      ) {
        supabase.functions.invoke('cleanup-page-assets', {
          body: { page_id: id, slug: prev.slug },
        }).then(res => {
          if (res.error) console.error('[cleanup-page-assets] failed:', res.error);
        }).catch(err => console.error('[cleanup-page-assets] error:', err));
      }

      return parsePageRow(data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['pages'] });
      queryClient.invalidateQueries({ queryKey: ['page', data.id] });
    },
    onError: (err: Error) => {
      toast.error('Erro ao guardar: ' + err.message);
    },
  });
}

export function useDeletePage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      // Vai buscar o slug antes de apagar — necessário para limpar ficheiros estáticos
      const { data: pageRow } = await supabase
        .from('pages')
        .select('slug')
        .eq('id', id)
        .maybeSingle();

      const { error } = await supabase.from('pages').delete().eq('id', id);
      if (error) throw error;

      // 🔒 Remove HTML estático + thumbnail do bucket público (ON DELETE CASCADE
      // só afecta linhas DB, não objectos do Storage)
      supabase.functions.invoke('cleanup-page-assets', {
        body: { page_id: id, slug: pageRow?.slug ?? null },
      }).then(res => {
        if (res.error) console.error('[cleanup-page-assets] failed:', res.error);
      }).catch(err => console.error('[cleanup-page-assets] error:', err));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pages'] });
      toast.success('Página eliminada.');
    },
    onError: (err: Error) => {
      toast.error('Erro ao eliminar: ' + err.message);
    },
  });
}

export function useDuplicatePage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (page: Page) => {
      const slug = nanoid(10);
      const { data, error } = await supabase
        .from('pages')
        .insert({
          user_id: user!.id,
          title: page.title + ' (cópia)',
          slug,
          content: page.content as any,
          theme: page.theme as any,
        })
        .select()
        .single();
      if (error) throw error;
      return parsePageRow(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pages'] });
      toast.success('Página duplicada.');
    },
  });
}
