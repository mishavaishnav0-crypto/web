// Server only. Customers sign in with a one-time code sent to their email. There are no passwords.
import { createHash, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { query, transaction } from './db.js';

export const CODE_MINUTES = 10;
export const RESEND_SECONDS = 60;
export const SESSION_SECONDS = 60 * 24 * 3600;
const TRIES = 5;
const PER_EMAIL_HOUR = 5;
// Many phones can share one address on Indian mobile networks.
const PER_IP_HOUR = 30;
// Gmail stops at about 500 emails a day. The rest is left for order alerts.
const PER_DAY = 300;

const TABLES = `
create table if not exists customers (
  email       text primary key,
  name        text not null default '',
  phone       text not null default '',
  created_at  timestamptz not null default now()
);
create table if not exists login_codes (
  id          uuid primary key,
  email       text not null,
  ip          text not null,
  code_hash   text not null,
  attempts    integer not null default 0,
  used        boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists login_codes_created_at on login_codes (created_at);
create table if not exists customer_sessions (
  token_hash  text primary key,
  email       text not null references customers (email) on delete cascade,
  expires_at  timestamptz not null
);
alter table customers enable row level security;
alter table login_codes enable row level security;
alter table customer_sessions enable row level security;`;

const LOCK = "select pg_advisory_xact_lock(hashtext('kpop_login'))";
const hash = (s) => createHash('sha256').update(s).digest('hex');

// Adds the tables on first use, so there is nothing to run by hand.
let made = null;
const tables = () => (made ??= transaction(async (q) => {
  const { rows } = await q("select to_regclass('customer_sessions') is not null as done");
  if (rows[0].done) return;
  await q(LOCK);
  await q(TABLES);
}).catch((e) => {
  made = null;
  throw e;
}));

export function cleanEmail(v) {
  const email = typeof v === 'string' ? v.trim().toLowerCase() : '';
  return email.length <= 254 && /^[^\s@,;:<>()"\\]+@[^\s@,;:<>()"\\]+\.[^\s@,;:<>()"\\]+$/.test(email) ? email : null;
}

// Returns { id, code }, or { limit } with 'wait', 'many' or 'busy'.
export async function createCode(email, ip) {
  await tables();
  return transaction(async (q) => {
    // One at a time, so simultaneous requests can't slip past the limits.
    await q(LOCK);
    await q("delete from login_codes where created_at < now() - interval '1 day'");
    await q('delete from customer_sessions where expires_at < now()');
    const { rows } = await q(
      `select count(*) filter (where email = $1 and created_at > now() - make_interval(secs => $3))::int as recent,
         count(*) filter (where email = $1 and created_at > now() - interval '1 hour')::int as by_email,
         count(*) filter (where ip = $2 and created_at > now() - interval '1 hour')::int as by_ip,
         count(*)::int as today
       from login_codes`,
      [email, ip, RESEND_SECONDS],
    );
    const n = rows[0];
    if (n.recent) return { limit: 'wait' };
    if (n.by_email >= PER_EMAIL_HOUR || n.by_ip >= PER_IP_HOUR) return { limit: 'many' };
    if (n.today >= PER_DAY) return { limit: 'busy' };
    const id = randomUUID();
    const code = String(randomInt(1000000)).padStart(6, '0');
    await q('insert into login_codes (id, email, ip, code_hash) values ($1, $2, $3, $4)', [id, email, ip, hash(id + code)]);
    return { id, code };
  });
}

// The email never left, so it shouldn't count against the customer.
export const dropCode = (id) => query('delete from login_codes where id = $1', [id]);

// Returns { token, user }, or { error } with 'expired' or 'wrong'.
export async function redeemCode(id, code) {
  await tables();
  const { rows } = await query(
    `update login_codes set attempts = attempts + 1
     where id = $1 and not used and attempts < $2 and created_at > now() - make_interval(mins => $3)
     returning email, code_hash, attempts`,
    [id, TRIES, CODE_MINUTES],
  );
  if (!rows[0]) return { error: 'expired' };
  const { email, code_hash, attempts } = rows[0];
  if (!timingSafeEqual(Buffer.from(hash(id + code)), Buffer.from(code_hash))) return { error: attempts < TRIES ? 'wrong' : 'expired' };
  return transaction(async (q) => {
    if (!(await q('update login_codes set used = true where id = $1 and not used', [id])).rowCount) return { error: 'expired' };
    await q('insert into customers (email) values ($1) on conflict do nothing', [email]);
    const token = randomBytes(32).toString('base64url');
    await q('insert into customer_sessions (token_hash, email, expires_at) values ($1, $2, now() + make_interval(secs => $3))', [hash(token), email, SESSION_SECONDS]);
    return { token, user: (await q('select email, name, phone from customers where email = $1', [email])).rows[0] };
  });
}

export async function findCustomer(token) {
  if (!token) return null;
  await tables();
  const { rows } = await query('select c.email, c.name, c.phone from customer_sessions s join customers c using (email) where s.token_hash = $1 and s.expires_at > now()', [hash(token)]);
  return rows[0] || null;
}

export async function endCustomerSession(token) {
  if (!token) return;
  await tables();
  await query('delete from customer_sessions where token_hash = $1', [hash(token)]);
}

export async function saveCustomer(email, { name, phone }) {
  const { rows } = await query('update customers set name = $2, phone = $3 where email = $1 returning email, name, phone', [email, name, phone]);
  return rows[0];
}
