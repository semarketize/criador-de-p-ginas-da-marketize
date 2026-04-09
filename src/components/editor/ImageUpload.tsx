import { useCallback, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { nanoid } from 'nanoid';

interface Props {
  value?: string;
  onChange: (url: string) => void;
  className?: string;
  aspectRatio?: string;
  placeholder?: string;
  objectFit?: 'cover' | 'contain';
}

export function ImageUpload({ value, onChange, className = '', aspectRatio = '16/9', placeholder = 'Carregar imagem', objectFit = 'cover' }: Props) {
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = useCallback(async (file: File) => {
    if (!user) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Ficheiro inválido. Selecione uma imagem.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Imagem demasiado grande (máx. 5MB).');
      return;
    }

    setUploading(true);
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${user.id}/${nanoid(12)}.${ext}`;

    const { error } = await supabase.storage.from('page-assets').upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (error) {
      toast.error('Erro ao carregar imagem.');
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from('page-assets').getPublicUrl(path);
    onChange(urlData.publicUrl);
    setUploading(false);
  }, [user, onChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  }, [handleUpload]);

  return (
    <div
      className={`relative group cursor-pointer overflow-hidden bg-muted/40 border border-dashed border-border/60 hover:border-primary/40 transition-colors ${className}`}
      style={{ ...(aspectRatio !== 'auto' ? { aspectRatio } : { minHeight: '60px' }), borderRadius: '0.75rem' }}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload(file);
          e.target.value = '';
        }}
      />

      {value ? (
        <>
          <img src={value} alt="" className={`w-full h-full ${objectFit === 'contain' ? 'object-contain' : 'object-cover'}`} />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <span className="text-white text-sm font-medium">Alterar imagem</span>
            <button
              className="absolute top-2 right-2 p-1 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <>
              <ImagePlus className="h-8 w-8 mb-2 opacity-50" />
              <span className="text-xs">{placeholder}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
