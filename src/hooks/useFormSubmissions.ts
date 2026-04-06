import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface FormSubmission {
  id: string;
  page_id: string;
  data: Record<string, any>;
  referrer: string | null;
  created_at: string;
}

export function useFormSubmissions(pageId?: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['form-submissions', pageId],
    queryFn: async () => {
      let query = supabase
        .from('form_submissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (pageId) {
        query = query.eq('page_id', pageId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as FormSubmission[];
    },
    enabled: !!user,
  });
}

export function useAllSubmissions() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['all-form-submissions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('form_submissions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return (data || []) as FormSubmission[];
    },
    enabled: !!user,
  });
}

export function useDeleteSubmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('form_submissions').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['form-submissions'] });
      queryClient.invalidateQueries({ queryKey: ['all-form-submissions'] });
      toast.success('Submissão eliminada.');
    },
  });
}
