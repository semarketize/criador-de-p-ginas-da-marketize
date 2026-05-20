import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  target_user_id: string | null;
  created_by: string;
  expires_at: string | null;
  created_at: string;
}

export interface NotificationRead {
  id: string;
  user_id: string;
  notification_id: string;
  read_at: string;
}

export function useNotifications() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['notifications', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .or(`target_user_id.is.null,target_user_id.eq.${user!.id}`)
        .order('created_at', { ascending: false });
      if (error) throw error;
      // Filter expired notifications client-side
      const now = new Date();
      return (data as unknown as Notification[]).filter(
        (n) => !n.expires_at || new Date(n.expires_at) > now
      );
    },
    refetchInterval: 60000, // refresh every minute
  });
}

export function useNotificationReads() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['notification-reads', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notification_reads')
        .select('*')
        .eq('user_id', user!.id);
      if (error) throw error;
      return data as unknown as NotificationRead[];
    },
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (notificationId: string) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('notification_reads')
        .insert({ user_id: user.id, notification_id: notificationId } as any);
      if (error && !error.message?.includes('duplicate')) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notification-reads'] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (notificationIds: string[]) => {
      if (!user || notificationIds.length === 0) return;
      const rows = notificationIds.map((nid) => ({
        user_id: user.id,
        notification_id: nid,
      }));
      const { error } = await supabase
        .from('notification_reads')
        .upsert(rows as any, { onConflict: 'user_id,notification_id' });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notification-reads'] });
    },
  });
}

export function useUnreadCount() {
  const { data: notifications } = useNotifications();
  const { data: reads } = useNotificationReads();
  const readIds = new Set(reads?.map((r) => r.notification_id) || []);
  return (notifications || []).filter((n) => !readIds.has(n.id)).length;
}

// ── Admin hooks ──

export function useAdminNotifications() {
  return useQuery({
    queryKey: ['admin-notifications'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as unknown as Notification[];
    },
  });
}

export function useCreateNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      title: string;
      message: string;
      type: string;
      target_user_id?: string | null;
      expires_at?: string | null;
      created_by: string;
    }) => {
      const { error } = await supabase
        .from('notifications')
        .insert(params as any);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-notifications'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useDeleteNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-notifications'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
