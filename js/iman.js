(() => {
  const SCRIPT = document.currentScript.src;
  const fichas = [...document.querySelectorAll('.ficha')], mural = document.querySelector('.mural');
  if (!mural || !fichas.length || !window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const LETRAS = [...'JHONVIVASUXUI'], TINTA = '#1C1A32', VIOLETA = '#672FF2', FUERZA = .55;
  const { clamp, interpolate, random } = gsap.utils, boton = mural.querySelector('.parar');
  const tramo = (a, b, v) => { const t = clamp(0, 1, (v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const raton = matchMedia('(hover: hover) and (pointer: fine)');
  const lienzo = document.createElement('canvas'), ctx = lienzo.getContext('2d');
  lienzo.className = 'iman';
  lienzo.setAttribute('aria-hidden', 'true');
  document.body.append(lienzo);

  const logos = {}, hojas = {};
  const nombres = [...new Set(fichas.flatMap(f => f.dataset.herramientas.split(' ').filter(Boolean)))];
  const cabecera = document.querySelector('.cabecera-fija');
  let fijos = [], ancho = 0, alto = 0, densidad = 1, cajas = [], textos = [], piezas = [], activa = null, parada = false, sucio = true, ultimo = -1;

  function hoja(pieza, color) {
    const clave = pieza + color;
    if (hojas[clave]) return hojas[clave];
    const h = document.createElement('canvas'), c = h.getContext('2d'), logo = logos[pieza];
    h.width = h.height = 96;
    c.fillStyle = color;
    if (logo) {
      const r = logo.naturalWidth / logo.naturalHeight || 1, w = r > 1 ? 88 : 88 * r, a = r > 1 ? 88 / r : 88;
      c.drawImage(logo, 48 - w / 2, 48 - a / 2, w, a);
      c.globalCompositeOperation = 'source-in';
      c.fillRect(0, 0, 96, 96);
    } else {
      c.font = '600 84px "Google Sans", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(pieza, 48, 54);
    }
    return hojas[clave] = h;
  }

  function medir() {
    fijos = [...cabecera.querySelectorAll('.marca, .menu-boton')].map(e => e.getBoundingClientRect()).map(r => ({ a: r.left, b: r.right, c: cabecera.offsetHeight / 2 - r.height / 2, d: cabecera.offsetHeight / 2 + r.height / 2 }));
    const y = scrollY, r = document.createRange();
    const caja = (c, extra) => ({ a: c.left, b: c.right, c: c.top + y, d: c.bottom + y, ...extra });
    cajas = fichas.filter(f => !f.hidden).map(f => caja(f.firstElementChild.getBoundingClientRect(), { ficha: f, logos: f.dataset.herramientas.split(' ').filter(n => logos[n]) }));
    textos = [...document.querySelectorAll('.mural-cabeza :is(h1, .entrada, button), .ficha:not([hidden]) :is(h2, h3, p, .apoyo, .estado), .otros > .titulo, .pie')].flatMap(el => {
      if (el.matches('button, .estado, .pie')) return caja(el.getBoundingClientRect());
      r.selectNodeContents(el);
      return [...r.getClientRects()].map(c => caja(c));
    });
    sucio = true;
  }

  function lienzoNuevo() {
    ancho = document.documentElement.clientWidth;
    alto = lienzo.offsetHeight;
    densidad = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (ancho * alto)));
    lienzo.width = Math.round(ancho * densidad);
    lienzo.height = Math.round(alto * densidad);
    const n = clamp(30, 90, Math.round(ancho * alto / 15000));
    medir();
    piezas = Array.from({ length: n }, () => nacer({}, random(0, .75)));
  }

  const lejos = (k, x, y) => Math.hypot(Math.max(k.a - x, 0, x - k.b), Math.max(k.c - y, 0, y - k.d));
  const aLaVista = () => cajas.filter(k => k.d > scrollY + 40 && k.c < scrollY + alto - 40);

  function nacer(g = {}, t = 0) {
    const vista = aLaVista();
    g.t = -1; g.iman = null; g.dura = 1;
    if (!vista.length) return g;
    const cerca = textos.filter(k => k.d > scrollY - 60 && k.c < scrollY + alto + 60);
    let x, y, libre = false;
    for (let i = 0; i < 24 && !libre; i++) {
      x = random(0, ancho); y = scrollY + random(0, alto * 1.04);
      libre = !vista.some(k => lejos(k, x, y) < 12) && !cerca.some(k => lejos(k, x, y) < 22);
    }
    if (!libre) return g;
    const imanes = [...vista].sort((a, b) => lejos(a, x, y) - lejos(b, x, y));
    const fuerte = activa && vista.find(k => k.ficha === activa);
    const iman = fuerte && Math.random() < .6 ? fuerte : imanes[Math.random() < .75 ? 0 : Math.min(1, imanes.length - 1)];
    const logo = iman.logos.length && Math.random() < .25;
    Object.assign(g, {
      x, y, t, ve: 0, pieza: logo ? random(iman.logos) : random(LETRAS),
      color: Math.random() < .14 ? VIOLETA : TINTA, lado: logo ? random(11, 16) : random(8, 13),
      fase: random(0, 6.28), gira: random(-.5, .5)
    });
    return tirar(g, iman);
  }

  function tirar(g, iman) {
    const dx = (iman.b - iman.a) * .5, dy = (iman.d - iman.c) * .5;
    g.iman = iman.ficha;
    g.u = clamp(.14, .86, (g.x - iman.a) / (dx * 2) + random(-.22, .22));
    g.v = clamp(.2, .8, (g.y - iman.c) / (dy * 2) + random(-.2, .2));
    g.dura = random(4.5, 7.5) + lejos(iman, g.x, g.y) / 500;
    return g;
  }

  function encender(ficha) {
    if (ficha === activa) return;
    activa = ficha;
    const iman = ficha && cajas.find(k => k.ficha === ficha);
    if (!iman || parada) return;
    piezas.forEach(g => {
      if (!g.iman || g.iman === ficha || g.t > .62 || g.t < 0 || (logos[g.pieza] && !iman.logos.includes(g.pieza)) || Math.random() < .3) return;
      Object.assign(g, { x: g.px ?? g.x, y: g.py ?? g.y });
      tirar(g, iman);
      g.t = .12;
      g.dura = random(2, 3.8);
    });
  }

  function pintar(dt, t) {
    const baja = scrollY, mapa = new Map(cajas.map(k => [k.ficha, k]));
    const cerca = textos.filter(k => k.d > baja - 40 && k.c < baja + alto + 40);
    if (!cabecera.matches('.escondida')) fijos.forEach(k => cerca.push({ a: k.a, b: k.b, c: k.c + baja, d: k.d + baja }));
    ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
    ctx.clearRect(0, 0, ancho, alto);
    for (const g of piezas) {
      const k = g.iman && mapa.get(g.iman);
      if (!k) { if (dt && (g.iman || Math.random() < .08)) nacer(g); continue; }
      g.t += dt / g.dura;
      const m = clamp(0, 1, g.t), ida = m ** 3.2;
      const fx = k.a + (k.b - k.a) * g.u, fy = k.c + (k.d - k.c) * g.v, flota = (1 - ida) * 9;
      const x = g.px = interpolate(g.x, fx, ida) + Math.sin(t * .7 + g.fase) * flota;
      const y = g.py = interpolate(g.y, fy, ida) + Math.cos(t * .9 + g.fase) * flota;
      const borde = lejos(k, x, y), dentro = borde === 0;
      if (dt && (m >= 1 || (dentro && x - k.a > 30 && k.b - x > 30 && y - k.c > 30 && k.d - y > 30) || y < baja - 120 || y > baja + alto + 160)) { nacer(g); continue; }
      const libre = cerca.reduce((v, z) => Math.min(v, tramo(g.lado * .55, g.lado * .55 + 16, lejos(z, x, y))), 1);
      g.ve = dt ? g.ve + (libre - g.ve) * Math.min(1, dt * 14) : Math.min(g.ve, libre);
      const ve = Math.min(libre, g.ve) * tramo(0, .1, m) * interpolate(.6, 1, tramo(0, .7, m)) * FUERZA;
      if (ve < .02) continue;
      const tira = tramo(70, 0, borde) * tramo(.4, .8, m), angulo = Math.atan2(fy - y, fx - x), giro = g.gira * (1 - ida);
      ctx.globalAlpha = ve;
      ctx.setTransform(densidad, 0, 0, densidad, x * densidad, (y - baja) * densidad);
      ctx.rotate(angulo);
      ctx.scale(1 + tira * .25, 1 - tira * .18);
      ctx.rotate(giro - angulo);
      ctx.drawImage(hoja(g.pieza, g.color), -g.lado / 2, -g.lado / 2, g.lado, g.lado);
    }
    ctx.globalAlpha = 1;
  }

  function centrar() {
    if (raton.matches) return;
    const medio = scrollY + innerHeight / 2;
    encender(aLaVista().reduce((m, k) => !m || lejos(k, ancho / 2, medio) < lejos(m, ancho / 2, medio) ? k : m, null)?.ficha || null);
  }

  const cargar = n => { const i = new Image(); i.src = new URL(`../assets/herramientas/${n}.svg`, SCRIPT).href; return i.decode().then(() => { logos[n] = i; }, () => {}); };
  Promise.all([document.fonts.load('600 84px "Google Sans"').catch(() => {}), ...nombres.map(cargar)]).then(() => {
    lienzoNuevo();
    centrar();
    boton.hidden = false;
    medir();
    gsap.ticker.add((t, delta) => {
      if (parada && !sucio && ultimo === scrollY) return;
      pintar(parada ? 0 : Math.min(delta, 50) / 1000, t);
      ultimo = scrollY;
      sucio = false;
    });
    addEventListener('mural-cambia', () => { medir(); centrar(); });
    let pedido = 0;
    addEventListener('scroll', () => { pedido = pedido || requestAnimationFrame(() => { pedido = 0; centrar(); }); }, { passive: true });
    fichas.forEach(f => {
      f.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') encender(f); });
      f.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') encender(null); });
      f.addEventListener('focusin', () => encender(f));
      f.addEventListener('focusout', () => { if (raton.matches) encender(null); });
    });
    boton.addEventListener('click', () => {
      parada = !parada;
      boton.classList.toggle('parada', parada);
      boton.setAttribute('aria-label', (document.documentElement.lang === 'en') ? (parada ? 'Resume the letters and logos' : 'Pause the letters and logos') : (parada ? 'Reanudar las letras y los logos' : 'Parar las letras y los logos'));
    });
    let w = innerWidth, h = innerHeight, espera;
    addEventListener('resize', () => {
      if (innerWidth === w && Math.abs(innerHeight - h) < 120) return;
      w = innerWidth; h = innerHeight;
      clearTimeout(espera);
      espera = setTimeout(lienzoNuevo, 150);
    });
  });
})();
