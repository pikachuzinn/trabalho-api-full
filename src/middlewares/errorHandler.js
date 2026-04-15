function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    return res.status(400).json({ erro: 'Violação de chave estrangeira: registro relacionado não encontrado ou em uso' });
  }
  if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    return res.status(400).json({ erro: 'Já existe um registro com esse valor único' });
  }
  if (err.code === 'SQLITE_CONSTRAINT_CHECK') {
    return res.status(400).json({ erro: 'Valor fora dos limites permitidos' });
  }

  res.status(500).json({ erro: 'Erro interno do servidor', detalhes: err.message });
}

module.exports = errorHandler;
