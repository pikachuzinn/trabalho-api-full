const db = require('../database/db');

const CAMPOS_ORDENACAO = ['id', 'nome', 'multiplicador_poder', 'criado_em'];

function listar(req, res, next) {
  try {
    let { nome, personagem_id, multiplicador_min, order_by = 'id', order = 'asc', page = 1, limit = 10 } = req.query;

    if (!CAMPOS_ORDENACAO.includes(order_by)) order_by = 'id';
    if (!['asc', 'desc'].includes(order.toLowerCase())) order = 'asc';

    page = Math.max(1, parseInt(page) || 1);
    limit = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (nome) { conditions.push("t.nome LIKE ?"); params.push(`%${nome}%`); }
    if (personagem_id) { conditions.push("t.personagem_id = ?"); params.push(personagem_id); }
    if (multiplicador_min) { conditions.push("t.multiplicador_poder >= ?"); params.push(parseFloat(multiplicador_min)); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const total = db.prepare(`SELECT COUNT(*) as total FROM transformacoes t ${where}`).get(...params).total;
    const transformacoes = db.prepare(`
      SELECT t.*, p.nome as personagem_nome, r.nome as raca_nome
      FROM transformacoes t
      JOIN personagens p ON p.id = t.personagem_id
      JOIN racas r ON r.id = p.raca_id
      ${where}
      ORDER BY t.${order_by} ${order.toUpperCase()}
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    res.json({ data: transformacoes, paginacao: { total, page, limit, paginas: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
}

function buscarPorId(req, res, next) {
  try {
    const transformacao = db.prepare(`
      SELECT t.*, p.nome as personagem_nome, r.nome as raca_nome
      FROM transformacoes t
      JOIN personagens p ON p.id = t.personagem_id
      JOIN racas r ON r.id = p.raca_id
      WHERE t.id = ?
    `).get(req.params.id);

    if (!transformacao) return res.status(404).json({ erro: 'Transformação não encontrada' });
    res.json(transformacao);
  } catch (err) { next(err); }
}

function validar(body, res) {
  const { personagem_id, nome, multiplicador_poder, descricao } = body;

  if (!personagem_id || !Number.isInteger(Number(personagem_id)) || Number(personagem_id) < 1) {
    res.status(400).json({ erro: 'personagem_id obrigatório e deve ser um inteiro positivo' }); return false;
  }
  if (!nome || typeof nome !== 'string' || nome.trim().length < 2 || nome.trim().length > 100) {
    res.status(400).json({ erro: 'Nome obrigatório entre 2 e 100 caracteres' }); return false;
  }
  if (multiplicador_poder === undefined || multiplicador_poder === null || isNaN(Number(multiplicador_poder)) || Number(multiplicador_poder) <= 0) {
    res.status(400).json({ erro: 'multiplicador_poder obrigatório e deve ser um número positivo' }); return false;
  }
  if (descricao !== undefined && (typeof descricao !== 'string' || descricao.length > 500)) {
    res.status(400).json({ erro: 'Descrição deve ser texto com no máximo 500 caracteres' }); return false;
  }
  return true;
}

function criar(req, res, next) {
  try {
    if (!validar(req.body, res)) return;
    const { personagem_id, nome, multiplicador_poder, descricao } = req.body;

    const personagem = db.prepare('SELECT id FROM personagens WHERE id = ?').get(personagem_id);
    if (!personagem) return res.status(400).json({ erro: 'Personagem não encontrado' });

    const result = db.prepare('INSERT INTO transformacoes (personagem_id, nome, multiplicador_poder, descricao) VALUES (?, ?, ?, ?)')
      .run(personagem_id, nome.trim(), multiplicador_poder, descricao || null);

    const transformacao = db.prepare(`
      SELECT t.*, p.nome as personagem_nome, r.nome as raca_nome
      FROM transformacoes t JOIN personagens p ON p.id = t.personagem_id JOIN racas r ON r.id = p.raca_id
      WHERE t.id = ?
    `).get(result.lastInsertRowid);
    res.status(201).json(transformacao);
  } catch (err) { next(err); }
}

function atualizar(req, res, next) {
  try {
    const transformacao = db.prepare('SELECT * FROM transformacoes WHERE id = ?').get(req.params.id);
    if (!transformacao) return res.status(404).json({ erro: 'Transformação não encontrada' });

    if (!validar(req.body, res)) return;
    const { personagem_id, nome, multiplicador_poder, descricao } = req.body;

    const personagem = db.prepare('SELECT id FROM personagens WHERE id = ?').get(personagem_id);
    if (!personagem) return res.status(400).json({ erro: 'Personagem não encontrado' });

    db.prepare('UPDATE transformacoes SET personagem_id = ?, nome = ?, multiplicador_poder = ?, descricao = ? WHERE id = ?')
      .run(personagem_id, nome.trim(), multiplicador_poder, descricao || null, req.params.id);

    res.json(db.prepare(`
      SELECT t.*, p.nome as personagem_nome, r.nome as raca_nome
      FROM transformacoes t JOIN personagens p ON p.id = t.personagem_id JOIN racas r ON r.id = p.raca_id
      WHERE t.id = ?
    `).get(req.params.id));
  } catch (err) { next(err); }
}

function deletar(req, res, next) {
  try {
    const transformacao = db.prepare('SELECT * FROM transformacoes WHERE id = ?').get(req.params.id);
    if (!transformacao) return res.status(404).json({ erro: 'Transformação não encontrada' });

    db.prepare('DELETE FROM transformacoes WHERE id = ?').run(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
