(() => {
  const raiz = document.documentElement, caja = document.querySelector('.precarga');
  if (!caja || !raiz.classList.contains('cargando')) return;
  if (!window.gsap) { raiz.classList.remove('cargando'); return; }
  const { clamp, interpolate, random, shuffle } = gsap.utils;
  const fondo = caja.querySelector('.precarga-fondo'), lienzo = caja.querySelector('canvas'), ctx = lienzo.getContext('2d');
  const cuenta = caja.querySelector('.precarga-cuenta'), cifra = cuenta.firstElementChild;
  const SEGUNDOS = 1.8, LIMITE = 7;
  const suave = gsap.parseEase('power3.inOut');
  const tramo = (a, b, v) => { const t = clamp(0, 1, (v - a) / (b - a)); return t * t * (3 - 2 * t); };

  const ocultos = [...document.body.children].filter(e => e !== caja && !e.inert && e.tagName !== 'SCRIPT');
  ocultos.forEach(e => { e.inert = true; });
  scrollTo(0, 0);

  const partes = [document.fonts.load('600 34px "Google Sans"')];
  partes.push(new Promise(r => window.jotaHero ? r() : addEventListener('jota-lista', r, { once: true })));
  partes.push(new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
  [...document.images].filter(i => i.loading !== 'lazy').forEach(i => partes.push(i.decode()));
  let hechas = 0, visto = 0, reloj = 0, armado = -1;
  partes.forEach(p => Promise.resolve(p).catch(() => {}).then(() => { hechas++; }));

  let W = 0, H = 0, radio = 0, gotas = [], piezas = [];
  function medir() {
    W = caja.clientWidth; H = caja.clientHeight;
    const d = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = Math.round(W * d); lienzo.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const antes = cifra.textContent;
    cifra.textContent = '100';
    radio = cuenta.offsetWidth / 2 + 26;
    cifra.textContent = antes;
  }
  function sembrar() {
    const { huecos, iconos } = window.jotaHero;
    let sitios = huecos();
    if (!sitios.length) sitios = Array.from({ length: 260 }, (_, i) => ({ color: i % 3 ? '#1C1A32' : '#672FF2', icono: i % 7 === 0 && iconos > 0, pieza: i % 7 === 0 && iconos ? i / 7 % iconos : 'JHONVIVASUXUI'[i % 13], suelta: true }));
    const cuantas = Math.min(sitios.length, clamp(150, 900, Math.round(W * H / 1500)));
    const logos = sitios.filter(s => s.icono), letras = shuffle(sitios.filter(s => !s.icono));
    const elegidos = shuffle([...logos, ...letras].slice(0, cuantas));
    const mapa = new Map();
    gotas = elegidos.map((s, i) => {
      const cerca = random(0, 1), g = { i, s, x: random(0, W), y: random(-30, H), v: interpolate(70, 190, cerca), lado: s.icono ? interpolate(16, 30, cerca) : interpolate(17, 30, cerca), fuerza: Math.round(interpolate(2, 6, cerca)), ve: 0 };
      mapa.set(s, g);
      return g;
    });
    piezas = sitios.map(s => ({ s, g: mapa.get(s) || random(gotas), propia: mapa.has(s), espera: random(.1, .6), dura: random(.95, 1.3), curva: random(-70, 70) }));
  }
  function apartar(x, y, margen) {
    const dx = x - W / 2, dy = y - H / 2, d = Math.hypot(dx, dy) || .01, r = radio + margen, fuera = r * 1.75;
    if (d >= fuera) return [x, y];
    const k = (r + d * (fuera - r) / fuera) / d;
    return [W / 2 + dx * k, H / 2 + dy * k];
  }
  function dibujar(s, x, y, lado, fuerza, ve) {
    if (ve < .02 || lado < .5) return;
    ctx.globalAlpha = ve;
    ctx.drawImage(window.jotaHero.hoja(s.color, s.pieza, fuerza), x - lado / 2, y - lado / 2, lado, lado);
  }
  function llover(dt) {
    const hay = gotas.length * interpolate(.12, 1, visto / 100);
    for (const g of gotas) {
      g.y += g.v * dt;
      if (g.y > H + 30) { g.y = -30; g.x = random(0, W); }
      g.ve = clamp(0, 1, g.ve + (g.i < hay ? 1 : -1) * dt * 4);
      [g.px, g.py] = apartar(g.x, g.y, g.lado / 2);
      dibujar(g.s, g.px, g.py, g.lado, g.fuerza, g.ve);
    }
  }
  function armar(t) {
    const m = window.jotaHero.marco();
    let quedan = 0;
    for (const p of piezas) {
      const { s, g } = p, u = clamp(0, 1, (t - p.espera) / p.dura), q = suave(u);
      if (u < 1) quedan++;
      const caida = g.v * t * (1 - q);
      if (s.llegada) continue;
      if (u === 1 && t > 1.4) s.llegada = true;
      if (s.suelta) { if (p.propia) dibujar(s, g.px, g.py + g.v * t, g.lado, g.fuerza, 1 - tramo(0, .8, t)); continue; }
      const x = interpolate(g.px, m.left + s.px, q) + Math.sin(Math.PI * q) * p.curva, y = interpolate(g.py + caida, m.top + s.py, q) + Math.sin(Math.PI * q) * p.curva * .4;
      dibujar(s, x, y, interpolate(p.propia ? g.lado : 0, s.pl, q), q > .5 ? s.fuerza : g.fuerza, interpolate(1, s.ve ?? 1, q));
    }
    return quedan;
  }

  function acabar() {
    gsap.ticker.remove(paso);
    removeEventListener('resize', medir);
    caja.classList.add('sale');
    raiz.classList.remove('cargando');
    history.scrollRestoration = 'auto';
    ocultos.forEach(e => { e.inert = false; });
    dispatchEvent(new Event('precarga-fin'));
    requestAnimationFrame(() => requestAnimationFrame(() => caja.remove()));
  }
  function paso(_, delta) {
    if (!raiz.classList.contains('cargando')) return acabar();
    const dt = Math.min(delta, 50) / 1000;
    reloj += dt;
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    const lista = !!window.jotaHero;
    if (lista && !gotas.length) sembrar();
    if (armado < 0) {
      const tope = hechas === partes.length || reloj > LIMITE ? 100 : Math.min(99, hechas / partes.length * 100);
      visto = Math.min(visto + dt * 100 / SEGUNDOS, Math.max(visto, tope));
      const n = Math.floor(visto + .001);
      if (cifra.textContent !== String(n)) { cifra.textContent = n; cuenta.setAttribute('aria-valuenow', n); }
      if (lista) llover(dt);
      if (n < 100) return;
      if (!lista) return acabar();
      armado = 0;
      gsap.to(cuenta, { opacity: 0, scale: .92, duration: .35, delay: .1, ease: 'power2.in' });
      gsap.to(fondo, { opacity: 0, duration: .8, delay: .55, ease: 'power1.inOut' });
      return;
    }
    armado += dt;
    if (!armar(armado)) acabar();
  }
  medir();
  document.fonts.ready.then(medir);
  addEventListener('resize', medir);
  gsap.ticker.add(paso);
})();
