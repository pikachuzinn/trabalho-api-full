require('./setup');
const request = require('supertest');
const app = require('../src/app');

let token;
let personagemId;

beforeAll(async () => {
  await request(app).post('/auth/registrar').send({ nome: 'Admin', email: 'admin3@dbz.com', senha: 'admin123' });
  const res = await request(app).post('/auth/login').send({ email: 'admin3@dbz.com', senha: 'admin123' });
  token = res.body.token;

  const raca = await request(app).post('/racas')
    .set('Authorization', `Bearer ${token}`)
    .send({ nome: 'Saiyajin', planeta_origem: 'Planeta Vegeta' });

  const personagem = await request(app).post('/personagens')
    .set('Authorization', `Bearer ${token}`)
    .send({ nome: 'Goku', raca_id: raca.body.id, nivel_poder: 9000 });
  personagemId = personagem.body.id;
});

describe('Transformações - leitura', () => {
  test('GET /transformacoes - retorna lista com paginação', async () => {
    const res = await request(app).get('/transformacoes');
    expect(res.status).toBe(200);
    expect(res.body.data).toBeInstanceOf(Array);
  });

  test('GET /transformacoes/:id inexistente retorna 404', async () => {
    const res = await request(app).get('/transformacoes/9999');
    expect(res.status).toBe(404);
  });
});

describe('Transformações - CRUD', () => {
  let transId;
  const payload = () => ({ personagem_id: personagemId, nome: 'Super Saiyajin', multiplicador_poder: 50, descricao: 'Cabelos dourados' });

  test('POST /transformacoes sem token retorna 401', async () => {
    const res = await request(app).post('/transformacoes').send(payload());
    expect(res.status).toBe(401);
  });

  test('POST /transformacoes - criação com sucesso', async () => {
    const res = await request(app).post('/transformacoes')
      .set('Authorization', `Bearer ${token}`)
      .send(payload());
    expect(res.status).toBe(201);
    expect(res.body.nome).toBe('Super Saiyajin');
    expect(res.body.personagem_nome).toBe('Goku');
    transId = res.body.id;
  });

  test('POST /transformacoes - multiplicador_poder negativo', async () => {
    const res = await request(app).post('/transformacoes')
      .set('Authorization', `Bearer ${token}`)
      .send({ personagem_id: personagemId, nome: 'SSJ', multiplicador_poder: -5 });
    expect(res.status).toBe(400);
  });

  test('POST /transformacoes - personagem inexistente', async () => {
    const res = await request(app).post('/transformacoes')
      .set('Authorization', `Bearer ${token}`)
      .send({ personagem_id: 9999, nome: 'SSJ', multiplicador_poder: 50 });
    expect(res.status).toBe(400);
  });

  test('GET /transformacoes/:id com dados relacionados', async () => {
    const res = await request(app).get(`/transformacoes/${transId}`);
    expect(res.status).toBe(200);
    expect(res.body.personagem_nome).toBe('Goku');
    expect(res.body.raca_nome).toBe('Saiyajin');
  });

  test('GET /transformacoes filtro por personagem_id', async () => {
    const res = await request(app).get(`/transformacoes?personagem_id=${personagemId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('GET /transformacoes com filtro multiplicador_min', async () => {
    const res = await request(app).get('/transformacoes?multiplicador_min=50');
    expect(res.status).toBe(200);
    res.body.data.forEach(t => expect(t.multiplicador_poder).toBeGreaterThanOrEqual(50));
  });

  test('PUT /transformacoes/:id com sucesso', async () => {
    const res = await request(app).put(`/transformacoes/${transId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ personagem_id: personagemId, nome: 'Super Saiyajin God', multiplicador_poder: 2000 });
    expect(res.status).toBe(200);
    expect(res.body.multiplicador_poder).toBe(2000);
  });

  test('PUT /transformacoes/:id inexistente retorna 404', async () => {
    const res = await request(app).put('/transformacoes/9999')
      .set('Authorization', `Bearer ${token}`)
      .send({ personagem_id: personagemId, nome: 'SSJ', multiplicador_poder: 50 });
    expect(res.status).toBe(404);
  });

  test('DELETE /transformacoes/:id com sucesso', async () => {
    const nova = await request(app).post('/transformacoes').set('Authorization', `Bearer ${token}`)
      .send({ personagem_id: personagemId, nome: 'Ozaru', multiplicador_poder: 10 });
    const res = await request(app).delete(`/transformacoes/${nova.body.id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(204);
  });

  test('DELETE /transformacoes/:id inexistente retorna 404', async () => {
    const res = await request(app).delete('/transformacoes/9999').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
