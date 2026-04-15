require('./setup');
const request = require('supertest');
const app = require('../src/app');

describe('Auth', () => {
  const usuario = { nome: 'Goku', email: 'goku@dbz.com', senha: 'kamehameha' };

  test('POST /auth/registrar - sucesso', async () => {
    const res = await request(app).post('/auth/registrar').send(usuario);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
  });

  test('POST /auth/registrar - email duplicado', async () => {
    await request(app).post('/auth/registrar').send(usuario);
    const res = await request(app).post('/auth/registrar').send(usuario);
    expect(res.status).toBe(400);
    expect(res.body.erro).toMatch(/já cadastrado/i);
  });

  test('POST /auth/registrar - campos obrigatórios', async () => {
    const res = await request(app).post('/auth/registrar').send({ email: 'x@x.com' });
    expect(res.status).toBe(400);
  });

  test('POST /auth/registrar - nome muito curto', async () => {
    const res = await request(app).post('/auth/registrar').send({ nome: 'A', email: 'a@a.com', senha: '123456' });
    expect(res.status).toBe(400);
  });

  test('POST /auth/login - sucesso', async () => {
    await request(app).post('/auth/registrar').send(usuario);
    const res = await request(app).post('/auth/login').send({ email: usuario.email, senha: usuario.senha });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('POST /auth/login - senha errada', async () => {
    await request(app).post('/auth/registrar').send(usuario);
    const res = await request(app).post('/auth/login').send({ email: usuario.email, senha: 'errada' });
    expect(res.status).toBe(401);
  });

  test('POST /auth/login - email inexistente', async () => {
    const res = await request(app).post('/auth/login').send({ email: 'ninguem@dbz.com', senha: '123456' });
    expect(res.status).toBe(401);
  });
});
