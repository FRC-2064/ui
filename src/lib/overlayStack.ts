/**
 * Shared LIFO Escape-key stack for active overlays (`M3Modal`, `M3Drawer`,
 * `FilterPopover`).
 *
 * Each overlay registers while `open` is true and unregisters when it closes
 * or unmounts. A single `window` keydown listener dispatches Escape only to
 * the topmost active entry, independent of component mount order.
 */
export type EscapeOverlayHandler = (event: KeyboardEvent) => void;

interface OverlayEntry {
  onEscape: EscapeOverlayHandler;
}

const stack: OverlayEntry[] = [];
let listening = false;

function handleKeydown(event: KeyboardEvent) {
  if (
    event.key !== 'Escape' ||
    event.defaultPrevented ||
    event.isComposing ||
    event.repeat ||
    stack.length === 0
  ) {
    return;
  }

  const top = stack[stack.length - 1];
  top.onEscape(event);
}

function syncListener() {
  if (typeof window === 'undefined') return;
  if (stack.length > 0 && !listening) {
    window.addEventListener('keydown', handleKeydown);
    listening = true;
  } else if (stack.length === 0 && listening) {
    window.removeEventListener('keydown', handleKeydown);
    listening = false;
  }
}

export function registerEscapeOverlay(onEscape: EscapeOverlayHandler): () => void {
  const entry: OverlayEntry = { onEscape };
  stack.push(entry);
  syncListener();

  return () => {
    const index = stack.lastIndexOf(entry);
    if (index !== -1) stack.splice(index, 1);
    syncListener();
  };
}
