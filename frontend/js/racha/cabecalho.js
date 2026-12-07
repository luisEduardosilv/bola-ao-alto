import { criar, descreverLimite, formatarData, plural, ROTULO_STATUS, ROTULO_TIPO } from '../ui.js';
import { iniciarRelogio, limiteAtingido, minuto } from './relogio.js';

export function desenharCabecalho(ctx) {
  const { el, estado } = ctx;
  const racha = estado.racha;

  document.title = `${racha.local} — Bola ao Alto`;
  el.titulo.textContent = racha.local;

  el.meta.classList.add('meta');
  el.meta.replaceChildren(
    criar('span', { className: 'meta__item meta__item--forte', textContent: ROTULO_TIPO[racha.tipo] }),
    criar('span', {
      className: 'meta__item meta__item--forte',
      textContent: ROTULO_STATUS[racha.status] ?? racha.status,
    }),
    criar('span', {
      className: 'meta__item',
      textContent: `${formatarData(racha.data, true)}${racha.hora ? ` · ${racha.hora}` : ''}`,
    }),
    criar('span', {
      className: 'meta__item',
      textContent: plural(racha.convocados.length, 'convocado', 'convocados'),
    }),
  );

  const limite = descreverLimite(racha);
  if (limite) el.meta.append(criar('span', { className: 'meta__item', textContent: limite }));

  if (racha.status === 'em_andamento') {
    iniciarRelogio(ctx);

    const relogio = criar('span', {
      className: `relogio${estado.rodando ? ' relogio--rodando' : ''}`,
    }, [
      criar('span', { className: 'relogio__ponto' }),
      criar('span', { id: 'relogio', textContent: minuto(estado.segundos) }),
    ]);

    const pausar = criar('button', {
      className: 'botao botao--contorno botao--pequeno',
      type: 'button',
      textContent: estado.rodando ? 'Pausar' : 'Retomar',
      id: 'botao-pausar',
    });

    pausar.addEventListener('click', () => {
      estado.rodando = !estado.rodando;
      pausar.textContent = estado.rodando ? 'Pausar' : 'Retomar';
      relogio.classList.toggle('relogio--rodando', estado.rodando);
    });

    el.meta.append(relogio, pausar);
  }
}

export function desenharAcoes(ctx) {
  const { el, estado } = ctx;
  const racha = estado.racha;
  const acoes = [
    criar('a', {
      className: 'botao botao--contorno botao--pequeno',
      href: 'index.html',
      textContent: 'Voltar',
    }),
  ];

  const botao = (rotulo, aoClicar, classe = 'botao--principal') => {
    const elemento = criar('button', {
      className: `botao ${classe} botao--pequeno`,
      type: 'button',
      textContent: rotulo,
    });

    elemento.addEventListener('click', aoClicar);
    return elemento;
  };

  if (racha.status === 'aberta' || racha.status === 'sorteada') {
    acoes.push(botao('Iniciar jogo', ctx.iniciar));
    acoes.push(
      botao(racha.status === 'sorteada' ? 'Sortear de novo' : 'Sortear times', ctx.sortear, 'botao--contorno'),
    );
  }

  if (racha.status === 'em_andamento') {
    acoes.push(botao('Desfazer último lance', ctx.desfazer, 'botao--contorno'));
    acoes.push(botao('Encerrar racha', ctx.encerrar, 'botao--claro'));
  }

  if (racha.status === 'encerrada') {
    acoes.push(
      criar('a', {
        className: 'botao botao--principal botao--pequeno',
        href: 'ranking.html',
        textContent: 'Ver ranking',
      }),
    );
  }

  el.acoes.replaceChildren(...acoes);
}

export function desenharFimDeJogo(ctx) {
  const { el, estado } = ctx;
  const racha = estado.racha;
  const atingiu = limiteAtingido(racha, estado.segundos) && racha.status === 'em_andamento';

  el.fimDeJogo.hidden = !atingiu;

  if (!atingiu) {
    el.fimDeJogo.replaceChildren();
    return;
  }

  const partes = [];

  if (racha.limite_pontos && Math.max(racha.placar.A, racha.placar.B) >= racha.limite_pontos) {
    partes.push(`${racha.limite_pontos} pontos`);
  }

  if (racha.limite_minutos && estado.segundos >= racha.limite_minutos * 60) {
    partes.push(`${racha.limite_minutos} minutos`);
  }

  const botao = criar('button', {
    className: 'botao botao--principal botao--pequeno',
    type: 'button',
    textContent: 'Encerrar racha',
  });

  botao.addEventListener('click', ctx.encerrar);

  el.fimDeJogo.replaceChildren(
    criar('span', { textContent: `Limite atingido: ${partes.join(' ou ')}.` }),
    botao,
  );
}

export function desenharPlacar(ctx) {
  const { el, estado } = ctx;
  const racha = estado.racha;
  const temTimes = racha.status !== 'aberta' && racha.convocados.some((jogador) => jogador.equipe);

  el.placar.hidden = !temTimes;

  if (!temTimes) return;

  el.pontosA.textContent = racha.placar.A;
  el.pontosB.textContent = racha.placar.B;
}
