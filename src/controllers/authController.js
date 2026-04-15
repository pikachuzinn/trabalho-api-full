const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

const JWT_SECRET = process.env.JWT_SECRET || 'dbz_secret_key';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '8h';

function registrar(req, res, next) {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || typeof nome !== 'string' || nome.trim().length < 2 || nome.trim().length > 100) {
      return res.status(400).json({ erro: 'Nome obrigatório entre 2 e 100 caracteres' });
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ erro: 'Email inválido' });
    }
    if (!senha || typeof senha !== 'string' || senha.length < 6) {
      return res.status(400).json({ erro: 'Senha obrigatória com no mínimo 6 caracteres' });
    }

    const existente = db.prepare('SELECT id FROM usuarios WHERE email = ?').get(email.toLowerCase());
    if (existente) {
      return res.status(400).json({ erro: 'Email já cadastrado' });
    }

    const hash = bcrypt.hashSync(senha, 10);
    const result = db.prepare('INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)').run(nome.trim(), email.toLowerCase(), hash);

    const token = jwt.sign({ id: result.lastInsertRowid, email: email.toLowerCase() }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
    res.status(201).json({ mensagem: 'Usuário criado com sucesso', token });
  } catch (err) {
    next(err);
  }
}

function login(req, res, next) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ erro: 'Email e senha são obrigatórios' });
    }

    const usuario = db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email.toLowerCase());
    if (!usuario || !bcrypt.compareSync(senha, usuario.senha_hash)) {
      return res.status(401).json({ erro: 'Credenciais inválidas' });
    }

    const token = jwt.sign({ id: usuario.id, email: usuario.email }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
    res.json({ mensagem: 'Login realizado com sucesso', token });
  } catch (err) {
    next(err);
  }
}

module.exports = { registrar, login };
