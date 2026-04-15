const db = require('../database/db');

const CAMPOS_ORDENACAO = ['id', 'nome', 'nivel_poder', 'eh_vilao', 'criado_em'];

function listar(req, res, next) {
  try {
    let { nome, raca_id, eh_vilao, nivel_poder_min, nivel_poder_max, order_by = 'id', order = 'asc', page = 1, limit = 10 } = req.query;

    if (!CAMPOS_ORDENACAO.includes(order_by)) order_by = 'id';
    if (!['asc', 'desc'].includes(order.toLowerCase())) order = 'asc';

    page = Math.max(1, parseInt(page) || 1);
    limit = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (nome) { conditions.push("p.nome LIKE ?"); params.push(`%${nome}%`); }
    if (raca_id) { conditions.push("p.raca_id = ?"); params.push(raca_id); }
    if (eh_vilao !== undefined) { conditions.push("p.eh_vilao = ?"); params.push(eh_vilao === 'true' || eh_vilao === '1' ? 1 : 0); }
    if (nivel_poder_min) { conditions.push("p.nivel_poder >= ?"); params.push(parseInt(nivel_poder_min)); }
    if (nivel_poder_max) { conditions.push("p.nivel_poder <= ?"); params.push(parseInt(nivel_poder_max)); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const total = db.prepare(`SELECT COUNT(*) as total FROM personagens p ${where}`).get(...params).total;
    const personagens = db.prepare(`
      SELECT p.*, r.nome as raca_nome, r.planeta_origem,
             COUNT(t.id) as total_transformacoes
      FROM personagens p
      JOIN racas r ON r.id = p.raca_id
      LEFT JOIN transformacoes t ON t.personagem_id = p.id
      ${where}
      GROUP BY p.id
      ORDER BY p.${order_by} ${order.toUpperCase()}
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    res.json({ data: personagens, paginacao: { total, page, limit, paginas: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
}

function buscarPorId(req, res, next) {
  try {
    const personagem = db.prepare(`
      SELECT p.*, r.nome as raca_nome, r.planeta_origem
      FROM personagens p
      JOIN racas r ON r.id = p.raca_id
      WHERE p.id = ?
    `).get(req.params.id);

    if (!personagem) return res.status(404).json({ erro: 'Personagem não encontrado' });

    personagem.transformacoes = db.prepare('SELECT * FROM transformacoes WHERE personagem_id = ? ORDER BY multiplicador_poder ASC').all(req.params.id);
    res.json(personagem);
  } catch (err) { next(err); }
}

function validar(body, res) {
  const { nome, raca_id, nivel_poder, eh_vilao, descricao } = body;

  if (!nome || typeof nome !== 'string' || nome.trim().length < 2 || nome.trim().length > 100) {
    res.status(400).json({ erro: 'Nome obrigatório entre 2 e 100 caracteres' }); return false;
  }
  if (!raca_id || !Number.isInteger(Number(raca_id)) || Number(raca_id) < 1) {
    res.status(400).json({ erro: 'raca_id obrigatório e deve ser um inteiro positivo' }); return false;
  }
  if (nivel_poder === undefined || nivel_poder === null || !Number.isInteger(Number(nivel_poder)) || Number(nivel_poder) < 1) {
    res.status(400).json({ erro: 'nivel_poder obrigatório e deve ser um inteiro positivo' }); return false;
  }
  if (eh_vilao !== undefined && typeof eh_vilao !== 'boolean') {
    res.status(400).json({ erro: 'eh_vilao deve ser booleano' }); return false;
  }
  if (descricao !== undefined && (typeof descricao !== 'string' || descricao.length > 500)) {
    res.status(400).json({ erro: 'Descrição deve ser texto com no máximo 500 caracteres' }); return false;
  }
  return true;
}

function criar(req, res, next) {
  try {
    if (!validar(req.body, res)) return;
    const { nome, raca_id, nivel_poder, eh_vilao = false, descricao } = req.body;

    const raca = db.prepare('SELECT id FROM racas WHERE id = ?').get(raca_id);
    if (!raca) return res.status(400).json({ erro: 'Raça não encontrada' });

    const result = db.prepare('INSERT INTO personagens (nome, raca_id, nivel_poder, eh_vilao, descricao) VALUES (?, ?, ?, ?, ?)')
      .run(nome.trim(), raca_id, nivel_poder, eh_vilao ? 1 : 0, descricao || null);

    const personagem = db.prepare(`
      SELECT p.*, r.nome as raca_nome, r.planeta_origem FROM personagens p JOIN racas r ON r.id = p.raca_id WHERE p.id = ?
    `).get(result.lastInsertRowid);
    res.status(201).json(personagem);
  } catch (err) { next(err); }
}

function atualizar(req, res, next) {
  try {
    const personagem = db.prepare('SELECT * FROM personagens WHERE id = ?').get(req.params.id);
    if (!personagem) return res.status(404).json({ erro: 'Personagem não encontrado' });

    if (!validar(req.body, res)) return;
    const { nome, raca_id, nivel_poder, eh_vilao = false, descricao } = req.body;

    const raca = db.prepare('SELECT id FROM racas WHERE id = ?').get(raca_id);
    if (!raca) return res.status(400).json({ erro: 'Raça não encontrada' });

    db.prepare('UPDATE personagens SET nome = ?, raca_id = ?, nivel_poder = ?, eh_vilao = ?, descricao = ? WHERE id = ?')
      .run(nome.trim(), raca_id, nivel_poder, eh_vilao ? 1 : 0, descricao || null, req.params.id);

    res.json(db.prepare(`
      SELECT p.*, r.nome as raca_nome, r.planeta_origem FROM personagens p JOIN racas r ON r.id = p.raca_id WHERE p.id = ?
    `).get(req.params.id));
  } catch (err) { next(err); }
}

function deletar(req, res, next) {
  try {
    const personagem = db.prepare('SELECT * FROM personagens WHERE id = ?').get(req.params.id);
    if (!personagem) return res.status(404).json({ erro: 'Personagem não encontrado' });

    db.prepare('DELETE FROM personagens WHERE id = ?').run(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
