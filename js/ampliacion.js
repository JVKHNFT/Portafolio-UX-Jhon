(() => {
  const vista = window.visualViewport, meta = document.querySelector('meta[name="viewport"]');
  if (!vista || !meta) return;
  const normal = meta.content, LEVE = 1.3;
  let espera = 0, dedos = 0;
  function mirar() {
    if (dedos || vista.scale < 1.005 || vista.scale >= LEVE) return;
    meta.content = 'width=device-width, initial-scale=1.001, maximum-scale=1.001';
    setTimeout(() => { meta.content = normal; }, 150);
  }
  const luego = () => { clearTimeout(espera); espera = setTimeout(mirar, 350); };
  const contar = e => { dedos = e.touches.length; if (!dedos) luego(); };
  addEventListener('touchstart', contar, { passive: true });
  addEventListener('touchend', contar, { passive: true });
  addEventListener('touchcancel', contar, { passive: true });
  vista.addEventListener('resize', luego);
  vista.addEventListener('scroll', luego);
  addEventListener('pageshow', luego);
  luego();
})();
