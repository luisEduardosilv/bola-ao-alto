import { api } from './api.js';
import { ORDEM_POSICAO, ROTULO_POSICAO, criar, mostrarAviso, plural, q } from './ui.js';

const el = {
  corpo: q('#corpo-ranking'),
  tabela: q('.tabela'),
  mobile: q('#ranking-mobile'),
  resumo: q('#resumo-ranking'),
  aviso: q('#aviso'),
  cabecalho: q('thead'),
};

const estado = { ranking: [], coluna: 'pontos', direcao: 'desc', carregando: true };

const percentual = (valor) => (valor === null ? '—' : `${valor}%`);

function linha(jogador, posicao) {
  return criar('tr', {}, [
    criar('td', { className: 'tabela__num', dataset: { rotulo: 'Classificação' } }, [
      criar('strong', { textContent: String(posicao) }),
    ]),
    criar('td', { dataset: { rotulo: 'Jogador' } }, [
      criar('span', { className: 'tabela__nome' }, [
        criar('span', { className: 'tabela__numero', textContent: `#${jogador.numero ?? '—'}` }),
        criar('span', { textContent: jogador.nome }),
      ]),
    ]),
    criar('td', {
      dataset: { rotulo: 'Posição principal' },
      textContent: ROTULO_POSICAO[jogador.posicoes[0]] ?? '—',
    }),
    criar('td', { className: 'tabela__num', dataset: { rotulo: 'Rachas' }, textContent: String(jogador.rachas) }),
    criar('td', { className: 'tabela__num', dataset: { rotulo: 'Pontos' }, textContent: String(jogador.pontos) }),
    criar('td', { className: 'tabela__num', dataset: { rotulo: 'Assistências' }, textContent: String(jogador.assistencias) }),
    criar('td', { className: 'tabela__num', dataset: { rotulo: 'Tocos' }, textContent: String(jogador.tocos) }),
    criar('td', { className: 'tabela__num', dataset: { rotulo: 'FGA' }, textContent: String(jogador.arremessos) }),
    criar('td', { className: 'tabela__num', dataset: { rotulo: '3FGA' }, textContent: String(jogador.arremessos_fora) }),
    criar('td', {
      className: 'tabela__num',
      dataset: { rotulo: 'FG%' },
      textContent: percentual(jogador.aproveitamento),
    }),
    criar('td', {
      className: 'tabela__num',
      dataset: { rotulo: '3FG%' },
      textContent: percentual(jogador.aproveitamento_fora),
    }),
  ]);
}

function linhaMobile(jogador, posicao) {
  return criar('li', { className: 'ranking-mobile__item' }, [
    criar('div', { className: 'ranking-mobile__topo' }, [
      criar('span', { className: 'ranking-mobile__posicao', textContent: String(posicao) }),
      criar('span', { className: 'ranking-mobile__jogador' }, [
        criar('span', { className: 'ranking-mobile__numero', textContent: `#${jogador.numero ?? '—'}` }),
        criar('span', { className: 'tabela__nome', textContent: jogador.nome }),
      ]),
      criar('span', {
        className: 'ranking-mobile__funcao',
        textContent: ROTULO_POSICAO[jogador.posicoes[0]] ?? '—',
      }),
    ]),
    criar('dl', { className: 'ranking-mobile__stats' }, [
      criar('div', {}, [
        criar('dt', { textContent: 'PTS' }),
        criar('dd', { textContent: String(jogador.pontos) }),
      ]),
      criar('div', {}, [
        criar('dt', { textContent: 'AST' }),
        criar('dd', { textContent: String(jogador.assistencias) }),
      ]),
      criar('div', {}, [
        criar('dt', { textContent: 'TOC' }),
        criar('dd', { textContent: String(jogador.tocos) }),
      ]),
      criar('div', {}, [
        criar('dt', { textContent: 'FG%' }),
        criar('dd', { textContent: percentual(jogador.aproveitamento) }),
      ]),
    ]),
  ]);
}

function comparar(a, b) {
  const fator = estado.direcao === 'asc' ? 1 : -1;

  if (estado.coluna === 'posicao') {
    const valorA = ORDEM_POSICAO[a.posicoes[0]] ?? 99;
    const valorB = ORDEM_POSICAO[b.posicoes[0]] ?? 99;
    return (valorA - valorB) * fator;
  }

  const valorA = a[estado.coluna];
  const valorB = b[estado.coluna];

  if (valorA === null && valorB === null) return 0;
  if (valorA === null) return 1;
  if (valorB === null) return -1;

  if (typeof valorA === 'string') {
    return valorA.localeCompare(valorB, 'pt-BR') * fator;
  }

  return (valorA - valorB) * fator;
}

function desenharRankingMobile(jogadores) {
  const itens = jogadores.length
    ? jogadores.map((jogador, indice) => linhaMobile(jogador, indice + 1))
    : [criar('li', { className: 'ranking-mobile__vazio', textContent: 'Nenhum lance registrado ainda.' })];

  el.mobile.replaceChildren(...itens);
  el.mobile.setAttribute('aria-busy', 'false');
}

function desenhar() {
  if (estado.carregando) return;

  const jogadores = [...estado.ranking].sort(comparar);

  el.resumo.textContent = plural(jogadores.length, 'jogador com racha', 'jogadores com racha');

  if (jogadores.length === 0) {
    el.corpo.replaceChildren(
      criar('tr', {}, [
        criar('td', { colspan: '11', className: 'tabela__num', textContent: 'Nenhum lance registrado ainda.' }),
      ]),
    );
  } else {
    el.corpo.replaceChildren(...jogadores.map((jogador, indice) => linha(jogador, indice + 1)));
  }

  el.cabecalho.querySelectorAll('th[aria-sort]').forEach((th) => {
    const coluna = th.querySelector('.tabela__ordem')?.dataset.coluna;
    const direcao = estado.direcao === 'asc' ? 'ascending' : 'descending';
    th.setAttribute('aria-sort', coluna === estado.coluna ? direcao : 'none');
  });
  el.tabela?.setAttribute('aria-busy', 'false');
  desenharRankingMobile(jogadores);
}

function mostrarErroTabela(mensagem) {
  el.corpo.replaceChildren(
    criar('tr', {}, [
      criar('td', { className: 'tabela__vazio', colspan: '11', textContent: mensagem }),
    ]),
  );
  el.mobile.replaceChildren(criar('li', { className: 'ranking-mobile__vazio', textContent: mensagem }));
  el.mobile.setAttribute('aria-busy', 'false');
  el.tabela?.setAttribute('aria-busy', 'false');
}

async function carregar() {
  try {
    const { ranking } = await api.ranking();
    estado.ranking = ranking.filter((jogador) => jogador.rachas > 0);
    estado.carregando = false;
    desenhar();
  } catch (erro) {
    estado.carregando = false;
    el.resumo.textContent = 'Não foi possível carregar o ranking.';
    mostrarErroTabela('Tente de novo em instantes.');
    mostrarAviso(el.aviso, erro.message, { erro: true });
  }
}

el.cabecalho?.addEventListener('click', (evento) => {
  const botao = evento.target.closest('.tabela__ordem');
  if (!botao || estado.carregando) return;

  const coluna = botao.dataset.coluna;

  if (coluna === estado.coluna) {
    estado.direcao = estado.direcao === 'asc' ? 'desc' : 'asc';
  } else {
    estado.coluna = coluna;
    estado.direcao = coluna === 'nome' || coluna === 'posicao' ? 'asc' : 'desc';
  }

  desenhar();
});

carregar();
