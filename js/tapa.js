(() => {
  const SCRIPT = document.currentScript.src;
  const laminas = [...document.querySelectorAll('.lamina-tapada')];
  if (!laminas.length) return;

  const LETRAS = [...'JHONVIVASUXUI'], PASO = 26, COLORES = ['#E9E2FD', '#8E66F5', '#F8F7F3'];
  const raton = matchMedia('(hover: hover) and (pointer: fine)');
  const logos = {}, cargar = n => logos[n] || (logos[n] = new Promise(ok => {
    const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = new URL(`../assets/herramientas/${n}.svg`, SCRIPT).href;
  }));

  const azar = s => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;

  const tenidos = {};
  function tenido(nombre, img, color) {
    const clave = nombre + color;
    if (tenidos[clave]) return tenidos[clave];
    const h = document.createElement('canvas'), c = h.getContext('2d'), r = img.naturalWidth / img.naturalHeight || 1;
    h.width = h.height = 64;
    const w = r > 1 ? 56 : 56 * r, a = r > 1 ? 56 / r : 56;
    c.drawImage(img, 32 - w / 2, 32 - a / 2, w, a);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = color;
    c.fillRect(0, 0, 64, 64);
    return (tenidos[clave] = h);
  }

  laminas.forEach(async (lamina, n) => {
    const tapa = lamina.querySelector('.lamina-tapa'), cuerpo = lamina.querySelector('.lamina-cuerpo');
    const nombres = (lamina.dataset.herramientas || '').split(' ').filter(Boolean);
    const imgs = (await Promise.all(nombres.map(cargar))).map((img, i) => img && [nombres[i], img]).filter(Boolean);
    await document.fonts.ready;
    const lienzo = document.createElement('canvas'), ctx = lienzo.getContext('2d');
    tapa.append(lienzo);

    let hecho = { w: 0, h: 0 };
    function dibujar() {
      const caja = tapa.getBoundingClientRect(), w = caja.width, h = Math.max(caja.height, innerHeight, screen.height || 0), d = Math.min(devicePixelRatio || 1, 2);
      if (!w || !caja.height || (Math.abs(w - hecho.w) < 1 && caja.height <= hecho.h)) return;
      hecho = { w, h };
      lienzo.style.height = `${h}px`;
      lienzo.width = Math.round(w * d); lienzo.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      const r = azar(n * 977 + 13);
      let k = 0;
      for (let y = PASO / 2; y < h + PASO; y += PASO) {
        for (let x = (Math.floor(y / PASO) % 2) * PASO / 2; x < w + PASO; x += PASO, k++) {
          const px = x + (r() - .5) * 8, py = y + (r() - .5) * 8, giro = (r() - .5) * .8;
          ctx.globalAlpha = .14 + r() * .16;
          const color = COLORES[Math.floor(r() * COLORES.length)];
          ctx.save(); ctx.translate(px, py); ctx.rotate(giro);
          if (imgs.length && k % 3 === 0) {
            const [nombre, img] = imgs[Math.floor(r() * imgs.length)], t = 11 + r() * 4;
            ctx.drawImage(tenido(nombre, img, color), -t / 2, -t / 2, t, t);
          } else {
            ctx.fillStyle = color;
            ctx.font = `600 ${12 + Math.round(r() * 4)}px "Google Sans", sans-serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(LETRAS[Math.floor(r() * LETRAS.length)], 0, 0);
          }
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    }
    dibujar();
    let espera;
    new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(dibujar, 120); }).observe(tapa);

    let cuadro = 0, ultimo;
    const mover = e => {
      if (e.pointerType === 'touch' || !raton.matches) return;
      ultimo = e;
      lamina.classList.add('descubre');
      cuadro ||= requestAnimationFrame(() => {
        cuadro = 0;
        const c = tapa.getBoundingClientRect();
        tapa.style.setProperty('--x', `${ultimo.clientX - c.left}px`);
        tapa.style.setProperty('--y', `${ultimo.clientY - c.top}px`);
      });
    };
    cuerpo.addEventListener('pointermove', mover);
    cuerpo.addEventListener('pointerenter', mover);
    cuerpo.addEventListener('pointerleave', () => lamina.classList.remove('descubre'));
  });
})();
