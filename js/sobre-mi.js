(() => {
  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { clamp } = gsap.utils;

  const lista = document.querySelector('.ultimos-lista'), laminas = [...document.querySelectorAll('.ultimo-imagen')];
  if (lista && laminas.length) {
    let pasos = [], ancho = innerWidth, espera;
    const INCLINADA = { rotation: 18, rotationY: -41, rotationX: -26, scale: .55, transformPerspective: 1100 };

    function montar() {
      pasos.forEach(p => p.tl.kill());
      gsap.set(laminas, { clearProps: 'transform' });
      const cajas = laminas.map(l => { const r = l.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, h: r.height }; });
      const enFila = cajas.length > 1 && Math.abs(cajas[0].y - cajas[1].y) < 2;
      if (enFila) {
        const l = lista.getBoundingClientRect(), cx = l.left + l.width / 2, fila = cajas[0].y - cajas[0].h / 2, desde = fila - innerHeight * .9, cy = desde + innerHeight * .72;
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut', duration: .64 } });
        laminas.forEach((el, i) => {
          const c = cajas[i], d = i - (laminas.length - 1) / 2;
          tl.fromTo(el, { ...INCLINADA, x: cx - c.x + d * c.h * .14, y: cy - c.y - d * c.h * .08 }, { rotation: 0, rotationY: 0, rotationX: 0, scale: 1, x: 0, y: 0 }, i * .12);
        });
        pasos = [{ tl, desde, hasta: cajas[0].y - innerHeight * .55 }];
      } else {
        pasos = laminas.map((el, i) => {
          const tl = gsap.timeline({ paused: true }).fromTo(el, { ...INCLINADA, scale: .7, y: cajas[i].h * .25 }, { rotation: 0, rotationY: 0, rotationX: 0, scale: 1, y: 0, ease: 'power2.out', duration: 1 });
          return { tl, desde: cajas[i].y - cajas[i].h / 2 - innerHeight, hasta: cajas[i].y - innerHeight * .6 };
        });
      }
      mover(true);
    }

    function mover(ya) {
      for (const p of pasos) {
        const v = clamp(0, 1, (scrollY - p.desde) / (p.hasta - p.desde));
        if (ya) p.tl.progress(v);
        else gsap.to(p.tl, { progress: v, duration: .5, ease: 'power2.out', overwrite: true });
      }
    }

    addEventListener('scroll', () => mover(false), { passive: true });
    addEventListener('resize', () => {
      if (innerWidth === ancho) return;
      ancho = innerWidth;
      clearTimeout(espera);
      espera = setTimeout(montar, 150);
    });
    document.fonts.ready.then(montar);
  }

  const voces = document.querySelector('.voces'), perfil = voces && voces.closest('.perfil'), escritorio = matchMedia('(min-width: 64rem)');
  if (voces) {
    const items = [...voces.querySelectorAll('.voz')], cuenta = document.createElement('p');
    cuenta.className = 'voces-cuenta';
    cuenta.setAttribute('aria-hidden', 'true');
    cuenta.innerHTML = items.map(() => '<span></span>').join('');
    let actual = -1, viva = false;

    function mostrar(n, suave = true) {
      if (n === actual) return;
      const antes = items[actual];
      actual = n;
      items.forEach((it, i) => { it.toggleAttribute('inert', i !== n); it.setAttribute('aria-hidden', i !== n); });
      [...cuenta.children].forEach((s, i) => s.classList.toggle('activa', i === n));
      const nueva = items[n], partes = nueva.querySelectorAll('blockquote, figcaption');
      gsap.killTweensOf([...items.flatMap(it => [...it.querySelectorAll('blockquote, figcaption')])]);
      if (antes && suave) {
        antes.removeAttribute('inert');
        gsap.to(antes.querySelectorAll('blockquote, figcaption'), { y: -24, autoAlpha: 0, duration: .3, ease: 'power2.in', stagger: .04, onComplete: () => { if (items[actual] !== antes) antes.setAttribute('inert', ''); } });
        gsap.fromTo(partes, { y: 32, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .55, ease: 'power3.out', stagger: .08, delay: .22 });
      } else gsap.set(partes, { y: 0, autoAlpha: 1 });
    }

    const cuerpo = perfil.querySelector('.perfil-cuerpo');
    function leer() {
      const arriba = parseFloat(getComputedStyle(voces).top) || 0, c = cuerpo.getBoundingClientRect(), recorrido = Math.max(1, c.height - voces.offsetHeight);
      mostrar(Math.floor(clamp(0, .999, (arriba - c.top) / recorrido) * items.length));
    }

    function activar() {
      viva = escritorio.matches;
      voces.classList.toggle('voces-vivas', viva);
      if (viva) { voces.append(cuenta); actual = -1; mostrar(0, false); leer(); }
      else {
        cuenta.remove();
        items.forEach(it => { it.removeAttribute('inert'); it.removeAttribute('aria-hidden'); });
        gsap.set(items.flatMap(it => [...it.querySelectorAll('blockquote, figcaption')]), { clearProps: 'all' });
      }
    }
    addEventListener('scroll', () => viva && leer(), { passive: true });
    escritorio.addEventListener('change', activar);
    activar();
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
})();
