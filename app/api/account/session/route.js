import { clearSession, sessionToken, setSession } from '@/lib/customer-session';
import { endCustomerSession, redeemCode } from '@/lib/customers';
import { dbReady } from '@/lib/db';
import { fail, ownOrigin } from '@/lib/request';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

// Signs in with the emailed code.
export async function POST(req) {
  if (!dbReady()) return fail(503, 'Sign-in isn’t available right now.');
  if (!ownOrigin(req)) return fail(403, 'Request not allowed.');
  const body = await req.json().catch(() => null);
  if (!UUID.test(body?.id) || !/^\d{6}$/.test(body?.code)) return fail(400, 'Enter the 6-digit code.');
  try {
    const result = await redeemCode(body.id, body.code);
    if (result.error === 'wrong') return fail(400, 'That code isn’t right. Please check it.');
    if (result.error) return fail(410, 'That code no longer works. Please ask for a new one.');
    await setSession(result.token);
    return Response.json({ user: result.user });
  } catch (e) {
    console.error('[account] sign in:', e.message);
    return fail(502, 'We couldn’t sign you in. Please try again.');
  }
}

export async function DELETE(req) {
  if (!ownOrigin(req)) return fail(403, 'Request not allowed.');
  try {
    if (dbReady()) await endCustomerSession(await sessionToken());
  } catch (e) {
    console.error('[account] sign out:', e.message);
    return fail(502, 'We couldn’t sign you out. Please try again.');
  }
  await clearSession();
  return Response.json({});
}
