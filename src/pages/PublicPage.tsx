import { useParams } from 'react-router-dom';
import { usePublicPage } from '@/hooks/usePages';
import { SectionRenderer } from '@/components/editor/SectionRenderer';
import { getThemeCSSVars } from '@/components/editor/ThemeSelector';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';

export default function PublicPage() {
  const { slug } = useParams<{ slug: string }>();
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
    <div className="min-h-screen bg-card" style={getThemeCSSVars(page.theme)}>
      {page.content.map((section) => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </div>
  );
}
