// Stepbot search: the questions people really ask must reach the right answer,
// and questions it cannot answer must fall back to WhatsApp.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAQ } from '../../src/data/faq.js';
import { createSearch, THRESHOLD } from '../../src/scripts/stepbot/search.js';

const search = createSearch(FAQ);
const best = (q) => { const r = search(q)[0]; return r && r.s >= THRESHOLD ? r.f.id : null; };

const CASES = {
  'cuanto sale el estudio': 'precio-estudio',
  'desde que edad atienden chicos': 'chicos-edad',
  'cuanto tardan las plantillas': 'demora',
  'obra social osde': 'obra-social',
  'hacen envios': 'envios',
  'atienden sabados': 'dias',
  'pueden venir a mi casa': 'domicilio',
  'atienden a domicilio': 'domicilio',
  'botines de futbol': 'futbol',
  'donde estan': 'donde',
  'kuanto sale el estudio': 'precio-estudio', // typo
};

for (const [q, id] of Object.entries(CASES)) {
  test(`"${q}" answers ${id}`, () => assert.equal(best(q), id));
}

test('questions outside the FAQ go to WhatsApp', () => {
  for (const q of ['que colectivo me deja', 'venden zapatillas nike']) assert.equal(best(q), null, q);
});

test('empty or stopword-only input returns no result', () => {
  assert.deepEqual(search(''), []);
  assert.deepEqual(search('hola que'), []);
});
