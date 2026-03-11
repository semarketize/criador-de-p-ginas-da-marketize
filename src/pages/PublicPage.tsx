import { useParams } from 'react-router-dom';
import { usePublicPage } from '@/hooks/usePages';
import { SectionRenderer } from '@/components/editor/SectionRenderer';
import { getThemeCSSVars } from '@/components/editor/ThemeSelector';
import { Loader2 } from 'lucide-react';

export default function PublicPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: page, isLoading, error } = usePublicPage(slug);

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
