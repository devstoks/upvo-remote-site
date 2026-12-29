'use strict';
/* Esconde a abertura antes do primeiro desenho, só para quem aceita animação. Se algo falhar, mostra. */
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  document.documentElement.classList.add('anima');
  setTimeout(() => document.documentElement.classList.remove('anima'), 2500);
}
