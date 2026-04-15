require('dotenv').config();
const express = require('express');
const app = express();

app.use(express.json());

// Rotas públicas de autenticação
app.use('/auth', require('./routes/auth'));

// Rotas da API
app.use('/racas', require('./routes/racas'));
app.use('/personagens', require('./routes/personagens'));
app.use('/transformacoes', require('./routes/transformacoes'));

// Health check
app.get('/', (req, res) => {
  res.json({ mensagem: 'Dragon Ball Z API', versao: '2.0.0', status: 'online' });
});

// 404
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

// Erro global
app.use(require('./middlewares/errorHandler'));

module.exports = app;
