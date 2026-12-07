import { api } from '../api.js';
import { criar, formatarPosicoes, nivelVisual } from '../ui.js';
import { limiteAtingido } from './relogio.js';

function acoesDoJogador(jogador, ctx) {
  const racha = ctx.estado.racha;
  const desabilitado = racha.status !== 'em_andamento' || limiteAtingido(racha, ctx.estado.segundos);
  const fora = racha.tipo === '3x3' ? 2 : 3;
  const dentro = racha.tipo === '3x3' ? 1 : 2;

  const botao = (rotulo, dados, classe) =>
    criar('button', {
      className: `acao ${classe}`,
      type: 'button',
      textContent: rotulo,
      disabled: desabilitado ? '' : null,
      dataset: { jogador: String(jogador.id), ...dados },
      'aria-label': `${rotulo} para ${jogador.nome}`,
    });

  return criar('div', { className: 'acoes-scout' }, [
    criar('div', { className: 'acoes-scout__grupo' }, [
      botao(`+${fora}`, { tipo: 'arremesso', acertou: '1', arremesso: 'fora' }, 'acao--cesta'),
      botao(`+${dentro}`, { tipo: 'arremesso', acertou: '1', arremesso: 'dentro' }, 'acao--cesta'),
      botao(`✕${fora}`, { tipo: 'arremesso', acertou: '0', arremesso: 'fora' }, 'acao--erro'),
      botao(`✕${dentro}`, { tipo: 'arremesso', acertou: '0', arremesso: 'dentro' }, 'acao--erro'),
    ]),
    criar('div', { className: 'acoes-scout__grupo acoes-scout__grupo--extra' }, [
      botao('AST', { tipo: 'assistencia' }, 'acao--extra'),
      botao('TOC', { tipo: 'toco' }, 'acao--extra'),
    ]),
  ]);
}

function colunaDoTime(equipe, elemento, ctx) {
  const racha = ctx.estado.racha;
  const jogadores = racha.convocados.filter((jogador) => jogador.equipe === equipe);
  const soma = jogadores.reduce((total, jogador) => total + jogador.nivel, 0);

  const cabecalho = criar('div', { className: 'time__cabecalho' }, [
    criar('span', { className: 'time__nome', textContent: `Time ${equipe}` }),
    criar('span', { className: 'time__soma', textContent: `nível ${soma}` }),
  ]);

  const linhas = jogadores.map((jogador) => {
    const stats = racha.estatisticas.find((linha) => linha.id === jogador.id) ?? {
      pontos: 0, assistencias: 0, tocos: 0, certos: 0, arremessos: 0,
    };

    return criar('div', { className: 'jogador-linha' }, [
      criar('div', { className: 'jogador-linha__info' }, [
        criar('span', { className: 'jogador-linha__nome' }, [
          criar('span', { className: 'jogador-linha__numero', textContent: `#${jogador.numero}` }),
          criar('span', { textContent: jogador.nome }),
        ]),
        criar('span', { className: 'jogador-linha__sub' }, [
          criar('span', {
            className: 'jogador-linha__posicoes',
            textContent: `${formatarPosicoes(jogador.posicoes)} · `,
          }),
          nivelVisual(jogador.nivel),
          criar('span', {
            className: 'jogador-linha__numeros',
            textContent: ` ${stats.pontos} pts · ${stats.assistencias} ast · ${stats.tocos} toc · ${stats.certos}/${stats.arremessos}`,
          }),
        ]),
      ]),
      acoesDoJogador(jogador, ctx),
    ]);
  });

  elemento.replaceChildren(cabecalho, criar('div', { className: 'time__lista' }, linhas));
}

export function desenharScout(ctx) {
  const { el, estado } = ctx;
  const racha = estado.racha;
  const temTimes = racha.status !== 'aberta' && racha.convocados.some((jogador) => jogador.equipe);

  el.scout.hidden = !temTimes;

  if (!temTimes) return;

  colunaDoTime('A', el.timeA, ctx);
  colunaDoTime('B', el.timeB, ctx);
}

export function ligarScout(ctx) {
  ctx.el.scout.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button[data-tipo]');
    if (!botao || botao.disabled) return;

    const corpo = {
      jogador_id: Number(botao.dataset.jogador),
      tipo: botao.dataset.tipo,
    };

    if (corpo.tipo === 'arremesso') {
      corpo.acertou = botao.dataset.acertou === '1';
      corpo.arremesso = botao.dataset.arremesso;
    }

    botao.disabled = true;

    ctx.executar(() => api.lance(ctx.id, corpo)).finally(() => {
      botao.disabled = false;
    });
  });
}
