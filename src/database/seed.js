const db = require('./db');

function seed() {
  const existingRacas = db.prepare('SELECT COUNT(*) as count FROM racas').get();
  if (existingRacas.count > 0) {
    console.log('Banco já populado. Pulando seed.');
    return;
  }

  const insertRaca = db.prepare(`
    INSERT INTO racas (nome, planeta_origem, descricao) VALUES (?, ?, ?)
  `);

  const insertPersonagem = db.prepare(`
    INSERT INTO personagens (nome, raca_id, nivel_poder, eh_vilao, descricao) VALUES (?, ?, ?, ?, ?)
  `);

  const insertTransformacao = db.prepare(`
    INSERT INTO transformacoes (personagem_id, nome, multiplicador_poder, descricao) VALUES (?, ?, ?, ?)
  `);

  const seedAll = db.transaction(() => {
    // Raças
    const r1 = insertRaca.run('Saiyajin', 'Planeta Vegeta', 'Guerreiros de elite com rabo de macaco, capazes de se transformar');
    const r2 = insertRaca.run('Namekuseijin', 'Namekusei', 'Seres verdes com antenas, podem regenerar membros');
    const r3 = insertRaca.run('Arcosiano', 'Desconhecido', 'Raça de Freeza, mutantes com formas múltiplas');
    const r4 = insertRaca.run('Humano', 'Terra', 'Humanos da Terra, sem Ki natural mas com treinamento elevado');
    const r5 = insertRaca.run('Androide', 'Terra', 'Seres artificiais criados pelo Dr. Gero');
    const r6 = insertRaca.run('Majin', 'Desconhecido', 'Criaturas mágicas criadas por Bibidi');

    // Personagens
    const p1 = insertPersonagem.run('Goku', r1.lastInsertRowid, 9000000, 0, 'Lendário Super Saiyajin, protetor da Terra');
    const p2 = insertPersonagem.run('Vegeta', r1.lastInsertRowid, 8500000, 0, 'Príncipe dos Saiyajins, rival de Goku');
    const p3 = insertPersonagem.run('Gohan', r1.lastInsertRowid, 8000000, 0, 'Filho de Goku, poder oculto imenso');
    const p4 = insertPersonagem.run('Trunks do Futuro', r1.lastInsertRowid, 5000000, 0, 'Filho de Vegeta do futuro alternativo');
    const p5 = insertPersonagem.run('Goten', r1.lastInsertRowid, 4000000, 0, 'Filho mais novo de Goku');
    const p6 = insertPersonagem.run('Piccolo', r2.lastInsertRowid, 3000000, 0, 'Namekuseijin, mentor de Gohan');
    const p7 = insertPersonagem.run('Nail', r2.lastInsertRowid, 1000000, 0, 'Guerreiro mais forte de Namekusei');
    const p8 = insertPersonagem.run('Freeza', r3.lastInsertRowid, 12000000, 1, 'Imperador do Universo, maior vilão da saga Namekusei');
    const p9 = insertPersonagem.run('Cooler', r3.lastInsertRowid, 10000000, 1, 'Irmão de Freeza, ainda mais poderoso');
    const p10 = insertPersonagem.run('Kuririn', r4.lastInsertRowid, 180000, 0, 'Melhor amigo de Goku, guerreiro humano mais forte');
    const p11 = insertPersonagem.run('Yamcha', r4.lastInsertRowid, 40000, 0, 'Antigo bandido do deserto, guerreiro Z');
    const p12 = insertPersonagem.run('Tenshinhan', r4.lastInsertRowid, 250000, 0, 'Guerreiro com terceiro olho, praticante de Tri-Beam');
    const p13 = insertPersonagem.run('Android 17', r5.lastInsertRowid, 3200000, 0, 'Androide criado pelo Dr. Gero, guardião da floresta');
    const p14 = insertPersonagem.run('Android 18', r5.lastInsertRowid, 3200000, 0, 'Androide, esposa de Kuririn');
    const p15 = insertPersonagem.run('Cell', r5.lastInsertRowid, 9500000, 1, 'Androide biológico perfeito criado pelo Dr. Gero');
    const p16 = insertPersonagem.run('Majin Boo (Gordo)', r6.lastInsertRowid, 11000000, 1, 'Forma gentil de Majin Boo');
    const p17 = insertPersonagem.run('Majin Boo (Magro)', r6.lastInsertRowid, 14000000, 1, 'Forma pura e maligna de Majin Boo');

    // Transformações
    insertTransformacao.run(p1.lastInsertRowid, 'Super Saiyajin', 50, 'Cabelos dourados, poder multiplicado por 50');
    insertTransformacao.run(p1.lastInsertRowid, 'Super Saiyajin 2', 100, 'SSJ com descargas elétricas, poder dobrado do SSJ');
    insertTransformacao.run(p1.lastInsertRowid, 'Super Saiyajin 3', 400, 'Cabelos longos dourados, sobrancelhas desaparecidas');
    insertTransformacao.run(p1.lastInsertRowid, 'Super Saiyajin God', 2000, 'Cabelos vermelhos, poder divino dos deuses');
    insertTransformacao.run(p1.lastInsertRowid, 'Super Saiyajin Blue', 5000, 'Combinação de SSJ God com SSJ, cabelos azuis');
    insertTransformacao.run(p2.lastInsertRowid, 'Super Saiyajin', 50, 'Primeira transformação de Vegeta alcançada com raiva');
    insertTransformacao.run(p2.lastInsertRowid, 'Super Saiyajin 2', 100, 'Transformação durante batalha contra Cell');
    insertTransformacao.run(p2.lastInsertRowid, 'Super Saiyajin Blue', 5000, 'Transformação divina de Vegeta');
    insertTransformacao.run(p2.lastInsertRowid, 'Ultra Ego', 8000, 'Poder do Orgulho do Destruidor');
    insertTransformacao.run(p3.lastInsertRowid, 'Super Saiyajin', 50, 'Ativada durante batalha contra Cell');
    insertTransformacao.run(p3.lastInsertRowid, 'Super Saiyajin 2', 100, 'Forma usada para derrotar Cell');
    insertTransformacao.run(p3.lastInsertRowid, 'Mística (Gohan Definitivo)', 3000, 'Poder máximo liberado pelo Velho Kaiou-shin');
    insertTransformacao.run(p6.lastInsertRowid, 'Forma Gigante', 3, 'Forma Namekuseijin gigante');
    insertTransformacao.run(p8.lastInsertRowid, 'Forma Final', 4, 'Forma verdadeira de Freeza, pequena e frágil');
    insertTransformacao.run(p8.lastInsertRowid, 'Freeza Dourado', 500, 'Forma de treinamento, poder máximo de Freeza');
    insertTransformacao.run(p15.lastInsertRowid, 'Cell Perfeito', 10, 'Forma após absorver Android 17 e 18');
    insertTransformacao.run(p16.lastInsertRowid, 'Super Boo', 2, 'Forma após absorção de humanos');
    insertTransformacao.run(p16.lastInsertRowid, 'Boo Gohan absorvido', 5, 'Após absorver Gohan Definitivo');
    insertTransformacao.run(p4.lastInsertRowid, 'Super Saiyajin', 50, 'Alcançada no futuro distópico');
    insertTransformacao.run(p13.lastInsertRowid, 'Super 17', 100, 'Fusão de Android 17 com Hell Fighter 17');
  });

  seedAll();
  console.log('Banco populado com sucesso!');
}

seed();
