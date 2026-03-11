import { FooterContent } from '@/types/editor';

interface Props {
  content: FooterContent;
  isEditing?: boolean;
  onUpdate?: (content: FooterContent) => void;
}

export function FooterSection({ content, isEditing, onUpdate }: Props) {
  return (
    <footer className="py-12 px-6 bg-foreground text-background">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col md:flex-row items-start justify-between gap-8">
          <div>
            {isEditing ? (
              <>
                <h3
                  contentEditable
                  suppressContentEditableWarning
                  className="font-display text-lg font-bold outline-none"
                  onBlur={(e) => onUpdate?.({ ...content, companyName: e.currentTarget.textContent || '' })}
                >
                  {content.companyName}
                </h3>
                <p
                  contentEditable
                  suppressContentEditableWarning
                  className="mt-2 text-sm opacity-70 max-w-xs outline-none"
                  onBlur={(e) => onUpdate?.({ ...content, description: e.currentTarget.textContent || '' })}
                >
                  {content.description}
                </p>
              </>
            ) : (
              <>
                <h3 className="font-display text-lg font-bold">{content.companyName}</h3>
                <p className="mt-2 text-sm opacity-70 max-w-xs">{content.description}</p>
              </>
            )}
          </div>

          <div className="flex gap-6">
            {content.links.map((link, i) => (
              isEditing ? (
                <span
                  key={i}
                  contentEditable
                  suppressContentEditableWarning
                  className="text-sm opacity-70 hover:opacity-100 transition-opacity outline-none cursor-text"
                  onBlur={(e) => {
                    if (!onUpdate) return;
                    const links = [...content.links];
                    links[i] = { ...links[i], label: e.currentTarget.textContent || '' };
                    onUpdate({ ...content, links });
                  }}
                >
                  {link.label}
                </span>
              ) : (
                <a key={i} href={link.url} className="text-sm opacity-70 hover:opacity-100 transition-opacity">
                  {link.label}
                </a>
              )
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
