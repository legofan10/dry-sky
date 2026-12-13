import { useRef, type ReactNode } from 'react';

interface Props {
  open: boolean;
  onToggle: (open: boolean) => void;
  children: ReactNode;
}

/**
 * The panel that slides up from the bottom of the map.
 * Tap the handle to open or close it, or swipe the handle up or down.
 * On wide screens it becomes a side panel and is always open (see global.css).
 */
export function Sheet({ open, onToggle, children }: Props) {
  const startY = useRef<number | null>(null);
  const moved = useRef(false);
  return (
    <section className={open ? 'sheet open' : 'sheet'} aria-label="Result">
      <button
        className="sheet-handle"
        aria-label={open ? 'Show less' : 'Show more'}
        aria-expanded={open}
        onPointerDown={(e) => {
          startY.current = e.clientY;
          moved.current = false;
        }}
        onPointerMove={(e) => {
          if (startY.current == null) return;
          const dy = e.clientY - startY.current;
          if (Math.abs(dy) > 24) {
            moved.current = true;
            startY.current = null;
            onToggle(dy < 0);
          }
        }}
        onPointerUp={() => (startY.current = null)}
        onClick={() => {
          if (!moved.current) onToggle(!open);
        }}
      />
      <div className="sheet-body">{children}</div>
    </section>
  );
}
