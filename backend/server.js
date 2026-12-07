import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';

import banco from './db/index.js';
import { semearSeVazio } from './db/seed.js';

import rotasJogadores from './routes/jogadores.js';
import rotasRachas from './routes/rachas.js';
import rotasRanking from './routes/ranking.js';

const PASTA_ATUAL = path.dirname(fileURLToPath(import.meta.url));
const PASTA_FRONTEND = path.join(PASTA_ATUAL, '..', 'frontend');
const PORTA = Number(process.env.PORT) || 3000;

const app = express();
app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.use((req, res, next) => {
  const inicio = Date.now();
  res.on('finish', () => {
    console.log(`  ${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - inicio} ms)`);
  });
  next();
});

app.get('/api', (req, res) => {
  res.json({
    nome: 'Bola ao Alto API',
    versao: '1.0.0',
    rotas: {
      'GET    /api/jogadores': 'lista os jogadores',
      'POST   /api/jogadores': 'cadastra um jogador',
      'PUT    /api/jogadores/:id': 'altera um jogador',
      'DELETE /api/jogadores/:id': 'remove um jogador',
      'GET    /api/rachas': 'lista os rachas',
      'POST   /api/rachas': 'cria um racha',
      'GET    /api/rachas/:id': 'detalhe: convocados, times, placar e lances',
      'PUT    /api/rachas/:id': 'altera um racha (antes de começar)',
      'DELETE /api/rachas/:id': 'exclui um racha',
      'POST   /api/rachas/:id/convocar': 'convoca um jogador',
      'DELETE /api/rachas/:id/convocar/:jogadorId': 'desconvoca',
      'POST   /api/rachas/:id/sortear': 'sorteia os times equilibrados',
      'POST   /api/rachas/:id/iniciar': 'começa o jogo',
      'POST   /api/rachas/:id/encerrar': 'encerra o jogo',
      'POST   /api/rachas/:id/eventos': 'anota um lance (arremesso, assistência, toco)',
      'DELETE /api/rachas/:id/eventos/:eventoId': 'desfaz um lance',
      'GET    /api/ranking': 'soma de todos os rachas por jogador',
      'GET    /api/saude': 'verificação rápida',
    },
  });
});

app.use('/api/jogadores', rotasJogadores);
app.use('/api/rachas', rotasRachas);
app.use('/api/ranking', rotasRanking);

app.get('/api/saude', (req, res) => {
  res.json({
    ok: true,
    banco: banco.ARQUIVO_BANCO,
    jogadores: banco.linha('SELECT COUNT(*) AS total FROM jogadores').total,
    rachas: banco.linha('SELECT COUNT(*) AS total FROM rachas').total,
    lances: banco.linha('SELECT COUNT(*) AS total FROM eventos').total,
  });
});

app.use('/api', (req, res) => {
  res.status(404).json({ erro: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
});

app.use(express.static(PASTA_FRONTEND));

app.use((req, res) => {
  res.status(404).sendFile('404.html', { root: PASTA_FRONTEND });
});

app.use((erro, req, res, next) => {
  if (erro.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'O corpo da requisição é grande demais.' });
  }

  if (erro instanceof SyntaxError && erro.status === 400 && 'body' in erro) {
    return res.status(400).json({ erro: 'O corpo da requisição não é um JSON válido.' });
  }

  const status = erro.status ?? 500;
  if (status >= 500) console.error('Erro não tratado:', erro);

  return res.status(status).json({
    erro: status >= 500 ? 'Erro interno do servidor. Tente novamente.' : erro.message,
    ...(erro.campos ? { campos: erro.campos } : {}),
  });
});

banco.abrir();
const resumo = semearSeVazio();
if (resumo) {
  console.log(`Banco criado: ${resumo.jogadores} jogadores, ${resumo.rachas} rachas, ${resumo.eventos} lances.`);
}

app.listen(PORTA, () => {
  console.log('');
  console.log('  Bola ao Alto no ar');
  console.log(`  → http://localhost:${PORTA}`);
  console.log(`  → API: http://localhost:${PORTA}/api`);
  console.log('');
});

export default app;
