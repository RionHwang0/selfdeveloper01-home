(() => {
  // 0–480px: "SolvEvolve" folds into "SE". 480–600px: "SE" lifts away and "FDE" rises in.
  const foldDistance = 480;
  const swapDistance = 120;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let previous = '';

  function syncWordmark() {
    const distance = Math.max(0, window.scrollY);
    const progress = reducedMotion.matches
      ? Number(distance >= foldDistance)
      : Math.min(distance / foldDistance, 1);
    const swap = reducedMotion.matches
      ? Number(distance >= foldDistance + swapDistance)
      : Math.min(Math.max((distance - foldDistance) / swapDistance, 0), 1);

    const key = `${progress}|${swap}`;
    if (key === previous) return;
    root.style.setProperty('--wordmark-progress', String(progress));
    root.style.setProperty('--wordmark-swap', String(swap));
    previous = key;
  }

  syncWordmark();
  window.addEventListener('pageshow', syncWordmark);
  window.addEventListener('scroll', syncWordmark, { passive: true });
  reducedMotion.addEventListener('change', syncWordmark);
})();
