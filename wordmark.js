(() => {
  const foldDistance = 480;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let previousProgress;

  function syncWordmark() {
    const distance = Math.max(0, window.scrollY);
    const progress = reducedMotion.matches
      ? Number(distance >= foldDistance)
      : Math.min(distance / foldDistance, 1);

    if (previousProgress === progress) return;
    document.documentElement.style.setProperty('--wordmark-progress', String(progress));
    previousProgress = progress;
  }

  syncWordmark();
  window.addEventListener('pageshow', syncWordmark);
  window.addEventListener('scroll', syncWordmark, { passive: true });
  reducedMotion.addEventListener('change', syncWordmark);
})();
