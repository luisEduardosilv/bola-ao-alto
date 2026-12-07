import express from 'express';
import banco from '../db/index.js';

const router = express.Router();

router.get('/', (req, res) => {
  const ranking = banco.todos(
    `SELECT j.id, j.numero, j.nome, j.nivel, j.posicoes,
            COUNT(DISTINCT CASE WHEN r.status IN ('em_andamento', 'encerrada') THEN p.racha_id END) AS rachas,
            COALESCE(SUM(CASE WHEN e.tipo = 'arremesso' THEN 1 ELSE 0 END), 0) AS arremessos,
            COALESCE(SUM(CASE WHEN e.tipo = 'arremesso' AND e.acertou = 1 THEN 1 ELSE 0 END), 0) AS certos,
            COALESCE(SUM(CASE WHEN e.tipo = 'arremesso'
                               AND e.tentativa = CASE WHEN r.tipo = '3x3' THEN 2 ELSE 3 END
                         THEN 1 ELSE 0 END), 0) AS arremessos_fora,
            COALESCE(SUM(CASE WHEN e.tipo = 'arremesso' AND e.acertou = 1
                               AND e.tentativa = CASE WHEN r.tipo = '3x3' THEN 2 ELSE 3 END
                         THEN 1 ELSE 0 END), 0) AS certos_fora,
            COALESCE(SUM(e.pontos), 0) AS pontos,
            COALESCE(SUM(CASE WHEN e.tipo = 'assistencia' THEN 1 ELSE 0 END), 0) AS assistencias,
            COALESCE(SUM(CASE WHEN e.tipo = 'toco' THEN 1 ELSE 0 END), 0) AS tocos
       FROM jogadores j
       LEFT JOIN participacoes p ON p.jogador_id = j.id
       LEFT JOIN rachas r ON r.id = p.racha_id
       LEFT JOIN eventos e ON e.racha_id = p.racha_id AND e.jogador_id = j.id
      GROUP BY j.id
      ORDER BY pontos DESC, assistencias DESC, tocos DESC, j.nome COLLATE NOCASE`,
  ).map((linha) => ({
    ...linha,
    posicoes: String(linha.posicoes ?? '').split(',').filter(Boolean),
    aproveitamento: linha.arremessos > 0 ? Math.round((linha.certos / linha.arremessos) * 100) : null,
    aproveitamento_fora:
      linha.arremessos_fora > 0 ? Math.round((linha.certos_fora / linha.arremessos_fora) * 100) : null,
  }));

  res.json({ total: ranking.length, ranking });
});

export default router;
