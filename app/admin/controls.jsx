'use client';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useId, useState } from 'react';
import { changeStatus, checkPayment, signIn, testAlerts } from './actions';
import css from './admin.module.css';

export function SignInForm() {
  const [state, action, busy] = useActionState(signIn, {});
  const [show, setShow] = useState(false);
  return (
    <form action={action} className={css.signinForm}>
      <label htmlFor="password">Admin password</label>
      <div className={css.password}>
        <input id="password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" aria-invalid={!!state.error} aria-describedby="signin-error" required autoFocus />
        <button type="button" onClick={() => setShow(!show)} aria-pressed={show}>{show ? 'Hide' : 'Show'}</button>
      </div>
      <p id="signin-error" role="alert" className={css.error}>{!busy && state.error}</p>
      <button className={css.primary} disabled={busy}>{busy ? 'Checking…' : 'Open dashboard'}</button>
    </form>
  );
}

const LABELS = { new: 'New', packed: 'Packed', shipped: 'Shipped', completed: 'Completed', cancelled: 'Cancelled' };

// The one thing to do next with an order.
export function QuickAction({ order, next, canCheck }) {
  const [state, action, busy] = useActionState(next ? changeStatus : checkPayment, {});
  if (!next && !canCheck) return null;
  return (
    <form action={action} className={css.quick}>
      <input type="hidden" name="order" value={order} />
      {next
        ? <button className={css.primary} name="status" value={next[0]} disabled={busy}>{busy ? 'Saving…' : next[1]}</button>
        : <button disabled={busy}>{busy ? 'Checking…' : 'Check payment'}</button>}
      <span role="status" className={state.error ? css.error : css.note}>{state.error || state.note}</span>
    </form>
  );
}

export function StatusForm({ order, status, choices }) {
  const [state, action, busy] = useActionState(changeStatus, {});
  return (
    <form action={action} className={css.change}>
      <input type="hidden" name="order" value={order} />
      <select key={status} name="status" defaultValue="" required aria-label={'Change status of ' + order}>
        <option value="" disabled>Change status…</option>
        {choices.map((c) => <option key={c} value={c}>{LABELS[c]}</option>)}
      </select>
      <button disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      <span role="status" className={css.error}>{state.error}</span>
    </form>
  );
}

export function OrderRow({ head, action, label, children }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <article className={css.order}>
      <div className={css.row}>
        {head}
        <div className={css.rowEnd}>
          {action}
          <button type="button" className={css.toggle} aria-expanded={open} aria-controls={id} aria-label={(open ? 'Hide' : 'Show') + ' details of ' + label} onClick={() => setOpen(!open)}>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>
      <div id={id} hidden={!open} className={css.details}>{children}</div>
    </article>
  );
}

export function Alerts({ email, whatsapp }) {
  const [state, action, busy] = useActionState(testAlerts, {});
  const line = (label, on, result) => (
    <li>
      <span className={css.dot} data-on={result?.ok === false ? 'failed' : on} />
      <span><b>{label}</b> {!on ? 'Not set up' : busy || !result ? 'On' : result.ok ? 'Test sent. Check your phone.' : <span className={css.error}>{result.help}</span>}</span>
    </li>
  );
  return (
    <section className={css.alerts} aria-label="New order alerts">
      <h2>New order alerts</h2>
      <ul role="status">
        {line('Gmail', email, state.email)}
        {line('WhatsApp', whatsapp, state.whatsapp)}
        {state.error && <li className={css.error}>{state.error}</li>}
      </ul>
      {(email || whatsapp) && <form action={action}><button disabled={busy}>{busy ? 'Sending…' : 'Send test alert'}</button></form>}
    </section>
  );
}

// Shows new orders without reloading by hand.
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const refresh = () => document.visibilityState === 'visible' && router.refresh();
    const timer = setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [router]);
  return null;
}
