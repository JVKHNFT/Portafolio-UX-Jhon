const SCRIPT = document.currentScript.src;
(() => {
  const viaje = document.querySelector('.viaje');
  if (!viaje || !window.gsap || !CSS.supports('overflow', 'clip') || !CSS.supports('height', '1lvh')) return;
  const { clamp, interpolate, random } = gsap.utils;
  const escena = viaje.querySelector('.viaje-escena'), titulo = viaje.querySelector('.titulo'), vista = viaje.querySelector('.viaje-vista');
  const lista = viaje.querySelector('.etapas'), etapas = [...lista.children], boton = viaje.querySelector('.parar');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');

  const LOGOS = [['wordpress', 0], ['shopify', 0], ['html', .05], ['css', .05], ['elementor', .1], ['figma', .15], ['miro', .2], ['adobe-xd', .22], ['canva', .25],
    ['visual-studio-code', .36], ['javascript', .68], ['claude', .7], ['chatgpt', .72], ['google-analytics', .75], ['meta', .78]];
  const PALABRAS = [['UX', 0], ['UI', 0], ['Wireframes', .12], ['User journey', .18], ['Spline', .24],
    ...(document.documentElement.lang === 'en' ? [['Design system', .36], ['Prototypes', .4], ['User stories', .45]] : [['Sistema de diseño', .36], ['Prototipos', .4], ['Historias de usuario', .45]]), ['Liquid', .68], ['Klaviyo', .72], ['CRO', .78]];
  const LETRAS = [...'JHONVIVASUXUI'], TINTA = '#1C1A32', VIOLETA = '#672FF2';

  const crear = (clase, dentro = '') => { const d = document.createElement('div'); d.className = clase; d.setAttribute('aria-hidden', 'true'); d.innerHTML = dentro; return d; };
  const cinta = '0123456789'.repeat(2).replace(/./g, '<span>$&</span>');
  const lado = crear('viaje-lado', `<canvas class="viaje-lluvia"></canvas><p class="viaje-anio">${`<span class="viaje-cifra"><span>${cinta}</span></span>`.repeat(4)}</p><p class="viaje-donde"></p>`);
  const via = crear('viaje-via', '<div class="viaje-hecho"></div><div class="viaje-cursor"><svg viewBox="1443 1450 276 218"><polygon fill="#672FF2" points="1718.62,1497.43 1620.22,1554.31 1618.74,1667.95 1443.6,1450.85"/></svg></div>');
  const anio = lado.querySelector('.viaje-anio'), donde = lado.querySelector('.viaje-donde'), rollos = [...lado.querySelectorAll('.viaje-cifra > span')];
  const hecho = via.firstChild, cursor = via.lastChild, lienzo = lado.firstChild, ctx = lienzo.getContext('2d');

  const giros = etapas.reduce((lista, li) => {
    const antes = lista.at(-1);
    lista.push([...li.dataset.anio].map((c, i) => antes ? antes[i] + (c - antes[i] % 10 + 10) % 10 : +c));
    return lista;
  }, []);

  const estado = { p: 0 };
  let vivo = false, visible = false, parada = false, actual = -1, gotas = [], imagenes = null, hojas = {}, caja = null;

  const tramo = (a, b, v) => { const t = clamp(0, 1, (v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const largo = () => viaje.offsetHeight - escena.offsetHeight;
  const recorrido = () => parseFloat(getComputedStyle(escena).top) - viaje.getBoundingClientRect().top;
  const destino = () => clamp(0, 1, recorrido() / largo());

  function poner(i, animar) {
    if (i === actual) return;
    actual = i;
    const d = animar ? .9 : 0;
    rollos.forEach((r, n) => gsap.to(r, { y: `${-giros[i][n]}em`, duration: d, delay: animar ? (3 - n) * .06 : 0, ease: 'power3.inOut', overwrite: true }));
    gsap.killTweensOf(donde);
    if (!animar) { donde.textContent = etapas[i].dataset.donde; gsap.set(donde, { opacity: 1 }); return medirTextos(); }
    gsap.timeline().to(donde, { opacity: 0, duration: .2 }).add(() => { donde.textContent = etapas[i].dataset.donde; medirTextos(); }).to(donde, { opacity: 1, duration: .3 });
  }

  function colocar(animar = true) {
    const u = estado.p * etapas.length;
    let lugar = 0;
    for (let k = 1; k < etapas.length; k++) lugar += tramo(k - .22, k + .22, u);
    gsap.set(lista, { yPercent: -100 * lugar });
    gsap.set(hecho, { scaleY: estado.p });
    gsap.set(cursor, { yPercent: 100 * estado.p });
    poner(Math.round(lugar), animar);
  }
  function mirar() {
    if (!vivo) return;
    const p = destino();
    if (p !== estado.p) gsap.to(estado, { p, duration: .35, ease: 'power2.out', overwrite: true, onUpdate: colocar });
  }

  function hoja(g) {
    const color = g.desde >= Math.floor(Math.min(estado.p, .999) * 3) / 3 ? VIOLETA : TINTA, clave = g.texto + g.logo + color;
    if (hojas[clave]) return hojas[clave];
    const h = document.createElement('canvas'), c = h.getContext('2d');
    if (g.logo) {
      h.width = h.height = 96;
      c.drawImage(imagenes[g.logo], 4, 4, 88, 88);
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = color;
      c.fillRect(0, 0, 96, 96);
    } else {
      const letra = '500 40px "Google Sans", sans-serif';
      c.font = letra;
      h.width = Math.ceil(c.measureText(g.texto).width) + 8; h.height = 56;
      c.font = letra; c.fillStyle = color; c.textBaseline = 'middle';
      c.fillText(g.texto, 4, 29);
    }
    return hojas[clave] = h;
  }
  function nacer(g, y) {
    const { p } = estado, etapa = Math.floor(Math.min(p, .999) * 3) / 3, r = Math.random();
    const elegir = piezas => {
      const ya = piezas.filter(([n, t]) => t <= p && (!imagenes || piezas !== LOGOS || imagenes[n])), nuevas = ya.filter(([, t]) => t >= etapa);
      return random(nuevas.length && Math.random() < .5 ? nuevas : ya.length ? ya : [null]);
    };
    const logo = r < .56 && elegir(LOGOS), palabra = !logo && r < .7 && elegir(PALABRAS), pieza = logo || palabra, cerca = random(0, 1);
    Object.assign(g, {
      logo: logo ? logo[0] : '', texto: logo ? '' : palabra ? palabra[0] : random(LETRAS), desde: pieza ? pieza[1] : -1,
      alto: logo ? interpolate(18, 34, cerca) : palabra ? 21 : interpolate(14, 20, cerca), fuerza: interpolate(.4, .95, cerca),
      v: interpolate(50, 105, cerca), fase: random(0, 6.28), y, viva: true
    });
    const h = hoja(g);
    g.ancho = g.alto * h.width / h.height;
    const arriba = gotas.filter(o => o !== g && o.viva && o.y < 90);
    let mejor = -1e9;
    for (let i = 0; i < 12; i++) {
      const x = random(4, Math.max(5, caja.w - g.ancho - 4));
      const hueco = Math.min(1e6, ...arriba.map(o => Math.max(o.x - x - g.ancho, x - o.x - o.ancho) + Math.max(0, o.y)));
      if (hueco > mejor) { mejor = hueco; g.x = x; }
    }
    if (mejor < 4) { g.viva = false; g.espera = .25; }
  }
  function medirTextos() {
    if (!caja) return;
    const l = lienzo.getBoundingClientRect(), zona = (el, minimo) => { const r = el.getBoundingClientRect(); return { a: r.left - l.left, b: r.right - l.left, c: r.top - l.top, d: r.bottom - l.top, minimo }; };
    caja.zonas = [zona(anio, .14), zona(donde, 0), zona(boton, 0)];
  }
  function medir() {
    const e = escena.getBoundingClientRect(), l = lado.getBoundingClientRect(), columnas = getComputedStyle(via).gridColumnStart !== getComputedStyle(lado).gridColumnStart && via.getBoundingClientRect().top < l.bottom - 40;
    const x = 0, w = (columnas ? l.right : e.right) - x, y = titulo.getBoundingClientRect().bottom - e.top, h = (columnas ? e.height : l.bottom - e.top) - y;
    const densidad = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = Math.round(w * densidad); lienzo.height = Math.round(h * densidad);
    Object.assign(lienzo.style, { width: `${w}px`, height: `${h}px`, left: `${x - l.left}px`, top: `${y - (l.top - e.top)}px` });
    caja = { w, h, densidad, zonas: [] };
    const n = clamp(40, 180, Math.round(w * h / 2300));
    gotas = Array.from({ length: n }, () => ({ viva: false, espera: random(0, 2.5) }));
    medirTextos();
  }
  function pintar(dt) {
    ctx.setTransform(caja.densidad, 0, 0, caja.densidad, 0, 0);
    ctx.clearRect(0, 0, caja.w, caja.h);
    const cuantas = gotas.length * interpolate(.14, 1, estado.p ** 1.3);
    gotas.forEach((g, i) => {
      if (!g.viva) {
        if (i >= cuantas || (g.espera -= dt) > 0) return;
        nacer(g, -40);
        if (!g.viva) return;
      }
      g.y += g.v * dt;
      if (g.y > caja.h) { g.viva = false; g.espera = random(0, .8); return; }
      const x = g.x + Math.sin(g.fase + g.y / 70) * 5, cx = x + g.ancho / 2, cy = g.y + g.alto / 2;
      let ve = g.fuerza * tramo(0, 50, g.y + 10) * (1 - tramo(caja.h - Math.min(90, caja.h * .3), caja.h - 20, g.y));
      for (const z of caja.zonas) {
        const d = Math.hypot(Math.max(z.a - x - g.ancho, 0, x - z.b), Math.max(z.c - g.y - g.alto, 0, g.y - z.d));
        ve = Math.min(ve, interpolate(z.minimo, 1, tramo(2, 26, d)));
      }
      if (ve < .02) return;
      ctx.globalAlpha = ve;
      ctx.drawImage(hoja(g), cx - g.ancho / 2, cy - g.alto / 2, g.ancho, g.alto);
    });
    ctx.globalAlpha = 1;
  }
  gsap.ticker.add((t, delta) => { if (vivo && visible && imagenes && caja && !parada) pintar(Math.min(delta, 50) / 1000); });

  const cargar = ([n]) => { const i = new Image(); i.src = new URL(`../assets/herramientas/${n}.svg`, SCRIPT).href; return i.decode().then(() => [n, i], () => [n, null]); };
  let pedidas = false;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible || pedidas) return;
    pedidas = true;
    Promise.all(LOGOS.map(cargar)).then(l => { imagenes = Object.fromEntries(l); });
  }, { rootMargin: '200px' }).observe(viaje);

  function apagar() {
    vivo = false;
    gsap.killTweensOf(estado);
    viaje.classList.remove('viaje-fija');
    lado.remove(); via.remove();
    boton.hidden = true;
    gsap.set(lista, { clearProps: 'all' });
  }
  function ajustar() {
    if (quieto.matches) return apagar();
    viaje.classList.add('viaje-fija');
    titulo.after(lado, via);
    boton.hidden = false;
    const cabe = etapas.every(li => li.firstElementChild.offsetHeight + 12 <= vista.clientHeight) && anio.offsetHeight + donde.offsetHeight <= lado.clientHeight && anio.offsetWidth <= lado.clientWidth;
    if (!cabe) return apagar();
    vivo = true;
    gsap.killTweensOf(estado);
    estado.p = destino(); actual = -1;
    medir(); colocar(false); medirTextos();
  }

  boton.addEventListener('click', () => {
    parada = !parada;
    boton.classList.toggle('parada', parada);
    boton.setAttribute('aria-label', (document.documentElement.lang === 'en') ? (parada ? 'Resume the rain of logos' : 'Pause the rain of logos') : (parada ? 'Reanudar la lluvia de logos' : 'Parar la lluvia de logos'));
  });
  etapas.forEach((li, i) => li.addEventListener('focusin', () => {
    if (vivo && i !== Math.min(etapas.length - 1, Math.floor(destino() * etapas.length)))
      requestAnimationFrame(() => scrollTo({ top: scrollY - recorrido() + (i + .5) / etapas.length * largo(), behavior: 'instant' }));
  }));
  addEventListener('scroll', mirar, { passive: true });
  let ancho = innerWidth, altura = innerHeight;
  addEventListener('resize', () => {
    if (innerWidth === ancho && Math.abs(innerHeight - altura) < 120) return;
    ancho = innerWidth; altura = innerHeight; ajustar();
  });
  quieto.addEventListener('change', ajustar);
  document.fonts.ready.then(ajustar);
})();
