// Needs a throwaway Postgres: TEST_DATABASE_URL=postgres://... npm test
import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanEmail, createCode, endCustomerSession, findCustomer, redeemCode } from '../lib/customers.js';
import { closeDb, query } from '../lib/db.js';

const url = process.env.TEST_DATABASE_URL;

test('emails are cleaned and can’t name extra recipients', () => {
  assert.equal(cleanEmail(' Asha@Example.com '), 'asha@example.com');
  for (const bad of ['', 'a', 'a@b', 'a@b.com,c@d.com', 'a@b.com\nBcc: c@d.com', '<a@b.com>', null, {}]) assert.equal(cleanEmail(bad), null);
});

test('sign-in codes work once and are limited', { skip: !url && 'TEST_DATABASE_URL is not set' }, async (t) => {
  process.env.DATABASE_URL = url;
  t.after(closeDb);
  await query('drop table if exists customer_sessions, login_codes, customers');
  const wrong = (code) => String((+code + 1) % 1000000).padStart(6, '0');
  const age = (by) => query('update login_codes set created_at = created_at - $1::interval', [by]);

  // Tables are created on first use, even by simultaneous requests, and only one code goes out.
  const both = await Promise.all([1, 2, 3].map(() => createCode('a@example.com', '1.1.1.1')));
  assert.equal(both.filter((c) => c.code).length, 1);
  assert.equal(both.filter((c) => c.limit === 'wait').length, 2);
  const first = both.find((c) => c.code);
  assert.equal((await query('select code_hash from login_codes')).rows[0].code_hash.includes(first.code), false);

  assert.deepEqual(await redeemCode(first.id, wrong(first.code)), { error: 'wrong' });
  const uses = await Promise.all([1, 2].map(() => redeemCode(first.id, first.code)));
  const { token, user } = uses.find((u) => u.token);
  assert.equal(uses.filter((u) => u.token).length, 1);
  assert.equal(user.email, 'a@example.com');
  assert.equal((await findCustomer(token)).email, 'a@example.com');
  assert.equal(await findCustomer('made-up'), null);
  await endCustomerSession(token);
  assert.equal(await findCustomer(token), null);

  // Five wrong tries end a code, even if the right one follows.
  const guess = await createCode('b@example.com', '2.2.2.2');
  for (let i = 1; i <= 5; i++) assert.equal((await redeemCode(guess.id, wrong(guess.code))).error, i < 5 ? 'wrong' : 'expired');
  assert.equal((await redeemCode(guess.id, guess.code)).error, 'expired');

  const late = await createCode('c@example.com', '3.3.3.3');
  await age('11 minutes');
  assert.equal((await redeemCode(late.id, late.code)).error, 'expired');

  await query('delete from login_codes');
  for (let i = 0; i < 5; i++) {
    assert.ok((await createCode('d@example.com', '4.4.4.' + i)).code);
    await age('2 minutes');
  }
  assert.deepEqual(await createCode('d@example.com', '4.4.4.9'), { limit: 'many' });
  await query("insert into login_codes (id, email, ip, code_hash) select gen_random_uuid(), 'n' || n, '5.5.5.5', '' from generate_series(1, 30) n");
  assert.deepEqual(await createCode('e@example.com', '5.5.5.5'), { limit: 'many' });
  await query("insert into login_codes (id, email, ip, code_hash) select gen_random_uuid(), 'm' || n, 'x' || n, '' from generate_series(1, 300) n");
  assert.deepEqual(await createCode('f@example.com', '6.6.6.6'), { limit: 'busy' });
});
