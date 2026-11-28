// Data integrity: the content files are edited by hand, so check what a typo could break.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAQ } from '../../src/data/faq.js';
import { homeFaqIds, plans, reviews, pains, steps } from '../../src/data/content.js';
import { business, whatsappUrl } from '../../src/data/site.js';

const ids = new Set(FAQ.map((f) => f.id));

test('every FAQ id is unique', () => assert.equal(ids.size, FAQ.length));
test('every FAQ entry has question, answer and keywords', () => {
  for (const f of FAQ) {
    assert.ok(f.q?.trim().endsWith('?') || f.q?.trim().length > 3, `question of ${f.id}`);
    assert.ok(f.a?.trim().length > 10, `answer of ${f.id}`);
    assert.equal(typeof f.k, 'string', `keywords of ${f.id}`);
    assert.ok(Array.isArray(f.r), `related of ${f.id}`);
  }
});
test('related questions point to existing ids', () => {
  for (const f of FAQ) for (const r of f.r) assert.ok(ids.has(r), `${f.id} -> ${r}`);
});
test('home FAQ ids exist', () => { for (const id of homeFaqIds) assert.ok(ids.has(id), id); });
test('no FAQ answer mentions Saturday as open', () => {
  for (const f of FAQ) assert.doesNotMatch(f.a, /atendemos (los )?s[aá]bados/i, f.id);
});
test('plans have a price that matches the amount', () => {
  for (const p of plans) assert.equal(p.price.replace(/\D/g, ''), String(p.amount), p.name);
});
test('there are reviews, pains and four study steps', () => {
  assert.ok(reviews.length >= 7);
  assert.equal(pains.length, 5);
  assert.equal(steps.length, 4);
});
test('WhatsApp links use the business number and encode the message', () => {
  const url = whatsappUrl('Hola & chau');
  assert.ok(url.startsWith(`https://wa.me/${business.whatsappNumber}?text=`));
  assert.ok(url.includes('Hola%20%26%20chau'));
});
