PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS jogadores (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  numero    INTEGER,
  nome      TEXT    NOT NULL,
  nivel     INTEGER NOT NULL CHECK (nivel BETWEEN 1 AND 5),
  posicoes  TEXT    NOT NULL DEFAULT 'ala',
  criado_em TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS rachas (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  data      TEXT    NOT NULL,
  hora      TEXT,
  local     TEXT    NOT NULL,
  tipo      TEXT    NOT NULL DEFAULT '5x5' CHECK (tipo IN ('5x5', '3x3')),
  status    TEXT    NOT NULL DEFAULT 'aberta'
            CHECK (status IN ('aberta', 'sorteada', 'em_andamento', 'encerrada')),
  limite_pontos  INTEGER CHECK (limite_pontos BETWEEN 1 AND 200),
  limite_minutos INTEGER CHECK (limite_minutos BETWEEN 1 AND 120),
  criado_em TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS participacoes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  racha_id  INTEGER NOT NULL REFERENCES rachas (id) ON DELETE CASCADE,
  jogador_id INTEGER NOT NULL REFERENCES jogadores (id) ON DELETE CASCADE,
  equipe     TEXT    CHECK (equipe IN ('A', 'B')),
  UNIQUE (racha_id, jogador_id)
);

CREATE TABLE IF NOT EXISTS eventos (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  racha_id  INTEGER NOT NULL REFERENCES rachas (id) ON DELETE CASCADE,
  jogador_id INTEGER NOT NULL REFERENCES jogadores (id) ON DELETE CASCADE,
  tipo       TEXT    NOT NULL CHECK (tipo IN ('arremesso', 'assistencia', 'toco')),
  acertou    INTEGER CHECK (acertou IN (0, 1)),
  pontos     INTEGER NOT NULL DEFAULT 0,
  tentativa  INTEGER NOT NULL DEFAULT 0,
  criado_em  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX IF NOT EXISTS idx_participacoes_racha ON participacoes (racha_id);
CREATE INDEX IF NOT EXISTS idx_eventos_racha ON eventos (racha_id);
CREATE INDEX IF NOT EXISTS idx_eventos_jogador ON eventos (jogador_id);
