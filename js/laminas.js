(() => {
  const pase = document.querySelector('.pase');
  if (!pase || !window.gsap || !window.SplitText || !CSS.supports('overflow', 'clip') || !CSS.supports('height', '1lvh')) return;
  gsap.registerPlugin(SplitText);
  const escena = pase.querySelector('.escena');
  const laminas = [...pase.querySelectorAll('.lamina')], dentros = [...pase.querySelectorAll('.lamina-dentro')], cuerpos = [...pase.querySelectorAll('.lamina-cuerpo')];
  const botones = [...pase.querySelectorAll('.indice button')];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let vivo = false, actual = 0, destino = 0, linea = null, partidos = [];

  const cabecera = document.querySelector('.cabecera-fija');
  const paso = () => (pase.offsetHeight - escena.offsetHeight) / (laminas.length - .4);
  const recorrido = () => -pase.getBoundingClientRect().top;

  function ir(i) {
    const desde = actual, d = i > desde ? 1 : -1;
    actual = i;
    botones.forEach((b, n) => n === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    gsap.set(laminas[desde], { zIndex: 1 });
    gsap.set(laminas[i], { zIndex: 2 });
    linea = gsap.timeline({ defaults: { duration: 1, ease: 'power1.inOut' }, onComplete() {
      gsap.set(laminas[desde], { yPercent: 100, zIndex: 0 });
      linea = null;
      if (destino !== actual) ir(destino);
    } })
      .to(cuerpos[desde], { yPercent: -15 * d }, 0)
      .fromTo(laminas[i], { yPercent: 100 * d }, { yPercent: 0 }, 0)
      .fromTo(dentros[i], { yPercent: -100 * d }, { yPercent: 0 }, 0)
      .fromTo(cuerpos[i], { yPercent: 15 * d }, { yPercent: 0 }, 0)
      .fromTo(partidos[i].chars, { autoAlpha: 0, yPercent: 120 * d }, { autoAlpha: 1, yPercent: 0, duration: .8, ease: 'power2', stagger: { each: .02, from: 'random' } }, .2);
  }

  function fijar(i) {
    linea?.kill(); linea = null; actual = destino = i;
    gsap.set(laminas, { yPercent: n => n === i ? 0 : 100, zIndex: n => n === i ? 2 : 0 });
    gsap.set([...dentros, ...cuerpos], { yPercent: 0 });
    partidos.forEach(p => gsap.set(p.chars, { autoAlpha: 1, yPercent: 0 }));
    botones.forEach((b, n) => n === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  }

  const segunScroll = () => gsap.utils.clamp(0, laminas.length - 1, Math.floor(recorrido() / paso()));
  function mirar() {
    if (!vivo) return;
    const r = recorrido();
    destino = segunScroll();
    if (r < -innerHeight || r > pase.offsetHeight) { if (destino !== actual || linea) fijar(destino); }
    else if (!linea && destino !== actual) ir(destino);
  }
  function llevar(i) {
    scrollTo({ top: scrollY - recorrido() + (i + .25) * paso(), behavior: 'instant' });
  }

  function apagar() {
    if (!vivo) return;
    vivo = false;
    linea?.kill(); linea = null;
    partidos.forEach(p => p.revert()); partidos = [];
    gsap.set([...laminas, ...dentros, ...cuerpos], { clearProps: 'all' });
    pase.classList.remove('viva');
  }
  function ajustar() {
    if (quieto.matches) return apagar();
    pase.classList.add('viva');
    const cabe = cuerpos.every(c => c.querySelector('.lamina-texto').offsetHeight + parseFloat(getComputedStyle(c).paddingBottom) + 16 + cabecera.offsetHeight <= c.clientHeight);
    if (!cabe) { vivo = true; return apagar(); }
    if (!vivo) {
      partidos = laminas.map(l => new SplitText(l.querySelector('.lamina-nombre'), { type: 'words,chars', mask: 'chars', charsClass: 'letra' }));
      vivo = true;
      fijar(segunScroll());
    }
  }

  botones.forEach((b, i) => b.addEventListener('click', () => llevar(i)));
  laminas.forEach((l, i) => l.addEventListener('focusin', () => { if (vivo && i !== destino) requestAnimationFrame(() => llevar(i)); }));
  addEventListener('scroll', mirar, { passive: true });
  let ancho = innerWidth, altura = innerHeight;
  addEventListener('resize', () => {
    if (innerWidth === ancho && Math.abs(innerHeight - altura) < 120) return;
    ancho = innerWidth; altura = innerHeight; ajustar(); mirar();
  });
  quieto.addEventListener('change', ajustar);
  document.fonts.ready.then(ajustar);
})();
