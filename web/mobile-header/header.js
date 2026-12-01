(() => {
  function initialize() {
    const header = document.querySelector('body > header');
    const shadow = header?.querySelector('[data-joysun-v06]')?.shadowRoot;
    const row = shadow?.querySelector('.jsd-row') ?? header?.querySelector('.bar');
    if (!row?.querySelector('.brand') || row.querySelectorAll('.tabs > .tab').length !== 3) return;

    row.classList.add('jsd-mobile-row');
    header.classList.add('jsd-mobile-header');
    if (shadow) {
      const style = document.getElementById('jsd-mobile-project-style').cloneNode(true);
      style.removeAttribute('id');
      shadow.append(style);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, {once: true});
  } else {
    initialize();
  }
})();
