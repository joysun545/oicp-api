(() => {
  const portrait = matchMedia('(orientation: portrait) and (pointer: coarse), (orientation: portrait) and (max-width: 760px)');
  if (new URLSearchParams(location.search).get('lotMonitor') === '1') return;

  const viewer = document.getElementById('viewer');
  const tools = viewer.querySelector('.canvas-floats');
  const panelToggle = document.getElementById('panelToggle');
  const panel = document.getElementById('inspectorPanel');
  const bar = document.createElement('div');
  bar.className = 'lineview-mobile-tools';
  bar.setAttribute('aria-label', '产线图缩放');
  tools.prepend(bar);

  let zoom = 1;
  function setZoom(value) {
    zoom = value;
    viewer.style.setProperty('--lineview-zoom', zoom);
    zoomOut.disabled = zoom === 1;
    zoomIn.disabled = zoom === 3;
  }
  function button(text, label, action) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = text;
    control.setAttribute('aria-label', label);
    control.addEventListener('click', action);
    bar.append(control);
    return control;
  }
  const zoomOut = button('−', '缩小产线图', () => setZoom(Math.max(1, zoom - .5)));
  const zoomIn = button('+', '放大产线图', () => setZoom(Math.min(3, zoom + .5)));
  button('总览', '恢复产线总览', () => {
    setZoom(1);
    window.CamelliaLine?.resetView();
  });

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'lineview-mobile-close';
  close.textContent = '返回产线图';
  close.addEventListener('click', () => {
    panelToggle.click();
    panelToggle.focus();
  });
  panel.prepend(close);
  const hint = document.createElement('p');
  hint.className = 'lineview-mobile-hint';
  hint.textContent = '拖动查看产线，点设备或线路选择；在设备控制台查看详情。';
  viewer.before(hint);

  function updateMode() {
    document.body.classList.toggle('lineview-portrait', portrait.matches);
    if (!portrait.matches && panel.classList.contains('mobile-open')) panelToggle.click();
  }
  portrait.addEventListener('change', updateMode);
  setZoom(1);
  updateMode();
})();
