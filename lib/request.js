import { randomBytes } from 'node:crypto';

export const fail = (status, error) => Response.json({ error }, { status });

export const newOrderNo = () => 'KP-' + randomBytes(6).toString('hex').toUpperCase();

// Browsers always send Origin with these requests. Returns it only when it is our own site.
export function ownOrigin(req) {
  const origin = req.headers.get('origin');
  return origin && URL.canParse(origin) && new URL(origin).host === req.headers.get('host') ? origin : null;
}
