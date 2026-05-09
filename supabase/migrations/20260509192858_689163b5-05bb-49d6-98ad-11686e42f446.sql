
-- 1) Revoke EXECUTE on SECURITY DEFINER functions that should not be public
REVOKE EXECUTE ON FUNCTION public.check_and_increment_rate_limit(uuid, text, integer, integer) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;

-- 2) Add restrictive SELECT policy on rate_limits so future broad policies are less likely;
--    only the owning user can read their own rate-limit state.
CREATE POLICY "Users can view own rate limits"
  ON public.rate_limits
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 3) Tighten storage: drop the broad SELECT policy that allows listing all files
--    in the public 'page-assets' bucket. Files remain accessible via public CDN URLs.
DROP POLICY IF EXISTS "Anyone can view page assets" ON storage.objects;
