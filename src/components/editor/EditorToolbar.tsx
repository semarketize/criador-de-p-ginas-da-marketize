import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Monitor, Smartphone, Save, Globe, Loader2, Download, Check, CloudOff, Undo2, Redo2, ExternalLink, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ThemeSelector } from './ThemeSelector';
import { SeoSettings } from './SeoSettings';
import { PageTheme, PageSeo } from '@/types/editor';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface Props {
  title: string;
  onTitleChange: (title: string) => void;
  viewMode: 'desktop' | 'mobile';
  onViewModeChange: (mode: 'desktop' | 'mobile') => void;
  onSave: () => void;
  onPublish: () => void;
  onUnpublish?: () => void;
  onExport: () => void;
  onPreview?: () => void;
  isSaving: boolean;
  isPublished: boolean;
  theme: PageTheme;
  onThemeChange: (theme: PageTheme) => void;
  autoSaveStatus?: 'saved' | 'saving' | 'unsaved';
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
}

export function EditorToolbar({
  title, onTitleChange, viewMode, onViewModeChange, onSave, onPublish, onUnpublish, onExport, onPreview,
  isSaving, isPublished, theme, onThemeChange, autoSaveStatus = 'saved',
  onUndo, onRedo, canUndo, canRedo,
}: Props) {
  const navigate = useNavigate();

  return (
    <div className="h-12 border-b border-border bg-card flex items-center px-3 gap-2 shrink-0">
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate('/')}>
        <ArrowLeft className="h-4 w-4" />
      </Button>

      <div className="h-5 w-px bg-border mx-1" />

      <Input
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        className="h-8 w-48 text-sm border-none bg-transparent focus-visible:ring-1 font-medium"
        style={{ borderRadius: 'var(--pf-radius-ui)' }}
      />

      {/* Autosave indicator */}
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        {autoSaveStatus === 'saved' && <><Check className="h-3 w-3 text-green-500" /><span>Guardado</span></>}
        {autoSaveStatus === 'saving' && <><Loader2 className="h-3 w-3 animate-spin" /><span>A guardar...</span></>}
        {autoSaveStatus === 'unsaved' && <><CloudOff className="h-3 w-3" /><span>Não guardado</span></>}
      </div>

      <div className="h-5 w-px bg-border mx-1" />

      {/* Undo / Redo */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onUndo} disabled={!canUndo}>
            <Undo2 className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">Desfazer (Ctrl+Z)</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onRedo} disabled={!canRedo}>
            <Redo2 className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">Refazer (Ctrl+Y)</TooltipContent>
      </Tooltip>

      <div className="flex-1" />

      {/* View mode toggle */}
      <div className="flex items-center bg-muted rounded-md p-0.5">
        <button onClick={() => onViewModeChange('desktop')} className={`p-1.5 rounded transition-colors ${viewMode === 'desktop' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}>
          <Monitor className="h-3.5 w-3.5" />
        </button>
        <button onClick={() => onViewModeChange('mobile')} className={`p-1.5 rounded transition-colors ${viewMode === 'mobile' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}>
          <Smartphone className="h-3.5 w-3.5" />
        </button>
      </div>

      <ThemeSelector theme={theme} onChange={onThemeChange} />

      {/* SEO Settings */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Search className="h-3.5 w-3.5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80">
          <p className="text-sm font-semibold mb-3">SEO e Partilha</p>
          <SeoSettings
            seo={theme.seo || {}}
            onChange={(seo) => onThemeChange({ ...theme, seo })}
          />
        </PopoverContent>
      </Popover>

      <div className="h-5 w-px bg-border mx-1" />

      <Button variant="outline" size="sm" onClick={onSave} disabled={isSaving} className="h-8 gap-1.5 text-xs" style={{ borderRadius: 'var(--pf-radius-ui)' }}>
        {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
        Guardar
      </Button>

      <Button variant="outline" size="sm" onClick={onExport} className="h-8 gap-1.5 text-xs" style={{ borderRadius: 'var(--pf-radius-ui)' }}>
        <Download className="h-3.5 w-3.5" />
        Exportar
      </Button>

      {onPreview && (
        <Button variant="outline" size="sm" onClick={onPreview} className="h-8 gap-1.5 text-xs" style={{ borderRadius: 'var(--pf-radius-ui)' }}>
          <ExternalLink className="h-3.5 w-3.5" />
          Preview
        </Button>
      )}

      {isPublished && onUnpublish && (
        <Button variant="outline" size="sm" onClick={onUnpublish} className="h-8 gap-1.5 text-xs" style={{ borderRadius: 'var(--pf-radius-ui)' }}>
          <CloudOff className="h-3.5 w-3.5" />
          Despublicar
        </Button>
      )}

      <Button size="sm" onClick={onPublish} className="h-8 gap-1.5 text-xs" style={{ borderRadius: 'var(--pf-radius-ui)' }}>
        <Globe className="h-3.5 w-3.5" />
        {isPublished ? 'Atualizar' : 'Publicar'}
      </Button>
    </div>
  );
}
