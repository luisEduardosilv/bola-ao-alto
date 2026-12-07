import express from 'express';
import banco from '../db/index.js';
import { validarRacha, validarEvento, inteiro } from '../lib/validacao.js';
import { ErroHttp } from '../lib/erros.js';
import * as rachaLib from '../lib/racha.js';
import { equilibrar, tamanhoDoTime } from '../lib/sorteio.js';

const router = express.Router();

const STATUS_DE_JOGO = ['em_andamento', 'encerrada'];

function exigirRacha(id) {
  const racha = rachaLib.buscarRacha(id);
  if (!racha) throw new ErroHttp(404, 'Racha não encontrada.');
  return racha;
}

function statusDosTimes(racha) {
  const linhas = banco.todos('SELECT equipe FROM participacoes WHERE racha_id = ?', [racha.id]);
  const comTime = linhas.filter((linha) => linha.equipe === 'A' || linha.equipe === 'B');
  const { necessarios } = rachaLib.validarQuorum(racha, comTime);

  const temOsDois =
    comTime.some((linha) => linha.equipe === 'A') && comTime.some((linha) => linha.equipe === 'B');

  return comTime.length >= necessarios && temOsDois ? 'sorteada' : 'aberta';
}

function atualizarStatus(racha) {
  banco.executar(
    "UPDATE rachas SET status = ? WHERE id = ? AND status IN ('aberta', 'sorteada')",
    [statusDosTimes(racha), racha.id],
  );
}

router.get('/', (req, res) => {
  const rachas = banco.todos(
    `SELECT p.*,
            (SELECT COUNT(*) FROM participacoes x WHERE x.racha_id = p.id) AS convocados,
            (SELECT COALESCE(SUM(e.pontos), 0) FROM eventos e WHERE e.racha_id = p.id) AS pontos
       FROM rachas p
      ORDER BY p.data DESC, p.id DESC`,
  );

  res.json({ total: rachas.length, rachas });
});

router.post('/', (req, res) => {
  const { dados, erros } = validarRacha(req.body);
  if (!dados) throw new ErroHttp(400, 'Confira os campos destacados.', erros);

  const { id } = banco.executar(
    'INSERT INTO rachas (data, hora, local, tipo, limite_pontos, limite_minutos) VALUES (?, ?, ?, ?, ?, ?)',
    [dados.data, dados.hora, dados.local, dados.tipo, dados.limite_pontos, dados.limite_minutos],
  );

  res.status(201).location(`/api/rachas/${id}`).json(rachaLib.detalhe(id));
});

router.get('/:id', (req, res) => {
  const id = inteiro(req.params.id);
  if (!id) throw new ErroHttp(400, 'Identificador inválido.');

  const detalhe = rachaLib.detalhe(id);
  if (!detalhe) throw new ErroHttp(404, 'Racha não encontrada.');
  res.json(detalhe);
});

router.put('/:id', (req, res) => {
  const id = inteiro(req.params.id);
  if (!id) throw new ErroHttp(400, 'Identificador inválido.');

  const racha = exigirRacha(id);
  if (STATUS_DE_JOGO.includes(racha.status)) {
    throw new ErroHttp(409, 'Esse racha já começou; não dá mais para editar os dados.');
  }

  const { dados, erros } = validarRacha(req.body);
  if (!dados) throw new ErroHttp(400, 'Confira os campos destacados.', erros);

  if (dados.tipo !== racha.tipo) {
    const temEventos = banco.linha('SELECT COUNT(*) AS total FROM eventos WHERE racha_id = ?', [id]).total;
    if (temEventos > 0) {
      throw new ErroHttp(409, 'Não dá para trocar o formato depois que o jogo já tem lances.');
    }
  }

  banco.executar(
    `UPDATE rachas
        SET data = ?, hora = ?, local = ?, tipo = ?, limite_pontos = ?, limite_minutos = ?
      WHERE id = ?`,
    [dados.data, dados.hora, dados.local, dados.tipo, dados.limite_pontos, dados.limite_minutos, id],
  );

  res.json(rachaLib.detalhe(id));
});

router.delete('/:id', (req, res) => {
  const id = inteiro(req.params.id);
  if (!id) throw new ErroHttp(400, 'Identificador inválido.');

  exigirRacha(id);
  banco.executar('DELETE FROM rachas WHERE id = ?', [id]);
  res.status(204).end();
});

router.post('/:id/convocar', (req, res) => {
  const id = inteiro(req.params.id);
  if (!id) throw new ErroHttp(400, 'Identificador inválido.');

  const racha = exigirRacha(id);
  if (STATUS_DE_JOGO.includes(racha.status)) {
    throw new ErroHttp(409, 'O jogo já começou; a lista de convocados está fechada.');
  }

  const jogadorId = inteiro(req.body?.jogador_id);
  if (!jogadorId) throw new ErroHttp(400, 'Escolha um jogador.', { jogador_id: 'Jogador inválido.' });

  const jogador = banco.linha('SELECT id FROM jogadores WHERE id = ?', [jogadorId]);
  if (!jogador) throw new ErroHttp(404, 'Jogador não encontrado.');

  banco.executar(
    'INSERT OR IGNORE INTO participacoes (racha_id, jogador_id) VALUES (?, ?)',
    [id, jogadorId],
  );

  atualizarStatus(racha);

  res.status(201).json(rachaLib.detalhe(id));
});

router.delete('/:id/convocar/:jogadorId', (req, res) => {
  const id = inteiro(req.params.id);
  const jogadorId = inteiro(req.params.jogadorId);
  if (!id || !jogadorId) throw new ErroHttp(400, 'Identificador inválido.');

  const racha = exigirRacha(id);
  if (STATUS_DE_JOGO.includes(racha.status)) {
    throw new ErroHttp(409, 'O jogo já começou; a lista de convocados está fechada.');
  }

  banco.executar('DELETE FROM participacoes WHERE racha_id = ? AND jogador_id = ?', [id, jogadorId]);
  atualizarStatus(racha);

  res.json(rachaLib.detalhe(id));
});

router.put('/:id/equipe', (req, res) => {
  const id = inteiro(req.params.id);
  if (!id) throw new ErroHttp(400, 'Identificador inválido.');

  const racha = exigirRacha(id);
  if (STATUS_DE_JOGO.includes(racha.status)) {
    throw new ErroHttp(409, 'O jogo já começou; os times estão fechados.');
  }

  const jogadorId = inteiro(req.body?.jogador_id);
  if (!jogadorId) throw new ErroHttp(400, 'Escolha um jogador.', { jogador_id: 'Jogador inválido.' });

  const equipe = req.body?.equipe ?? null;
  if (equipe !== null && !['A', 'B'].includes(equipe)) {
    throw new ErroHttp(400, 'Time inválido.', { equipe: 'Use A ou B.' });
  }

  const participacao = banco.linha(
    'SELECT id FROM participacoes WHERE racha_id = ? AND jogador_id = ?',
    [id, jogadorId],
  );
  if (!participacao) throw new ErroHttp(404, 'Esse jogador não está convocado.');

  banco.executar(
    'UPDATE participacoes SET equipe = ? WHERE racha_id = ? AND jogador_id = ?',
    [equipe, id, jogadorId],
  );
  atualizarStatus(racha);

  res.json(rachaLib.detalhe(id));
});

router.post('/:id/sortear', (req, res) => {
  const id = inteiro(req.params.id);
  if (!id) throw new ErroHttp(400, 'Identificador inválido.');

  const racha = exigirRacha(id);
  if (STATUS_DE_JOGO.includes(racha.status)) {
    throw new ErroHttp(409, 'O jogo já começou; não dá mais para sortear.');
  }

  const lista = rachaLib.convocados(id);
  const { necessarios, ok } = rachaLib.validarQuorum(racha, lista);

  if (!ok) {
    throw new ErroHttp(
      400,
      `Convoque pelo menos ${necessarios} jogadores para um racha ${racha.tipo}.`,
      { convocados: `Faltam ${necessarios - lista.length}.` },
    );
  }

  const resultado = equilibrar(lista, tamanhoDoTime(racha.tipo));

  banco.executar('UPDATE participacoes SET equipe = NULL WHERE racha_id = ?', [id]);

  [...resultado.A.map((jogador) => ['A', jogador.id]), ...resultado.B.map((jogador) => ['B', jogador.id])]
    .forEach(([equipe, jogadorId]) => {
      banco.executar(
        'UPDATE participacoes SET equipe = ? WHERE racha_id = ? AND jogador_id = ?',
        [equipe, id, jogadorId],
      );
    });

  atualizarStatus(racha);

  res.json({
    ...rachaLib.detalhe(id),
    sorteio: {
      somaA: resultado.somaA,
      somaB: resultado.somaB,
      diferenca: resultado.diferenca,
      reservas: resultado.reservas,
    },
  });
});

router.post('/:id/iniciar', (req, res) => {
  const id = inteiro(req.params.id);
  if (!id) throw new ErroHttp(400, 'Identificador inválido.');

  const racha = exigirRacha(id);
  if (!['aberta', 'sorteada'].includes(racha.status)) {
    throw new ErroHttp(409, 'Esse racha já começou.');
  }

  const lista = rachaLib.convocados(id);
  const comTime = lista.filter((jogador) => jogador.equipe === 'A' || jogador.equipe === 'B');
  const { necessarios } = rachaLib.validarQuorum(racha, comTime);

  if (comTime.length < necessarios) {
    throw new ErroHttp(
      400,
      `Escolha pelo menos ${necessarios} jogadores com time para começar.`,
      { equipe: `Faltam ${necessarios - comTime.length}.` },
    );
  }

  if (!comTime.some((jogador) => jogador.equipe === 'A') || !comTime.some((jogador) => jogador.equipe === 'B')) {
    throw new ErroHttp(400, 'Cada time precisa de pelo menos um jogador.');
  }

  banco.executar("UPDATE rachas SET status = 'em_andamento' WHERE id = ?", [id]);
  res.json(rachaLib.detalhe(id));
});

router.post('/:id/encerrar', (req, res) => {
  const id = inteiro(req.params.id);
  if (!id) throw new ErroHttp(400, 'Identificador inválido.');

  const racha = exigirRacha(id);
  if (racha.status !== 'em_andamento') {
    throw new ErroHttp(409, 'Só dá para encerrar um racha em andamento.');
  }

  banco.executar("UPDATE rachas SET status = 'encerrada' WHERE id = ?", [id]);
  res.json(rachaLib.detalhe(id));
});

router.post('/:id/eventos', (req, res) => {
  const id = inteiro(req.params.id);
  if (!id) throw new ErroHttp(400, 'Identificador inválido.');

  const racha = exigirRacha(id);
  if (racha.status !== 'em_andamento') {
    throw new ErroHttp(409, 'Comece o jogo antes de anotar os lances.');
  }

  if (racha.limite_pontos) {
    const { A, B } = rachaLib.placar(id);
    if (Math.max(A, B) >= racha.limite_pontos) {
      throw new ErroHttp(409, `Limite de ${racha.limite_pontos} pontos atingido. Encerre o racha.`);
    }
  }

  const { dados, erros } = validarEvento(req.body, racha.tipo);
  if (!dados) throw new ErroHttp(400, 'Lance inválido.', erros);

  const participacao = banco.linha(
    'SELECT equipe FROM participacoes WHERE racha_id = ? AND jogador_id = ?',
    [id, dados.jogador_id],
  );

  if (!participacao?.equipe) {
    throw new ErroHttp(400, 'Esse jogador não está em um dos times.', {
      jogador_id: 'Jogador fora dos times.',
    });
  }

  banco.executar(
    `INSERT INTO eventos (racha_id, jogador_id, tipo, acertou, pontos, tentativa)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, dados.jogador_id, dados.tipo, dados.acertou, dados.pontos, dados.tentativa],
  );

  res.status(201).json(rachaLib.detalhe(id));
});

router.delete('/:id/eventos/:eventoId', (req, res) => {
  const id = inteiro(req.params.id);
  const eventoId = inteiro(req.params.eventoId);
  if (!id || !eventoId) throw new ErroHttp(400, 'Identificador inválido.');

  const racha = exigirRacha(id);
  if (racha.status !== 'em_andamento') {
    throw new ErroHttp(409, 'Só dá para desfazer lances de um racha em andamento.');
  }

  const evento = banco.linha('SELECT id FROM eventos WHERE id = ? AND racha_id = ?', [eventoId, id]);
  if (!evento) throw new ErroHttp(404, 'Lance não encontrado.');

  banco.executar('DELETE FROM eventos WHERE id = ?', [eventoId]);
  res.json(rachaLib.detalhe(id));
});

export default router;
