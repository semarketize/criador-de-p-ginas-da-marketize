
-- 1. Drop anonymous SELECT on custom_domains
DROP POLICY IF EXISTS "Public can read domains by domain name" ON custom_domains;

-- 2. Fix storage INSERT policies - enforce folder ownership
DROP POLICY IF EXISTS "Authenticated users can upload to page-assets" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload page assets" ON storage.objects;
CREATE POLICY "Users can upload to own folder in page-assets"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'page-assets' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 3. Remove duplicate storage SELECT/DELETE/UPDATE policies
DROP POLICY IF EXISTS "Anyone can view page-assets" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own uploads in page-assets" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update their uploads in page-assets" ON storage.objects;

-- 4. Restrict form_submissions INSERT to published pages only
DROP POLICY IF EXISTS "Anyone can submit forms" ON form_submissions;
CREATE POLICY "Anyone can submit forms for published pages"
  ON form_submissions FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM pages WHERE pages.id = form_submissions.page_id AND pages.status = 'published')
  );

-- 5. Restrict page_views INSERT to published pages only
DROP POLICY IF EXISTS "Anyone can track page views" ON page_views;
CREATE POLICY "Anyone can track views for published pages"
  ON page_views FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM pages WHERE pages.id = page_views.page_id AND pages.status = 'published')
  );
