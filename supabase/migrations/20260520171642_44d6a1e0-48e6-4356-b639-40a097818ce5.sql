-- Hide sensitive key_hash column from API clients while keeping owner access for inserts/updates
REVOKE SELECT (key_hash) ON public.external_api_keys FROM anon, authenticated;