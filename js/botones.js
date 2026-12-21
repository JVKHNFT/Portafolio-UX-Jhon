(() => {
  if (!window.gsap) return;
  const fino = matchMedia('(hover: hover) and (pointer: fine)'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const tope = (v, max) => gsap.utils.clamp(-max, max, v);

  const imanes = [...document.querySelectorAll('.boton:not(.es-encima, .es-foco, .es-pulsado), .menu-boton')].map(el => {
    let texto = el.querySelector('svg');
    const redondo = el.matches('.menu-boton');
    if (!redondo) {
      texto = document.createElement('span');
      texto.className = 'boton-texto';
      texto.append(...el.childNodes);
      el.append(texto);
    }
    return { el, texto, campo: redondo ? 20 : 32, dentro: false };
  });

  function soltar(m) {
    m.dentro = false;
    m.el.style.removeProperty('--brillo');
    gsap.to(m.el, { x: 0, y: 0, rotation: 0, duration: .7, ease: 'elastic.out(1, .4)', overwrite: true, clearProps: 'transform' });
    gsap.to(m.texto, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1, .4)', overwrite: true, clearProps: 'transform' });
  }

  function atraer(x, y) {
    for (const m of imanes) {
      const r = m.el.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2 - gsap.getProperty(m.el, 'x')), dy = y - (r.top + r.height / 2 - gsap.getProperty(m.el, 'y'));
      const cerca = r.width && !m.el.closest('[inert]') && Math.abs(dx) < m.el.offsetWidth / 2 + m.campo && Math.abs(dy) < m.el.offsetHeight / 2 + m.campo;
      if (!cerca) { if (m.dentro) soltar(m); continue; }
      if (!m.dentro) {
        m.dentro = true;
        gsap.to(m.el, { keyframes: { rotation: [0, 3, -2.5, 1.5, 0] }, duration: .7, ease: 'none', overwrite: true });
      }
      if (m.el.matches('.boton-principal')) m.el.style.setProperty('--brillo', `${Math.round(50 + tope(dx / m.el.offsetWidth, .5) * 100)}%`);
      gsap.to(m.el, { x: tope(dx * .4, 24), y: tope(dy * .4, 16), duration: .4, ease: 'power2.out', overwrite: 'auto' });
      gsap.to(m.texto, { x: tope(dx * .24, 12), y: tope(dy * .24, 6), duration: .4, ease: 'power2.out', overwrite: true });
    }
  }

  let px = -999, py = -999;
  const activo = () => fino.matches && !quieto.matches;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && activo()) atraer(px = e.clientX, py = e.clientY); }, { passive: true });
  addEventListener('scroll', () => { if (imanes.some(m => m.dentro)) atraer(px, py); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => imanes.forEach(m => m.dentro && soltar(m)));
})();
