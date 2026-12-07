export const POSICOES = ['armador', 'ala-armador', 'ala', 'ala-pivo', 'pivo'];
export const TIPOS_DE_RACHA = ['5x5', '3x3'];

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');
const inteiro = (valor) => {
  const numero = Number(valor);
  return Number.isInteger(numero) ? numero : null;
};

const DATA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export function validarJogador(corpo = {}) {
  const erros = {};

  const brutoNumero = corpo.numero;
  const numero =
    brutoNumero === undefined || brutoNumero === null || brutoNumero === ''
      ? null
      : inteiro(brutoNumero);

  if (numero === null || numero < 0 || numero > 99) {
    erros.numero = 'Informe o número da camisa (0 a 99).';
  }

  const nome = texto(corpo.nome);
  if (nome.length < 2) erros.nome = 'Informe o nome do jogador (mínimo de 2 letras).';
  else if (nome.length > 60) erros.nome = 'O nome pode ter no máximo 60 caracteres.';

  const nivel = inteiro(corpo.nivel);
  if (!nivel || nivel < 1 || nivel > 5) erros.nivel = 'O nível vai de 1 (iniciante) a 5 (craque).';

  const bruto = Array.isArray(corpo.posicoes)
    ? corpo.posicoes
    : texto(corpo.posicoes || corpo.posicao).split(',');

  const posicoes = [...new Set(bruto.map((item) => texto(item)).filter(Boolean))];

  if (posicoes.length === 0) {
    erros.posicoes = 'Escolha pelo menos uma posição.';
  } else if (posicoes.some((posicao) => !POSICOES.includes(posicao))) {
    erros.posicoes = 'Posição inválida.';
  }

  if (Object.keys(erros).length > 0) return { dados: null, erros };
  return { dados: { numero, nome, nivel, posicoes: posicoes.join(',') }, erros: {} };
}

export function validarRacha(corpo = {}) {
  const erros = {};

  const data = texto(corpo.data);

  if (!DATA.test(data)) {
    erros.data = 'Informe a data no formato AAAA-MM-DD.';
  } else {
    const [ano, mes, dia] = data.split('-').map(Number);
    const objeto = new Date(ano, mes - 1, dia);

    if (objeto.getFullYear() !== ano || objeto.getMonth() !== mes - 1 || objeto.getDate() !== dia) {
      erros.data = 'Essa data não existe.';
    }
  }

  const hora = texto(corpo.hora);
  if (hora !== '' && !HORA.test(hora)) erros.hora = 'Use o horário no formato HH:MM.';

  const local = texto(corpo.local);
  if (local.length < 2) erros.local = 'Informe o local do racha.';
  else if (local.length > 80) erros.local = 'O local pode ter no máximo 80 caracteres.';

  const tipo = texto(corpo.tipo) || '5x5';
  if (!TIPOS_DE_RACHA.includes(tipo)) erros.tipo = 'Escolha 5x5 (quadra inteira) ou 3x3 (meia quadra).';

  const validarLimite = (valor, maximo, campo, mensagem) => {
    if (valor === undefined || valor === null || valor === '') return null;
    const numero = inteiro(valor);
    if (numero === null || numero < 1 || numero > maximo) {
      erros[campo] = mensagem;
      return null;
    }
    return numero;
  };

  const limitePontos = validarLimite(
    corpo.limite_pontos, 200, 'limite_pontos', 'Informe de 1 a 200 pontos.',
  );
  const limiteMinutos = validarLimite(
    corpo.limite_minutos, 120, 'limite_minutos', 'Informe de 1 a 120 minutos.',
  );

  if (Object.keys(erros).length > 0) return { dados: null, erros };
  return {
    dados: {
      data,
      hora: hora || null,
      local,
      tipo,
      limite_pontos: limitePontos,
      limite_minutos: limiteMinutos,
    },
    erros: {},
  };
}

export function validarEvento(corpo = {}, tipoDaRacha) {
  const erros = {};

  const jogadorId = inteiro(corpo.jogador_id);
  if (!jogadorId) erros.jogador_id = 'Escolha um jogador.';

  const tipo = texto(corpo.tipo);
  if (!['arremesso', 'assistencia', 'toco'].includes(tipo)) {
    erros.tipo = 'Ação inválida.';
  }

  let acertou = null;
  let pontos = 0;
  let tentativa = 0;

  if (tipo === 'arremesso') {
    const deFora = corpo.arremesso === 'fora';

    if (!['fora', 'dentro'].includes(corpo.arremesso)) {
      erros.arremesso = 'Escolha fora ou dentro do arco.';
    }

    if (![true, false, 1, 0, '1', '0'].includes(corpo.acertou)) {
      erros.acertou = 'Informe se o arremesso entrou.';
    }

    acertou = corpo.acertou === true || corpo.acertou === 1 || corpo.acertou === '1' ? 1 : 0;
    tentativa = tipoDaRacha === '3x3' ? (deFora ? 2 : 1) : (deFora ? 3 : 2);
    pontos = acertou ? tentativa : 0;
  }

  if (Object.keys(erros).length > 0) return { dados: null, erros };
  return { dados: { jogador_id: jogadorId, tipo, acertou, pontos, tentativa }, erros: {} };
}

export { texto, inteiro };
