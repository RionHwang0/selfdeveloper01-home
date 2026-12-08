(() => {
  const page = document.documentElement;
  function syncWordmark() {
    page.toggleAttribute('data-compact-wordmark', window.scrollY >= 20);
  }
  syncWordmark();
  window.addEventListener('pageshow', syncWordmark);
  window.addEventListener('scroll', syncWordmark, { passive: true });
})();
