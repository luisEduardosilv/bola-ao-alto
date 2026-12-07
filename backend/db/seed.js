import path from 'node:path';
import { fileURLToPath } from 'node:url';
import banco from './index.js';

const JOGADORES = [
  { numero: 0, nome: 'Luis', nivel: 5, posicoes: 'ala-armador,armador,ala' },
  { numero: 21, nome: 'Vini', nivel: 5, posicoes: 'ala-pivo,pivo,ala' },
  { numero: 10, nome: 'Ygor', nivel: 4, posicoes: 'ala-pivo,pivo,ala' },
  { numero: 7, nome: 'Henrique', nivel: 4, posicoes: 'armador,ala-armador' },
  { numero: 3, nome: 'Jean', nivel: 3, posicoes: 'armador' },
  { numero: 5, nome: 'Willy', nivel: 2, posicoes: 'armador' },
  { numero: 23, nome: 'Gabriel', nivel: 5, posicoes: 'pivo' },
  { numero: 99, nome: 'Everton', nivel: 1, posicoes: 'pivo' },
];

const RACHAS = [
  {
    data: '2026-11-20',
    hora: '20:00',
    local: 'Quadra da Brusque',
    tipo: '3x3',
    status: 'encerrada',
    limite: { pontos: 21, minutos: 12 },
    times: {
      A: {
        Luis: { fora: { feitos: 5, erros: 4 }, dentro: { feitos: 2, erros: 1 }, assistencias: 1, tocos: 1 },
        Vini: { fora: { feitos: 2, erros: 3 }, dentro: { feitos: 2, erros: 1 }, assistencias: 1, tocos: 1 },
        Gabriel: { dentro: { feitos: 3, erros: 2 }, tocos: 2 },
      },
      B: {
        Ygor: { fora: { feitos: 2, erros: 4 }, dentro: { feitos: 4, erros: 2 }, assistencias: 1, tocos: 1 },
        Henrique: { fora: { feitos: 1, erros: 4 }, dentro: { feitos: 3, erros: 4 }, assistencias: 6 },
        Jean: { fora: { feitos: 1, erros: 3 }, dentro: { feitos: 2, erros: 3 }, assistencias: 3, tocos: 1 },
      },
    },
  },
  {
    data: '2026-11-27',
    hora: '19:00',
    local: 'CAV',
    tipo: '3x3',
    status: 'encerrada',
    limite: { minutos: 10 },
    times: {
      A: {
        Luis: { fora: { feitos: 4, erros: 4 }, dentro: { feitos: 2, erros: 1 }, assistencias: 3 },
        Gabriel: { dentro: { feitos: 6, erros: 2 }, tocos: 2 },
        Willy: { fora: { feitos: 1, erros: 4 }, dentro: { feitos: 0, erros: 3 }, assistencias: 1 },
      },
      B: {
        Vini: { fora: { feitos: 2, erros: 3 }, dentro: { feitos: 3, erros: 1 }, assistencias: 1, tocos: 1 },
        Ygor: { fora: { feitos: 2, erros: 3 }, dentro: { feitos: 1, erros: 2 }, tocos: 1 },
        Everton: { fora: { feitos: 0, erros: 3 }, dentro: { feitos: 0, erros: 3 } },
      },
    },
  },
  {
    data: '2026-12-01',
    hora: '20:30',
    local: 'Quadra 8 de Março',
    tipo: '3x3',
    status: 'encerrada',
    limite: { pontos: 21, minutos: 12 },
    times: {
      A: {
        Luis: { fora: { feitos: 4, erros: 5 }, dentro: { feitos: 2, erros: 1 }, assistencias: 3, tocos: 1 },
        Vini: { fora: { feitos: 2, erros: 4 }, dentro: { feitos: 2, erros: 1 }, tocos: 1 },
        Ygor: { fora: { feitos: 1, erros: 3 }, dentro: { feitos: 3, erros: 2 }, tocos: 1 },
      },
      B: {
        Gabriel: { dentro: { feitos: 5, erros: 2 }, tocos: 2 },
        Henrique: { fora: { feitos: 1, erros: 4 }, dentro: { feitos: 4, erros: 4 }, assistencias: 6 },
        Jean: { fora: { feitos: 1, erros: 5 }, dentro: { feitos: 2, erros: 3 }, assistencias: 2 },
      },
    },
  },
  {
    data: '2026-12-05',
    hora: '19:30',
    local: 'Quadra da Brusque',
    tipo: '3x3',
    status: 'sorteada',
    limite: { pontos: 21, minutos: 10 },
    times: {
      A: { Luis: {}, Vini: {}, Jean: {} },
      B: { Gabriel: {}, Ygor: {}, Henrique: {} },
    },
  },
];

const PONTOS = { '3x3': { fora: 2, dentro: 1 }, '5x5': { fora: 3, dentro: 2 } };

function inserirJogadores() {
  JOGADORES.forEach((jogador) => {
    banco.executar('INSERT OR IGNORE INTO jogadores (numero, nome, nivel, posicoes) VALUES (?, ?, ?, ?)', [
      jogador.numero, jogador.nome, jogador.nivel, jogador.posicoes,
    ]);
  });
}

function eventosDoJogador(jogadorId, dados, pontos) {
  const lista = [];

  const adicionar = (tipo, acertou, tentativa, quantidade) => {
    for (let i = 0; i < quantidade; i += 1) {
      lista.push({ jogadorId, tipo, acertou, pontos: acertou ? tentativa : 0, tentativa });
    }
  };

  adicionar('arremesso', 1, pontos.fora, dados.fora?.feitos ?? 0);
  adicionar('arremesso', 0, pontos.fora, dados.fora?.erros ?? 0);
  adicionar('arremesso', 1, pontos.dentro, dados.dentro?.feitos ?? 0);
  adicionar('arremesso', 0, pontos.dentro, dados.dentro?.erros ?? 0);
  adicionar('assistencia', null, 0, dados.assistencias ?? 0);
  adicionar('toco', null, 0, dados.tocos ?? 0);

  return lista;
}

function inserirRacha(racha) {
  const { id } = banco.executar(
    `INSERT INTO rachas (data, hora, local, tipo, status, limite_pontos, limite_minutos)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      racha.data, racha.hora, racha.local, racha.tipo, racha.status,
      racha.limite?.pontos ?? null, racha.limite?.minutos ?? null,
    ],
  );

  const pontos = PONTOS[racha.tipo];
  const filas = [];

  ['A', 'B'].forEach((equipe) => {
    Object.entries(racha.times[equipe]).forEach(([nome, dados]) => {
      const jogador = banco.linha('SELECT id FROM jogadores WHERE nome = ?', [nome]);
      if (!jogador) return;

      banco.executar('INSERT INTO participacoes (racha_id, jogador_id, equipe) VALUES (?, ?, ?)', [
        id, jogador.id, equipe,
      ]);

      filas.push(eventosDoJogador(jogador.id, dados, pontos));
    });
  });

  const eventos = filas.flat();
  const inicio = `${racha.data} ${racha.hora ?? '19:00'}:00`;
  let semente = 7;

  for (let i = eventos.length - 1; i > 0; i -= 1) {
    semente = (semente * 1103515245 + 12345) % 2147483648;
    const j = semente % (i + 1);
    [eventos[i], eventos[j]] = [eventos[j], eventos[i]];
  }

  eventos.forEach((evento, indice) => {
    const minuto = Math.round(((indice + 1) * 30) / eventos.length);

    banco.executar(
      `INSERT INTO eventos (racha_id, jogador_id, tipo, acertou, pontos, tentativa, criado_em)
       VALUES (?, ?, ?, ?, ?, ?, datetime(?, ?))`,
      [id, evento.jogadorId, evento.tipo, evento.acertou, evento.pontos, evento.tentativa,
        inicio, `+${minuto} minutes`],
    );
  });

  return id;
}

function limpar() {
  banco.script(`
    DELETE FROM eventos;
    DELETE FROM participacoes;
    DELETE FROM rachas;
    DELETE FROM jogadores;
    DELETE FROM sqlite_sequence;
  `);
}

export function semear({ recriar = false } = {}) {
  if (recriar) limpar();

  inserirJogadores();
  RACHAS.forEach(inserirRacha);

  return {
    jogadores: banco.linha('SELECT COUNT(*) AS total FROM jogadores').total,
    rachas: banco.linha('SELECT COUNT(*) AS total FROM rachas').total,
    eventos: banco.linha('SELECT COUNT(*) AS total FROM eventos').total,
  };
}

export function semearSeVazio() {
  const vazio = banco.linha('SELECT COUNT(*) AS total FROM jogadores').total === 0;
  return vazio ? semear() : null;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const resumo = semear({ recriar: process.argv.includes('--recriar') });
  console.log('Banco populado:');
  console.log(`  jogadores... ${resumo.jogadores}`);
  console.log(`  rachas..... ${resumo.rachas}`);
  console.log(`  lances..... ${resumo.eventos}`);
  console.log(`  arquivo.... ${banco.ARQUIVO_BANCO}`);
}
