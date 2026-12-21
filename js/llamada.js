(() => {
  const SCRIPT = document.currentScript.src;
  const seccion = document.querySelector('.llamada');
  if (!seccion || !window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { clamp, interpolate, random } = gsap.utils;
  const boton = seccion.querySelector('.llamada-boton'), correo = seccion.querySelector('.llamada-correo'), pausa = seccion.querySelector('.parar');
  const LETRAS = 'JHONVIVASUXUI', VIOLETA = '#672FF2', ESPERA = 2000;
  const LOGOS = ['figma', 'miro', 'adobe-xd', 'hotjar', 'claude', 'shopify', 'html', 'css', 'visual-studio-code', 'canva'];
  const lienzo = document.createElement('canvas'), ctx = lienzo.getContext('2d');
  lienzo.className = 'llamada-lienzo';
  lienzo.setAttribute('aria-hidden', 'true');
  seccion.prepend(lienzo);

  const tramo = (a, b, v) => { const t = clamp(0, 1, (v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const hojas = {};
  let logos = [], piezas = [], caja = null, visible = false, parada = false, empezada = false, temporizador = 0, caudal = { n: 0 };

  function hoja(pieza) {
    if (hojas[pieza]) return hojas[pieza];
    const h = document.createElement('canvas'), c = h.getContext('2d');
    h.width = h.height = 96;
    if (typeof pieza === 'number') {
      const img = logos[pieza], r = img.naturalWidth / img.naturalHeight || 1, w = r > 1 ? 88 : 88 * r, a = r > 1 ? 88 / r : 88;
      c.drawImage(img, 48 - w / 2, 48 - a / 2, w, a);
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
    return hojas[pieza] = h;
  }

  function medir() {
    const s = seccion.getBoundingClientRect(), b = boton.getBoundingClientRect(), densidad = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (s.width * s.height)));
    lienzo.width = Math.round(s.width * densidad);
    lienzo.height = Math.round(s.height * densidad);
    const c = correo.getBoundingClientRect();
    caja = { w: s.width, h: s.height, densidad, cx: b.left + b.width / 2 - s.left, cy: b.top + b.height / 2 - s.top, bw: b.width / 2, bh: b.height / 2,
      correo: { a: c.left - s.left - 8, b: c.right - s.left + 8, c: c.top - s.top - 6, d: c.bottom - s.top + 6 }, lado: clamp(20, 32, s.width / 44) };
  }

  function nacer(g = {}) {
    const a = random(0, 6.28), d = Math.hypot(caja.w, caja.h) / 2 * random(.45, .8);
    g.x = clamp(caja.lado, caja.w - caja.lado, caja.cx + Math.cos(a) * d);
    g.y = clamp(caja.lado, caja.h - caja.lado, caja.cy + Math.sin(a) * d);
    g.pieza = logos.length && Math.random() < .3 ? random(0, logos.length - 1, 1) : random([...LETRAS]);
    g.t = 0; g.dura = random(2.6, 4.4); g.fase = random(0, 6.28); g.gira = random(-2.5, 2.5); g.lado = caja.lado * random(.75, 1.25);
    g.dx = random(-.75, .75) * caja.bw; g.dy = random(-.5, .5) * caja.bh;
    return g;
  }

  function dentro(x, y) {
    const r = caja.bh, nx = Math.max(0, Math.abs(x - caja.cx) - (caja.bw - r)), ny = Math.abs(y - caja.cy);
    return Math.hypot(nx, ny) - r;
  }

  function pintar(dt) {
    const { densidad, cx, cy, correo: k } = caja;
    ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
    ctx.clearRect(0, 0, caja.w, caja.h);
    while (piezas.length < Math.round(caudal.n)) piezas.push(Object.assign(nacer(), { t: random(-.6, 0) }));
    for (const g of piezas) {
      g.t += dt / g.dura;
      if (g.t <= 0) continue;
      const t = Math.min(1, g.t), avance = t ** 2.2, tx = cx + g.dx, ty = cy + g.dy;
      const ondea = Math.sin(g.fase + t * 6) * 22 * (1 - t);
      const x = interpolate(g.x, tx, avance) + ondea * Math.sin(g.fase), y = interpolate(g.y, ty, avance) + ondea * Math.cos(g.fase);
      const borde = dentro(x, y), lado = g.lado * interpolate(1, .35, tramo(.55, 1, t));
      if (borde < -lado * .15 || t >= 1) {
        nacer(g);
        continue;
      }
      const lejosCorreo = Math.hypot(Math.max(k.a - x, 0, x - k.b), Math.max(k.c - y, 0, y - k.d));
      const ve = tramo(0, .12, t) * tramo(0, lado * .9, borde) * tramo(0, 14, lejosCorreo) * .85;
      if (ve < .02) continue;
      ctx.globalAlpha = ve;
      ctx.setTransform(densidad, 0, 0, densidad, x * densidad, y * densidad);
      ctx.rotate(g.gira * (1 - avance));
      ctx.drawImage(hoja(g.pieza), -lado / 2, -lado / 2, lado, lado);
    }
    ctx.globalAlpha = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function empezar() {
    if (empezada) return;
    empezada = true;
    pausa.hidden = false;
    medir();
    gsap.to(caudal, { n: clamp(24, 64, Math.round(caja.w / 22)), duration: 4, ease: 'power1.in' });
  }

  const cargar = n => { const i = new Image(); i.src = new URL(`../assets/herramientas/${n}.svg`, SCRIPT).href; return i.decode().then(() => i, () => null); };
  Promise.all([document.fonts.load('600 68px "Google Sans"').catch(() => {}), ...LOGOS.map(cargar)]).then(([, ...imgs]) => {
    logos = imgs.filter(Boolean);
    new IntersectionObserver(([e]) => {
      const vista = e.intersectionRect.height / Math.min(innerHeight, e.boundingClientRect.height || 1);
      visible = e.isIntersecting && vista > .1;
      if (vista >= .6 && !empezada && !temporizador) temporizador = setTimeout(empezar, ESPERA);
      if (vista < .6 && temporizador && !empezada) { clearTimeout(temporizador); temporizador = 0; }
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(seccion);
    gsap.ticker.add((t, delta) => {
      if (!empezada || !visible || parada) return;
      pintar(Math.min(delta, 50) / 1000);
    });
    pausa.addEventListener('click', () => {
      parada = !parada;
      pausa.classList.toggle('parada', parada);
      pausa.setAttribute('aria-label', (document.documentElement.lang === 'en') ? (parada ? 'Resume the letters and logos' : 'Pause the letters and logos') : (parada ? 'Reanudar las letras y los logos' : 'Parar las letras y los logos'));
    });
    let w = innerWidth, h = innerHeight, espera;
    addEventListener('resize', () => {
      if (innerWidth === w && Math.abs(innerHeight - h) < 120) return;
      w = innerWidth; h = innerHeight;
      clearTimeout(espera);
      espera = setTimeout(() => { if (empezada) { medir(); piezas.forEach(g => nacer(g)); } }, 150);
    });
  });
})();
