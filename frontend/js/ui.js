export const q = (seletor, raiz = document) => raiz.querySelector(seletor);
export const qa = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];

export function criar(tag, atributos = {}, filhos = []) {
  const elemento = document.createElement(tag);

  Object.entries(atributos).forEach(([chave, valor]) => {
    if (valor === null || valor === undefined) return;
    if (chave === 'className') elemento.className = valor;
    else if (chave === 'textContent') elemento.textContent = valor;
    else if (chave === 'dataset') Object.assign(elemento.dataset, valor);
    else elemento.setAttribute(chave, valor);
  });

  filhos.forEach((filho) => {
    if (filho) elemento.append(filho);
  });

  return elemento;
}

export function mostrarAviso(elemento, mensagem, { erro = false, tempo = 5000 } = {}) {
  if (!elemento) return;
  elemento.textContent = mensagem;
  elemento.classList.toggle('aviso--erro', erro);

  clearTimeout(elemento._temporizador);
  if (tempo) {
    elemento._temporizador = setTimeout(() => {
      elemento.textContent = '';
    }, tempo);
  }
}

export function formatarData(texto, incluirAno = false) {
  if (!texto) return '—';
  const [ano, mes, dia] = texto.split('-');
  return incluirAno ? `${dia}/${mes}/${ano}` : `${dia}/${mes}`;
}

export const ROTULO_TIPO = { '5x5': '5x5 · quadra inteira', '3x3': '3x3 · meia quadra' };
export const ROTULO_STATUS = {
  aberta: 'Aberta',
  sorteada: 'Times definidos',
  em_andamento: 'Em andamento',
  encerrada: 'Encerrada',
};

export const ROTULO_POSICAO = {
  armador: 'armador',
  'ala-armador': 'ala-armador',
  ala: 'ala',
  'ala-pivo': 'ala-pivô',
  pivo: 'pivô',
};

export const ORDEM_POSICAO = {
  armador: 0,
  'ala-armador': 1,
  ala: 2,
  'ala-pivo': 3,
  pivo: 4,
};

export function formatarPosicoes(posicoes, { principal = false } = {}) {
  const lista = (Array.isArray(posicoes) ? posicoes : String(posicoes ?? '').split(','))
    .filter(Boolean)
    .map((posicao) => ROTULO_POSICAO[posicao] ?? posicao);

  if (!principal || lista.length < 2) return lista.join(' · ');
  return `${lista[0]} (principal) · ${lista.slice(1).join(' · ')}`;
}

export function descreverLimite(racha) {
  const partes = [];
  if (racha?.limite_pontos) partes.push(`até ${racha.limite_pontos} pontos`);
  if (racha?.limite_minutos) partes.push(`${racha.limite_minutos} min`);
  return partes.length ? partes.join(' ou ') : null;
}

export function nivelVisual(nivel) {
  const lista = criar('span', {
    className: 'nivel',
    role: 'img',
    'aria-label': `nível ${nivel} de 5`,
  });

  for (let i = 1; i <= 5; i += 1) {
    lista.append(criar('span', { className: `nivel__ponto${i <= nivel ? ' nivel__ponto--cheio' : ''}` }));
  }

  return lista;
}

export function plural(quantidade, singular, pluralPalavra) {
  return `${quantidade} ${quantidade === 1 ? singular : pluralPalavra}`;
}
