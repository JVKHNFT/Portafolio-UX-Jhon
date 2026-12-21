(() => {
  const caja = document.querySelector('.filtro'), mural = document.querySelector('.mural');
  if (!caja || !mural) return;
  const botones = [...caja.querySelectorAll('button')], fichas = [...mural.querySelectorAll('.ficha')], aviso = mural.querySelector('[role="status"]');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const toca = (f, ver) => ver === 'todos' || ver.startsWith(f.dataset.estado);
  const avisar = () => dispatchEvent(new Event('mural-cambia'));
  let marcha = null;

  const poner = ver => fichas.forEach(f => { f.hidden = !toca(f, ver); });

  function filtrar(ver, anima) {
    botones.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ver === ver)));
    if (marcha) { marcha.progress(1); marcha = null; }
    if (!anima || !window.gsap || !window.Flip || quieto.matches) { poner(ver); return avisar(); }
    const salen = fichas.filter(f => !f.hidden && !toca(f, ver));
    marcha = gsap.timeline()
      .to(salen, { scale: .92, autoAlpha: 0, duration: salen.length ? .2 : 0, ease: 'power2.in' })
      .add(() => {
        const antes = Flip.getState(fichas.filter(f => !f.hidden && toca(f, ver)));
        const entran = fichas.filter(f => f.hidden && toca(f, ver));
        poner(ver);
        gsap.set(salen, { clearProps: 'all' });
        const viaje = Flip.from(antes, { duration: .75, ease: 'power3.inOut', onUpdate: avisar, onComplete: () => { gsap.set(fichas, { clearProps: 'all' }); avisar(); } });
        gsap.fromTo(entran, { scale: .92, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .5, delay: .25, ease: 'power3.out', clearProps: 'all' });
        marcha = viaje;
      });
  }

  const pedido = new URLSearchParams(location.search).get('ver');
  caja.hidden = false;
  if (botones.some(b => b.dataset.ver === pedido)) filtrar(pedido, false);
  caja.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.getAttribute('aria-pressed') === 'true') return;
    const ver = b.dataset.ver;
    filtrar(ver, true);
    const n = fichas.filter(f => toca(f, ver)).length;
    aviso.textContent = document.documentElement.lang === 'en'
      ? (ver === 'todos' ? `${n} projects` : `${n} ${{ implementados: 'live', conceptuales: 'concept' }[ver] || ver} projects`)
      : (ver === 'todos' ? `${n} proyectos` : `${n} proyectos ${ver}`);
    try { history.replaceState(null, '', ver === 'todos' ? location.pathname : `?ver=${ver}`); } catch {}
  });
})();
