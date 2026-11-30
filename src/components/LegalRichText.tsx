import React, { useMemo } from 'react';
import { parseLegalBlocks } from '../lib/legalTextFormatter';

interface LegalRichTextProps {
  content: string | string[] | null | undefined;
  variant?: 'legal' | 'compact' | 'resource';
  detectSubheadings?: boolean;
  className?: string;
}

/**
 * Composant unifié de restitution typographique des textes juridiques Socialeg.
 * Restitue proprement les alinéas, sous-titres, listes à puces, énumérations légales
 * (1°, 2°, a), b)) et notes de bas de texte ((1), (2), (3)) sans injection HTML.
 */
export function LegalRichText({
  content,
  variant = 'compact',
  detectSubheadings = false,
  className = '',
}: LegalRichTextProps) {
  const blocks = useMemo(
    () => parseLegalBlocks(content, { detectSubheadings }),
    [content, detectSubheadings]
  );

  if (blocks.length === 0) return null;

  const textSizeClass =
    variant === 'legal'
      ? 'text-[15.5px] sm:text-[16.5px] leading-[1.78]'
      : variant === 'resource'
        ? 'text-sm sm:text-[15px] leading-[1.72]'
        : 'text-sm leading-[1.7]';

  const spacingClass = variant === 'legal' ? 'space-y-3.5' : 'space-y-3';

  return (
    <div className={`${spacingClass} ${textSizeClass} text-foreground ${className}`}>
      {blocks.map((block, idx) => {
        if (block.type === 'subheading') {
          return (
            <h4
              key={idx}
              className="font-sans text-sm sm:text-[15px] font-semibold text-foreground pt-2 first:pt-0 tracking-[-0.01em]"
            >
              {block.text}
            </h4>
          );
        }

        if (block.type === 'bullet-list') {
          return (
            <ul
              key={idx}
              className="list-disc pl-5 sm:pl-6 space-y-1.5 marker:text-brand-blue/65"
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="pl-1">
                  {item}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'numbered-list') {
          return (
            <ol key={idx} className="space-y-2 pl-1 sm:pl-2">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs sm:text-[13px] font-semibold text-brand-blue shrink-0 min-w-[1.85rem] tabular-nums">
                    {item.marker}
                  </span>
                  <span className="flex-1 min-w-0">{item.text}</span>
                </li>
              ))}
            </ol>
          );
        }

        if (block.type === 'footnotes') {
          return (
            <aside
              key={idx}
              aria-label="Notes et renvois"
              className="mt-4 pt-3 border-t border-border-subtle space-y-1.5 text-xs text-muted-foreground leading-relaxed"
            >
              {block.items.map((note, noteIdx) => (
                <p key={noteIdx} className="flex items-baseline gap-2">
                  <span className="font-mono font-semibold text-foreground/80 shrink-0 tabular-nums">
                    {note.marker}
                  </span>
                  <span className="flex-1 min-w-0">{note.text}</span>
                </p>
              ))}
            </aside>
          );
        }

        return (
          <p key={idx} className="text-foreground">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
