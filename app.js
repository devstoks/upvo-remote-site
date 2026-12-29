'use strict';

const REPOSITORIO = 'devstoks/upvo-remote';
const PAGINA = `https://github.com/${REPOSITORIO}/releases`;

/* Baixar: destaca o aparelho de quem visita e aponta cada botão para o arquivo da versão mais
   nova. Se o GitHub não responder, os botões continuam abrindo a página da versão. */
const agente = navigator.userAgent;
const sistema = /Android/i.test(agente) ? 'android' : /Windows/i.test(agente) ? 'windows'
  : /Macintosh/i.test(agente) && navigator.maxTouchPoints < 2 ? 'mac' : null;
if (sistema) {
  document.querySelector(`[data-sistema="${sistema}"]`).classList.add('seu');
}

async function versaoMaisNova() {
  const resposta = await fetch(`https://api.github.com/repos/${REPOSITORIO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
  if (!resposta.ok) return;
  const versao = await resposta.json();
  for (const botao of document.querySelectorAll('[data-arquivo]')) {
    const arquivo = (versao.assets || []).find((a) => a.name.endsWith(botao.dataset.arquivo));
    if (!arquivo || !arquivo.browser_download_url.startsWith(`${PAGINA}/download/`)) continue;
    botao.href = arquivo.browser_download_url;
    botao.querySelector('span').textContent = `${Math.max(1, Math.round(arquivo.size / 1e6))} MB`;
  }
  const numero = String(versao.tag_name || '').replace(/^v/, '');
  if (/^[\d.]+$/.test(numero)) {
    const dia = new Date(versao.published_at).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
    document.getElementById('versao').textContent = `Versão ${numero}, de ${dia}. Você precisa do programa do seu aparelho e do auxiliar do PS5.`;
  }
}
versaoMaisNova().catch(() => {});

/* Abas da instalação */
const abas = [...document.querySelectorAll('[role="tab"]')];
function abrir(aba, focar) {
  for (const outra of abas) {
    const escolhida = outra === aba;
    outra.setAttribute('aria-selected', escolhida);
    outra.tabIndex = escolhida ? 0 : -1;
    document.getElementById(outra.getAttribute('aria-controls')).hidden = !escolhida;
  }
  if (focar) aba.focus();
}
abas.forEach((aba, i) => {
  aba.addEventListener('click', () => abrir(aba));
  aba.addEventListener('keydown', (e) => {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (passo) abrir(abas[(i + passo + abas.length) % abas.length], true);
  });
});
if (sistema) abrir(document.getElementById(`aba-${sistema}`));

/* A cena do topo: os quatro jeitos de jogar */
const modos = [...document.querySelectorAll('.modos button')];
function mostrarModo(modo) {
  for (const botao of modos) botao.setAttribute('aria-pressed', botao.dataset.modo === modo);
  for (const legenda of document.querySelectorAll('#legendas p')) legenda.hidden = legenda.dataset.modo !== modo;
  document.getElementById('desenho').dataset.modo = modo;
  document.dispatchEvent(new CustomEvent('modo', { detail: modo }));
}
for (const botao of modos) botao.addEventListener('click', () => mostrarModo(botao.dataset.modo));

/* A sala dos amigos: uma simulação do pedido, da aprovação e do lugar que acende */
const lugares = [...document.querySelectorAll('#lugares li')];
const vazios = lugares.map((l) => l.querySelector('small').textContent);
const pedido = document.getElementById('pedido');
const formulario = document.getElementById('entrar');
const campo = document.getElementById('nome');

let salaDeExemplo = false; // quem encheu a sala foi a demonstração, não a pessoa

function dizer(texto, ...botoes) {
  const frase = document.createElement('span');
  frase.textContent = texto;
  pedido.replaceChildren(frase);
  if (!botoes.length) return;
  const acoes = document.createElement('span');
  acoes.className = 'acoes';
  for (const [nome, vazado, fazer] of botoes) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = vazado ? 'botao vazado' : 'botao';
    botao.textContent = nome;
    botao.addEventListener('click', fazer);
    acoes.append(botao);
  }
  pedido.append(acoes);
}

function esvaziar() {
  lugares.slice(1).forEach((lugar, i) => {
    lugar.classList.remove('ocupado', 'chegou');
    lugar.querySelector('b').textContent = 'Lugar livre';
    lugar.querySelector('small').textContent = vazios[i + 1];
  });
  salaDeExemplo = false;
  dizer('Seu PS5 espera os amigos.');
  campo.focus();
}

function entrar(nome, sozinho) {
  const lugar = lugares.find((l) => !l.classList.contains('ocupado'));
  lugar.classList.add('ocupado', 'chegou');
  lugar.querySelector('b').textContent = nome;
  lugar.querySelector('small').textContent = 'De casa, com o próprio controle';
  if (!sozinho) campo.value = '';
  document.dispatchEvent(new CustomEvent('chegou', { detail: lugar }));
  if (lugares.every((l) => l.classList.contains('ocupado'))) dizer('Os quatro lugares estão cheios.', ['Esvaziar a sala', true, esvaziar]);
  else { dizer(`${nome} entrou. Chame mais alguém.`); if (!sozinho) campo.focus(); }
}

formulario.addEventListener('submit', (e) => {
  e.preventDefault();
  if (lugares.every((l) => l.classList.contains('ocupado'))) {
    if (!salaDeExemplo) return;
    esvaziar();
  }
  salaDeExemplo = false;
  const nome = campo.value.trim() || 'Ana';
  dizer(`${nome} quer entrar`, ['Permitir', false, () => entrar(nome)], ['Recusar', true, () => { dizer(`Você recusou ${nome}.`); campo.focus(); }]);
  pedido.querySelector('button').focus();
});
dizer('Seu PS5 espera os amigos.');
