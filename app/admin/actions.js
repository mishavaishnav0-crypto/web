'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { checkPassword } from '@/lib/admin';
import { sendTestAlert } from '@/lib/alerts';
import { setOrderStatus } from '@/lib/db';
import { syncPayment } from '@/lib/payments';
import { endSession, signedIn, startSession } from './session';

export async function signIn(_prev, form) {
  // Slows down guessing.
  await new Promise((r) => setTimeout(r, 700));
  if (!checkPassword(form.get('password'))) return { error: 'That password isn’t right.' };
  await startSession();
  redirect('/admin');
}

export async function signOut() {
  await endSession();
  redirect('/admin');
}

// Actions can be called directly, so each one checks the session itself.
async function run(work, message) {
  if (!(await signedIn())) redirect('/admin');
  let result;
  try {
    result = await work();
  } catch (e) {
    console.error('[admin]', e.message);
    return { error: message };
  }
  revalidatePath('/admin');
  return result;
}

export async function changeStatus(_prev, form) {
  return run(async () => {
    const ok = await setOrderStatus(String(form.get('order')), String(form.get('status')));
    return ok ? {} : { error: 'This order can’t be changed to that. Refresh and check whether it has been paid.' };
  }, 'Couldn’t save. Please try again.');
}

export async function checkPayment(_prev, form) {
  return run(async () => {
    const result = await syncPayment(String(form.get('order')));
    if (!result) return { note: 'PhonePe has no payment for this order.' };
    return { note: { COMPLETED: 'Paid. This order is ready to pack.', FAILED: 'The payment failed.', PENDING: 'Not paid yet.' }[result.state] };
  }, 'Couldn’t reach PhonePe. Please try again.');
}

export async function testAlerts() {
  return run(sendTestAlert, 'Couldn’t send. Please try again.');
}
