(() => {
  const SCRIPT = document.currentScript.src, escena = document.querySelector('.error'), titulo = escena.querySelector('.error-cifra'), enlace = escena.querySelector('.boton'), boton = escena.querySelector('.parar');
  const ingles = document.documentElement.lang === 'en';
  if (ingles) {
    document.title = 'Page not found, Jhon Vivas';
    document.querySelector('.saltar').textContent = 'Skip to content';
    document.querySelector('.marca').setAttribute('aria-label', 'Jhon Vivas Online, home');
    document.querySelectorAll('.marca, .error .boton').forEach(a => a.setAttribute('href', '/en/'));
    escena.querySelector('.solo-lector').textContent = ', page not found';
    enlace.textContent = 'Back to home';
    boton.setAttribute('aria-label', 'Pause the 404 animation');
  }
  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) { escena.classList.add('quieta'); return; }

  const TEXTO = 'JHONVIVASUXUI', TINTA = '#1C1A32', VIOLETA = '#672FF2', EM = 520, GROSOR = 40;
  const LOGOS = ['figma', 'miro', 'adobe-xd', 'hotjar', 'claude', 'shopify', 'html', 'css', 'visual-studio-code', 'canva'];
  const { clamp, interpolate, random } = gsap.utils;
  const tramo = (a, b, v) => { const t = clamp(0, 1, (v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lienzo = document.createElement('canvas'), ctx = lienzo.getContext('2d');
  lienzo.className = 'error-lienzo';
  lienzo.setAttribute('aria-hidden', 'true');
  escena.prepend(lienzo);
  const estado = { vida: 0, encoge: 0, rompe: 0 }, hojas = {};
  let logos = [], cifras = [], piezas = [], corriente = [], medida = null, reloj = 0, parada = false, sucio = true, saliendo = false;

  function hoja(color, pieza, fuerza) {
    const clave = `${color}${pieza}/${fuerza}`;
    if (hojas[clave]) return hojas[clave];
    const h = document.createElement('canvas'), c = h.getContext('2d');
    h.width = h.height = 96;
    c.globalAlpha = fuerza / 6;
    c.fillStyle = color;
    if (typeof pieza === 'number') {
      const img = logos[pieza], r = img.naturalWidth / img.naturalHeight || 1, w = r > 1 ? 88 : 88 * r, a = r > 1 ? 88 / r : 88;
      c.drawImage(img, 48 - w / 2, 48 - a / 2, w, a);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-in';
      c.fillRect(0, 0, 96, 96);
    } else {
      c.font = '600 68px "Google Sans", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(pieza, 48, 50);
    }
    return hojas[clave] = h;
  }

  function trazar() {
    const h = document.createElement('canvas'), c = h.getContext('2d', { willReadFrequently: true });
    const fuente = `700 ${EM}px "Google Sans", sans-serif`;
    c.font = fuente;
    const m = c.measureText('0'), arriba = Math.ceil(m.actualBoundingBoxAscent), alto = arriba + Math.ceil(m.actualBoundingBoxDescent);
    let x = 0;
    cifras = [...'404'].map((n, i) => {
      const w = Math.ceil(c.measureText(n).width);
      h.width = w; h.height = alto;
      c.font = fuente;
      c.fillText(n, 0, arriba);
      const cifra = { x, w, alto, color: i === 1 ? VIOLETA : TINTA, datos: c.getImageData(0, 0, w, alto).data };
      x += w;
      return cifra;
    });
    cifras.ancho = x;
    cifras.alto = alto;
  }

  function sembrar(paso, tam) {
    piezas = [];
    for (const k of cifras) {
      const en = (x, y) => x >= 0 && y >= 0 && x < k.w && y < k.alto && k.datos[((y | 0) * k.w + (x | 0)) * 4 + 3] > 127;
      const cabe = (x, y, r) => [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].every(([i, j]) => en(x + i * r, y + j * r));
      const ox = k.x + k.w / 2 - cifras.ancho / 2;
      const nueva = (x, y, z, pieza, lado) => {
        const px = x - k.w / 2, py = y - k.alto / 2;
        piezas.push({
          x: px, y: py, z, ox, color: k.color, pieza, lado, dx: random(-1, 1), dy: random(-1, 1), dz: random(-1, 1),
          a: Math.atan2(py, ox + px) + random(-.45, .45), lejos: random(.35, 1.3), crece: random(.8, 4), gira: random(-5, 5), lleno: 1, golpe: 0, pedido: false
        });
      };
      const puestos = [];
      for (let i = 0; logos.length && i < 900; i++) {
        const x = random(0, k.w), y = random(0, k.alto);
        if (!cabe(x, y, tam * .46) || puestos.some(o => Math.hypot(o.x - x, o.y - y) < tam * 1.4)) continue;
        nueva(x, y, GROSOR, (puestos.length + piezas.length) % logos.length, tam);
        puestos.push({ x, y });
      }
      for (let capa = 0; capa < 4; capa++) for (let y = paso / 2, fila = 0; y < k.alto; y += paso, fila++) for (let x = paso / 2, col = 0; x < k.w; x += paso * .8, col++) {
        const cara = capa < 2, px = cara ? x : x + random(-.5, .5) * paso, py = cara ? y : y + random(-.5, .5) * paso;
        if (!en(px, py) || puestos.some(o => Math.hypot(o.x - px, o.y - py) < tam * .5 + paso * .45)) continue;
        if (!cara && cabe(px, py, paso)) continue;
        nueva(px, py, capa === 0 ? GROSOR : capa === 1 ? -GROSOR : random(-GROSOR, GROSOR), TEXTO[(col + fila * 4) % TEXTO.length], paso * 1.6);
      }
    }
  }

  function nacer(g, t) {
    let h;
    for (let i = 0; i < 30 && !h; i++) { const q = random(piezas); if (!q.pedido && q.z >= 0) h = q; }
    g.h = h; g.t = t; g.dura = random(3.2, 5.2);
    if (!h) return g;
    h.pedido = true;
    const a = random(0, 6.28), d = Math.hypot(medida.w, medida.h) / 2 * random(.7, 1.05);
    g.x = clamp(8, medida.w - 8, medida.cx + Math.cos(a) * d);
    g.y = clamp(8, medida.h - 8, medida.cy + Math.sin(a) * d);
    g.pieza = typeof h.pieza === 'number' ? random(0, logos.length - 1, 1) : random([...TEXTO]);
    g.fase = random(0, 6.28);
    return g;
  }

  function medir() {
    const e = escena.getBoundingClientRect(), t = titulo.getBoundingClientRect();
    const densidad = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (e.width * e.height)));
    lienzo.width = Math.round(e.width * densidad);
    lienzo.height = Math.round(e.height * densidad);
    const escala = Math.min(t.width / cifras.ancho, t.height / cifras.alto);
    const tapa = [enlace, boton, document.querySelector('.marca')].map(b => b.getBoundingClientRect()).map(r => ({ a: r.left - e.left, b: r.right - e.left, c: r.top - e.top, d: r.bottom - e.top }));
    medida = { w: e.width, h: e.height, densidad, escala, tapa, cx: t.left + t.width / 2 - e.left, cy: t.top + t.height / 2 - e.top };
    sembrar(Math.max(11, 7 / escala), Math.max(38, 17 / escala));
    corriente = Array.from({ length: clamp(24, 80, Math.round(e.width / 18)) }, () => nacer({}, random(-.5, .8)));
    sucio = true;
  }

  const libre = (x, y, r) => medida.tapa.reduce((v, k) => Math.min(v, tramo(r * .6, r * .6 + 16, Math.hypot(Math.max(k.a - x, 0, x - k.b), Math.max(k.c - y, 0, y - k.d)))), 1);

  function pintar(dt) {
    const { vida, encoge, rompe } = estado, { w, h, densidad, escala, cx, cy } = medida;
    const abre = 2.2 + (1 - vida) * 130, junta = 1 - encoge * .16, radio = Math.hypot(w, h) * .75, tiembla = encoge * (1 - rompe) * 5;
    ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const giro = Math.sin(reloj * .6) * .24 * vida, cos = Math.cos(giro), sen = Math.sin(giro);
    for (const l of piezas) {
      const x = l.x + l.dx * abre, y = l.y + l.dy * abre, z = l.z + l.dz * abre, X = x * cos + z * sen, Z = z * cos - x * sen, cerca = 1100 / (1100 - Z);
      l.golpe = Math.max(0, l.golpe - dt * 1.6);
      l.px = cx + (l.ox + X * cerca) * escala * junta + random(-tiembla, tiembla);
      l.py = cy + y * cerca * escala * junta + random(-tiembla, tiembla);
      l.pl = l.lado * cerca * escala;
      l.fuerza = clamp(2, 6, Math.round(3.8 + Z / 40));
      const lado = l.pl * (1 + l.golpe * .7) * l.lleno * interpolate(1, l.crece, rompe);
      const ve = Math.min(1, vida * 1.5) * (1 - tramo(.55, 1, rompe));
      if (lado < 1 || ve < .02) continue;
      const lx = l.px + Math.cos(l.a) * radio * l.lejos * rompe, ly = l.py + Math.sin(l.a) * radio * l.lejos * rompe;
      if (lx < -80 || ly < -80 || lx > w + 80 || ly > h + 80) continue;
      ctx.globalAlpha = ve;
      if (!rompe) { ctx.drawImage(hoja(l.color, l.pieza, l.fuerza), lx - lado / 2, ly - lado / 2, lado, lado); continue; }
      ctx.setTransform(densidad, 0, 0, densidad, lx * densidad, ly * densidad);
      ctx.rotate(l.gira * rompe);
      ctx.drawImage(hoja(l.color, l.pieza, l.fuerza), -lado / 2, -lado / 2, lado, lado);
      ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
    }
    if (!saliendo) for (const g of corriente) {
      g.t += dt / g.dura;
      if (!g.h) { if (dt) nacer(g, -.1); continue; }
      const { h: q, t } = g;
      q.lleno = 1 - tramo(.6, .85, t);
      if (t >= 1) { Object.assign(q, { pieza: g.pieza, lleno: 1, golpe: 1, pedido: false }); nacer(g, random(-.15, 0)); continue; }
      if (t <= 0) continue;
      const x = interpolate(g.x, q.px, t ** 2.3), y = interpolate(g.y, q.py, t ** 2.3) + Math.sin(g.fase + t * 7) * 8 * (1 - t), lado = q.pl * interpolate(.7, 1, t);
      const ve = vida * tramo(0, .15, t) * interpolate(.5, .9, t) * libre(x, y, lado);
      if (ve < .02) continue;
      ctx.globalAlpha = ve;
      ctx.drawImage(hoja(q.color, g.pieza, 6), x - lado / 2, y - lado / 2, lado, lado);
    }
    ctx.globalAlpha = 1;
  }

  function explotar(e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !medida) return;
    e.preventDefault();
    if (saliendo) return;
    saliendo = true;
    piezas.forEach(l => { l.lleno = 1; });
    let ido = false;
    const ir = () => { if (!ido) { ido = true; location.href = enlace.href; } };
    gsap.killTweensOf(estado);
    gsap.timeline({ onComplete: ir })
      .to(estado, { vida: 1, encoge: 1, duration: .28, ease: 'power2.in' })
      .to(estado, { rompe: 1, duration: .95, ease: 'power3.out' })
      .to(escena.querySelector('.error-acciones'), { autoAlpha: 0, duration: .25 }, .22);
    setTimeout(ir, 2000);
  }

  function volver() {
    saliendo = false;
    gsap.killTweensOf(estado);
    gsap.set(escena.querySelector('.error-acciones'), { clearProps: 'all' });
    Object.assign(estado, { vida: 0, encoge: 0, rompe: 0 });
    medir();
    gsap.to(estado, { vida: 1, duration: 1.6, ease: 'power3.out' });
  }

  const cargar = n => { const i = new Image(); i.src = new URL(`../assets/herramientas/${n}.svg`, SCRIPT).href; return i.decode().then(() => i, () => null); };
  Promise.all([document.fonts.load(`700 ${EM}px "Google Sans"`).catch(() => {}), document.fonts.load('600 68px "Google Sans"').catch(() => {}), ...LOGOS.map(cargar)]).then(([, , ...imgs]) => {
    logos = imgs.filter(Boolean);
    trazar();
    escena.classList.add('viva');
    boton.hidden = false;
    medir();
    gsap.to(estado, { vida: 1, duration: 1.6, ease: 'power3.out' });
    gsap.ticker.add((t, delta) => {
      if (parada && !saliendo && estado.vida === 1 && !sucio) return;
      const dt = parada ? 0 : Math.min(delta, 50) / 1000;
      reloj += dt;
      pintar(dt);
      sucio = false;
    });
    enlace.addEventListener('click', explotar);
    addEventListener('pageshow', e => { if (e.persisted) volver(); });
    boton.addEventListener('click', () => {
      parada = !parada;
      boton.classList.toggle('parada', parada);
      boton.setAttribute('aria-label', ingles ? (parada ? 'Resume the 404 animation' : 'Pause the 404 animation') : (parada ? 'Reanudar la animación del 404' : 'Parar la animación del 404'));
    });
    let w = innerWidth, h = innerHeight, espera;
    addEventListener('resize', () => {
      if (saliendo || (innerWidth === w && Math.abs(innerHeight - h) < 120)) return;
      w = innerWidth; h = innerHeight;
      clearTimeout(espera);
      espera = setTimeout(medir, 150);
    });
  });
})();
