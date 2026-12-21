(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flechas = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg>';
  document.querySelectorAll('.comparar').forEach(caja => {
    const pantalla = caja.querySelector('.comparar-pantalla'), nombre = caja.querySelector('figcaption').textContent.trim();
    const cortina = document.createElement('span'), control = document.createElement('input');
    cortina.className = 'comparar-cortina';
    cortina.innerHTML = `<span class="comparar-tirador">${flechas}</span>`;
    Object.assign(control, { type: 'range', min: 0, max: 100, step: 1, value: 50, className: 'comparar-control' });
    const en = document.documentElement.lang === 'en';
    control.setAttribute('aria-label', en ? `Before and after slider: ${nombre}` : `Cortina entre el antes y el después: ${nombre}`);
    pantalla.append(cortina);
    caja.append(control);
    caja.classList.add('comparar-vivo');
    const antes = caja.querySelector('.comparar-etiqueta-antes'), despues = caja.querySelector('.comparar-etiqueta-despues');

    function poner(v) {
      v = Math.max(0, Math.min(100, v));
      caja.style.setProperty('--pos', `${v}%`);
      control.value = Math.round(v);
      control.setAttribute('aria-valuetext', en ? `${Math.round(v)}% before, ${100 - Math.round(v)}% after` : `${Math.round(v)} % antes, ${100 - Math.round(v)} % después`);
      antes.style.opacity = v < 14 ? 0 : 1;
      despues.style.opacity = v > 86 ? 0 : 1;
    }
    const desde = e => { const r = pantalla.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
    control.addEventListener('input', () => { if (pista) pista.kill(); poner(+control.value); });

    let arrastre = false;
    pantalla.addEventListener('pointerdown', e => {
      if (e.button) return;
      if (pista) pista.kill();
      arrastre = true;
      caja.classList.add('es-arrastre');
      pantalla.setPointerCapture(e.pointerId);
      poner(desde(e));
    });
    pantalla.addEventListener('pointermove', e => { if (arrastre) poner(desde(e)); });
    const soltar = () => { arrastre = false; caja.classList.remove('es-arrastre'); };
    pantalla.addEventListener('pointerup', soltar);
    pantalla.addEventListener('pointercancel', soltar);
    poner(50);

    let pista = null;
    if (quieto || !window.gsap) return;
    const ver = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      ver.disconnect();
      const p = { v: 50 };
      pista = gsap.timeline({ delay: .4, onUpdate: () => poner(p.v) })
        .to(p, { v: 32, duration: .7, ease: 'power2.inOut' })
        .to(p, { v: 68, duration: .9, ease: 'power2.inOut' })
        .to(p, { v: 50, duration: .6, ease: 'power2.inOut' });
    }, { threshold: .6 });
    ver.observe(pantalla);
  });
})();

(() => {
  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const titulo = document.querySelector('.caso-titulo'), resto = document.querySelectorAll('.caso-miga, .caso-bajada, .caso-ficha > div');
  const imagenes = [...document.querySelectorAll('.caso-imagen')], altas = [...document.querySelectorAll('.caso-alta .caso-marco img')];

  if (titulo && window.SplitText) {
    gsap.registerPlugin(SplitText);
    document.fonts.ready.then(() => {
      const corte = new SplitText(titulo, { type: 'chars', mask: 'chars' });
      gsap.timeline()
        .from(corte.chars, { yPercent: 110, duration: .9, ease: 'power4.out', stagger: .045, onComplete: () => corte.revert() })
        .from(resto, { y: 16, autoAlpha: 0, duration: .6, ease: 'power3.out', stagger: .05 }, .35);
    });
  }

  const fuera = imagenes.filter(f => f.getBoundingClientRect().top > innerHeight);
  gsap.set(fuera.map(f => f.querySelector('.caso-marco')), { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.set(fuera.map(f => f.querySelector('img')), { scale: 1.12 });
  gsap.set(fuera.map(f => f.querySelector('figcaption')), { autoAlpha: 0, y: 8 });
  const mirar = new IntersectionObserver(entradas => entradas.forEach(e => {
    if (!e.isIntersecting) return;
    mirar.unobserve(e.target);
    const fila = [...e.target.parentNode.children], orden = Math.max(0, fila.indexOf(e.target)) * .12;
    gsap.timeline({ delay: orden, defaults: { ease: 'power3.inOut' } })
      .to(e.target.querySelector('.caso-marco'), { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1 })
      .to(e.target.querySelector('img'), { scale: 1, duration: 1.4, ease: 'power3.out', clearProps: 'transform' }, 0)
      .to(e.target.querySelector('figcaption'), { autoAlpha: 1, y: 0, duration: .5, ease: 'power2.out' }, .7);
  }), { rootMargin: '0px 0px -12% 0px' });
  fuera.forEach(f => mirar.observe(f));

  let pedido = 0;
  function recorrer() {
    pedido = 0;
    for (const img of altas) {
      const r = img.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const p = gsap.utils.clamp(0, 1, (innerHeight * .9 - r.top) / (innerHeight * .8 + r.height));
      img.style.objectPosition = `50% ${(p * 100).toFixed(2)}%`;
    }
  }
  addEventListener('scroll', () => { if (!pedido) pedido = requestAnimationFrame(recorrer); }, { passive: true });
  addEventListener('resize', recorrer);
  recorrer();
})();
