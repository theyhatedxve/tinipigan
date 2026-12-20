export function switchThemeWithTransition(
  applyTheme: () => void,
  sourceEvent?: { clientX?: number; clientY?: number },
): void {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const startViewTransition = (
    document as Document & {
      startViewTransition?: (callback: () => void) => { ready: Promise<void> };
    }
  ).startViewTransition;

  if (prefersReducedMotion || typeof startViewTransition !== 'function') {
    applyTheme();
    return;
  }

  const x = sourceEvent?.clientX ?? window.innerWidth * 0.1;
  const y = sourceEvent?.clientY ?? 36;
  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  const root = document.documentElement;
  root.style.setProperty('--theme-vt-x', `${x}px`);
  root.style.setProperty('--theme-vt-y', `${y}px`);
  root.style.setProperty('--theme-vt-r', `${maxRadius}px`);

  startViewTransition.call(document, () => {
    applyTheme();
  });
}
