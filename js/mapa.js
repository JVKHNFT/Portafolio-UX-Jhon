(() => {
  const hago = document.querySelector('.hago'), mapa = hago && hago.querySelector('.mapa');
  if (!mapa || !window.gsap) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, SVG = 'http://www.w3.org/2000/svg';
  const nodos = [...mapa.querySelectorAll('.nodo')], cajas = nodos.map(n => n.querySelector('.nodo-caja')), ancha = matchMedia('(min-width: 60rem)');
  const crear = (tipo, datos, padre) => { const e = document.createElementNS(SVG, tipo); for (const k in datos) e.setAttribute(k, datos[k]); padre.append(e); return e; };

  const svg = crear('svg', { class: 'mapa-lineas', 'aria-hidden': 'true' }, mapa);
  let lineas = [];
  const vistos = new Set();

  function borde(i, lado) {
    const n = nodos[i], c = cajas[i], x = n.offsetLeft + c.offsetLeft + gsap.getProperty(n, 'x'), y = n.offsetTop + c.offsetTop + gsap.getProperty(n, 'y');
    const w = c.offsetWidth, h = c.offsetHeight;
    return { izq: [x, y + h / 2, -1, 0], der: [x + w, y + h / 2, 1, 0], arr: [x + w - 24, y, 0, -1], abajoDer: [x + w - 24, y + h, 0, 1], abajoIzq: [x + 24, y + h, 0, 1] }[lado];
  }
  function trazar() {
    svg.setAttribute('viewBox', `0 0 ${mapa.clientWidth} ${mapa.clientHeight}`);
    for (const l of lineas) {
      const a = borde(l.de, l.sale), b = borde(l.a, l.entra), d = Math.max(28, Math.hypot(b[0] - a[0], b[1] - a[1]) * .45);
      l.trazo.setAttribute('d', `M${a[0]} ${a[1]}C${a[0] + a[2] * d} ${a[1] + a[3] * d} ${b[0] + b[2] * d} ${b[1] + b[3] * d} ${b[0]} ${b[1]}`);
      [[l.p1, a], [l.p2, b]].forEach(([p, q]) => { p.setAttribute('cx', q[0]); p.setAttribute('cy', q[1]); });
    }
  }
  function unir(l, ya) {
    if (l.unida) return;
    l.unida = true;
    if (ya) return gsap.set([l.trazo, l.p1, l.p2], { clearProps: 'all' });
    gsap.timeline()
      .to(l.p1, { scale: 1, duration: .3, ease: 'back.out(2)' })
      .to(l.trazo, { strokeDashoffset: 0, duration: .6, ease: 'power2.inOut' }, .1)
      .to(l.p2, { scale: 1, duration: .3, ease: 'back.out(2)' }, .6)
      .set(l.trazo, { clearProps: 'all' });
  }
  function conectar() {
    svg.replaceChildren();
    const pares = ancha.matches
      ? [[0, 1, 'der', 'izq'], [0, 2, 'der', 'izq'], [1, 2, 'abajoDer', 'arr'], [1, 3, 'der', 'izq'], [2, 3, 'der', 'izq']]
      : [[0, 1, 'abajoIzq', 'izq'], [1, 2, 'abajoDer', 'der'], [2, 3, 'abajoIzq', 'izq']];
    lineas = pares.map(([de, a, sale, entra]) => {
      const g = crear('g', { class: 'union' }, svg);
      const l = { de, a, sale, entra, g, trazo: crear('path', { pathLength: 1 }, g), p1: crear('circle', { r: 5 }, g), p2: crear('circle', { r: 5 }, g) };
      gsap.set(l.trazo, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set([l.p1, l.p2], { scale: 0, transformOrigin: '50% 50%' });
      if (vistos.has(de) && vistos.has(a)) unir(l, true);
      return l;
    });
    trazar();
  }

  function mostrar(i, ya) {
    if (vistos.has(i)) return;
    vistos.add(i);
    const fuera = nodos[i].firstElementChild, listo = () => lineas.forEach(l => { if ((l.de === i || l.a === i) && vistos.has(l.de) && vistos.has(l.a)) unir(l, ya); });
    if (ya) { gsap.set(fuera, { clearProps: 'all' }); return listo(); }
    gsap.to(fuera, { opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.4)', delay: ancha.matches ? [0, .3, .45, .8][i] : 0, clearProps: 'all', onStart: () => gsap.delayedCall(.35, listo) });
  }
  if (quieto) nodos.forEach((n, i) => vistos.add(i));
  else {
    gsap.set(nodos.map(n => n.firstElementChild), { opacity: 0, scale: .86 });
    const ojo = new IntersectionObserver(es => es.forEach(e => {
      const pasada = e.boundingClientRect.bottom < 0;
      if (e.isIntersecting || pasada) { ojo.unobserve(e.target); mostrar(nodos.indexOf(e.target), pasada); }
    }), { threshold: .35 });
    nodos.forEach(n => { ojo.observe(n); n.addEventListener('focusin', () => mostrar(nodos.indexOf(n), true)); });
  }
  conectar();

  const senalar = (i, si) => lineas.forEach(l => { if (l.de === i || l.a === i) l.g.classList.toggle('viva-ahora', si); });
  nodos.forEach((n, i) => {
    n.addEventListener('pointerenter', e => e.pointerType === 'mouse' && senalar(i, true));
    n.addEventListener('pointerleave', () => senalar(i, false));
    n.addEventListener('focusin', () => senalar(i, true));
    n.addEventListener('focusout', () => senalar(i, false));
  });

  const guia = hago.querySelector('.mapa-guia'), recolocar = guia.querySelector('button'), raton = matchMedia('(hover: hover) and (pointer: fine)');
  let arrastres = [];
  function preparar() {
    arrastres.forEach(d => d.kill());
    arrastres = [];
    guia.hidden = !raton.matches || !window.Draggable;
    mapa.classList.toggle('movible', !guia.hidden);
    if (guia.hidden) return;
    arrastres = Draggable.create(nodos, {
      type: 'x,y', bounds: hago.querySelector('.mapa-marco'), edgeResistance: .85, minimumMovement: 4, cursor: 'grab', activeCursor: 'grabbing', zIndexBoost: true,
      onDrag: trazar, onDragEnd: trazar,
      onDragStart() { gsap.killTweensOf(nodos); recolocar.disabled = false; }
    });
  }
  function volver(ya) {
    recolocar.disabled = true;
    gsap.to(nodos, { x: 0, y: 0, duration: ya || quieto ? 0 : .7, ease: 'power3.out', stagger: ya || quieto ? 0 : .04, overwrite: true, onUpdate: trazar, onComplete: trazar });
  }
  if (window.Draggable) gsap.registerPlugin(Draggable);
  preparar();
  recolocar.addEventListener('click', () => volver());
  raton.addEventListener('change', () => { volver(true); preparar(); });
  ancha.addEventListener('change', () => { volver(true); conectar(); });
  new ResizeObserver(trazar).observe(mapa);
  document.fonts.ready.then(trazar);

  if (quieto || !window.SplitText) return;
  gsap.registerPlugin(SplitText);
  const alVer = (el, hacer) => new IntersectionObserver(([e], o) => { if (e.isIntersecting || e.boundingClientRect.bottom < 0) { o.disconnect(); hacer(e.isIntersecting); } }, { threshold: .3 }).observe(el);
  const sello = padre => { const s = document.createElement('span'); s.className = 'seleccion'; padre.append(s); return s; };
  document.fonts.ready.then(() => {
    const titular = hago.querySelector('.hago-titular'), t = new SplitText(titular, { type: 'words', wordsClass: 'con-seleccion' }), sellos = t.words.map(sello);
    alVer(titular, se => {
      if (!se) return t.revert();
      gsap.to(sellos, { y: () => innerHeight * .55, rotation: () => gsap.utils.random(-50, 50), duration: .95, ease: 'power2.in', stagger: .09, delay: .15 });
      gsap.to(sellos, { opacity: 0, duration: .3, stagger: .09, delay: .8, onComplete: () => t.revert() });
    });
    const texto = hago.querySelector('.hago-texto');
    const p = new SplitText(texto, { type: 'lines', aria: 'none', linesClass: 'con-seleccion' }), tapas = p.lines.map(sello);
    alVer(texto, se => {
      if (!se) return p.revert();
      gsap.to(tapas, { scaleX: 0, transformOrigin: '100% 50%', duration: .6, ease: 'power3.inOut', stagger: .1, onComplete: () => p.revert() });
    });
  });
})();
