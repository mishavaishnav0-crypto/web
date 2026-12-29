import { currentCustomer } from '@/lib/customer-session';
import { saveCustomer } from '@/lib/customers';
import { dbReady } from '@/lib/db';
import { fail, ownOrigin } from '@/lib/request';

const reply = (user) => Response.json({ user }, { headers: { 'Cache-Control': 'no-store' } });

export async function GET() {
  try {
    return reply(dbReady() ? await currentCustomer() : null);
  } catch (e) {
    console.error('[account] load:', e.message);
    return fail(502, 'We couldn’t load your account.');
  }
}

// Saves the name and phone. The email is how the customer signs in, so it can't be changed here.
export async function PUT(req) {
  if (!ownOrigin(req)) return fail(403, 'Request not allowed.');
  const body = await req.json().catch(() => null);
  const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
  const name = text(body?.name, 80);
  const phone = text(body?.phone, 20);
  if (name.length < 2) return fail(400, 'Please add your name.');
  if (phone && !/^\+?[\d ()-]+$/.test(phone) || phone && phone.replace(/\D/g, '').length < 10) return fail(400, 'Please check your mobile number.');
  try {
    const user = dbReady() ? await currentCustomer() : null;
    return user ? reply(await saveCustomer(user.email, { name, phone })) : fail(401, 'Please sign in again.');
  } catch (e) {
    console.error('[account] save:', e.message);
    return fail(502, 'We couldn’t save your details. Please try again.');
  }
}
