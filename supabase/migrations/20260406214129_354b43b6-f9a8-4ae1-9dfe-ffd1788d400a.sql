
-- Form submissions table
CREATE TABLE public.form_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  referrer TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.form_submissions ENABLE ROW LEVEL SECURITY;

-- Page owners can view submissions for their pages
CREATE POLICY "Page owners can view submissions"
  ON public.form_submissions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.pages
      WHERE pages.id = form_submissions.page_id
      AND pages.user_id = auth.uid()
    )
  );

-- Anyone can insert submissions (public forms)
CREATE POLICY "Anyone can submit forms"
  ON public.form_submissions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Page owners can delete submissions
CREATE POLICY "Page owners can delete submissions"
  ON public.form_submissions
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.pages
      WHERE pages.id = form_submissions.page_id
      AND pages.user_id = auth.uid()
    )
  );

-- Page views table
CREATE TABLE public.page_views (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  referrer TEXT,
  country TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

-- Page owners can view analytics
CREATE POLICY "Page owners can view page views"
  ON public.page_views
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.pages
      WHERE pages.id = page_views.page_id
      AND pages.user_id = auth.uid()
    )
  );

-- Anyone can insert page views (tracking)
CREATE POLICY "Anyone can track page views"
  ON public.page_views
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
