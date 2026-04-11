

## Current RLS Status

All 8 public tables already have RLS enabled. The issues found are about **policy quality**, not missing RLS.

## Issues Found and Fixes

### 1. CRITICAL: `custom_domains` — Anonymous SELECT exposes all records

**Problem**: Policy "Public can read domains by domain name" uses `USING (true)` for `anon` role, exposing all domain records (including `user_id`) to unauthenticated users.

**Impact**: Anyone can list all custom domains and their owners.

**Fix**: Replace with a scoped policy. The `serve-page` edge function uses `SUPABASE_SERVICE_ROLE_KEY` so it bypasses RLS — the anon SELECT is not needed at all. Drop it.

```sql
DROP POLICY "Public can read domains by domain name" ON custom_domains;
```

### 2. CRITICAL: Storage — Duplicate INSERT policy allows cross-user uploads

**Problem**: Two INSERT policies on `storage.objects`:
- "Authenticated users can upload to page-assets" → `WITH CHECK (bucket_id = 'page-assets')` — **no path restriction**
- "Authenticated users can upload page assets" → `WITH CHECK (bucket_id = 'page-assets' AND auth.uid() IS NOT NULL)` — also **no folder scoping**

Neither enforces folder ownership. Any user can upload to any other user's folder.

**Fix**: Drop both permissive policies, create one that enforces folder ownership:

```sql
DROP POLICY "Authenticated users can upload to page-assets" ON storage.objects;
DROP POLICY "Authenticated users can upload page assets" ON storage.objects;
CREATE POLICY "Users can upload to own folder in page-assets"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'page-assets' AND (storage.foldername(name))[1] = auth.uid()::text);
```

### 3. Storage — Duplicate SELECT and DELETE policies (cleanup)

There are duplicate SELECT and DELETE policies. Drop the redundant ones:

```sql
DROP POLICY "Anyone can view page-assets" ON storage.objects;        -- keep "Anyone can view page assets"
DROP POLICY "Users can delete their own uploads in page-assets" ON storage.objects; -- keep "Users can delete their own page assets"
DROP POLICY "Authenticated users can update their uploads in page-assets" ON storage.objects; -- keep "Users can update their own page assets"
```

### 4. WARN: `form_submissions` — INSERT `WITH CHECK (true)`

**Problem**: Anyone (anon/authenticated) can insert form submissions with no validation.

**Assessment**: This is **intentional** — public visitors submit contact forms on published pages. The `submit-form` edge function validates `page_id` exists and is published, and uses the service role key. However, direct anon access via the client could bypass that validation.

**Fix**: Restrict INSERT to only allow submissions for published pages:

```sql
DROP POLICY "Anyone can submit forms" ON form_submissions;
CREATE POLICY "Anyone can submit forms for published pages"
  ON form_submissions FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM pages WHERE pages.id = form_submissions.page_id AND pages.status = 'published')
  );
```

### 5. WARN: `page_views` — INSERT `WITH CHECK (true)`

**Same pattern**: Public tracking. Apply the same published-page restriction:

```sql
DROP POLICY "Anyone can track page views" ON page_views;
CREATE POLICY "Anyone can track views for published pages"
  ON page_views FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM pages WHERE pages.id = page_views.page_id AND pages.status = 'published')
  );
```

### 6. Enable Leaked Password Protection

Turn on HIBP password checking to prevent users from signing up with compromised passwords.

### 7. No code changes needed

All application code already works through these policies. The fixes only tighten security without breaking any existing functionality:
- Edge functions use `SERVICE_ROLE_KEY` (bypasses RLS)
- Client-side queries already scope by `user_id` or `page owner`
- Admin panel uses `has_role()` checks which remain untouched

## Summary of Changes

| Table/Resource | Issue | Action |
|---|---|---|
| `custom_domains` | Anon can read all rows | Drop anon SELECT policy |
| `storage.objects` | Duplicate INSERT, no folder scoping | Consolidate to 1 policy with folder ownership |
| `storage.objects` | Duplicate SELECT/DELETE/UPDATE | Remove duplicates |
| `form_submissions` | INSERT allows any page_id | Restrict to published pages |
| `page_views` | INSERT allows any page_id | Restrict to published pages |
| Auth config | Leaked password protection off | Enable HIBP check |

## Files to modify
- **1 migration file** with all SQL changes above
- **No application code changes** — everything continues working as-is

