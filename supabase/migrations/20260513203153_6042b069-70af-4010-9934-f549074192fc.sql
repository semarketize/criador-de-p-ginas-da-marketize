-- 🔒 V-3: limitar tamanho dos payloads de form_submissions (defesa contra enchente via REST anónimo)
ALTER TABLE public.form_submissions
  ADD CONSTRAINT form_submissions_data_size_chk
  CHECK (octet_length(data::text) <= 32768);

ALTER TABLE public.form_submissions
  ADD CONSTRAINT form_submissions_referrer_size_chk
  CHECK (referrer IS NULL OR length(referrer) <= 500);

-- 🔒 V-4: limitar tamanho dos campos de page_views
ALTER TABLE public.page_views
  ADD CONSTRAINT page_views_referrer_size_chk
  CHECK (referrer IS NULL OR length(referrer) <= 500);

ALTER TABLE public.page_views
  ADD CONSTRAINT page_views_country_size_chk
  CHECK (country IS NULL OR length(country) <= 4);