import assert from 'node:assert/strict';
import test from 'node:test';
import { SESSION_SECONDS, adminReady, checkPassword, newSession, validSession } from '../lib/admin.js';

test('the dashboard needs a long password and a valid, unexpired session', () => {
  delete process.env.ADMIN_PASSWORD;
  assert.equal(adminReady(), false);
  assert.equal(checkPassword(''), false);
  process.env.ADMIN_PASSWORD = 'too-short';
  assert.equal(checkPassword('too-short'), false);

  process.env.ADMIN_PASSWORD = 'test-only-long-value';
  assert.equal(checkPassword('test-only-long-value'), true);
  for (const bad of ['test-only-long-valuE', '', null, undefined]) assert.equal(checkPassword(bad), false);

  const session = newSession();
  assert.equal(validSession(session), true);
  assert.equal(validSession(session, Date.now() + (SESSION_SECONDS + 1) * 1000), false);
  const [expires, mac] = session.split('.');
  for (const bad of [undefined, '', expires, `${Number(expires) + 1}.${mac}`, `${expires}.x`]) assert.equal(validSession(bad), false);

  process.env.ADMIN_PASSWORD = 'a-different-long-value';
  assert.equal(validSession(session), false);
});
