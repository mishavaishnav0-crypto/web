import { CODE_MINUTES, cleanEmail, createCode, dropCode } from '@/lib/customers';
import { dbReady } from '@/lib/db';
import { emailReady, sendMail } from '@/lib/mail';
import { fail, ownOrigin } from '@/lib/request';
import { SITE_NAME } from '@/lib/site';

const LIMITS = {
  wait: 'We just sent you a code. Please wait a minute before asking for another.',
  many: 'Too many codes requested. Please try again in an hour.',
  busy: 'We can’t send more codes today. You can still order as a guest.',
};

// Emails a sign-in code. New and returning customers get the same answer.
export async function POST(req) {
  if (!dbReady() || !emailReady()) return fail(503, 'Sign-in isn’t available right now. You can still order as a guest.');
  if (!ownOrigin(req)) return fail(403, 'Request not allowed.');
  const email = cleanEmail((await req.json().catch(() => null))?.email);
  if (!email) return fail(400, 'Please check your email address.');
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim().slice(0, 60);
  let made;
  try {
    made = await createCode(email, ip);
    if (made.limit) return fail(429, LIMITS[made.limit]);
    await sendMail({
      to: { name: '', address: email },
      subject: `${made.code} is your ${SITE_NAME} sign-in code`,
      text: `Your sign-in code is ${made.code}\n\nIt works for ${CODE_MINUTES} minutes. Never share it; we will never ask you for it.\n\nDidn’t ask for this? You can ignore this email.`,
      html: `<div style="max-width:440px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#2B1326">
<p style="margin:0;color:#C41268;font-weight:bold">K-POP &amp; Trendy</p>
<p style="margin:14px 0 6px">Your sign-in code is</p>
<p style="margin:0;padding:16px;border-radius:12px;background:#FBF1F5;font-size:32px;font-weight:bold;letter-spacing:8px;text-align:center">${made.code}</p>
<p style="margin:16px 0 0">It works for ${CODE_MINUTES} minutes. Never share it; we will never ask you for it.</p>
<p style="margin:10px 0 0;color:#875B7A">Didn’t ask for this? You can ignore this email.</p></div>`,
    });
    return Response.json({ id: made.id });
  } catch (e) {
    console.error('[account] code:', e.code ?? '', e.message);
    if (made?.id) await dropCode(made.id).catch(() => {});
    return fail(502, 'We couldn’t send your code. Please try again, or order as a guest.');
  }
}
