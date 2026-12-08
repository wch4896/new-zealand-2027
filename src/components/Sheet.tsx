import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useLayoutEffect } from 'preact/hooks';

type Props = { open: boolean; title: string; onClose(): void; children: ComponentChildren };

/**
 * Bottom sheet; closes on Escape or a tap on the backdrop. Rendered into <body> so it sits
 * above the sticky header and the bottom nav whichever one opened it.
 */
export function Sheet({ open, title, onClose, children }: Props) {
  useLayoutEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div class="sheet-backdrop" onClick={onClose}>
      <div class="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div class="sheet-handle" aria-hidden="true" />
        <h2 class="sheet-title">{title}</h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}
