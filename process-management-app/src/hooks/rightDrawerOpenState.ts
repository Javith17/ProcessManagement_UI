import { useEffect, useState } from 'react';

// Tracks how many right-side slide-in drawers (V2Drawer) are currently open across
// the app, so floating overlays like the chat assistant can hide themselves instead
// of covering a drawer's action buttons (e.g. Save/Cancel sitting in the drawer footer).
let openCount = 0;
const listeners = new Set<(count: number) => void>();

function notify() {
  listeners.forEach((listener) => listener(openCount));
}

export function markRightDrawerOpen() {
  openCount++;
  notify();
}

export function markRightDrawerClosed() {
  openCount = Math.max(0, openCount - 1);
  notify();
}

export function useIsAnyRightDrawerOpen() {
  const [count, setCount] = useState(openCount);

  useEffect(() => {
    listeners.add(setCount);
    return () => {
      listeners.delete(setCount);
    };
  }, []);

  return count > 0;
}
