import express from 'express';
import banco from '../db/index.js';
import { validarJogador, inteiro } from '../lib/validacao.js';
import { ErroHttp } from '../lib/erros.js';

const router = express.Router();

const montar = (linha) =>
  linha && {
    ...linha,
    posicoes: String(linha.posicoes ?? '').split(',').filter(Boolean),
  };

const RACHAS_JOGADAS = `(SELECT COUNT(*)
                           FROM participacoes p
                           JOIN rachas r ON r.id = p.racha_id
                          WHERE p.jogador_id = j.id
                            AND r.status IN ('em_andamento', 'encerrada')) AS rachas`;

function buscarJogador(id) {
  const jogador = banco.linha(
    `SELECT j.*, ${RACHAS_JOGADAS}
       FROM jogadores j WHERE j.id = ?`,
    [id],
  );
  if (!jogador) throw new ErroHttp(404, 'Jogador não encontrado.');
  return montar(jogador);
}

router.get('/', (req, res) => {
  const jogadores = banco.todos(
    `SELECT j.*, ${RACHAS_JOGADAS}
       FROM jogadores j
      ORDER BY j.nivel DESC, j.nome COLLATE NOCASE`,
  );
  res.json({ total: jogadores.length, jogadores: jogadores.map(montar) });
});

router.get('/:id', (req, res) => {
  const id = inteiro(req.params.id);
  if (!id) throw new ErroHttp(400, 'Identificador inválido.');
  res.json(buscarJogador(id));
});

router.post('/', (req, res) => {
  const { dados, erros } = validarJogador(req.body);
  if (!dados) throw new ErroHttp(400, 'Confira os campos destacados.', erros);

  const repetido = banco.linha('SELECT id FROM jogadores WHERE nome = ? COLLATE NOCASE', [dados.nome]);
  if (repetido) throw new ErroHttp(409, 'Já existe um jogador com esse nome.', { nome: 'Nome já cadastrado.' });

  const numeroEmUso = banco.linha('SELECT nome FROM jogadores WHERE numero = ?', [dados.numero]);
  if (numeroEmUso) {
    throw new ErroHttp(409, `O número ${dados.numero} já é de ${numeroEmUso.nome}.`, {
      numero: 'Número já usado.',
    });
  }

  const { id } = banco.executar(
    'INSERT INTO jogadores (numero, nome, nivel, posicoes) VALUES (?, ?, ?, ?)',
    [dados.numero, dados.nome, dados.nivel, dados.posicoes],
  );

  res.status(201).location(`/api/jogadores/${id}`).json(buscarJogador(id));
});

router.put('/:id', (req, res) => {
  const id = inteiro(req.params.id);
  if (!id) throw new ErroHttp(400, 'Identificador inválido.');

  buscarJogador(id);

  const { dados, erros } = validarJogador(req.body);
  if (!dados) throw new ErroHttp(400, 'Confira os campos destacados.', erros);

  const repetido = banco.linha('SELECT id FROM jogadores WHERE nome = ? COLLATE NOCASE AND id <> ?', [
    dados.nome, id,
  ]);
  if (repetido) throw new ErroHttp(409, 'Já existe um jogador com esse nome.', { nome: 'Nome já cadastrado.' });

  const numeroEmUso = banco.linha('SELECT nome FROM jogadores WHERE numero = ? AND id <> ?', [
    dados.numero, id,
  ]);
  if (numeroEmUso) {
    throw new ErroHttp(409, `O número ${dados.numero} já é de ${numeroEmUso.nome}.`, {
      numero: 'Número já usado.',
    });
  }

  banco.executar('UPDATE jogadores SET numero = ?, nome = ?, nivel = ?, posicoes = ? WHERE id = ?', [
    dados.numero, dados.nome, dados.nivel, dados.posicoes, id,
  ]);

  res.json(buscarJogador(id));
});

router.delete('/:id', (req, res) => {
  const id = inteiro(req.params.id);
  if (!id) throw new ErroHttp(400, 'Identificador inválido.');

  buscarJogador(id);
  banco.executar('DELETE FROM jogadores WHERE id = ?', [id]);
  res.status(204).end();
});

export default router;
