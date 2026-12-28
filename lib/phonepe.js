// PhonePe Standard Checkout v2. Server only: never import this from a client component.
const HOSTS = {
  sandbox: { auth: 'https://api-preprod.phonepe.com/apis/pg-sandbox', pg: 'https://api-preprod.phonepe.com/apis/pg-sandbox' },
  production: { auth: 'https://api.phonepe.com/apis/identity-manager', pg: 'https://api.phonepe.com/apis/pg' },
};

function config() {
  const { PHONEPE_CLIENT_ID: id, PHONEPE_CLIENT_SECRET: secret, PHONEPE_CLIENT_VERSION: version, PHONEPE_ENV: env } = process.env;
  if (!id || !secret || !version || !Object.hasOwn(HOSTS, env ?? '')) return null;
  return { id, secret, version, ...HOSTS[env] };
}

export const phonepeReady = () => config() !== null;

let token = null;

async function accessToken(c) {
  if (token && token.expires > Date.now() / 1000 + 60) return token.value;
  const res = await fetch(c.auth + '/v1/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: c.id, client_version: c.version, client_secret: c.secret, grant_type: 'client_credentials' }),
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error(`PhonePe sign-in failed (${res.status} ${data.code || ''})`);
  token = { value: data.access_token, expires: data.expires_at || 0 };
  return token.value;
}

async function call(path, init = {}) {
  const c = config();
  if (!c) throw new Error('PhonePe is not configured');
  const res = await fetch(c.pg + path, {
    ...init,
    headers: { 'Content-Type': 'application/json', Authorization: 'O-Bearer ' + (await accessToken(c)) },
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  if (res.status === 401) token = null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(`PhonePe request failed (${res.status} ${data.code || ''})`), { code: data.code });
  return data;
}

export async function createPayment({ orderId, rupees, redirectUrl, metaInfo }) {
  const data = await call('/checkout/v2/pay', {
    method: 'POST',
    body: JSON.stringify({
      merchantOrderId: orderId,
      amount: Math.round(rupees * 100),
      expireAfter: 1200,
      metaInfo,
      paymentFlow: { type: 'PG_CHECKOUT', merchantUrls: { redirectUrl } },
    }),
  });
  if (!data.redirectUrl) throw new Error('PhonePe did not return a payment page');
  return data.redirectUrl;
}

export async function paymentStatus(orderId) {
  const data = await call(`/checkout/v2/order/${encodeURIComponent(orderId)}/status?details=false`);
  const state = ['COMPLETED', 'FAILED'].includes(data.state) ? data.state : 'PENDING';
  return { state, rupees: data.amount / 100, mode: data.paymentDetails?.[0]?.paymentMode || null };
}
