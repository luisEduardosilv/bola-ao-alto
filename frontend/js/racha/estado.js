import { mostrarAviso, q } from '../ui.js';

export const id = Number(new URLSearchParams(window.location.search).get('id'));

export const el = {
  titulo: q('#titulo-racha'),
  meta: q('#meta-racha'),
  acoes: q('#acoes-racha'),
  aviso: q('#aviso'),
  placar: q('#placar'),
  pontosA: q('#pontos-a'),
  pontosB: q('#pontos-b'),
  convocacao: q('#convocacao'),
  blocoDisponiveis: q('#bloco-disponiveis'),
  textoConvocacao: q('#texto-convocacao'),
  textoConvocados: q('#texto-convocados'),
  listaDisponiveis: q('#lista-disponiveis'),
  listaConvocados: q('#lista-convocados'),
  sorteioResultado: q('#sorteio-resultado'),
  scout: q('#scout'),
  timeA: q('#time-a'),
  timeB: q('#time-b'),
  fimDeJogo: q('#fim-de-jogo'),
  mapa: q('#mapa'),
  mapaADentro: q('#mapa-a-dentro'),
  mapaAFora: q('#mapa-a-fora'),
  mapaBDentro: q('#mapa-b-dentro'),
  mapaBFora: q('#mapa-b-fora'),
  mapaAResumo: q('#mapa-a-resumo'),
  mapaBResumo: q('#mapa-b-resumo'),
  feed: q('#feed'),
  listaLances: q('#lista-lances'),
};

export const estado = {
  racha: null,
  jogadores: [],
  segundos: 0,
  rodando: false,
  timer: null,
  ocupado: false,
};

export const minimoDe = (tipo) => (tipo === '3x3' ? 6 : 10);
export const ehFora = (pontos, tipo) => pontos === (tipo === '3x3' ? 2 : 3);

export function anunciar(mensagem, { erro = false } = {}) {
  mostrarAviso(el.aviso, mensagem, { erro, tempo: 6000 });
}
