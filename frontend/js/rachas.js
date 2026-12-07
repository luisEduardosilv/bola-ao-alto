import { api } from './api.js';
import {
  criar, formatarData, mostrarAviso, plural, q, ROTULO_STATUS, ROTULO_TIPO,
} from './ui.js';

const el = {
  proximo: q('#proximo'),
  proximoConteudo: q('#proximo-conteudo'),
  proximoEsqueleto: q('#proximo-esqueleto'),
  corpo: q('#corpo-rachas'),
  tabela: q('.tabela'),
  resumo: q('#resumo-rachas'),
  vazio: q('#estado-vazio'),
  aviso: q('#aviso'),
  dialogo: q('#dialogo-racha'),
  form: q('#form-racha'),
  avisoForm: q('#aviso-form'),
  botaoNova: q('#botao-nova-racha'),
  botaoVazio: q('#botao-vazio-racha'),
  botaoFechar: q('#botao-fechar'),
  botaoCancelar: q('#botao-cancelar'),
  botaoSalvar: q('#botao-salvar'),
  limitePontos: q('#limite_pontos'),
  limiteMinutos: q('#limite_minutos'),
};

const estado = { rachas: [] };

const itemMeta = (textoItem, classe = 'meta__item') =>
  criar('span', { className: classe, textContent: textoItem });

const statusTexto = (status) => itemMeta(ROTULO_STATUS[status] ?? status, 'meta__item meta__item--forte');

function proximoDaLista() {
  const ordenados = [...estado.rachas].sort((a, b) => a.data.localeCompare(b.data));
  return (
    ordenados.find((racha) => racha.status !== 'encerrada') ??
    ordenados[ordenados.length - 1] ??
    null
  );
}

function desenharProximo() {
  const racha = proximoDaLista();
  el.proximoEsqueleto.hidden = true;
  el.proximo.hidden = !racha;

  if (!racha) {
    el.proximoConteudo.replaceChildren();
    return;
  }

  const limites = [];
  if (racha.limite_pontos) limites.push(`${racha.limite_pontos} pts`);
  if (racha.limite_minutos) limites.push(`${racha.limite_minutos} min`);
  const limite = limites.length ? limites.join(' ou ') : 'Sem limite';

  el.proximoConteudo.replaceChildren(
    criar('div', { className: 'proximo__linha' }, [
      criar('div', { className: 'proximo__principal' }, [
        criar('p', { className: 'proximo__local', textContent: racha.local }),
        criar('div', { className: 'proximo__meta meta' }, [
          itemMeta(ROTULO_TIPO[racha.tipo]),
          statusTexto(racha.status),
        ]),
      ]),
      criar('div', { className: 'proximo__lado' }, [
        criar('div', { className: 'proximo__blocos' }, [
          criar('div', { className: 'proximo__bloco' }, [
            criar('span', { className: 'proximo__rotulo', textContent: 'Data' }),
            criar('strong', {
              className: 'proximo__valor',
              textContent: `${formatarData(racha.data)}${racha.hora ? ` · ${racha.hora}` : ''}`,
            }),
          ]),
          criar('div', { className: 'proximo__bloco' }, [
            criar('span', { className: 'proximo__rotulo', textContent: 'Limite' }),
            criar('strong', { className: 'proximo__valor', textContent: limite }),
          ]),
          criar('div', { className: 'proximo__bloco' }, [
            criar('span', { className: 'proximo__rotulo', textContent: 'Convocados' }),
            criar('strong', { className: 'proximo__valor', textContent: String(racha.convocados) }),
          ]),
        ]),
        criar('div', { className: 'proximo__acoes' }, [
          criar('a', {
            className: 'botao botao--claro',
            href: `racha.html?id=${racha.id}`,
            textContent: 'Abrir racha',
          }),
        ]),
      ]),
    ]),
  );
}

function linha(racha) {
  return criar('tr', {}, [
    criar('td', { className: 'tabela__data', dataset: { rotulo: 'Data' } }, [
      criar('span', { textContent: `${formatarData(racha.data)}${racha.hora ? ` · ${racha.hora}` : ''}` }),
    ]),
    criar('td', { dataset: { rotulo: 'Local' } }, [
      criar('span', { className: 'tabela__local', textContent: racha.local }),
    ]),
    criar('td', { dataset: { rotulo: 'Formato' }, textContent: racha.tipo }),
    criar('td', { dataset: { rotulo: 'Status' }, textContent: ROTULO_STATUS[racha.status] ?? racha.status }),
    criar('td', {
      className: 'tabela__num',
      dataset: { rotulo: 'Convocados' },
      textContent: String(racha.convocados),
    }),
    criar('td', {
      className: 'tabela__num',
      dataset: { rotulo: 'Pontos' },
      textContent: String(racha.pontos),
    }),
    criar('td', { dataset: { rotulo: 'Ações' } }, [
      criar('div', { className: 'tabela__acoes' }, [
        criar('a', {
          className: 'botao-texto',
          href: `racha.html?id=${racha.id}`,
          textContent: 'Abrir',
        }),
        criar('button', {
          className: 'botao-texto botao-texto--perigo',
          type: 'button',
          textContent: 'Excluir',
          'aria-label': `Excluir o racha de ${racha.local}`,
          dataset: { acao: 'excluir', id: String(racha.id) },
        }),
      ]),
    ]),
  ]);
}

function desenharLista() {
  el.corpo.replaceChildren(...estado.rachas.map(linha));
  el.vazio.hidden = estado.rachas.length > 0;
  el.resumo.textContent = plural(estado.rachas.length, 'racha cadastrado', 'rachas cadastrados');
  el.tabela?.setAttribute('aria-busy', 'false');
}

function mostrarErroTabela(mensagem) {
  el.corpo.replaceChildren(
    criar('tr', {}, [
      criar('td', { className: 'tabela__vazio', colspan: '7', textContent: mensagem }),
    ]),
  );
  el.tabela?.setAttribute('aria-busy', 'false');
}

function desenhar() {
  desenharProximo();
  desenharLista();
}

async function carregar() {
  try {
    const { rachas } = await api.rachas();
    estado.rachas = rachas;
    desenhar();
  } catch (erro) {
    el.proximoEsqueleto.hidden = true;
    el.resumo.textContent = 'Não foi possível carregar os rachas.';
    mostrarErroTabela('Tente de novo em instantes.');
    mostrarAviso(el.aviso, erro.message, { erro: true });
  }
}

function limparErros() {
  mostrarAviso(el.avisoForm, '');
  ['data', 'hora', 'local', 'tipo', 'limite_pontos', 'limite_minutos'].forEach((campo) => {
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

function abrirFormulario() {
  const hoje = new Date();
  el.form.elements.data.value = [
    hoje.getFullYear(),
    String(hoje.getMonth() + 1).padStart(2, '0'),
    String(hoje.getDate()).padStart(2, '0'),
  ].join('-');
  el.form.elements.local.value = '';
  el.form.elements.hora.value = '';
  el.form.querySelector('input[name="tipo"][value="5x5"]').checked = true;
  el.limitePontos.value = '';
  el.limiteMinutos.value = '';
  limparErros();
  el.dialogo.showModal();
  el.form.elements.data.focus();
}

async function salvar(evento) {
  evento.preventDefault();
  limparErros();

  const numeroOuNulo = (campo) => (campo.value === '' ? null : Number(campo.value));

  const dados = {
    data: el.form.elements.data.value,
    hora: el.form.elements.hora.value,
    local: el.form.elements.local.value.trim(),
    tipo: el.form.querySelector('input[name="tipo"]:checked')?.value ?? '5x5',
    limite_pontos: numeroOuNulo(el.limitePontos),
    limite_minutos: numeroOuNulo(el.limiteMinutos),
  };

  const erros = {};
  if (!dados.data) erros.data = 'Escolha a data.';
  if (dados.local.length < 2) erros.local = 'Informe o local.';

  if (dados.limite_pontos !== null && (!Number.isInteger(dados.limite_pontos) || dados.limite_pontos < 1 || dados.limite_pontos > 200)) {
    erros.limite_pontos = 'Informe de 1 a 200 pontos.';
  }
  if (dados.limite_minutos !== null && (!Number.isInteger(dados.limite_minutos) || dados.limite_minutos < 1 || dados.limite_minutos > 120)) {
    erros.limite_minutos = 'Informe de 1 a 120 minutos.';
  }

  if (Object.keys(erros).length > 0) {
    mostrarErros(erros);
    mostrarAviso(el.avisoForm, 'Confira os campos destacados.', { erro: true });
    return;
  }

  el.botaoSalvar.disabled = true;
  el.botaoSalvar.textContent = 'Criando…';

  try {
    await api.criarRacha(dados);
    el.dialogo.close();
    await carregar();
    mostrarAviso(el.aviso, 'Racha criado. Agora convoque os jogadores.');
  } catch (erro) {
    if (erro.campos) {
      mostrarErros(erro.campos);
      mostrarAviso(el.avisoForm, erro.message, { erro: true });
    } else {
      mostrarAviso(el.avisoForm, erro.message, { erro: true });
    }
  } finally {
    el.botaoSalvar.disabled = false;
    el.botaoSalvar.textContent = 'Criar racha';
  }
}

el.corpo.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('[data-acao="excluir"]');
  if (!botao) return;

  const racha = estado.rachas.find((item) => item.id === Number(botao.dataset.id));
  if (!racha) return;

  if (!window.confirm(`Excluir o racha de ${formatarData(racha.data, true)} em ${racha.local}?`)) return;

  try {
    await api.excluirRacha(racha.id);
    await carregar();
    mostrarAviso(el.aviso, 'Racha excluído.');
  } catch (erro) {
    mostrarAviso(el.aviso, erro.message, { erro: true });
  }
});

el.botaoNova?.addEventListener('click', abrirFormulario);
el.botaoVazio?.addEventListener('click', abrirFormulario);
el.botaoFechar?.addEventListener('click', () => el.dialogo.close());
el.botaoCancelar?.addEventListener('click', () => el.dialogo.close());
el.form?.addEventListener('submit', salvar);

carregar();
