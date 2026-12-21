(() => {
  const cinta = document.querySelector('.cinta'), boton = document.querySelector('.herramientas .parar');
  if (!cinta || !window.gsap) return;
  const VELOCIDAD = 70;
  const lista = cinta.querySelector('ul'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let giro = null, tira = null, parada = false, encima = false, visible = true;

  function ritmo(suave = true) {
    if (!giro) return;
    const t = parada || encima ? 0 : 1;
    if (!visible) return giro.pause();
    giro.play();
    gsap.to(giro, { timeScale: t, duration: suave ? .6 : 0, ease: 'power2.out', overwrite: true });
  }

  function montar() {
    const avance = giro ? giro.progress() : 0;
    if (giro) { gsap.killTweensOf(giro); giro.kill(); giro = null; }
    if (tira) { cinta.append(lista); tira.remove(); tira = null; }
    cinta.classList.toggle('corre', !quieto.matches);
    boton.hidden = quieto.matches;
    if (quieto.matches) return;
    tira = document.createElement('div');
    tira.className = 'tira';
    cinta.append(tira);
    tira.append(lista);
    const largo = lista.getBoundingClientRect().width;
    for (let n = Math.ceil(cinta.clientWidth / largo); n > 0; n--) {
      const copia = lista.cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      tira.append(copia);
    }
    giro = gsap.fromTo(tira, { x: 0 }, { x: -largo, duration: largo / VELOCIDAD, ease: 'none', repeat: -1 });
    giro.progress(avance);
    ritmo(false);
  }

  boton.addEventListener('click', () => {
    parada = !parada;
    boton.classList.toggle('parada', parada);
    boton.setAttribute('aria-label', (document.documentElement.lang === 'en') ? (parada ? 'Resume the movement' : 'Pause the movement') : (parada ? 'Reanudar el movimiento' : 'Parar el movimiento'));
    ritmo();
  });
  cinta.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { encima = true; ritmo(); } });
  cinta.addEventListener('pointerleave', () => { encima = false; ritmo(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; ritmo(false); }).observe(cinta);
  quieto.addEventListener('change', montar);
  let ancho = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; montar(); } });

  Promise.all([...lista.querySelectorAll('img')].map(i => i.decode().catch(() => {}))).then(montar);
})();
