require('./setup');
const request = require('supertest');
const app = require('../src/app');

let token;
let racaId;

beforeAll(async () => {
  await request(app).post('/auth/registrar').send({ nome: 'Admin', email: 'admin2@dbz.com', senha: 'admin123' });
  const res = await request(app).post('/auth/login').send({ email: 'admin2@dbz.com', senha: 'admin123' });
  token = res.body.token;

  const raca = await request(app).post('/racas')
    .set('Authorization', `Bearer ${token}`)
    .send({ nome: 'Saiyajin', planeta_origem: 'Planeta Vegeta' });
  racaId = raca.body.id;
});

describe('Personagens - leitura', () => {
  test('GET /personagens - retorna lista com paginação', async () => {
    const res = await request(app).get('/personagens');
    expect(res.status).toBe(200);
    expect(res.body.data).toBeInstanceOf(Array);
    expect(res.body.paginacao).toBeDefined();
  });

  test('GET /personagens/:id inexistente retorna 404', async () => {
    const res = await request(app).get('/personagens/9999');
    expect(res.status).toBe(404);
  });
});

describe('Personagens - CRUD', () => {
  let personagemId;
  const payload = () => ({ nome: 'Goku', raca_id: racaId, nivel_poder: 9000, eh_vilao: false });

  test('POST /personagens sem token retorna 401', async () => {
    const res = await request(app).post('/personagens').send(payload());
    expect(res.status).toBe(401);
  });

  test('POST /personagens - criação com sucesso', async () => {
    const res = await request(app).post('/personagens')
      .set('Authorization', `Bearer ${token}`)
      .send(payload());
    expect(res.status).toBe(201);
    expect(res.body.nome).toBe('Goku');
    expect(res.body.raca_nome).toBe('Saiyajin');
    personagemId = res.body.id;
  });

  test('POST /personagens - sem raca_id', async () => {
    const res = await request(app).post('/personagens')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Vegeta', nivel_poder: 8500 });
    expect(res.status).toBe(400);
  });

  test('POST /personagens - nivel_poder negativo', async () => {
    const res = await request(app).post('/personagens')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Vegeta', raca_id: racaId, nivel_poder: -1 });
    expect(res.status).toBe(400);
  });

  test('POST /personagens - raca inexistente', async () => {
    const res = await request(app).post('/personagens')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Vegeta', raca_id: 9999, nivel_poder: 8500 });
    expect(res.status).toBe(400);
  });

  test('GET /personagens/:id retorna personagem com transformações', async () => {
    const res = await request(app).get(`/personagens/${personagemId}`);
    expect(res.status).toBe(200);
    expect(res.body.transformacoes).toBeInstanceOf(Array);
    expect(res.body.raca_nome).toBe('Saiyajin');
  });

  test('GET /personagens com filtro por nome', async () => {
    const res = await request(app).get('/personagens?nome=Goku');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('GET /personagens com filtro eh_vilao=false', async () => {
    const res = await request(app).get('/personagens?eh_vilao=false');
    expect(res.status).toBe(200);
    res.body.data.forEach(p => expect(p.eh_vilao).toBe(0));
  });

  test('GET /personagens com ordenação por nivel_poder desc', async () => {
    await request(app).post('/personagens').set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Vegeta', raca_id: racaId, nivel_poder: 8500 });
    const res = await request(app).get('/personagens?order_by=nivel_poder&order=desc');
    expect(res.status).toBe(200);
    const poderes = res.body.data.map(p => p.nivel_poder);
    for (let i = 1; i < poderes.length; i++) expect(poderes[i]).toBeLessThanOrEqual(poderes[i - 1]);
  });

  test('PUT /personagens/:id com sucesso', async () => {
    const res = await request(app).put(`/personagens/${personagemId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Goku (Super Saiyajin)', raca_id: racaId, nivel_poder: 450000, eh_vilao: false });
    expect(res.status).toBe(200);
    expect(res.body.nivel_poder).toBe(450000);
  });

  test('PUT /personagens/:id inexistente retorna 404', async () => {
    const res = await request(app).put('/personagens/9999')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Ninguem', raca_id: racaId, nivel_poder: 1 });
    expect(res.status).toBe(404);
  });

  test('DELETE /personagens/:id com sucesso', async () => {
    const novo = await request(app).post('/personagens').set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Yamcha', raca_id: racaId, nivel_poder: 1 });
    const res = await request(app).delete(`/personagens/${novo.body.id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(204);
  });

  test('DELETE /personagens/:id inexistente retorna 404', async () => {
    const res = await request(app).delete('/personagens/9999').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
