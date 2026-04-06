
-- Super admins can see all pages
CREATE POLICY "Super admins can view all pages"
ON public.pages FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'));

-- Super admins can delete any page
CREATE POLICY "Super admins can delete any page"
ON public.pages FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'));

-- Super admins can see all profiles
CREATE POLICY "Super admins can view all profiles"
ON public.profiles FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'));

-- Super admins can see all submissions
CREATE POLICY "Super admins can view all submissions"
ON public.form_submissions FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'));

-- Super admins can see all page views
CREATE POLICY "Super admins can view all page views"
ON public.page_views FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'));
