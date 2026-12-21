(() => {
  const portada = document.querySelector('.srv-portada');
  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) { if (portada) portada.classList.add('lista'); return; }
  if (window.SplitText) gsap.registerPlugin(SplitText);
  const { clamp } = gsap.utils;
  const palabras = el => window.SplitText ? new SplitText(el, { type: 'words', aria: 'none' }).words : [el];
  const tramos = [];
  const token = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const mezcla = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const C = { tinta: token('--tinta'), control: token('--control'), papel: token('--papel'), violeta: token('--violeta') };
  C.apagado = mezcla(C.tinta, C.papel, .45);
  C.hueco = mezcla(C.tinta, C.papel, .22);

  function ligar(el, tl, desde = .92, hasta = .45) {
    tramos.push({ el, tl, desde, hasta, p: -1 });
  }

  function leer() {
    const alto = innerHeight;
    tramos.forEach(t => {
      const r = t.el.getBoundingClientRect();
      const p = clamp(0, 1, (alto * t.desde - r.top) / (alto * (t.desde - t.hasta)));
      if (Math.abs(p - t.p) < .001) return;
      const primera = t.p < 0;
      t.p = p;
      if (primera) t.tl.progress(p);
      else gsap.to(t.tl, { progress: p, duration: .5, ease: 'power2.out', overwrite: true });
    });
  }

  if (portada) {
    portada.classList.add('lista');
    const titulo = portada.querySelector('h1'), entrada = portada.querySelector('.entrada'), etiqueta = portada.querySelector('.sis-etiqueta');
    const trozos = palabras(titulo);
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from(etiqueta, { autoAlpha: 0, x: -16, duration: .6 })
      .from(trozos, { yPercent: 60, autoAlpha: 0, duration: .9, stagger: .06 }, '<.1')
      .from(entrada, { y: 24, autoAlpha: 0, duration: .8 }, '-=.5');
  }

  document.querySelectorAll('.srv-servicio').forEach(seccion => {
    const titulo = seccion.querySelector('h2'), entrada = seccion.querySelector('.entrada');
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    tl.fromTo(palabras(titulo), { color: C.control }, { color: C.tinta, stagger: .1, duration: .3 })
      .fromTo(entrada, { y: 32, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5 }, .2);
    ligar(titulo, tl, .9, .4);

    const detalle = seccion.querySelector('.srv-detalle');
    if (detalle) {
      const t2 = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      detalle.querySelectorAll(':scope > div').forEach((col, i) => {
        t2.fromTo(col.querySelector('h3'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .2 }, i * .15)
          .fromTo(col.querySelectorAll('li'), { x: -24, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .3, stagger: .12 }, i * .15 + .05);
      });
      ligar(detalle, t2, .95, .55);
    }

    const casos = seccion.querySelector('.srv-casos');
    if (casos) {
      const t3 = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      casos.querySelectorAll('li').forEach((li, i) => {
        t3.fromTo(li.querySelector('img'), { clipPath: 'inset(100% 0% 0% 0% round 12px)', scale: 1.08 }, { clipPath: 'inset(0% 0% 0% 0% round 12px)', scale: 1, duration: .5 }, i * .18)
          .fromTo(li.querySelector('div'), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .35 }, i * .18 + .25);
      });
      ligar(casos, t3, .98, .5);
    }
  });

  const proceso = document.querySelector('.srv-proceso');
  if (proceso) {
    const titulo = proceso.querySelector('h2'), fases = [...proceso.querySelectorAll('.srv-fases li')], boton = proceso.querySelector('.boton');
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    tl.fromTo(palabras(titulo), { color: C.apagado }, { color: C.papel, stagger: .1, duration: .3 });
    fases.forEach((li, i) => {
      tl.fromTo(li, { autoAlpha: .25, y: 16 }, { autoAlpha: 1, y: 0, duration: .3 }, .4 + i * .25)
        .fromTo(li.querySelector('b'), { backgroundColor: C.hueco, scale: .6 }, { backgroundColor: C.violeta, scale: 1, duration: .3 }, '<');
    });
    if (boton) tl.fromTo(boton, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .3 });
    ligar(proceso, tl, .85, .25);
  }

  document.querySelectorAll('.sis-tramo .seccion:not(#t-proceso), .sis-cierre > p').forEach(titulo => {
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    tl.fromTo(palabras(titulo), { color: C.control }, { color: C.tinta, stagger: .1, duration: .3 });
    ligar(titulo, tl, .9, .5);
  });

  const preguntas = document.querySelector('.preguntas');
  if (preguntas) {
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(preguntas.querySelectorAll('.pliegue'), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .3, stagger: .12, ease: 'none' });
    ligar(preguntas, tl, .95, .55);
  }

  document.querySelectorAll('.pliegue').forEach(pliegue => {
    const resumen = pliegue.querySelector('summary'), cuerpo = pliegue.querySelector('.pliegue-cuerpo');
    resumen.addEventListener('click', e => {
      e.preventDefault();
      gsap.killTweensOf(cuerpo);
      if (!pliegue.open || pliegue.dataset.cierra) {
        const desde = pliegue.dataset.cierra ? cuerpo.offsetHeight : 0;
        delete pliegue.dataset.cierra;
        pliegue.open = true;
        gsap.fromTo(cuerpo, { height: desde }, { height: 'auto', duration: .45, ease: 'power2.out', clearProps: 'height' });
      } else {
        pliegue.dataset.cierra = '1';
        gsap.to(cuerpo, { height: 0, duration: .35, ease: 'power2.in', onComplete: () => { pliegue.open = false; delete pliegue.dataset.cierra; gsap.set(cuerpo, { clearProps: 'height' }); } });
      }
    });
  });

  let pedido = 0;
  const pedir = () => { pedido ||= requestAnimationFrame(() => { pedido = 0; leer(); }); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  leer();
})();
