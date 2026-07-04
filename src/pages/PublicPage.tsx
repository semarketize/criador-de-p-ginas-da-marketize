import { useParams } from 'react-router-dom';
import { usePublicPage } from '@/hooks/usePages';
import { SectionRenderer } from '@/components/editor/SectionRenderer';
import { getThemeCSSVars } from '@/components/editor/ThemeSelector';
import { Loader2 } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { PublicPageProvider } from '@/contexts/PublicPageContext';


function trackPageView(pageId: string) {
  const key = `pv_${pageId}_${new Date().toISOString().slice(0, 13)}`;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, '1');

  const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/track-view`;
  const body = JSON.stringify({ page_id: pageId, referrer: document.referrer || null });

  if (navigator.sendBeacon) {
    navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
  } else {
    fetch(url, { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {});
  }
}

const SAFE_ID = /^[a-zA-Z0-9\-_]+$/;

function injectScript(id: string, code: string): HTMLScriptElement {
  const el = document.createElement('script');
  el.id = id;
  el.textContent = code;
  document.head.appendChild(el);
  return el;
}

function injectExternalScript(id: string, src: string): HTMLScriptElement {
  const el = document.createElement('script');
  el.id = id;
  el.async = true;
  el.src = src;
  document.head.appendChild(el);
  return el;
}

export default function PublicPage() {
  const { slug } = useParams<{ slug: string }>();
  const [staticChecked, setStaticChecked] = useState(false);
  const [staticFound, setStaticFound] = useState(false);
  const wroteRef = useRef(false);

  useEffect(() => {
    if (!slug || wroteRef.current) return;

    let cancelled = false;

    (async () => {
      // Fetch page metadata to get id + updated_at for cache-busting and view tracking
      const { data: pageMeta } = await supabase
        .from('pages')
        .select('id, updated_at')
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();

      if (cancelled) return;

      if (pageMeta?.id) {
        trackPageView(pageMeta.id);
      }

      const { data: urlData } = supabase.storage
        .from('page-assets')
        .getPublicUrl(`static/slug-${slug}.html`);

      if (!urlData?.publicUrl) {
        if (!cancelled) setStaticChecked(true);
        return;
      }

      // Cache-buster: version by updated_at so republished HTML always wins
      const version = pageMeta?.updated_at
        ? encodeURIComponent(pageMeta.updated_at)
        : Date.now().toString();
      const versionedUrl = `${urlData.publicUrl}?v=${version}`;

      try {
        const res = await fetch(versionedUrl, { cache: 'no-store' });
        if (!res.ok) throw new Error('not found');
        const html = await res.text();
        if (cancelled || wroteRef.current) return;

        // Replace the entire document with the static HTML so:
        // - the browser URL bar updates as the visitor scrolls
        // - position: sticky navbars stick to the viewport
        // - <title>/<meta>/og:*/twitter:* tags take effect natively
        // - anchor links and mobile viewport chrome behave normally
        wroteRef.current = true;
        setStaticFound(true);
        document.open();
        document.write(html);
        document.close();
      } catch {
        if (!cancelled) setStaticChecked(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Once we've called document.write, React's tree is gone. Return null to be safe.
  if (staticFound) return null;

  if (!staticChecked) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return <PublicPageSPA slug={slug} />;
}

function PublicPageSPA({ slug }: { slug: string | undefined }) {
  const { data: page, isLoading, error } = usePublicPage(slug);

  useEffect(() => {
    if (!page) return;
    const seo = page.theme?.seo;
    if (seo?.metaTitle) document.title = seo.metaTitle;
    else document.title = page.title;

    const setMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        if (name.startsWith('og:') || name.startsWith('twitter:')) el.setAttribute('property', name);
        else el.setAttribute('name', name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    if (seo?.metaDescription) {
      setMeta('description', seo.metaDescription);
      setMeta('og:description', seo.metaDescription);
      setMeta('twitter:description', seo.metaDescription);
    }
    if (seo?.metaTitle) {
      setMeta('og:title', seo.metaTitle);
      setMeta('twitter:title', seo.metaTitle);
    }
    if (seo?.ogImage) {
      setMeta('og:image', seo.ogImage);
      setMeta('twitter:image', seo.ogImage);
    }

    const injected: HTMLElement[] = [];

    const fbId = seo?.facebookPixelId;
    if (fbId && SAFE_ID.test(fbId)) {
      injected.push(injectScript('fb-pixel', `
        !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
        n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
        document,'script','https://connect.facebook.net/en_US/fbevents.js');
        fbq('init','${fbId}');fbq('track','PageView');
      `));
      const ns = document.createElement('noscript');
      ns.id = 'fb-pixel-ns';
      const img = document.createElement('img');
      img.height = 1;
      img.width = 1;
      img.style.display = 'none';
      img.src = `https://www.facebook.com/tr?id=${fbId}&ev=PageView&noscript=1`;
      ns.appendChild(img);
      document.body.appendChild(ns);
      injected.push(ns);
    }

    const gaId = seo?.googleAnalyticsId;
    if (gaId && SAFE_ID.test(gaId)) {
      injected.push(injectExternalScript('ga-lib', `https://www.googletagmanager.com/gtag/js?id=${gaId}`));
      injected.push(injectScript('ga-init', `
        window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
        gtag('js',new Date());gtag('config','${gaId}');
      `));
    }

    const gtmId = seo?.gtmId;
    if (gtmId && SAFE_ID.test(gtmId)) {
      injected.push(injectScript('gtm-init', `
        (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','${gtmId}');
      `));
      const ns = document.createElement('noscript');
      ns.id = 'gtm-ns';
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.googletagmanager.com/ns.html?id=${gtmId}`;
      iframe.height = '0';
      iframe.width = '0';
      iframe.style.display = 'none';
      iframe.style.visibility = 'hidden';
      ns.appendChild(iframe);
      document.body.insertBefore(ns, document.body.firstChild);
      injected.push(ns);
    }

    return () => {
      injected.forEach(el => el.parentNode?.removeChild(el));
    };
  }, [page]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!page || error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Página não encontrada</h1>
          <p className="text-muted-foreground">Esta página não existe ou não está publicada.</p>
        </div>
      </div>
    );
  }

  return (
    <PublicPageProvider pageId={page.id}>
      <div className="min-h-screen bg-card" style={getThemeCSSVars(page.theme)}>
        {page.content.map((section) => (
          <SectionRenderer key={section.id} section={section} />
        ))}
      </div>
    </PublicPageProvider>
  );
}

