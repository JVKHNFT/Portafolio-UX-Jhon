(() => {
  const boton = document.querySelector('.menu-boton'), menu = document.querySelector('#menu');
  const detras = document.querySelectorAll('main, footer, .marca, .saltar');
  const raiz = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let abierto = false, finEntrada = 0, linea = null;

  if (window.gsap) {
    const paneles = menu.querySelectorAll('.menu-panel'), enlaces = menu.querySelectorAll('.menu-navegar a');
    linea = gsap.timeline({ paused: true, onReverseComplete: terminar, onComplete: terminar })
      .set(menu, { visibility: 'visible' }, 0)
      .fromTo('.menu-fondo', { opacity: 0 }, { opacity: 1, duration: .4, ease: 'power2.out', easeReverse: 'power4.out' }, 0)
      .fromTo(paneles, { x: '110%', y: 0, rotation: 0 }, { x: '0%', duration: .6, ease: 'back.out(1.2)', easeReverse: 'power3.in', stagger: .1 }, 0)
      .fromTo(enlaces, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 1, ease: 'expo.out', easeReverse: 'power3.in', stagger: .04 }, .1)
      .to('.raya-1', { attr: { x1: 6, y1: 6, x2: 18, y2: 18 }, duration: .35, ease: 'back.out(1.4)', easeReverse: 'power3.out' }, .06)
      .to('.raya-2', { attr: { x1: 6, y1: 18, x2: 18, y2: 6 }, duration: .35, ease: 'back.out(1.4)', easeReverse: 'power3.out' }, .06)
      .addPause();
    finEntrada = linea.duration();
    linea
      .to('.raya-1', { attr: { x1: 4, y1: 9, x2: 20, y2: 9 }, duration: .2, ease: 'power3.in' })
      .to('.raya-2', { attr: { x1: 4, y1: 15, x2: 20, y2: 15 }, duration: .2, ease: 'power3.in' }, '<')
      .to(paneles, { y: '110vh', rotation: 'random(-18, 18)', duration: .8, ease: 'power3.in', stagger: { from: 'end', each: .03 } }, '<')
      .to('.menu-fondo', { opacity: 0, duration: .35, ease: 'power2.in' }, '<.2');
  }

  function terminar() {
    if (abierto) return;
    raiz.classList.remove('con-menu');
    menu.classList.remove('abierto');
    if (linea) { linea.pause(0); gsap.set(menu, { clearProps: 'visibility' }); }
  }

  function cambiar(valor, inmediato = quieto.matches || !linea) {
    if (valor === abierto && !inmediato) return;
    abierto = valor;
    boton.setAttribute('aria-expanded', abierto);
    menu.inert = !abierto;
    detras.forEach(e => { e.inert = abierto; });
    raiz.style.overflow = abierto ? 'hidden' : '';
    if (abierto) { raiz.classList.add('con-menu'); menu.classList.add('abierto'); }

    if (!linea) {
      boton.querySelector('.raya-1').setAttribute('y2', abierto ? 15 : 9);
      boton.querySelector('.raya-2').setAttribute('y2', abierto ? 9 : 15);
    }
    if (inmediato) {
      if (linea && abierto) linea.pause(finEntrada);
      if (!abierto) terminar();
    } else if (abierto) {
      if (linea.time() >= finEntrada) linea.timeScale(1).restart(); else linea.timeScale(1).play();
    } else if (linea.time() < finEntrada) linea.timeScale(1.5).reverse();
    else linea.timeScale(1).play();
  }

  boton.addEventListener('click', () => cambiar(!abierto));
  menu.querySelector('.menu-fondo').addEventListener('click', () => cambiar(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && abierto) { cambiar(false); boton.focus(); } });
  addEventListener('pageshow', e => { if (e.persisted) cambiar(false, true); });
})();
