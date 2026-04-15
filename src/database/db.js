const Database = require('better-sqlite3');
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, '../../dragonball.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS racas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE,
    planeta_origem TEXT NOT NULL,
    descricao TEXT,
    criado_em TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS personagens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    raca_id INTEGER NOT NULL,
    nivel_poder INTEGER NOT NULL CHECK(nivel_poder > 0),
    eh_vilao INTEGER NOT NULL DEFAULT 0,
    descricao TEXT,
    criado_em TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (raca_id) REFERENCES racas(id) ON DELETE RESTRICT
  );

  CREATE TABLE IF NOT EXISTS transformacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    personagem_id INTEGER NOT NULL,
    nome TEXT NOT NULL,
    multiplicador_poder REAL NOT NULL CHECK(multiplicador_poder > 0),
    descricao TEXT,
    criado_em TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (personagem_id) REFERENCES personagens(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    senha_hash TEXT NOT NULL,
    criado_em TEXT DEFAULT (datetime('now'))
  );
`);

module.exports = db;
