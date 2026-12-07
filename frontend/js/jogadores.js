import { api } from './api.js';
import {
  ORDEM_POSICAO, ROTULO_POSICAO, criar, formatarPosicoes, mostrarAviso, nivelVisual, plural, q,
} from './ui.js';

const el = {
  corpo: q('#corpo-tabela'),
  tabela: q('.tabela'),
  resumo: q('#resumo-jogadores'),
  vazio: q('#estado-vazio'),
  aviso: q('#aviso'),
  cabecalho: q('thead'),
  dialogo: q('#dialogo-jogador'),
  form: q('#form-jogador'),
  titulo: q('#titulo-dialogo'),
  avisoForm: q('#aviso-form'),
  botaoNovo: q('#botao-novo'),
  botaoFechar: q('#botao-fechar'),
  botaoCancelar: q('#botao-cancelar'),
  botaoSalvar: q('#botao-salvar'),
  ajudaNivel: q('#ajuda-nivel'),
  niveis: q('#niveis'),
  campoPrincipal: q('#campo-principal'),
  posicaoPrincipal: q('#posicao_principal'),
};

const estado = { jogadores: [], editandoId: null, coluna: 'nivel', direcao: 'desc', carregando: true };

const DESCRICAO_NIVEL = {
  1: 'Nível 1 — está começando.',
  2: 'Nível 2 — joga de vez em quando.',
  3: 'Nível 3 — joga bem, mas não decide todo jogo.',
  4: 'Nível 4 — dos melhores da quadra.',
  5: 'Nível 5 — craque; o time todo joga por ele.',
};

function linha(jogador) {
  return criar('tr', {}, [
    criar('td', { dataset: { rotulo: 'Jogador' } }, [
      criar('span', { className: 'tabela__nome', textContent: jogador.nome }),
    ]),
    criar('td', {
      className: 'tabela__num',
      dataset: { rotulo: 'Número' },
    }, [
      criar('span', {
        className: 'tabela__numero',
        textContent: jogador.numero === null ? '—' : String(jogador.numero),
      }),
    ]),
    criar('td', { dataset: { rotulo: 'Nível' } }, [nivelVisual(jogador.nivel)]),
    criar('td', { dataset: { rotulo: 'Posições' }, textContent: formatarPosicoes(jogador.posicoes, { principal: true }) }),
    criar('td', { className: 'tabela__num', dataset: { rotulo: 'Rachas' }, textContent: String(jogador.rachas) }),
    criar('td', { dataset: { rotulo: 'Ações' } }, [
      criar('div', { className: 'tabela__acoes' }, [
        criar('button', {
          className: 'botao-texto',
          type: 'button',
          textContent: 'Editar',
          'aria-label': `Editar ${jogador.nome}`,
          dataset: { acao: 'editar', id: String(jogador.id) },
        }),
        criar('button', {
          className: 'botao-texto botao-texto--perigo',
          type: 'button',
          textContent: 'Excluir',
          'aria-label': `Excluir ${jogador.nome}`,
          dataset: { acao: 'excluir', id: String(jogador.id) },
        }),
      ]),
    ]),
  ]);
}

function comparar(a, b) {
  const fator = estado.direcao === 'asc' ? 1 : -1;

  if (estado.coluna === 'posicoes') {
    const valorA = ORDEM_POSICAO[a.posicoes[0]] ?? 99;
    const valorB = ORDEM_POSICAO[b.posicoes[0]] ?? 99;
    return (valorA - valorB) * fator;
  }

  const valorA = a[estado.coluna];
  const valorB = b[estado.coluna];

  if (valorA === null || valorA === undefined) return 1;
  if (valorB === null || valorB === undefined) return -1;

  if (typeof valorA === 'string') {
    return valorA.localeCompare(valorB, 'pt-BR') * fator;
  }

  return (valorA - valorB) * fator;
}

function atualizarSetas() {
  el.cabecalho.querySelectorAll('th[aria-sort]').forEach((th) => {
    const coluna = th.querySelector('.tabela__ordem')?.dataset.coluna;
    const direcao = estado.direcao === 'asc' ? 'ascending' : 'descending';
    th.setAttribute('aria-sort', coluna === estado.coluna ? direcao : 'none');
  });
}

function desenhar() {
  if (estado.carregando) return;

  const jogadores = [...estado.jogadores].sort(comparar);

  el.corpo.replaceChildren(...jogadores.map(linha));
  el.vazio.hidden = estado.jogadores.length > 0;
  el.resumo.textContent = plural(estado.jogadores.length, 'jogador cadastrado', 'jogadores cadastrados');
  atualizarSetas();
  el.tabela?.setAttribute('aria-busy', 'false');
}

function mostrarErroTabela(mensagem) {
  el.corpo.replaceChildren(
    criar('tr', {}, [
      criar('td', { className: 'tabela__vazio', colspan: '6', textContent: mensagem }),
    ]),
  );
  el.tabela?.setAttribute('aria-busy', 'false');
}

async function carregar() {
  try {
    const { jogadores } = await api.jogadores();
    estado.jogadores = jogadores;
    estado.carregando = false;
    desenhar();
  } catch (erro) {
    estado.carregando = false;
    el.resumo.textContent = 'Não foi possível carregar o elenco.';
    mostrarErroTabela('Tente de novo em instantes.');
    mostrarAviso(el.aviso, erro.message, { erro: true });
  }
}

function limparErros() {
  mostrarAviso(el.avisoForm, '');
  ['numero', 'nome', 'nivel', 'posicoes'].forEach((campo) => {
    const mensagem = document.getElementById(`erro-${campo}`);
    if (mensagem) {
      mensagem.hidden = true;
      mensagem.textContent = '';
    }
    const entrada = document.getElementById(campo);
    entrada?.removeAttribute('aria-invalid');
    entrada?.closest('.campo')?.classList.remove('campo--erro');
  });
}

function mostrarErros(campos = {}) {
  Object.entries(campos).forEach(([campo, mensagem]) => {
    const paragrafo = document.getElementById(`erro-${campo}`);
    const entrada = document.getElementById(campo);

    if (paragrafo) {
      paragrafo.textContent = mensagem;
      paragrafo.hidden = false;
    }
    entrada?.setAttribute('aria-invalid', 'true');
    entrada?.closest('.campo')?.classList.add('campo--erro');
  });

  el.form.querySelector('[aria-invalid="true"]')?.focus();
}

function atualizarAjudaNivel() {
  const nivel = el.form.elements.nivel.value;
  el.ajudaNivel.textContent = DESCRICAO_NIVEL[nivel] ?? '';
  el.niveis.dataset.nivel = nivel;
}

function posicoesMarcadas() {
  return [...el.form.querySelectorAll('input[name="posicoes"]:checked')].map((caixa) => caixa.value);
}

function atualizarPrincipal() {
  const marcadas = posicoesMarcadas();
  const anterior = el.posicaoPrincipal.value;

  el.campoPrincipal.hidden = marcadas.length < 2;
  el.posicaoPrincipal.replaceChildren(
    ...marcadas.map((valor) =>
      criar('option', { value: valor, textContent: ROTULO_POSICAO[valor] ?? valor }),
    ),
  );

  el.posicaoPrincipal.value = marcadas.includes(anterior) ? anterior : (marcadas[0] ?? '');
}

function abrirFormulario(jogador = null) {
  estado.editandoId = jogador?.id ?? null;
  el.titulo.textContent = jogador ? 'Editar jogador' : 'Novo jogador';
  el.botaoSalvar.textContent = jogador ? 'Salvar alterações' : 'Salvar jogador';

  el.form.elements.numero.value = jogador ? String(jogador.numero ?? '') : '';
  el.form.elements.nome.value = jogador?.nome ?? '';
  el.form.elements.nivel.value = String(jogador?.nivel ?? 3);
  atualizarAjudaNivel();

  const posicoes = jogador?.posicoes ?? ['ala'];
  el.form.querySelectorAll('input[name="posicoes"]').forEach((caixa) => {
    caixa.checked = posicoes.includes(caixa.value);
  });

  atualizarPrincipal();
  if (posicoes.length > 1) el.posicaoPrincipal.value = posicoes[0];

  limparErros();
  el.dialogo.showModal();
  el.form.elements.nome.focus();
}

async function salvar(evento) {
  evento.preventDefault();
  limparErros();

  const marcadas = posicoesMarcadas();
  const escolhida = el.posicaoPrincipal.value;

  const posicoes =
    marcadas.length > 1 && marcadas.includes(escolhida)
      ? [escolhida, ...marcadas.filter((valor) => valor !== escolhida)]
      : marcadas;

  const numero = el.form.elements.numero.value === '' ? null : Number(el.form.elements.numero.value);

  const dados = {
    numero,
    nome: el.form.elements.nome.value.trim(),
    nivel: Number(el.form.elements.nivel.value),
    posicoes,
  };

  const erros = {};
  if (numero === null || !Number.isInteger(numero) || numero < 0 || numero > 99) {
    erros.numero = 'Informe o número da camisa (0 a 99).';
  }
  if (dados.nome.length < 2) erros.nome = 'Informe o nome (mínimo 2 letras).';
  if (dados.posicoes.length === 0) erros.posicoes = 'Marque pelo menos uma posição.';

  if (Object.keys(erros).length > 0) {
    mostrarErros(erros);
    mostrarAviso(el.avisoForm, 'Confira os campos destacados.', { erro: true });
    return;
  }

  el.botaoSalvar.disabled = true;

  try {
    if (estado.editandoId) {
      await api.editarJogador(estado.editandoId, dados);
      mostrarAviso(el.aviso, `${dados.nome} atualizado.`);
    } else {
      await api.criarJogador(dados);
      mostrarAviso(el.aviso, `${dados.nome} cadastrado.`);
    }

    el.dialogo.close();
    await carregar();
  } catch (erro) {
    if (erro.campos) {
      mostrarErros(erro.campos);
      mostrarAviso(el.avisoForm, erro.message, { erro: true });
    } else {
      mostrarAviso(el.avisoForm, erro.message, { erro: true });
    }
  } finally {
    el.botaoSalvar.disabled = false;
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
    estado.direcao = ['nome', 'posicoes', 'numero'].includes(coluna) ? 'asc' : 'desc';
  }

  desenhar();
});

el.corpo.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('[data-acao]');
  if (!botao) return;

  const jogador = estado.jogadores.find((item) => item.id === Number(botao.dataset.id));
  if (!jogador) return;

  if (botao.dataset.acao === 'editar') {
    abrirFormulario(jogador);
    return;
  }

  if (!window.confirm(`Excluir ${jogador.nome}? Ele sai também dos rachas em que estava.`)) return;

  try {
    await api.excluirJogador(jogador.id);
    await carregar();
    mostrarAviso(el.aviso, `${jogador.nome} excluído.`);
  } catch (erro) {
    mostrarAviso(el.aviso, erro.message, { erro: true });
  }
});

el.botaoNovo?.addEventListener('click', () => abrirFormulario());
el.botaoFechar?.addEventListener('click', () => el.dialogo.close());
el.botaoCancelar?.addEventListener('click', () => el.dialogo.close());
el.form?.addEventListener('submit', salvar);
el.niveis?.addEventListener('change', atualizarAjudaNivel);
el.form?.querySelectorAll('input[name="posicoes"]').forEach((caixa) => {
  caixa.addEventListener('change', atualizarPrincipal);
});

carregar();
