import banco from '../db/index.js';

export function buscarRacha(id) {
  const racha = banco.linha('SELECT * FROM rachas WHERE id = ?', [id]);
  return racha ?? null;
}

export function convocados(id) {
  return banco.todos(
    `SELECT p.id AS participacao_id, p.equipe, j.id, j.numero, j.nome, j.nivel, j.posicoes
       FROM participacoes p
       JOIN jogadores j ON j.id = p.jogador_id
      WHERE p.racha_id = ?
      ORDER BY CASE p.equipe WHEN 'A' THEN 1 WHEN 'B' THEN 2 ELSE 3 END, j.nome COLLATE NOCASE`,
    [id],
  ).map((linha) => ({
    ...linha,
    posicoes: String(linha.posicoes ?? '').split(',').filter(Boolean),
  }));
}

export function eventos(id) {
  return banco.todos(
    `SELECT e.id, e.jogador_id, j.nome, e.tipo, e.acertou, e.pontos, e.tentativa, e.criado_em
       FROM eventos e
       JOIN jogadores j ON j.id = e.jogador_id
      WHERE e.racha_id = ?
      ORDER BY e.id`,
    [id],
  );
}

export function placar(id) {
  const porEquipe = banco.todos(
    `SELECT p.equipe, COALESCE(SUM(e.pontos), 0) AS pontos
       FROM participacoes p
       LEFT JOIN eventos e ON e.racha_id = p.racha_id AND e.jogador_id = p.jogador_id
      WHERE p.racha_id = ? AND p.equipe IS NOT NULL
      GROUP BY p.equipe`,
    [id],
  );

  const buscar = (equipe) => porEquipe.find((linha) => linha.equipe === equipe)?.pontos ?? 0;
  return { A: buscar('A'), B: buscar('B') };
}

export function estatisticas(id) {
  return banco.todos(
    `SELECT j.id, j.numero, j.nome, j.nivel, j.posicoes, p.equipe,
            COALESCE(SUM(CASE WHEN e.tipo = 'arremesso' THEN 1 ELSE 0 END), 0) AS arremessos,
            COALESCE(SUM(CASE WHEN e.tipo = 'arremesso' AND e.acertou = 1 THEN 1 ELSE 0 END), 0) AS certos,
            COALESCE(SUM(e.pontos), 0) AS pontos,
            COALESCE(SUM(CASE WHEN e.tipo = 'assistencia' THEN 1 ELSE 0 END), 0) AS assistencias,
            COALESCE(SUM(CASE WHEN e.tipo = 'toco' THEN 1 ELSE 0 END), 0) AS tocos
       FROM participacoes p
       JOIN jogadores j ON j.id = p.jogador_id
       LEFT JOIN eventos e ON e.racha_id = p.racha_id AND e.jogador_id = j.id
      WHERE p.racha_id = ?
      GROUP BY j.id
      ORDER BY pontos DESC, assistencias DESC, tocos DESC, j.nome COLLATE NOCASE`,
    [id],
  ).map((linha) => ({
    ...linha,
    posicoes: String(linha.posicoes ?? '').split(',').filter(Boolean),
    aproveitamento: linha.arremessos > 0 ? Math.round((linha.certos / linha.arremessos) * 100) : null,
  }));
}

export function detalhe(id) {
  const racha = buscarRacha(id);
  if (!racha) return null;

  return {
    ...racha,
    convocados: convocados(id),
    eventos: eventos(id),
    placar: placar(id),
    estatisticas: estatisticas(id),
  };
}

export function validarQuorum(racha, convocadosDaRacha) {
  const necessarios = racha.tipo === '3x3' ? 6 : 10;
  return {
    necessarios,
    ok: convocadosDaRacha.length >= necessarios,
  };
}
