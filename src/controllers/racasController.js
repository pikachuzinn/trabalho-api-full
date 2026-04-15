const db = require('../database/db');

const CAMPOS_ORDENACAO = ['id', 'nome', 'planeta_origem', 'criado_em'];

function listar(req, res, next) {
  try {
    let { nome, planeta_origem, order_by = 'id', order = 'asc', page = 1, limit = 10 } = req.query;

    if (!CAMPOS_ORDENACAO.includes(order_by)) order_by = 'id';
    if (!['asc', 'desc'].includes(order.toLowerCase())) order = 'asc';

    page = Math.max(1, parseInt(page) || 1);
    limit = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (nome) { conditions.push("r.nome LIKE ?"); params.push(`%${nome}%`); }
    if (planeta_origem) { conditions.push("r.planeta_origem LIKE ?"); params.push(`%${planeta_origem}%`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const total = db.prepare(`SELECT COUNT(*) as total FROM racas r ${where}`).get(...params).total;
    const racas = db.prepare(`
      SELECT r.*, COUNT(p.id) as total_personagens
      FROM racas r
      LEFT JOIN personagens p ON p.raca_id = r.id
      ${where}
      GROUP BY r.id
      ORDER BY r.${order_by} ${order.toUpperCase()}
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    res.json({ data: racas, paginacao: { total, page, limit, paginas: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
}

function buscarPorId(req, res, next) {
  try {
    const raca = db.prepare(`
      SELECT r.*, COUNT(p.id) as total_personagens
      FROM racas r
      LEFT JOIN personagens p ON p.raca_id = r.id
      WHERE r.id = ?
      GROUP BY r.id
    `).get(req.params.id);

    if (!raca) return res.status(404).json({ erro: 'Raça não encontrada' });
    res.json(raca);
  } catch (err) { next(err); }
}

function criar(req, res, next) {
  try {
    const { nome, planeta_origem, descricao } = req.body;

    if (!nome || typeof nome !== 'string' || nome.trim().length < 2 || nome.trim().length > 100) {
      return res.status(400).json({ erro: 'Nome obrigatório entre 2 e 100 caracteres' });
    }
    if (!planeta_origem || typeof planeta_origem !== 'string' || planeta_origem.trim().length < 2 || planeta_origem.trim().length > 100) {
      return res.status(400).json({ erro: 'Planeta de origem obrigatório entre 2 e 100 caracteres' });
    }
    if (descricao !== undefined && (typeof descricao !== 'string' || descricao.length > 500)) {
      return res.status(400).json({ erro: 'Descrição deve ser texto com no máximo 500 caracteres' });
    }

    const result = db.prepare('INSERT INTO racas (nome, planeta_origem, descricao) VALUES (?, ?, ?)').run(nome.trim(), planeta_origem.trim(), descricao || null);
    const raca = db.prepare('SELECT * FROM racas WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(raca);
  } catch (err) { next(err); }
}

function atualizar(req, res, next) {
  try {
    const raca = db.prepare('SELECT * FROM racas WHERE id = ?').get(req.params.id);
    if (!raca) return res.status(404).json({ erro: 'Raça não encontrada' });

    const { nome, planeta_origem, descricao } = req.body;

    if (!nome || typeof nome !== 'string' || nome.trim().length < 2 || nome.trim().length > 100) {
      return res.status(400).json({ erro: 'Nome obrigatório entre 2 e 100 caracteres' });
    }
    if (!planeta_origem || typeof planeta_origem !== 'string' || planeta_origem.trim().length < 2 || planeta_origem.trim().length > 100) {
      return res.status(400).json({ erro: 'Planeta de origem obrigatório entre 2 e 100 caracteres' });
    }
    if (descricao !== undefined && (typeof descricao !== 'string' || descricao.length > 500)) {
      return res.status(400).json({ erro: 'Descrição deve ser texto com no máximo 500 caracteres' });
    }

    db.prepare('UPDATE racas SET nome = ?, planeta_origem = ?, descricao = ? WHERE id = ?').run(nome.trim(), planeta_origem.trim(), descricao || null, req.params.id);
    res.json(db.prepare('SELECT * FROM racas WHERE id = ?').get(req.params.id));
  } catch (err) { next(err); }
}

function deletar(req, res, next) {
  try {
    const raca = db.prepare('SELECT * FROM racas WHERE id = ?').get(req.params.id);
    if (!raca) return res.status(404).json({ erro: 'Raça não encontrada' });

    const emUso = db.prepare('SELECT COUNT(*) as total FROM personagens WHERE raca_id = ?').get(req.params.id).total;
    if (emUso > 0) return res.status(400).json({ erro: 'Não é possível excluir raça com personagens vinculados' });

    db.prepare('DELETE FROM racas WHERE id = ?').run(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
