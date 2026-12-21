(() => {
  const pie = document.querySelector('.pie');
  if (!pie || !window.gsap || !window.SplitText || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(SplitText);
  const q = s => pie.querySelector(s), todos = s => [...pie.querySelectorAll(s)];

  function alVer(el, animacion, parte = .25) {
    animacion.pause(0);
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); animacion.play(); } }, { threshold: parte }).observe(el);
  }

  const salto = el => {
    if (gsap.isTweening(el)) return;
    gsap.timeline()
      .to(el, { yPercent: -16, rotation: gsap.utils.random(-9, 9), duration: .18, ease: 'power2.out' })
      .to(el, { yPercent: 0, rotation: 0, duration: .9, ease: 'elastic.out(1.1, .4)' });
  };
  const saltarin = els => els.forEach(el => el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') salto(el); }));

  document.fonts.ready.then(() => {
    const letras = new SplitText(q('.pie-titular'), { type: 'words,chars' }).chars;
    gsap.set(letras, { transformOrigin: '50% 80%' });
    alVer(q('.pie-titular'), gsap.from(letras, { autoAlpha: 0, scale: 1.14, yPercent: 24, duration: .7, ease: 'power3.out', stagger: .03 }));
    saltarin(letras);
  });

  const punta = q('.pie-jota .punta');
  alVer(q('.pie-jota'), gsap.timeline()
    .from('.pie-jota .cuerpo', { yPercent: 40, autoAlpha: 0, duration: .8, ease: 'power3.out' })
    .from(punta, { x: 260, y: -220, rotation: 40, autoAlpha: 0, transformOrigin: '0% 0%', duration: 1.1, ease: 'back.out(1.3)' }, .25), .4);
  saltarin([punta, q('.pie-jota .cuerpo')]);

  alVer(q('.pie-columnas'), gsap.from('.pie-columnas > *', { y: 32, autoAlpha: 0, duration: .8, ease: 'power3.out', stagger: .1 }), .15);

  const piezas = todos('.pie-nombre .pieza');
  gsap.set(piezas, { transformOrigin: '50% 100%' });
  alVer(q('.pie-nombre'), gsap.from(piezas, { yPercent: 60, scaleY: .2, autoAlpha: 0, duration: 1, ease: 'elastic.out(1, .7)', stagger: .06 }), .3);
  saltarin(piezas);

  const aro = q('.insignia-aro'), girar = gsap.quickTo(aro, 'rotation', { duration: .8, ease: 'power2.out' });
  addEventListener('scroll', () => { if (aro.getBoundingClientRect().top < innerHeight + 200) girar(scrollY * .25); }, { passive: true });
})();
