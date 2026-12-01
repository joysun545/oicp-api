(() => {
  const run = () => {
    const main = document.querySelector('body > main');
    const header = document.querySelector('body > header.topbar');
    const pages = ['home', 'workspace', 'principles'].map(id => document.getElementById(id));
    if (!main || !header || pages.some(page => page?.parentElement !== main)) return;

    const portrait = matchMedia('(orientation: portrait) and (pointer: coarse), (orientation: portrait) and (max-width: 900px)');
    const art = pages[0].querySelector('.hero-art');
    const artSlot = document.createElement('div');
    artSlot.className = 'oicp-art-slot';
    const workspace = pages[1].querySelector('.workspace');
    const panes = Array.from(workspace.children);
    const chooser = document.createElement('label');
    chooser.className = 'oicp-workspace-switch';
    chooser.textContent = '当前视图';
    const select = document.createElement('select');
    ['业务操作', '批次概况', '批次溯源'].forEach((label, i) => {
      select.add(new Option(label, [1, 0, 2][i]));
    });
    chooser.append(select);
    const choosePane = () => panes.forEach((pane, i) => pane.toggleAttribute('data-oicp-active', i === Number(select.value)));
    select.addEventListener('change', choosePane);
    choosePane();

    const shadow = header.querySelector('[data-joysun-v06]')?.shadowRoot;
    if (shadow) {
      const style = document.createElement('style');
      style.textContent = `@media (orientation: portrait) and (pointer: coarse), (orientation: portrait) and (max-width: 900px) {
        .jsd-row { display:grid; gap:3px; width:100%; }
        .mark { width:36px; }
        .brand { border:0; }
        .brand-text strong { font-size:17px; }
        .brand-text span { font-size:11px; }
        .tabs { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); overflow:visible; }
        .tab { min-width:0; white-space:normal; padding:4px 2px; gap:3px; }
        .tab .label small { line-height:1.15; }
      }`;
      shadow.append(style);
    }

    let active = Math.max(0, pages.findIndex(page => '#' + page.id === location.hash));
    function mark() {
      header.querySelectorAll('nav a[href^="#"]').forEach(link => {
        if (link.hash === '#' + pages[active].id) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    }
    function align(behavior = 'instant') {
      if (!portrait.matches) return;
      main.scrollTo({left: active * main.clientWidth, behavior});
      mark();
    }
    function fitArt() {
      const scale = Math.min(artSlot.clientWidth / 670, artSlot.clientHeight / 580, 1);
      art.style.setProperty('--portrait-art-scale', scale);
      art.style.setProperty('--portrait-art-left', (artSlot.clientWidth - 670 * scale) / 2 + 'px');
    }
    new ResizeObserver(fitArt).observe(artSlot);
    function updateMode() {
      document.body.classList.toggle('oicp-portrait', portrait.matches);
      if (portrait.matches) {
        art.before(artSlot);
        artSlot.append(art);
        workspace.before(chooser);
        align();
      } else if (artSlot.isConnected) {
        artSlot.replaceWith(art);
        chooser.remove();
        main.scrollLeft = 0;
        window.scrollTo(0, Math.max(0, pages[active].getBoundingClientRect().top + window.scrollY - header.offsetHeight));
      }
    }
    portrait.addEventListener('change', updateMode);
    new ResizeObserver(() => align()).observe(main);
    main.addEventListener('scroll', () => {
      if (!portrait.matches || !main.clientWidth) return;
      active = Math.max(0, Math.min(2, Math.round(main.scrollLeft / main.clientWidth)));
      mark();
    }, {passive: true});
    document.addEventListener('click', event => {
      if (!portrait.matches || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href^="#"]');
      const index = pages.findIndex(page => '#' + page.id === link?.hash);
      if (index < 0) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      active = index;
      history.replaceState(history.state, '', link.hash);
      align(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
    }, true);
    window.addEventListener('hashchange', () => {
      const index = pages.findIndex(page => '#' + page.id === location.hash);
      if (index >= 0) active = index;
      align();
    });
    updateMode();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, {once: true});
  else run();
})();
