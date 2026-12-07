import { API_BASE as BASE } from './config.js';

export class ErroApi extends Error {
  constructor(mensagem, { status = 0, campos = null } = {}) {
    super(mensagem);
    this.name = 'ErroApi';
    this.status = status;
    this.campos = campos;
  }
}

export async function requisitar(caminho, { metodo = 'GET', corpo } = {}) {
  let resposta;

  try {
    resposta = await fetch(`${BASE}${caminho}`, {
      method: metodo,
      headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroApi('Não foi possível falar com o servidor. Tente de novo em instantes.');
  }

  if (resposta.status === 204) return null;

  const tipo = resposta.headers.get('content-type') ?? '';
  const dados = tipo.includes('application/json') ? await resposta.json() : null;

  if (!resposta.ok) {
    throw new ErroApi(dados?.erro ?? `A requisição falhou (erro ${resposta.status}).`, {
      status: resposta.status,
      campos: dados?.campos ?? null,
    });
  }

  return dados;
}

export const api = {
  saude: () => requisitar('/saude'),

  jogadores: () => requisitar('/jogadores'),
  criarJogador: (dados) => requisitar('/jogadores', { metodo: 'POST', corpo: dados }),
  editarJogador: (id, dados) => requisitar(`/jogadores/${id}`, { metodo: 'PUT', corpo: dados }),
  excluirJogador: (id) => requisitar(`/jogadores/${id}`, { metodo: 'DELETE' }),

  rachas: () => requisitar('/rachas'),
  racha: (id) => requisitar(`/rachas/${id}`),
  criarRacha: (dados) => requisitar('/rachas', { metodo: 'POST', corpo: dados }),
  editarRacha: (id, dados) => requisitar(`/rachas/${id}`, { metodo: 'PUT', corpo: dados }),
  excluirRacha: (id) => requisitar(`/rachas/${id}`, { metodo: 'DELETE' }),

  convocar: (id, jogadorId) =>
    requisitar(`/rachas/${id}/convocar`, { metodo: 'POST', corpo: { jogador_id: jogadorId } }),
  desconvocar: (id, jogadorId) =>
    requisitar(`/rachas/${id}/convocar/${jogadorId}`, { metodo: 'DELETE' }),
  definirEquipe: (id, jogadorId, equipe) =>
    requisitar(`/rachas/${id}/equipe`, { metodo: 'PUT', corpo: { jogador_id: jogadorId, equipe } }),
  sortear: (id) => requisitar(`/rachas/${id}/sortear`, { metodo: 'POST' }),
  iniciar: (id) => requisitar(`/rachas/${id}/iniciar`, { metodo: 'POST' }),
  encerrar: (id) => requisitar(`/rachas/${id}/encerrar`, { metodo: 'POST' }),

  lance: (id, dados) => requisitar(`/rachas/${id}/eventos`, { metodo: 'POST', corpo: dados }),
  desfazerLance: (id, eventoId) =>
    requisitar(`/rachas/${id}/eventos/${eventoId}`, { metodo: 'DELETE' }),

  ranking: () => requisitar('/ranking'),
};
