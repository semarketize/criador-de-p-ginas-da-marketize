import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface CustomDomain {
  id: string;
  user_id: string;
  domain: string;
  record_type: string;
  status: string;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
  page_id: string | null;
}


export function useDomains() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['custom-domains', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('custom_domains' as any)
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as CustomDomain[];
    },
    enabled: !!user,
  });
}

export function useSaveDomain() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async ({ domain, recordType }: { domain: string; recordType: string }) => {
      const { data, error } = await supabase
        .from('custom_domains' as any)
        .upsert(
          { domain, record_type: recordType, user_id: user!.id, status: 'pending' } as any,
          { onConflict: 'domain' }
        )
        .select()
        .single();
      if (error) throw error;
      return data as unknown as CustomDomain;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['custom-domains'] });
      toast.success('Domínio guardado!');
    },
    onError: (err: any) => {
      if (err?.message?.includes('duplicate')) {
        toast.error('Este domínio já está registado.');
      } else {
        toast.error('Erro ao guardar domínio: ' + err.message);
      }
    },
  });
}

export function useDeleteDomain() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('custom_domains' as any)
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['custom-domains'] });
      toast.success('Domínio removido.');
    },
    onError: (err: any) => {
      toast.error('Erro ao remover: ' + err.message);
    },
  });
}

export function useUpdateDomainPage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, pageId }: { id: string; pageId: string | null }) => {
      const { error } = await supabase
        .from('custom_domains' as any)
        .update({ page_id: pageId } as any)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['custom-domains'] });
      toast.success('Página raiz atualizada!');
    },
    onError: (err: any) => {
      toast.error('Erro ao atualizar página: ' + err.message);
    },
  });
}

export function useVerifyDomain() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, domain, recordType }: { id: string; domain: string; recordType: string }) => {
      const type = recordType === 'subdomain' ? 'CNAME' : 'A';
      const { data, error } = await supabase.functions.invoke('verify-dns', {
        body: { domain, type },
      });
      if (error) throw error;

      let newStatus: string;
      if (data.status === 'active') {
        newStatus = 'active';
      } else if (data.status === 'origin_unreachable') {
        newStatus = 'origin_unreachable';
      } else if (data.status === 'dns_ok') {
        newStatus = 'dns_ok';
      } else {
        newStatus = 'error';
      }
      const updates: any = { status: newStatus };
      if (newStatus === 'active') updates.verified_at = new Date().toISOString();

      const { error: updateErr } = await supabase
        .from('custom_domains' as any)
        .update(updates)
        .eq('id', id);
      if (updateErr) throw updateErr;

      return { ...data, dbStatus: newStatus };
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['custom-domains'] });
      if (data.dbStatus === 'active') {
        toast.success('DNS verificado e domínio acessível!');
      } else if (data.dbStatus === 'origin_unreachable') {
        toast.warning(`DNS correto, mas o servidor de origem não está a responder (erro ${data.httpStatusCode || '522'}). Verifique a configuração do proxy.`);
      } else if (data.dbStatus === 'dns_ok') {
        toast.warning('DNS configurado corretamente! O domínio pode demorar alguns minutos a ficar totalmente acessível.');
      } else {
        toast.error('DNS ainda não está configurado corretamente.');
      }
    },
    onError: (err: any) => {
      toast.error('Erro na verificação: ' + err.message);
    },
  });
}
