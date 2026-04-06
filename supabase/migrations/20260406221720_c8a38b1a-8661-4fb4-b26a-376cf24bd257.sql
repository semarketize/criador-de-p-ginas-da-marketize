
-- Super admins can update any profile
CREATE POLICY "Super admins can update any profile"
ON public.profiles FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'))
WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

-- Super admins can delete any submission
CREATE POLICY "Super admins can delete any submission"
ON public.form_submissions FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'));

-- Super admins can update any page
CREATE POLICY "Super admins can update any page"
ON public.pages FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'super_admin'))
WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
