import { CSSProperties } from 'react';
import { SectionBgStyle } from '@/types/editor';

/**
 * Compute the CSS background + color styles for a template section.
 * Falls back to the provided defaults when the user hasn't customized anything.
 */
export function sectionBgStyle(
  content: SectionBgStyle,
  defaultBg?: string,
  defaultColor?: string,
): CSSProperties {
  const opacity = (content.bgOpacity ?? 100) / 100;

  // Determine background
  let background: string | undefined;
  if (content.bgGradientEnabled && (content.bgGradientFrom || content.bgGradientTo)) {
    const from = content.bgGradientFrom || content.bgColor || defaultBg || '#000000';
    const to = content.bgGradientTo || '#ffffff';
    const dir = content.bgGradientDirection ?? 135;
    background = `linear-gradient(${dir}deg, ${from}, ${to})`;
  } else if (content.bgColor) {
    background = content.bgColor;
  } else if (defaultBg) {
    background = defaultBg;
  }

  const style: CSSProperties = {};

  if (background) {
    // For solid colors use backgroundColor; for gradients use background
    if (background.startsWith('linear-gradient') || background.startsWith('radial-gradient')) {
      style.background = background;
    } else {
      style.backgroundColor = background;
    }
  }

  if (opacity < 1) {
    style.opacity = opacity;
  }

  if (content.textColor) {
    style.color = content.textColor;
  } else if (defaultColor) {
    style.color = defaultColor;
  }

  return style;
}
