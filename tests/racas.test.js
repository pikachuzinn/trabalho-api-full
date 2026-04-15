require('./setup');
const request = require('supertest');
const app = require('../src/app');

let token;

beforeAll(async () => {
  await request(app).post('/auth/registrar').send({ nome: 'Admin', email: 'admin@dbz.com', senha: 'admin123' });
  const res = await request(app).post('/auth/login').send({ email: 'admin@dbz.com', senha: 'admin123' });
  token = res.body.token;
});

describe('Raças - leitura pública', () => {
  test('GET /racas - retorna lista vazia inicialmente', async () => {
    const res = await request(app).get('/racas');
    expect(res.status).toBe(200);
    expect(res.body.data).toBeInstanceOf(Array);
    expect(res.body.paginacao).toBeDefined();
  });

  test('GET /racas/:id inexistente retorna 404', async () => {
    const res = await request(app).get('/racas/9999');
    expect(res.status).toBe(404);
  });
});

describe('Raças - CRUD protegido', () => {
  let racaId;

  test('POST /racas sem token retorna 401', async () => {
    const res = await request(app).post('/racas').send({ nome: 'Saiyajin', planeta_origem: 'Planeta Vegeta' });
    expect(res.status).toBe(401);
  });

  test('POST /racas com token inválido retorna 401', async () => {
    const res = await request(app).post('/racas')
      .set('Authorization', 'Bearer tokenfalso')
      .send({ nome: 'Saiyajin', planeta_origem: 'Planeta Vegeta' });
    expect(res.status).toBe(401);
  });

  test('POST /racas - criação com sucesso', async () => {
    const res = await request(app).post('/racas')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Saiyajin', planeta_origem: 'Planeta Vegeta', descricao: 'Guerreiros' });
    expect(res.status).toBe(201);
    expect(res.body.nome).toBe('Saiyajin');
    racaId = res.body.id;
  });

  test('POST /racas - nome muito curto', async () => {
    const res = await request(app).post('/racas')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'S', planeta_origem: 'Planeta Vegeta' });
    expect(res.status).toBe(400);
  });

  test('POST /racas - sem planeta_origem', async () => {
    const res = await request(app).post('/racas')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Namekuseijin' });
    expect(res.status).toBe(400);
  });

  test('GET /racas/:id existente retorna 200', async () => {
    const res = await request(app).get(`/racas/${racaId}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(racaId);
    expect(res.body.total_personagens).toBeDefined();
  });

  test('GET /racas com filtro por nome', async () => {
    const res = await request(app).get('/racas?nome=Saiya');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('GET /racas com paginação', async () => {
    const res = await request(app).get('/racas?page=1&limit=5');
    expect(res.status).toBe(200);
    expect(res.body.paginacao.limit).toBe(5);
  });

  test('PUT /racas/:id com sucesso', async () => {
    const res = await request(app).put(`/racas/${racaId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Saiyajin', planeta_origem: 'Planeta Vegeta (destruído)' });
    expect(res.status).toBe(200);
    expect(res.body.planeta_origem).toBe('Planeta Vegeta (destruído)');
  });

  test('PUT /racas/:id inexistente retorna 404', async () => {
    const res = await request(app).put('/racas/9999')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Teste', planeta_origem: 'Desconhecido' });
    expect(res.status).toBe(404);
  });

  test('DELETE /racas/:id com sucesso', async () => {
    const novaRes = await request(app).post('/racas')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'RacaParaDeletar', planeta_origem: 'Algum Planeta' });
    const id = novaRes.body.id;
    const res = await request(app).delete(`/racas/${id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(204);
  });

  test('DELETE /racas/:id inexistente retorna 404', async () => {
    const res = await request(app).delete('/racas/9999').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
