import { PageElement, SectionContent } from '@/types/editor';
import { RenderElement } from './BlankSection';

interface Props {
  content: SectionContent;
  onUpdateContent?: (content: SectionContent) => void;
  isEditing: boolean;
}

export function ExtraElements({ content, onUpdateContent, isEditing }: Props) {
  if (!('extraElements' in content)) return null;
  const extras = (content as any).extraElements as PageElement[] | undefined;
  if (!extras || extras.length === 0) return null;

  return (
    <div className="mx-auto max-w-4xl px-6 py-4 space-y-4">
      {extras.map((el) => (
        <div key={el.id}>
          <RenderElement element={el} isEditing={isEditing} isSelected={false} />
        </div>
      ))}
    </div>
  );
}
