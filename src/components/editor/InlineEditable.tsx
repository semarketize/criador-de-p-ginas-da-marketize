import React, { useRef, useCallback, useEffect, useState } from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div' | 'label';
  className?: string;
  style?: React.CSSProperties;
  multiline?: boolean;
  placeholder?: string;
}

export function InlineEditable({
  value,
  onChange,
  as: Tag = 'span',
  className = '',
  style,
  multiline = false,
  placeholder = 'Clique para editar...',
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  // Sync external value changes when not focused
  useEffect(() => {
    if (!isFocused && ref.current && ref.current.textContent !== value) {
      ref.current.textContent = value;
    }
  }, [value, isFocused]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    const text = ref.current?.textContent || '';
    if (text !== value) {
      onChange(text);
    }
  }, [onChange, value]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!multiline && e.key === 'Enter') {
        e.preventDefault();
        ref.current?.blur();
      }
      // Prevent event bubbling to parent click handlers
      e.stopPropagation();
    },
    [multiline]
  );

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
  }, []);

  return (
    <Tag
      ref={ref as any}
      contentEditable
      suppressContentEditableWarning
      className={`${className} outline-none cursor-text transition-shadow duration-150 rounded-sm focus:ring-2 focus:ring-primary/40 focus:ring-offset-1 hover:ring-1 hover:ring-primary/20 empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/40`}
      style={style}
      onBlur={handleBlur}
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      data-placeholder={placeholder}
      title="Clique para editar"
    >
      {value}
    </Tag>
  );
}
