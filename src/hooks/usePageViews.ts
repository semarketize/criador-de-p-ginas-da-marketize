import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface PageViewStats {
  page_id: string;
  total: number;
  last7days: number;
  last30days: number;
}

export function usePageViewStats() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['page-view-stats', user?.id],
    queryFn: async () => {
      const now = new Date();
      const d7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const d30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

      const { data: all, error } = await supabase
        .from('page_views')
        .select('page_id, created_at, pages!inner(user_id)')
        .eq('pages.user_id', user!.id);

      if (error) throw error;

      const stats: Record<string, PageViewStats> = {};
      for (const row of (all || []) as any[]) {
        if (!stats[row.page_id]) {
          stats[row.page_id] = { page_id: row.page_id, total: 0, last7days: 0, last30days: 0 };
        }
        stats[row.page_id].total++;
        if (row.created_at >= d7) stats[row.page_id].last7days++;
        if (row.created_at >= d30) stats[row.page_id].last30days++;
      }

      return stats;
    },
    enabled: !!user,
    staleTime: 60_000,
  });
}
