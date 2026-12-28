// Sign-in for /admin. Server only: one shop password, set as ADMIN_PASSWORD.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const MIN_LENGTH = 12;
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

const password = () => process.env.ADMIN_PASSWORD || '';
// A short password could be guessed, so the dashboard stays closed until it is long enough.
export const adminReady = () => password().length >= MIN_LENGTH;

const same = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
const sign = (expires) => createHmac('sha256', password()).update('kpop-admin:' + expires).digest('base64url');

export const checkPassword = (typed) => adminReady() && typeof typed === 'string' && same(typed, password());

// Signed with the password, so changing the password signs everyone out.
export function newSession(now = Date.now()) {
  const expires = Math.floor(now / 1000) + SESSION_SECONDS;
  return expires + '.' + sign(expires);
}

export function validSession(value, now = Date.now()) {
  const m = /^(\d{1,12})\.([\w-]+)$/.exec(value || '');
  return !!m && adminReady() && Number(m[1]) > now / 1000 && same(m[2], sign(m[1]));
}
