(() => {
  const fases = document.querySelector('.fases');
  if (!fases) return;
  const articulos = [...fases.querySelectorAll('.fase')], textos = articulos.map(a => a.querySelector('.fase-texto'));
  const cabe = matchMedia('(min-width: 64rem) and (min-height: 41rem)'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const indice = document.createElement('div');
  indice.className = 'fases-indice';
  let actual = -1;

  function colocar() {
    const va = cabe.matches;
    if (va === fases.classList.contains('con-indice')) return;
    textos.forEach((t, i) => {
      const h = t.querySelector('h2'), cuerpo = t.querySelector('.fase-cuerpo');
      if (va) {
        const b = document.createElement('button');
        b.type = 'button';
        cuerpo.id = `texto-${articulos[i].id}`;
        b.setAttribute('aria-controls', cuerpo.id);
        b.append(...h.childNodes);
        b.addEventListener('click', () => articulos[i].scrollIntoView({ behavior: quieto.matches ? 'auto' : 'smooth', block: 'start' }));
        h.append(b);
        t.dataset.fondo = articulos[i].className.match(/fase-(\w+)/)[1];
        indice.append(t);
      } else {
        h.replaceChildren(...h.querySelector('button').childNodes);
        t.classList.remove('abierta');
        articulos[i].prepend(t);
      }
    });
    va ? fases.prepend(indice) : indice.remove();
    fases.classList.toggle('con-indice', va);
    actual = -1;
    mirar();
  }
  function mirar() {
    if (!cabe.matches) return;
    const linea = innerHeight * .5;
    let i = articulos.findLastIndex(a => a.getBoundingClientRect().top < linea);
    if (i < 0) i = 0;
    if (i === actual) return;
    actual = i;
    textos.forEach((t, n) => { t.classList.toggle('abierta', n === i); t.querySelector('button').setAttribute('aria-expanded', String(n === i)); });
  }
  let pedido = 0;
  addEventListener('scroll', () => { pedido = pedido || requestAnimationFrame(() => { pedido = 0; mirar(); }); }, { passive: true });
  cabe.addEventListener('change', colocar);
  colocar();

  const ramas = [...fases.querySelectorAll('.rama')].map(rama => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), puntos = [...rama.querySelectorAll('li')];
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path pathLength="1"/>'.repeat(puntos.length);
    rama.append(svg);
    return { rama, puntos, circulo: rama.querySelector('.rama-nombre'), lineas: [...svg.children] };
  });
  function trazar() {
    ramas.forEach(({ rama, puntos, circulo, lineas }) => {
      const ox = circulo.offsetLeft, oy = circulo.offsetTop, r = circulo.offsetWidth / 2, cx = ox + r, cy = oy + r;
      const lista = puntos[0].parentNode, debajo = lista.offsetTop >= oy + 2 * r - 1;
      puntos.forEach((li, i) => {
        const x = li.offsetLeft, y = li.offsetTop + li.offsetHeight - .75;
        if (debajo) return lineas[i].setAttribute('d', `M${cx} ${oy + 2 * r - 1}V${y - 12}Q${cx} ${y} ${cx + 12} ${y}H${x}`);
        const a = Math.max(-1.1, Math.min(1.1, Math.atan2(y - cy, x - cx) * 1.5)), sx = cx + Math.cos(a) * (r - 1), sy = cy + Math.sin(a) * (r - 1), m = (x - sx) * .5;
        lineas[i].setAttribute('d', `M${sx} ${sy}C${sx + m} ${sy} ${x - m} ${y} ${x} ${y}`);
      });
    });
  }
  trazar();
  new ResizeObserver(trazar).observe(fases);
  document.fonts.ready.then(trazar);

  if (!window.gsap || quieto.matches) return;
  const ojo = new IntersectionObserver(vistas => vistas.forEach(v => {
    if (!v.isIntersecting) return;
    ojo.unobserve(v.target);
    ramas.find(r => r.rama === v.target).entrada.play();
  }), { threshold: .35 });
  ramas.forEach(r => {
    r.entrada = gsap.timeline({ paused: true })
      .from(r.circulo, { scale: .6, opacity: 0, duration: .6, ease: 'back.out(1.6)' })
      .fromTo(r.lineas, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .6, ease: 'power2.inOut', stagger: .07 }, .25)
      .from(r.puntos, { clipPath: 'inset(0 100% 0 0)', duration: .6, ease: 'power3.out', stagger: .07, clearProps: 'clipPath' }, .65);
    r.entrada.progress(0);
    ojo.observe(r.rama);
  });
})();
