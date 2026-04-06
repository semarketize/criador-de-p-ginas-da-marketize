import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// ── Data queries ──

export function useAdminPages() {
  return useQuery({
    queryKey: ['admin-pages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pages')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAdminProfiles() {
  return useQuery({
    queryKey: ['admin-profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAdminSubmissions() {
  return useQuery({
    queryKey: ['admin-submissions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('form_submissions')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAdminPageViews() {
  return useQuery({
    queryKey: ['admin-page-views'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('page_views')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAdminRoles() {
  return useQuery({
    queryKey: ['admin-roles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_roles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAdminDomains() {
  return useQuery({
    queryKey: ['admin-domains'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('custom_domains')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

// ── Auth users (via edge function) ──

async function adminUserCall(action: string, body: Record<string, any> = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');
  
  const res = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-users`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ action, ...body }),
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unknown error');
  return data;
}

export interface AuthUser {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
  email_confirmed_at: string | null;
  banned: boolean;
  banned_until: string | null;
  user_metadata: { full_name?: string };
}

export function useAdminAuthUsers() {
  return useQuery({
    queryKey: ['admin-auth-users'],
    queryFn: async () => {
      const data = await adminUserCall('list_users');
      return data.users as AuthUser[];
    },
  });
}

export function useAdminCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { email: string; password: string; full_name?: string }) => {
      return adminUserCall('create_user', params);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-auth-users'] });
      qc.invalidateQueries({ queryKey: ['admin-profiles'] });
    },
  });
}

export function useAdminDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      return adminUserCall('delete_user', { user_id: userId });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-auth-users'] });
      qc.invalidateQueries({ queryKey: ['admin-profiles'] });
      qc.invalidateQueries({ queryKey: ['admin-pages'] });
    },
  });
}

export function useAdminBanUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, ban }: { userId: string; ban: boolean }) => {
      return adminUserCall('ban_user', { user_id: userId, ban });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-auth-users'] }),
  });
}

export function useAdminUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { user_id: string; email?: string; password?: string; full_name?: string }) => {
      return adminUserCall('update_user', params);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-auth-users'] });
      qc.invalidateQueries({ queryKey: ['admin-profiles'] });
    },
  });
}

// ── Mutations ──

export function useAddRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const { error } = await supabase
        .from('user_roles')
        .insert({ user_id: userId, role } as any);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-roles'] }),
  });
}

export function useRemoveRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (roleId: string) => {
      const { error } = await supabase.from('user_roles').delete().eq('id', roleId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-roles'] }),
  });
}

export function useAdminDeletePage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (pageId: string) => {
      const { error } = await supabase.from('pages').delete().eq('id', pageId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-pages'] }),
  });
}

export function useAdminDeleteSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (subId: string) => {
      const { error } = await supabase.from('form_submissions').delete().eq('id', subId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-submissions'] }),
  });
}

export function useAdminUpdatePageStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ pageId, status }: { pageId: string; status: string }) => {
      const updates: any = { status };
      if (status === 'published') updates.published_at = new Date().toISOString();
      else updates.published_at = null;
      const { error } = await supabase.from('pages').update(updates).eq('id', pageId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-pages'] }),
  });
}
