import { api } from '../api.js';
import { criar, formatarPosicoes, plural } from '../ui.js';
import { minimoDe } from './estado.js';

function linhaDisponivel(jogador) {
  return criar('div', { className: 'convocado' }, [
    criar('div', {}, [
      criar('span', { className: 'convocado__numero', textContent: `#${jogador.numero}` }),
      criar('span', { className: 'convocado__nome', textContent: jogador.nome }),
      criar('span', {
        className: 'convocado__nivel',
        textContent: ` · ${formatarPosicoes(jogador.posicoes, { principal: true })} · nível ${jogador.nivel}`,
      }),
    ]),
    criar('button', {
      className: 'botao botao--contorno botao--pequeno',
      type: 'button',
      textContent: 'Convocar',
      dataset: { acao: 'convocar', jogador: String(jogador.id) },
    }),
  ]);
}

function botaoTime(jogador, equipe) {
  const ativo = jogador.equipe === equipe;

  return criar('button', {
    className:
      `time-escolha__botao time-escolha__botao--${equipe.toLowerCase()}` +
      (ativo ? ' time-escolha__botao--ativo' : ''),
    type: 'button',
    textContent: equipe,
    'aria-pressed': ativo ? 'true' : 'false',
    'aria-label': `Time ${equipe} para ${jogador.nome}`,
    dataset: { acao: 'equipe', equipe, jogador: String(jogador.id) },
  });
}

function linhaConvocado(jogador) {
  return criar('div', { className: 'convocado' }, [
    criar('div', { className: 'convocado__info' }, [
      criar('span', { className: 'convocado__numero', textContent: `#${jogador.numero}` }),
      criar('span', { className: 'convocado__nome', textContent: jogador.nome }),
      criar('span', {
        className: 'convocado__nivel',
        textContent: ` · ${formatarPosicoes(jogador.posicoes, { principal: true })} · nível ${jogador.nivel}`,
      }),
    ]),
    criar('div', { className: 'time-escolha', role: 'group', 'aria-label': `Time de ${jogador.nome}` }, [
      botaoTime(jogador, 'A'),
      botaoTime(jogador, 'B'),
    ]),
    criar('button', {
      className: 'botao-texto botao-texto--perigo',
      type: 'button',
      textContent: 'Remover',
      dataset: { acao: 'desconvocar', jogador: String(jogador.id) },
    }),
  ]);
}

export function desenharConvocacao(ctx) {
  const { el, estado } = ctx;
  const racha = estado.racha;
  const editavel = racha.status === 'aberta' || racha.status === 'sorteada';

  el.convocacao.hidden = !editavel;

  if (!editavel) return;

  const convocadosIds = new Set(racha.convocados.map((jogador) => jogador.id));
  const disponiveis = estado.jogadores.filter((jogador) => !convocadosIds.has(jogador.id));
  const minimo = minimoDe(racha.tipo);

  el.textoConvocacao.textContent = `Mínimo de ${minimo} para ${racha.tipo}. Clique para convocar.`;
  el.textoConvocados.textContent =
    racha.convocados.length < minimo
      ? `${racha.convocados.length} de ${minimo} convocados`
      : plural(racha.convocados.length, 'convocado', 'convocados');

  const rolagemDisponiveis = el.listaDisponiveis.scrollTop;
  const rolagemConvocados = el.listaConvocados.scrollTop;

  el.listaDisponiveis.replaceChildren(
    ...(disponiveis.length
      ? disponiveis.map(linhaDisponivel)
      : [criar('p', { className: 'painel__texto', textContent: 'Todo mundo já foi convocado.' })]),
  );

  el.listaConvocados.replaceChildren(
    ...(racha.convocados.length
      ? racha.convocados.map(linhaConvocado)
      : [criar('p', { className: 'painel__texto', textContent: 'Ninguém convocado ainda.' })]),
  );

  el.listaDisponiveis.scrollTop = rolagemDisponiveis;
  el.listaConvocados.scrollTop = rolagemConvocados;

  if (racha.convocados.some((jogador) => jogador.equipe)) {
    const soma = (equipe) =>
      racha.convocados
        .filter((jogador) => jogador.equipe === equipe)
        .reduce((total, jogador) => total + jogador.nivel, 0);

    const semTime = racha.convocados.filter((jogador) => !jogador.equipe).length;

    el.sorteioResultado.replaceChildren(
      criar('p', { className: 'painel__titulo', textContent: 'Times' }),
      criar('div', { className: 'balanco' }, [
        criar('span', {}, [criar('strong', { textContent: `Time A: ${soma('A')}` })]),
        criar('span', {}, [criar('strong', { textContent: `Time B: ${soma('B')}` })]),
        criar('span', { textContent: `diferença de ${Math.abs(soma('A') - soma('B'))}` }),
        ...(semTime ? [criar('span', { textContent: `${semTime} sem time` })] : []),
      ]),
    );
  } else {
    el.sorteioResultado.replaceChildren();
  }
}

export function ligarConvocacao(ctx) {
  ctx.el.convocacao.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-acao]');
    if (!botao) return;

    const jogadorId = Number(botao.dataset.jogador);
    const acao = botao.dataset.acao;

    if (acao === 'convocar') {
      ctx.executar(() => api.convocar(ctx.id, jogadorId), 'Jogador convocado.');
      return;
    }

    if (acao === 'desconvocar') {
      ctx.executar(() => api.desconvocar(ctx.id, jogadorId), 'Jogador removido.');
      return;
    }

    const jogador = ctx.estado.racha.convocados.find((item) => item.id === jogadorId);
    if (!jogador) return;

    const equipe = jogador.equipe === botao.dataset.equipe ? null : botao.dataset.equipe;

    ctx.executar(
      () => api.definirEquipe(ctx.id, jogadorId, equipe),
      equipe ? `${jogador.nome} no time ${equipe}.` : `${jogador.nome} sem time.`,
    );
  });
}
