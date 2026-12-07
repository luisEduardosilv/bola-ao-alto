import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const PASTA_ATUAL = path.dirname(fileURLToPath(import.meta.url));
const PASTA_DADOS = path.join(PASTA_ATUAL, '..', 'data');
export const ARQUIVO_BANCO = process.env.RACHA_DB ?? path.join(PASTA_DADOS, 'racha.db');

let conexao = null;

const normalizar = (valor) => {
  if (valor === undefined) return null;
  if (typeof valor === 'boolean') return valor ? 1 : 0;
  return valor;
};

export function abrir() {
  if (conexao) return conexao;

  fs.mkdirSync(path.dirname(ARQUIVO_BANCO), { recursive: true });
  conexao = new DatabaseSync(ARQUIVO_BANCO);
  conexao.exec('PRAGMA foreign_keys = ON;');
  conexao.exec(fs.readFileSync(path.join(PASTA_ATUAL, 'schema.sql'), 'utf8'));
  migrar(conexao);
  return conexao;
}

function migrar(banco) {
  const colunas = banco
    .prepare('PRAGMA table_info(rachas)')
    .all()
    .map((coluna) => coluna.name);

  if (!colunas.includes('limite_pontos')) {
    banco.exec('ALTER TABLE rachas ADD COLUMN limite_pontos INTEGER');
  }
  if (!colunas.includes('limite_minutos')) {
    banco.exec('ALTER TABLE rachas ADD COLUMN limite_minutos INTEGER');
  }

  if (colunas.includes('limite_tipo')) {
    banco.exec(
      "UPDATE rachas SET limite_pontos = limite_valor WHERE limite_tipo = 'pontos' AND limite_pontos IS NULL",
    );
    banco.exec(
      "UPDATE rachas SET limite_minutos = limite_valor WHERE limite_tipo = 'tempo' AND limite_minutos IS NULL",
    );
  }

  const colunasJogadores = banco
    .prepare('PRAGMA table_info(jogadores)')
    .all()
    .map((coluna) => coluna.name);

  if (!colunasJogadores.includes('numero')) {
    banco.exec('ALTER TABLE jogadores ADD COLUMN numero INTEGER');
  }

  banco.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_jogadores_numero ON jogadores (numero)');
}

export function todos(sql, parametros = []) {
  return abrir().prepare(sql).all(...parametros.map(normalizar));
}

export function linha(sql, parametros = []) {
  return abrir().prepare(sql).get(...parametros.map(normalizar)) ?? null;
}

export function executar(sql, parametros = []) {
  const resultado = abrir().prepare(sql).run(...parametros.map(normalizar));
  return {
    id: Number(resultado.lastInsertRowid),
    alteracoes: Number(resultado.changes),
  };
}

export function script(sql) {
  abrir().exec(sql);
}

export default { abrir, todos, linha, executar, script, ARQUIVO_BANCO };
