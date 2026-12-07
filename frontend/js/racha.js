import { api } from './api.js';
import { criar } from './ui.js';
import { anunciar, el, estado, id, minimoDe } from './racha/estado.js';
import { desenharCabecalho, desenharAcoes, desenharFimDeJogo, desenharPlacar } from './racha/cabecalho.js';
import { desenharConvocacao, ligarConvocacao } from './racha/convocacao.js';
import { desenharScout, ligarScout } from './racha/scout.js';
import { desenharMapa } from './racha/mapa.js';
import { desenharFeed } from './racha/feed.js';
import { pararRelogio } from './racha/relogio.js';

const ctx = { id, el, estado, anunciar };

function desenhar() {
  if (!estado.racha) return;

  if (estado.racha.status !== 'em_andamento') pararRelogio(estado);

  desenharCabecalho(ctx);
  desenharAcoes(ctx);
  desenharPlacar(ctx);
  desenharFimDeJogo(ctx);
  desenharConvocacao(ctx);
  desenharScout(ctx);
  desenharMapa(ctx);
  desenharFeed(ctx);
}

async function executar(acao, mensagem) {
  if (estado.ocupado) return;
  estado.ocupado = true;

  try {
    const detalhe = await acao();
    if (detalhe) estado.racha = detalhe;
    desenhar();
    if (mensagem) anunciar(mensagem);
  } catch (erro) {
    anunciar(erro.message, { erro: true });
  } finally {
    estado.ocupado = false;
  }
}

const sortear = () => executar(() => api.sortear(id), 'Times sorteados.');
const encerrar = () => executar(() => api.encerrar(id), 'Racha encerrada.');

function iniciar() {
  const racha = estado.racha;
  const minimo = minimoDe(racha.tipo);
  const comTime = racha.convocados.filter((jogador) => jogador.equipe);
  const temA = comTime.some((jogador) => jogador.equipe === 'A');
  const temB = comTime.some((jogador) => jogador.equipe === 'B');

  if (comTime.length < minimo) {
    anunciar(`Escolha pelo menos ${minimo} jogadores com time para começar.`, { erro: true });
    return;
  }

  if (!temA || !temB) {
    anunciar('Cada time precisa de pelo menos um jogador.', { erro: true });
    return;
  }

  executar(() => api.iniciar(id), 'Jogo começou. Bom jogo!');
}

async function desfazer() {
  const ultimo = estado.racha.eventos.at(-1);

  if (!ultimo) {
    anunciar('Não há lance para desfazer.');
    return;
  }

  await executar(() => api.desfazerLance(id, ultimo.id), `Lance de ${ultimo.nome} desfeito.`);
}

Object.assign(ctx, { desenhar, executar, iniciar, sortear, encerrar, desfazer });

ligarConvocacao(ctx);
ligarScout(ctx);

function mostrarFalha(titulo) {
  el.titulo.textContent = titulo;
  el.acoes.replaceChildren(
    criar('a', { className: 'botao botao--principal', href: 'index.html', textContent: 'Voltar para os rachas' }),
  );
}

async function carregar() {
  if (!Number.isInteger(id) || id <= 0) {
    mostrarFalha('Racha não encontrada');
    return;
  }

  try {
    const [racha, jogadores] = await Promise.all([api.racha(id), api.jogadores()]);
    estado.racha = racha;
    estado.jogadores = jogadores.jogadores;
    desenhar();
  } catch (erro) {
    anunciar(erro.message, { erro: true });
    mostrarFalha(erro.status === 404 ? 'Racha não encontrada' : 'Não foi possível carregar o racha');
  }
}

carregar();
