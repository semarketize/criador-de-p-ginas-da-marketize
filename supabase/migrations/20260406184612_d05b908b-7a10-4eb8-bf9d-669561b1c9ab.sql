ALTER TABLE public.custom_domains ADD COLUMN page_id UUID REFERENCES public.pages(id) ON DELETE SET NULL;

-- Allow public (anonymous) read of custom_domains for serve-page edge function
CREATE POLICY "Public can read domains by domain name"
ON public.custom_domains
FOR SELECT
TO anon
USING (true);

-- Allow public read of published pages for serve-page
-- (already exists: "Anyone can view published pages")