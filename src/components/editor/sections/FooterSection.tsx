import { FooterContent } from '@/types/editor';

interface Props {
  content: FooterContent;
}

export function FooterSection({ content }: Props) {
  return (
    <footer className="py-12 px-6 bg-foreground text-background">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col md:flex-row items-start justify-between gap-8">
          <div>
            <h3 className="font-display text-lg font-bold">{content.companyName}</h3>
            <p className="mt-2 text-sm opacity-70 max-w-xs">{content.description}</p>
          </div>

          <div className="flex gap-6">
            {content.links.map((link, i) => (
              <a key={i} href={link.url} className="text-sm opacity-70 hover:opacity-100 transition-opacity">
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-background/10 text-center text-xs opacity-50">
          © {new Date().getFullYear()} {content.companyName}. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
}
