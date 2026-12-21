(() => {
  const cabecera = document.querySelector('.cabecera-fija');
  if (!cabecera) return;
  let antes = Math.max(0, scrollY);
  const arriba = () => scrollY <= 4;
  const ver = si => {
    cabecera.classList.toggle('escondida', !si);
    if (si) cabecera.classList.toggle('con-fondo', !arriba());
  };
  ver(true);
  addEventListener('scroll', () => {
    const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight)), paso = y - antes;
    if (arriba()) { antes = y; return ver(true); }
    if (Math.abs(paso) < 6) return;
    antes = y;
    if (paso < 0) ver(true);
    else if (!document.documentElement.classList.contains('con-menu') && !cabecera.querySelector(':focus-visible')) ver(false);
  }, { passive: true });
  cabecera.addEventListener('focusin', () => ver(true));
})();
