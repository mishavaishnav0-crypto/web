// Server only. Sends email from the shop's Gmail account.
import nodemailer from 'nodemailer';
import { SITE_NAME } from './site.js';

const env = (k) => (process.env[k] || '').trim();
export const emailReady = () => !!(env('GMAIL_USER') && env('GMAIL_APP_PASSWORD'));
export const shopInbox = () => env('ALERT_EMAIL') || env('GMAIL_USER');

export async function sendMail(message) {
  const user = env('GMAIL_USER');
  // Google shows the app password in groups of four; the spaces aren't part of it.
  const mail = nodemailer.createTransport({
    host: 'smtp.gmail.com', port: 465, secure: true,
    auth: { user, pass: env('GMAIL_APP_PASSWORD').replace(/\s/g, '') },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000,
  });
  await mail.sendMail({ from: { name: SITE_NAME, address: user }, ...message });
}
