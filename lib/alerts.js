// Server only. Tells the shop about a new order by Gmail and WhatsApp. Each one is optional.
import nodemailer from 'nodemailer';
import { findOrder } from './db.js';
import { rs } from './pricing.js';
import { SHOP, SITE_NAME, SITE_URL } from './site.js';

const env = (k) => (process.env[k] || '').trim();
export const emailReady = () => !!(env('GMAIL_USER') && env('GMAIL_APP_PASSWORD'));
export const whatsappReady = () => !!(env('WHATSAPP_TOKEN') && env('WHATSAPP_PHONE_ID'));

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const oneLine = (s, max = 300) => String(s).replace(/\s+/g, ' ').trim().slice(0, max);

const pay = (o) => (o.payment_status === 'paid' ? 'paid online' : o.payment_method === 'store' ? 'collect at store' : 'collect cash on delivery');
const place = (o) => (o.delivery === 'pickup' ? 'Store pickup' : 'Home delivery');

export function orderEmail(o) {
  const cancelled = o.status === 'cancelled';
  const title = cancelled ? 'Paid after it was cancelled' : 'New order';
  const phone = o.phone.replace(/\D/g, '').slice(-10);
  const facts = [
    ['Order', o.order_no],
    ['Customer', o.customer_name],
    ['Phone', o.phone],
    ['Email', o.email],
    [place(o), o.delivery === 'pickup' ? 'Customer collects from the store' : o.address],
    ...(o.gift_wrap ? [['Gift wrap', o.gift_note || 'Yes, no note']] : []),
    ...(cancelled ? [['Do this', 'Refund the customer in PhonePe, or open the order again in the dashboard.']] : []),
  ];
  const link = SITE_URL + '/admin?q=' + o.order_no;
  const cell = 'padding:8px 0;border-bottom:1px solid #F0E3EB;vertical-align:top;';
  return {
    subject: oneLine(`${title}: ${rs(o.total)}, ${pay(o)} (${o.customer_name})`, 150),
    text: [
      `${title}: ${rs(o.total)}, ${pay(o)}`, '',
      ...o.items.map((l) => `${l.qty} x ${l.name} (${rs(l.price)} each)`), '',
      ...facts.map(([k, v]) => `${k}: ${v}`), '',
      `Open the order: ${link}`,
    ].join('\n'),
    html: `<div style="max-width:520px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#2B1326">
<p style="margin:0;color:#C41268;font-weight:bold">${SITE_NAME.replace('&', '&amp;')}</p>
<h1 style="margin:4px 0 2px;font-size:24px">${title}: ${rs(o.total)}</h1>
<p style="margin:0 0 18px">${escape(pay(o)[0].toUpperCase() + pay(o).slice(1))}</p>
<table style="width:100%;border-collapse:collapse">${o.items.map((l) => `<tr><td style="${cell}">${escape(l.name)}</td><td style="${cell}text-align:right;white-space:nowrap">${l.qty} × ${rs(l.price)}</td></tr>`).join('')}</table>
<table style="width:100%;border-collapse:collapse;margin-top:18px">${facts.map(([k, v]) => `<tr><td style="${cell}width:110px;color:#875B7A">${escape(k)}</td><td style="${cell}">${escape(v)}</td></tr>`).join('')}</table>
<p style="margin:24px 0 0"><a href="${link}" style="display:inline-block;padding:12px 22px;border-radius:12px;background:#D3126F;color:#FFFFFF;text-decoration:none">Open order</a>
&nbsp; <a href="tel:+91${phone}" style="color:#C41268">Call customer</a></p></div>`,
  };
}

// Fills the approved "new_order" template (see README). WhatsApp doesn't allow line breaks in these values.
export const orderWhatsapp = (o) => [
  o.order_no + (o.status === 'cancelled' ? ' (paid after it was cancelled)' : ''),
  o.customer_name,
  o.items.map((l) => `${l.qty} x ${l.name}`).join(', '),
  `${rs(o.total)}, ${pay(o)}`,
  place(o),
].map((s) => oneLine(s));

async function sendEmail(o) {
  const user = env('GMAIL_USER');
  // Google shows the app password in groups of four; the spaces aren't part of it.
  const mail = nodemailer.createTransport({
    host: 'smtp.gmail.com', port: 465, secure: true,
    auth: { user, pass: env('GMAIL_APP_PASSWORD').replace(/\s/g, '') },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000,
  });
  await mail.sendMail({ from: { name: SITE_NAME, address: user }, to: env('ALERT_EMAIL') || user, replyTo: { name: oneLine(o.customer_name, 80), address: o.email }, ...orderEmail(o) });
}

async function sendWhatsapp(o) {
  const res = await fetch(`https://graph.facebook.com/v27.0/${encodeURIComponent(env('WHATSAPP_PHONE_ID'))}/messages`, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env('WHATSAPP_TOKEN'), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: (env('WHATSAPP_TO') || '91' + SHOP.phone).replace(/\D/g, ''),
      type: 'template',
      template: {
        name: env('WHATSAPP_TEMPLATE') || 'new_order',
        language: { code: env('WHATSAPP_TEMPLATE_LANG') || 'en' },
        components: [{ type: 'body', parameters: orderWhatsapp(o).map((text) => ({ type: 'text', text })) }],
      },
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (res.ok) return;
  const { error } = await res.json().catch(() => ({}));
  throw Object.assign(new Error(error?.message || 'HTTP ' + res.status), { code: error?.code, status: res.status });
}

const HELP = {
  EAUTH: 'Gmail refused the sign-in. Check GMAIL_USER, and create a new app password.',
  190: 'The WhatsApp token has expired or is wrong. Create a new one in Meta.',
  131030: 'Add your number to the test number’s recipient list in Meta.',
  131042: 'Meta needs a payment method on the WhatsApp account.',
  132000: 'The WhatsApp template must have exactly 5 variables.',
  132001: 'The WhatsApp template isn’t approved yet, or its name or language is different.',
};

// Waits and tries once more, but not when the settings are wrong. A lost reply can't cause a duplicate.
async function attempt(name, send, order) {
  for (let tries = 1; ; tries++) {
    try {
      await send(order);
      return { ok: true };
    } catch (e) {
      const again = tries < 2 && (['ECONNECTION', 'EDNS', 'ENOTFOUND', 'ECONNREFUSED'].includes(e.code) || e.responseCode === 421 || e.status === 429 || e.status >= 500);
      if (!again) {
        console.error(`[alerts] ${name} ${order.order_no}:`, e.code ?? '', e.message);
        return { ok: false, help: HELP[e.code] || 'Couldn’t send. See the Vercel logs for the reason.' };
      }
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
}

async function send(order) {
  const [email, whatsapp] = await Promise.all([
    emailReady() ? attempt('email', sendEmail, order) : null,
    whatsappReady() ? attempt('whatsapp', sendWhatsapp, order) : null,
  ]);
  return { email, whatsapp };
}

// Never throws: a missed alert must not affect the order.
export async function alertShop(orderNo) {
  if (!emailReady() && !whatsappReady()) return;
  try {
    const order = await findOrder(orderNo);
    if (order) await send(order);
  } catch (e) {
    console.error('[alerts]', orderNo, e.message);
  }
}

export const sendTestAlert = () => send({
  order_no: 'KP-TEST', status: 'new', payment_method: 'cod', payment_status: 'pending', delivery: 'home',
  customer_name: 'Test Customer', phone: SHOP.phone, email: SHOP.email, address: 'This is only a test. Nothing to pack.',
  items: [{ name: 'Test Pendant', qty: 1, price: 220 }], gift_wrap: false, total: 220,
});
