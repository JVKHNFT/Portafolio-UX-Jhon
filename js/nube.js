(() => {
  const hero = document.querySelector('.presentacion'), jota = hero && hero.querySelector(':scope > .isotipo');
  if (!jota || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.gsap) { jota.style.visibility = 'visible'; return; }

  const TEXTO = 'JHONVIVASUXUI', CAJA = { x: 1368, y: 1444, w: 360, h: 520 }, GROSOR = 45;
  const ICONOS = [...document.querySelectorAll('.herramientas .cinta img')].map(i => i.src);
  const franja = document.querySelector('.herramientas'), cinta = franja && franja.querySelector('.cinta');
  const boton = hero.querySelector('.parar'), { clamp, interpolate, random } = gsap.utils;
  const lienzo = document.createElement('canvas'), ctx = lienzo.getContext('2d');
  lienzo.className = 'nube';
  lienzo.setAttribute('aria-hidden', 'true');
  hero.append(lienzo);

  const formas = [...jota.querySelectorAll('path, polygon')].map(f => ({
    trazo: new Path2D(f.tagName === 'path' ? f.getAttribute('d') : `M${f.getAttribute('points')}Z`),
    color: f.getAttribute('fill')
  }));
  const cargando = () => document.documentElement.classList.contains('cargando');
  const tramo = (a, b, v) => { const t = clamp(0, 1, (v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const suave = gsap.parseEase('sine.inOut');
  const estado = { p: 0, vida: 0 };
  let huecos = [], corriente = [], dibujos = [], hojas = {}, medida = null, reloj = 0, parada = false, visible = true, sucio = true;

  function hoja(color, pieza, fuerza) {
    const clave = `${color}${pieza}${fuerza}`;
    if (hojas[clave]) return hojas[clave];
    const h = document.createElement('canvas'), c = h.getContext('2d'), icono = typeof pieza === 'number';
    h.width = h.height = icono ? 96 : 48;
    c.globalAlpha = fuerza / 6;
    if (icono) {
      const img = dibujos[pieza], r = img.naturalWidth / img.naturalHeight || 1, w = r > 1 ? 88 : 88 * r, a = r > 1 ? 88 / r : 88;
      c.drawImage(img, 48 - w / 2, 48 - a / 2, w, a);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-in';
    }
    c.fillStyle = color;
    if (icono) c.fillRect(0, 0, 96, 96);
    else {
      c.font = '600 34px "Google Sans", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(pieza, 24, 24);
    }
    return hojas[clave] = h;
  }

  function sembrar(paso, tam) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const en = (x, y) => formas.findIndex(f => ctx.isPointInPath(f.trazo, x, y));
    const cabe = (x, y, r) => [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].every(([i, j]) => en(x + i * r, y + j * r) >= 0);
    const nuevo = (x, y, z, f, pieza, lado) => huecos.push({
      x: x - CAJA.x - CAJA.w / 2, y: y - CAJA.y - CAJA.h / 2, z, dx: random(-1, 1), dy: random(-1, 1), dz: random(-1, 1),
      color: formas[f].color, pieza, lado, icono: typeof pieza === 'number', lleno: 1, golpe: 0, pedido: false
    });
    const iconos = [];
    huecos = [];
    for (let i = 0; dibujos.length && i < 1500; i++) {
      const x = random(CAJA.x, CAJA.x + CAJA.w), y = random(CAJA.y, CAJA.y + CAJA.h), f = en(x, y);
      if (f < 0 || !cabe(x, y, tam * .45) || iconos.some(o => Math.hypot(o.x - x, o.y - y) < tam * 1.4)) continue;
      nuevo(x, y, GROSOR, f, iconos.length % dibujos.length, tam);
      nuevo(x, y, -GROSOR, f, (iconos.length + 3) % dibujos.length, tam * .8);
      iconos.push({ x, y });
    }
    for (let capa = 0; capa < 5; capa++) {
      const cara = capa < 2;
      for (let y = CAJA.y + paso / 2, fila = 0; y < CAJA.y + CAJA.h; y += paso, fila++) {
        for (let x = CAJA.x + paso / 2, columna = 0; x < CAJA.x + CAJA.w; x += paso * .8, columna++) {
          const px = cara ? x : x + random(-.5, .5) * paso, py = cara ? y : y + random(-.5, .5) * paso, f = en(px, py);
          if (f < 0 || iconos.some(o => Math.hypot(o.x - px, o.y - py) < tam * .5 + paso * .45)) continue;
          if (!cara && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => en(px + i * paso, py + j * paso) >= 0)) continue;
          nuevo(px, py, capa === 0 ? GROSOR : capa === 1 ? -GROSOR : random(-GROSOR, GROSOR), f, TEXTO[(columna + fila * 4) % TEXTO.length], paso * 1.6);
        }
      }
    }
  }

  function nacer(g = {}, espera = 0) {
    const iconos = Math.random() < .26;
    let hueco;
    for (let i = 0; i < 40 && !hueco; i++) { const h = random(huecos); if (!h.pedido && (h.icono === iconos || i > 30)) hueco = h; }
    if (!hueco) return Object.assign(g, { hueco: null, t: -1, dura: 1 });
    hueco.pedido = true;
    return Object.assign(g, {
      hueco, pieza: hueco.icono ? random(0, dibujos.length - 1, 1) : random([...TEXTO]),
      fase: random(0, 6.28), dura: random(3.4, 4.8), t: -espera, fuera: false
    });
  }

  function salir(g) {
    const marco = lienzo.getBoundingClientRect(), suyo = g.hueco.icono && dibujos[g.pieza].src;
    const logos = cinta ? [...cinta.querySelectorAll('img')].map(i => ({ src: i.src, r: i.getBoundingClientRect() })).filter(({ r }) => r.width && r.left > 0 && r.right < medida.ancho) : [];
    const propios = logos.filter(l => l.src === suyo), elegido = random(propios.length ? propios : logos.length ? logos : [null]);
    g.fuera = true;
    if (!elegido) { g.x = random(0, medida.ancho); g.y = medida.alto; return; }
    const { r } = elegido, suelto = suyo ? 0 : .5;
    g.x = r.left + r.width * (.5 + random(-suelto, suelto)) - marco.left;
    g.y = r.top + r.height * (.5 + random(-suelto, suelto)) - marco.top;
    g.dura += Math.abs(g.x - medida.cx) / medida.ancho * 3;
  }

  function medir() {
    medida = null;
    const j = jota.getBoundingClientRect(), h = hero.getBoundingClientRect(), columnas = getComputedStyle(hero).display === 'grid';
    if (boton) { boton.hidden = !j.width; boton.style.top = columnas ? '' : `${j.bottom - h.top - 44}px`; }
    lienzo.style.display = j.width ? '' : 'none';
    if (!j.width) return;
    const ancho = document.documentElement.clientWidth, alto = h.height;
    const total = cinta ? cinta.getBoundingClientRect().bottom - h.top : alto;
    const densidad = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6.5e6 / (ancho * total)));
    lienzo.width = Math.round(ancho * densidad);
    lienzo.height = Math.round(total * densidad);
    Object.assign(lienzo.style, { width: `${ancho}px`, height: `${total}px`, left: `${-h.left}px`, top: 0 });
    const escala = j.height / CAJA.h, final = columnas ? .5 : 1;
    sembrar(Math.max(10, 7 / escala), Math.max(32, 17 / escala));
    const tapa = [...hero.querySelectorAll('.portada, .entrada, .boton, .parar'), ...(franja ? franja.querySelectorAll('#t-herramientas, .parar') : [])].flatMap(el => {
      const r = document.createRange();
      r.selectNodeContents(el);
      return [...(el.matches('.portada, .entrada') ? r : el).getClientRects()].map(c => ({ a: c.left, b: c.right, c: c.top - h.top, d: c.bottom - h.top }));
    });
    const r = document.createRange(), cy = j.top - h.top + j.height / 2;
    r.selectNodeContents(hero.querySelector('.portada'));
    const renglones = r.getClientRects().length;
    medida = {
      escala, densidad, ancho, alto, total, final, tapa, titular: columnas || innerWidth >= 640 ? [] : tapa.slice(0, renglones), cx: j.left + j.width / 2, cy,
      baja: columnas ? alto - 16 - j.height * final / 2 - cy : 0,
      recorrido: columnas ? alto * .62 : (cy - j.height / 2) + j.height * .3
    };
    corriente = [];
    for (let i = clamp(80, 190, Math.round(ancho / 8)); i > 0; i--) corriente.push(nacer({}, random(0, 1)));
    estado.p = destino();
    sucio = true;
  }

  const destino = () => medida ? clamp(0, 1, scrollY / medida.recorrido) : 0;
  const despejado = (x, y, r) => medida.tapa.reduce((v, t) => {
    const d = Math.hypot(Math.max(t.a - x, 0, x - t.b), Math.max(t.c - y, 0, y - t.d));
    return Math.min(v, tramo(r * .6, r * .6 + 18, d));
  }, 1);

  function pintar(dt) {
    const { p, vida } = estado, { escala, densidad } = medida, crece = interpolate(1, medida.final, p);
    const cy = medida.cy + medida.baja * p, cx = medida.cx, e = escala * crece;
    const abre = Math.max(Math.sin(Math.PI * tramo(.04, .96, p)), .14) * 16 + (1 - vida) * 110;
    const giro = Math.PI * 2 * suave(clamp(0, 1, (p - .05) / .88)) + Math.sin(reloj * .6) * .2 * vida * (1 - tramo(0, .12, p) * (1 - tramo(.88, 1, p)));
    ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
    ctx.clearRect(0, 0, medida.ancho, medida.total);
    const cos = Math.cos(giro), sen = Math.sin(giro), espera = cargando();
    for (const l of huecos) {
      const x = l.x + l.dx * abre, y = l.y + l.dy * abre, z = l.z + l.dz * abre * 2;
      const X = x * cos + z * sen, Z = z * cos - x * sen, cerca = 1100 / (1100 - Z);
      l.golpe = Math.max(0, l.golpe - dt * 1.6);
      l.px = cx + X * cerca * e;
      l.py = cy + y * cerca * e;
      l.pl = l.lado * cerca * e;
      l.fuerza = clamp(1, 6, Math.round(3.6 + Z / 45));
      if (espera && !l.llegada) continue;
      l.ve = medida.titular.length ? interpolate(.4, 1, medida.titular.reduce((v, t) => Math.min(v, tramo(0, 14, Math.hypot(Math.max(t.a - l.px, 0, l.px - t.b), Math.max(t.c - l.py, 0, l.py - t.d)))), 1)) : 1;
      if (l.lleno < .02) continue;
      const lado = l.pl * (1 + l.golpe * .7) * l.lleno;
      ctx.globalAlpha = Math.min(1, vida * 1.5) * l.ve;
      ctx.drawImage(hoja(l.color, l.pieza, l.fuerza), l.px - lado / 2, l.py - lado / 2, lado, lado);
    }
    if (cargando()) { ctx.globalAlpha = 1; return; }
    for (const g of corriente) {
      g.t += dt / g.dura;
      if (!g.hueco) { if (dt) nacer(g, .2); continue; }
      if (g.t <= 0) continue;
      if (!g.fuera) salir(g);
      const h = g.hueco;
      h.lleno = 1 - tramo(.6, .8, g.t);
      if (g.t >= 1) {
        Object.assign(h, { pieza: g.pieza, lleno: 1, golpe: 1, pedido: false });
        nacer(g, random(0, .12));
        continue;
      }
      const { t } = g, x = interpolate(g.x, h.px, t ** 2.2), y = interpolate(g.y, h.py, t ** 2.5) + Math.sin(g.fase + t * 7) * 7 * (1 - t) * t;
      const lado = h.pl * interpolate(.5, 1, t ** 1.4), ve = vida * tramo(0, .14, t) * interpolate(.6, h.fuerza / 6, t) * despejado(x, y, lado);
      if (ve < .02) continue;
      ctx.globalAlpha = ve;
      ctx.drawImage(hoja(h.color, g.pieza, 6), x - lado / 2, y - lado / 2, lado, lado);
    }
    ctx.globalAlpha = 1;
  }

  let ultimo = -1;
  gsap.ticker.add((t, delta) => {
    if (!medida || !visible) return;
    const quieta = parada && estado.vida === 1;
    if (quieta && !sucio && ultimo === estado.p) return;
    const dt = parada ? 0 : Math.min(delta, 50) / 1000;
    reloj += dt;
    pintar(dt);
    ultimo = estado.p;
    sucio = false;
  });

  const seguir = () => {
    const p = destino();
    if (p !== estado.p) gsap.to(estado, { p, duration: .45, ease: 'power2.out', overwrite: 'auto' });
  };

  const cargar = src => { const i = new Image(); i.src = src; return i.decode().then(() => i, () => null); };
  Promise.all([document.fonts.load('600 34px "Google Sans"').catch(() => {}), ...ICONOS.map(cargar)]).then(([, ...imgs]) => {
    dibujos = imgs.filter(Boolean);
    medir();
    window.jotaHero = { hoja, huecos: () => medida ? huecos : [], iconos: dibujos.length, marco: () => lienzo.getBoundingClientRect() };
    dispatchEvent(new Event('jota-lista'));
    if (cargando()) estado.vida = 1;
    else gsap.to(estado, { vida: 1, duration: 1.6, ease: 'power3.out' });
    addEventListener('scroll', seguir, { passive: true });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sucio = true; }).observe(lienzo);
    if (boton) boton.addEventListener('click', () => {
      parada = !parada;
      boton.classList.toggle('parada', parada);
      boton.setAttribute('aria-label', (document.documentElement.lang === 'en') ? (parada ? 'Resume the J animation' : 'Pause the J animation') : (parada ? 'Reanudar la animación de la J' : 'Parar la animación de la J'));
    });
    let ancho = innerWidth, alto = innerHeight, espera;
    addEventListener('resize', () => {
      if (innerWidth === ancho && Math.abs(innerHeight - alto) < 120) return;
      ancho = innerWidth; alto = innerHeight;
      clearTimeout(espera);
      espera = setTimeout(() => { gsap.killTweensOf(estado, 'p'); medir(); }, 150);
    });
  });
})();
