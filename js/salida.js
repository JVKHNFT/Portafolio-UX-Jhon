(() => {
  const SCRIPT = document.currentScript.src;
  const salida = document.querySelector('.salida');
  if (!salida || !window.gsap || !window.SplitText || matchMedia('(prefers-reduced-motion: reduce)').matches || !CSS.supports('overflow', 'clip') || !CSS.supports('height', '1lvh')) return;
  gsap.registerPlugin(SplitText);
  const { clamp, interpolate, random } = gsap.utils;
  const escena = salida.querySelector('.salida-escena'), sitio = salida.querySelector('.salida-cursor svg'), titulo = salida.querySelector('h1'), texto = salida.querySelector('.entrada'), siguiente = salida.nextElementSibling, boton = salida.querySelector('.parar');
  const datos = sitio.parentNode.dataset, vista = sitio.viewBox.baseVal, [EX, EY] = (datos.eje || '0 148').split(' ').map(Number);
  const forma = new Path2D(sitio.querySelector('path').getAttribute('d')), CAJA = { x: vista.x, y: vista.y, w: vista.width, h: vista.height }, GROSOR = 22;
  const GIRO = +(datos.giro || 0) / 180, ANCLAR = 'anclar' in datos, ATRAER = 'atraer' in datos, FUNDIDO = 'fundido' in datos, PIEZA = +(datos.pieza || 1), VAIVEN = +(datos.vaiven || 1);
  const I1 = GIRO ? .5 : .06, I2 = GIRO ? .58 : .16;
  const LETRAS = 'JHONVIVASUXUI', VIOLETA = '#672FF2';
  const LOGOS = ['figma', 'miro', 'adobe-xd', 'hotjar', 'claude', 'shopify', 'html', 'css', 'visual-studio-code', 'canva'];
  const lienzo = document.createElement('canvas'), ctx = lienzo.getContext('2d');
  lienzo.className = 'salida-lienzo';
  lienzo.setAttribute('aria-hidden', 'true');
  escena.prepend(lienzo);
  salida.classList.add('salida-viva');

  const tramo = (a, b, v) => { const t = clamp(0, 1, (v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const estado = { p: 0, vida: 0 }, hojas = {};
  let logos = [], piezas = [], corriente = [], caja = null, rotura = null, letras = [], parada = false, visible = true, sucio = true, reloj = 0;

  function hoja(pieza, fuerza) {
    const clave = `${pieza}/${fuerza}`;
    if (hojas[clave]) return hojas[clave];
    const h = document.createElement('canvas'), c = h.getContext('2d'), logo = typeof pieza === 'number';
    h.width = h.height = 96;
    c.globalAlpha = fuerza / 6;
    if (logo) {
      const img = logos[pieza], r = img.naturalWidth / img.naturalHeight || 1, w = r > 1 ? 88 : 88 * r, a = r > 1 ? 88 / r : 88;
      c.drawImage(img, 48 - w / 2, 48 - a / 2, w, a);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = VIOLETA;
      c.fillRect(0, 0, 96, 96);
    } else {
      c.fillStyle = VIOLETA;
      c.font = '600 68px "Google Sans", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(pieza, 48, 50);
    }
    return hojas[clave] = h;
  }

  function sembrar(paso, tam) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const en = (x, y) => ctx.isPointInPath(forma, x, y);
    const cabe = (x, y, r) => [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].every(([i, j]) => en(x + i * r, y + j * r));
    const puestos = [];
    piezas = [];
    const nueva = (x, y, z, pieza, lado) => {
      const a = Math.atan2(y - EY, x - EX) + random(-.5, .5), base = FUNDIDO ? 1 - tramo(.62, 1, (y - CAJA.y) / CAJA.h) * .9 : 1;
      piezas.push({ x: x - EX, y: y - EY, base, z, pieza, lado, ruido: random(-1, 1), ruido2: random(-1, 1), a, lejos: random(.25, 1.15), crece: random(.6, 3.4), gira: random(-4, 4), golpe: 0, lleno: 1, pedido: false });
    };
    for (let i = 0; logos.length && i < 1800; i++) {
      const x = random(CAJA.x, CAJA.x + CAJA.w), y = random(CAJA.y, CAJA.y + CAJA.h);
      if (!cabe(x, y, tam * .48) || puestos.some(o => Math.hypot(o.x - x, o.y - y) < tam * 1.35)) continue;
      nueva(x, y, GROSOR, puestos.length % logos.length, tam);
      puestos.push({ x, y });
    }
    for (let capa = 0; capa < 3; capa++) for (let y = paso / 2, fila = 0; y < CAJA.h; y += paso, fila++) for (let x = CAJA.x + paso / 2, col = 0; x < CAJA.x + CAJA.w; x += paso * .8, col++) {
      const px = x + (capa ? random(-.5, .5) * paso : 0), py = y + (capa ? random(-.5, .5) * paso : 0);
      if (!en(px, py) || puestos.some(o => Math.hypot(o.x - px, o.y - py) < tam * .52 + paso * .4)) continue;
      nueva(px, py, [GROSOR, -GROSOR, 0][capa], LETRAS[(col + fila * 4) % LETRAS.length], paso * 1.45);
    }
  }

  function nacer(g, t) {
    let h;
    const cerca = q => !ATRAER || Math.hypot(q.x, q.y) < CAJA.h * .2;
    for (let i = 0; i < 40 && !h; i++) { const q = random(piezas); if (!q.pedido && q.z >= 0 && cerca(q)) h = q; }
    g.h = h; g.t = t; g.dura = random(3.4, 5.6);
    if (!h) return g;
    h.pedido = true;
    const a = random(0, 6.28), d = Math.hypot(caja.w, caja.h) / 2 * random(.55, .95);
    g.x = clamp(10, caja.w - 10, caja.cx + Math.cos(a) * d); g.y = clamp(80, caja.h - 10, caja.cy + Math.sin(a) * d);
    g.pieza = typeof h.pieza === 'number' ? random(0, logos.length - 1, 1) : random([...LETRAS]);
    g.fase = random(0, 6.28);
    return g;
  }

  function medir() {
    if (rotura) { rotura.revert(); rotura = null; }
    const e = escena.getBoundingClientRect(), s = sitio.getBoundingClientRect(), densidad = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (e.width * e.height)));
    lienzo.width = Math.round(e.width * densidad);
    lienzo.height = Math.round(e.height * densidad);
    const alto = Math.max(90, Math.min(s.height, s.width / CAJA.w * CAJA.h)), escala = alto / CAJA.h, r = document.createRange();
    const izq = s.left + (s.width - CAJA.w * escala) / 2, arriba = s.top + (s.height - alto) / 2;
    caja = { w: e.width, h: e.height, densidad, escala, cx: (ANCLAR ? izq + (EX - CAJA.x) * escala : s.left + s.width / 2) - e.left, cy: (ANCLAR ? arriba + (EY - CAJA.y) * escala : s.top + s.height / 2) - e.top };
    caja.textos = [...titulo.children, texto].flatMap(el => { r.selectNodeContents(el); return [...r.getClientRects()]; }).concat(boton.hidden ? [] : boton.getBoundingClientRect())
      .map(c => ({ a: c.left - e.left, b: c.right - e.left, c: c.top - e.top, d: c.bottom - e.top }));
    sembrar(Math.max(6.5, 8.5 / escala) * PIEZA, Math.max(19, 18 / escala) * PIEZA);
    corriente = Array.from({ length: clamp(16, 46, Math.round(e.width / 32)) }, () => nacer({}, random(-.4, .8)));
    rotura = gsap.timeline({ paused: true, defaults: { ease: 'power2.out', duration: .8 } });
    letras.forEach(l => {
      const q = l.getBoundingClientRect(), dx = q.left + q.width / 2 - e.left - caja.cx, dy = q.top + q.height / 2 - e.top - caja.cy, d = Math.hypot(dx, dy) || 1, f = random(.45, 1) * Math.max(e.width, e.height) * .7;
      const escala = random(.6, 2), medio = Math.hypot(q.width, q.height) / 2 * escala + 4, centro = q.left + q.width / 2 - e.left;
      const x = clamp(Math.min(medio, e.width / 2), Math.max(e.width - medio, e.width / 2), centro + dx / d * f + random(-80, 80)) - centro;
      rotura.to(l, { x, y: dy / d * f + random(-80, 80), rotation: random(-220, 220), scale: escala, duration: 1 }, d / 4000).to(l, { opacity: 0, duration: .3, ease: 'power1.in' }, d / 4000 + .12);
    });
    rotura.to(boton, { autoAlpha: 0, duration: .1 }, 0);
    estado.p = destino();
    sucio = true;
  }

  const destino = () => clamp(0, 1, -salida.getBoundingClientRect().top / (salida.offsetHeight - escena.offsetHeight));
  const distancia = (x, y) => caja.textos.reduce((v, k) => Math.min(v, Math.hypot(Math.max(k.a - x, 0, x - k.b), Math.max(k.c - y, 0, y - k.d))), 999);

  function pintar(dt) {
    const { p, vida } = estado, { densidad, escala, cx, cy } = caja;
    const giro = GIRO * Math.PI * gsap.parseEase('sine.inOut')(clamp(0, 1, (p - .03) / (I1 - .03))), impulso = tramo(I1, I2, p);
    const e = clamp(0, 1, (p - I2) / (1 - I2)), fuera = 1 - (1 - e) ** 3, quieto = 1 - tramo(I1 - .05, I1 + .05, p);
    const vaiven = Math.sin(reloj * .7) * .32 * VAIVEN * quieto, junta = interpolate(1, .84, impulso), cos = Math.cos(giro), sen = Math.sin(giro), radio = Math.hypot(caja.w, caja.h) * .62;
    rotura.progress(e);
    const limite = siguiente ? siguiente.getBoundingClientRect().top - escena.getBoundingClientRect().top + 40 : 1e5;
    ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
    ctx.clearRect(0, 0, caja.w, caja.h);
    const tiembla = impulso * (1 - Math.min(1, e * 8)) * 1.6;
    for (const l of piezas) {
      l.golpe = Math.max(0, l.golpe - dt * 1.6);
      const suelta = (1 - vida) * 90 + 1.2, x0 = l.x * Math.cos(vaiven) + l.z * Math.sin(vaiven), z0 = l.z * Math.cos(vaiven) - l.x * Math.sin(vaiven), cerca = 700 / (700 - z0);
      const x1 = (x0 * cerca * junta + l.ruido * suelta) * escala, y1 = (l.y * cerca * junta + l.ruido2 * suelta) * escala;
      let x = cx + x1 * cos - y1 * sen + l.ruido * tiembla, y = cy + x1 * sen + y1 * cos + l.ruido2 * tiembla;
      l.px = x; l.py = y;
      if (fuera) { x += Math.cos(l.a + giro) * radio * l.lejos * fuera; y += Math.sin(l.a + giro) * radio * l.lejos * fuera; }
      l.pl = l.lado * cerca * escala;
      if (x < -80 || y < -80 || x > caja.w + 80 || y > caja.h + 80) continue;
      const lado = l.pl * (1 + l.golpe * .7) * l.lleno * interpolate(1, l.crece, fuera), roce = e ? 1 : interpolate(.3, 1, tramo(0, 14, distancia(x, y)));
      const ve = l.base * Math.min(1, vida * 1.5) * roce * (1 - tramo(.35, 1, e * interpolate(.85, 1.15, l.lejos))) * (1 - tramo(limite - 90, limite - lado / 2, y));
      if (ve < .02 || lado < 1) continue;
      ctx.globalAlpha = ve;
      const dibujo = hoja(l.pieza, clamp(2, 6, Math.round(4.2 + z0 / 14)));
      if (!fuera) { ctx.drawImage(dibujo, x - lado / 2, y - lado / 2, lado, lado); continue; }
      ctx.setTransform(densidad, 0, 0, densidad, x * densidad, y * densidad);
      ctx.rotate(l.gira * fuera);
      ctx.drawImage(dibujo, -lado / 2, -lado / 2, lado, lado);
      ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
    }
    for (const g of corriente) {
      g.t += dt / g.dura;
      if (!g.h) { if (dt) nacer(g, -.1); continue; }
      const h = g.h, t = g.t;
      h.lleno = 1 - tramo(.6, .85, t);
      if (t >= 1) { Object.assign(h, { pieza: g.pieza, lleno: 1, golpe: 1, pedido: false }); nacer(g, random(-.15, 0)); continue; }
      if (t <= 0 || quieto < .02) { if (quieto < .02) h.lleno = 1; continue; }
      const x = interpolate(g.x, h.px, t ** 2.3), y = interpolate(g.y, h.py, t ** 2.3) + Math.sin(g.fase + t * 7) * 8 * (1 - t), lado = h.pl * interpolate(.7, 1, t);
      const ve = vida * quieto * tramo(0, .15, t) * interpolate(.45, .9, t) * tramo(lado * .6, lado * .6 + 18, distancia(x, y));
      if (ve < .02) continue;
      ctx.globalAlpha = ve;
      ctx.drawImage(hoja(g.pieza, 6), x - lado / 2, y - lado / 2, lado, lado);
    }
    ctx.globalAlpha = 1;
  }

  const cargar = n => { const i = new Image(); i.src = new URL(`../assets/herramientas/${n}.svg`, SCRIPT).href; return i.decode().then(() => i, () => null); };
  Promise.all([document.fonts.ready, document.fonts.load('600 68px "Google Sans"').catch(() => {}), ...LOGOS.map(cargar)]).then(([, , ...imgs]) => {
    logos = imgs.filter(Boolean);
    letras = [...titulo.children].flatMap(s => new SplitText(s, { type: 'words,chars', aria: 'none' }).chars);
    letras.push(...new SplitText(texto, { type: 'words', aria: 'none' }).words);
    boton.hidden = false;
    medir();
    gsap.to(estado, { vida: 1, duration: 1.6, ease: 'power3.out' });
    let ultimo = -1;
    gsap.ticker.add((t, delta) => {
      if (!visible || (parada && estado.vida === 1 && !sucio && ultimo === estado.p)) return;
      const dt = parada ? 0 : Math.min(delta, 50) / 1000;
      reloj += dt;
      pintar(dt);
      ultimo = estado.p;
      sucio = false;
    });
    addEventListener('scroll', () => { const p = destino(); if (p !== estado.p) gsap.to(estado, { p, duration: .4, ease: 'power2.out', overwrite: 'auto' }); }, { passive: true });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sucio = true; }).observe(escena);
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
      espera = setTimeout(() => { gsap.killTweensOf(estado, 'p'); medir(); }, 150);
    });
  });
})();
