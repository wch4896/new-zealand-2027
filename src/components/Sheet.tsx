import type { ComponentChildren } from 'preact';
import { useEffect } from 'preact/hooks';

type Props = { open: boolean; title: string; onClose(): void; children: ComponentChildren };

/** Bottom sheet; closes on Escape or a tap on the backdrop. */
export function Sheet({ open, title, onClose, children }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div class="sheet-backdrop" onClick={onClose}>
      <div class="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div class="sheet-handle" aria-hidden="true" />
        <h2 class="sheet-title">{title}</h2>
        {children}
      </div>
    </div>
  );
}
