'use strict';

/* As animações do site. Nada aqui é necessário para usar a página: quem pede menos movimento
   no sistema, ou não carrega as bibliotecas, vê tudo parado e completo. */
gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin);

const raiz = document.documentElement;
const SAIDA = 'power3.out';

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  /* Rolagem suave com a roda do mouse. No toque continua a do aparelho. */
  const lenis = new Lenis({ anchors: true });
  const quadro = (t) => lenis.raf(t * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(quadro);
  gsap.ticker.lagSmoothing(0);

  const demonstracao = abertura();
  const pararCena = cena();
  const pararSala = salaDosAmigos();
  titulos();
  listas();
  tutorial();
  const parar = esquema();
  perguntas();

  return () => {
    gsap.ticker.remove(quadro);
    lenis.destroy();
    demonstracao();
    pararCena();
    pararSala();
    parar();
  };
});

/* Abertura: o título sobe linha a linha e a cena chega */
function abertura() {
  const titulo = SplitText.create('h1', { type: 'lines', mask: 'lines', linesClass: 'linha' });
  raiz.classList.remove('anima');
  gsap.timeline({ defaults: { ease: SAIDA, duration: 1 } })
    .from(titulo.lines, { yPercent: 115, stagger: 0.13, duration: 1.1, onComplete: () => titulo.revert() })
    .from('.abertura-texto > p', { y: 26, opacity: 0, stagger: 0.1 }, 0.45)
    .from('.cena', { y: 70, opacity: 0, duration: 1.2 }, 0.3);

  gsap.fromTo('.serra', { yPercent: -2 }, { yPercent: 6, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.noite', start: 'top top', end: 'bottom top', scrub: true } });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const andar = gsap.quickTo('.serra', 'x', { duration: 1.4, ease: SAIDA });
    const noite = document.querySelector('.noite');
    const mover = (e) => andar((0.5 - e.clientX / innerWidth) * 36);
    noite.addEventListener('pointermove', mover);
    return () => noite.removeEventListener('pointermove', mover);
  }
  return () => {};
}

/* A cena: a ligação se desenha, o aparelho aparece e a imagem percorre o caminho. Passa pelos
   quatro jeitos uma vez e para no primeiro toque da pessoa. */
function cena() {
  const caixa = document.getElementById('cena');
  const desenho = document.getElementById('desenho');
  const pontos = document.getElementById('pontos');
  let atual = null;

  const animar = ({ detail: modo }) => {
    if (atual) atual.revert();
    pontos.replaceChildren();
    atual = gsap.context(() => {
      const visiveis = (seletor) => [...desenho.querySelectorAll(seletor)].filter((e) => e.dataset.em.split(' ').includes(modo));
      const fios = visiveis('.fios path');
      const tronco = modo === 'amigos' ? fios.slice(0, 2) : fios;
      const caminhos = modo === 'amigos' ? fios.slice(2).map((f) => [...tronco, f]) : [fios];
      const linha = gsap.timeline();
      linha.from('#legendas p:not([hidden])', { y: 14, opacity: 0, duration: 0.5, ease: SAIDA }, 0);
      if (modo === 'sem') linha.from('.corte', { drawSVG: '0%', duration: 0.4, ease: 'power2.in' }, 0);
      tronco.forEach((fio, i) => linha.from(fio, { drawSVG: '0%', duration: 0.4, ease: 'none' }, 0.15 + i * 0.4));
      if (modo === 'amigos') linha.from(fios.slice(2), { drawSVG: '0%', duration: 0.4, ease: 'none' }, 0.95);
      const chegou = 0.15 + caminhos[0].length * 0.4;
      linha.from(visiveis('.aparelho'), { scale: 0, transformOrigin: '50% 50%', duration: 0.55, ease: 'back.out(2)', stagger: 0.1 }, chegou - 0.1);
      caminhos.forEach((caminho, c) => {
        for (let n = 0; n < 5; n += 1) {
          const ponto = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          ponto.setAttribute('r', 6);
          pontos.append(ponto);
          gsap.set(ponto, { opacity: 0 });
          const inicio = chegou + 0.35 + n * 0.5 + c * 0.12;
          linha.set(ponto, { opacity: 1 }, inicio + 0.01);
          caminho.forEach((fio, i) => linha.to(ponto, { duration: 0.45, ease: 'none', immediateRender: false, motionPath: { path: fio, align: fio, alignOrigin: [0.5, 0.5] } }, inicio + i * 0.45));
          linha.set(ponto, { opacity: 0 }, inicio + caminho.length * 0.45);
        }
      });
    }, caixa);
  };
  document.addEventListener('modo', animar);

  const filme = gsap.timeline({ paused: true, delay: 0.9, onComplete: soltar });
  for (const [i, modo] of ['casa', 'fora', 'sem', 'amigos', 'casa'].entries()) filme.call(() => mostrarModo(modo), null, i * 4.6);
  function soltar() {
    filme.kill();
    for (const gesto of ['pointerdown', 'focusin']) caixa.removeEventListener(gesto, soltar);
  }
  for (const gesto of ['pointerdown', 'focusin']) caixa.addEventListener(gesto, soltar);
  ScrollTrigger.create({ trigger: desenho, start: 'top 75%', once: true, onEnter: () => filme.play() });
  return () => { soltar(); document.removeEventListener('modo', animar); if (atual) atual.revert(); pontos.replaceChildren(); };
}

/* A sala: os amigos pedem para entrar e os lugares acendem, uma vez */
function salaDosAmigos() {
  gsap.timeline({ scrollTrigger: { trigger: '.tv', start: 'top 82%' } })
    .from('.sala', { y: 60, opacity: 0, duration: 1, ease: SAIDA })
    .from('.lugares .leds i', { scale: 0, duration: 0.4, ease: 'back.out(3)', stagger: 0.025 }, 0.4);

  const chegada = ({ detail: lugar }) => {
    gsap.from(lugar.querySelector('.quem'), { x: 34, opacity: 0, duration: 0.7, ease: SAIDA, clearProps: 'all' });
    if (lugares.every((l) => l.classList.contains('ocupado'))) {
      gsap.timeline({ delay: 0.75 }).to('.lugares .leds i', { y: -7, duration: 0.18, ease: 'power2.out', yoyo: true, repeat: 1, stagger: { each: 0.045, grid: [4, 5], axis: 'x' } });
    }
  };
  document.addEventListener('chegou', chegada);

  /* A demonstração para no primeiro toque da pessoa na sala */
  const sala = document.getElementById('sala');
  const filme = gsap.timeline({ paused: true, delay: 0.8, onComplete: soltar });
  for (const nome of ['Ana', 'João', 'Bia']) {
    filme.call(() => {
      salaDeExemplo = true;
      dizer(`${nome} quer entrar`, ['Permitir', false, () => entrar(nome)], ['Recusar', true, () => dizer(`Você recusou ${nome}.`)]);
      gsap.from(pedido.children, { y: 14, opacity: 0, duration: 0.45, stagger: 0.08, ease: SAIDA });
      gsap.to(pedido.querySelector('button'), { scale: 0.92, duration: 0.13, delay: 1.15, yoyo: true, repeat: 1 });
    }, null, '+=0.9').call(() => entrar(nome, true), null, '+=1.45');
  }
  function soltar() {
    filme.kill();
    pedido.removeAttribute('aria-live');
    for (const gesto of ['pointerdown', 'focusin']) sala.removeEventListener(gesto, soltar);
  }
  pedido.setAttribute('aria-live', 'off');
  for (const gesto of ['pointerdown', 'focusin']) sala.addEventListener(gesto, soltar);
  ScrollTrigger.create({ trigger: '.tv', start: 'top 60%', once: true, onEnter: () => filme.play() });
  return () => { soltar(); document.removeEventListener('chegou', chegada); };
}

function titulos() {
  gsap.from('.juntos .titulo p', { y: 26, opacity: 0, duration: 0.8, ease: SAIDA, stagger: 0.1, scrollTrigger: { trigger: '.juntos .titulo', start: 'top 75%' } });
  for (const h2 of document.querySelectorAll('.titulo h2, .rodape h2')) {
    const partes = SplitText.create(h2, { type: 'lines', mask: 'lines', linesClass: 'linha' });
    gsap.from(partes.lines, { yPercent: 115, duration: 0.9, ease: SAIDA, stagger: 0.1, scrollTrigger: { trigger: h2, start: 'top 88%' }, onComplete: () => partes.revert() });
  }
}

/* Listas: cada grupo entra na ordem de leitura */
function listas() {
  const itens = '.arquivos li, .conselhos li, .colunas > div, .gente > div, .perguntas details';
  gsap.set(itens, { opacity: 0, y: 30 });
  ScrollTrigger.batch(itens, { start: 'top 92%', once: true, onEnter: (grupo) => gsap.to(grupo, { opacity: 1, y: 0, duration: 0.8, ease: SAIDA, stagger: 0.09, clearProps: 'all' }) });
}

function tutorial() {
  const guia = document.querySelector('.partes');
  gsap.to('.andamento', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#instalar', endTrigger: '#amigos', start: 'top 50%', end: 'bottom 50%', scrub: 0.4 } });

  for (const parte of document.querySelectorAll('.parte')) {
    const atalho = guia.querySelector(`[href="#${parte.id}"]`);
    ScrollTrigger.create({ trigger: parte, start: 'top 50%', end: 'bottom 50%', onToggle: ({ isActive }) => {
      if (!isActive) return atalho.removeAttribute('aria-current');
      atalho.setAttribute('aria-current', 'step');
      if (guia.scrollWidth > guia.clientWidth) guia.scrollTo({ left: atalho.offsetLeft - 20, behavior: 'smooth' });
    } });

    gsap.from(parte.querySelectorAll('h3, h4, .abas, li, .parte > div > p'), { y: 24, opacity: 0, duration: 0.7, ease: SAIDA, stagger: 0.06, clearProps: 'all', scrollTrigger: { trigger: parte, start: 'top 72%' } });

    /* A tela da TV liga como uma TV. A do computador se levanta conforme a rolagem. */
    const tela = parte.querySelector('img');
    if (tela.src.includes('ps5-')) {
      gsap.timeline({ scrollTrigger: { trigger: tela.parentElement, start: 'top 68%' } })
        .fromTo(tela, { clipPath: 'inset(49.6% 50% 49.6% 50%)', filter: 'brightness(5)' }, { clipPath: 'inset(49.6% 0% 49.6% 0%)', duration: 0.35, ease: 'power2.in' })
        .to(tela, { clipPath: 'inset(0% 0% 0% 0%)', filter: 'brightness(1)', duration: 0.6, ease: 'expo.out', clearProps: 'all' });
    } else {
      gsap.from(tela, { rotateX: 32, y: 70, scale: 0.93, transformPerspective: 1100, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: tela.parentElement, start: 'top bottom', end: 'top 42%', scrub: 0.5 } });
    }
  }

  gsap.from('.mapa .leds i', { scale: 0, duration: 0.45, ease: 'back.out(3)', stagger: 0.05, scrollTrigger: { trigger: '.mapa table', start: 'top 78%' } });

  for (const aba of abas) {
    aba.addEventListener('click', () => {
      gsap.from(document.getElementById(aba.getAttribute('aria-controls')).children, { x: 22, opacity: 0, duration: 0.45, ease: SAIDA, stagger: 0.06, clearProps: 'all', overwrite: true });
      ScrollTrigger.refresh();
    });
  }
}

/* O caminho de verdade: a imagem sai do PS5 e chega a cada amigo, os comandos voltam */
function esquema() {
  const voltas = gsap.timeline({ paused: true });
  for (const svg of document.querySelectorAll('.esquema')) {
    const fios = [...svg.querySelectorAll('path:not(.pontos)')];
    const caixas = [...svg.querySelectorAll('rect:not(.pontos)')];
    const camada = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    fios[0].parentElement.after(camada);
    gsap.timeline({ scrollTrigger: { trigger: '.como .titulo', start: 'top 55%' } })
      .from(caixas, { scale: 0.7, opacity: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(1.8)', stagger: 0.12 })
      .from(svg.querySelectorAll('text'), { opacity: 0, duration: 0.4, stagger: 0.05 }, 0.25)
      .from(fios, { drawSVG: '0%', duration: 0.6, ease: 'power2.inOut', stagger: 0.1 }, 0.5)
      .from(svg.querySelectorAll('.pontos'), { opacity: 0, duration: 0.6 }, 1.2)
      .from(camada, { opacity: 0, duration: 0.4 }, 1.5);

    fios.slice(1).forEach((fio, i) => {
      viagem('imagem', 7, [fios[0], fio], i * 0.5);
      viagem('imagem', 7, [fios[0], fio], i * 0.5 + 1);
      viagem('comando', 5, [fio, fios[0]], i * 0.5 + 0.6, true);
    });

    function viagem(classe, raio, trechos, espera, volta) {
      const ponto = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      ponto.setAttribute('r', raio);
      ponto.setAttribute('class', classe);
      camada.append(ponto);
      const ida = gsap.timeline({ repeat: -1, repeatDelay: 0.5 });
      gsap.set(ponto, { opacity: 0 });
      ida.set(ponto, { opacity: 1 }, 0.001);
      for (const fio of trechos) {
        ida.to(ponto, { duration: fio === fios[0] ? 0.5 : 1, ease: 'none', immediateRender: false, motionPath: { path: fio, align: fio, alignOrigin: [0.5, 0.5], start: volta ? 1 : 0, end: volta ? 0 : 1 } });
      }
      ida.set(ponto, { opacity: 0 });
      voltas.add(ida, espera);
    }
  }

  const botao = document.getElementById('pausar');
  let pausado = false;
  const visivel = ScrollTrigger.create({ trigger: '.como', start: 'top 80%', end: 'bottom top', onToggle: ajustar });
  function ajustar() { voltas.paused(pausado || !visivel.isActive); }
  function trocar() {
    pausado = !pausado;
    botao.textContent = pausado ? 'Continuar animação' : 'Pausar animação';
    ajustar();
  }
  const legenda = document.getElementById('legenda');
  legenda.hidden = botao.hidden = false;
  botao.addEventListener('click', trocar);
  return () => { legenda.hidden = botao.hidden = true; botao.removeEventListener('click', trocar); document.querySelectorAll('.esquema circle').forEach((c) => c.remove()); };
}

function perguntas() {
  for (const caixa of document.querySelectorAll('details')) {
    caixa.addEventListener('toggle', () => {
      if (caixa.open) gsap.from(caixa.querySelector('p'), { height: 0, paddingBottom: 0, opacity: 0, overflow: 'hidden', duration: 0.4, ease: SAIDA, clearProps: 'all', onComplete: () => ScrollTrigger.refresh() });
      else ScrollTrigger.refresh();
    });
  }
}
