import Image from 'next/image';
import Link from 'next/link';
import { adminReady } from '@/lib/admin';
import { whatsappReady } from '@/lib/alerts';
import { byId } from '@/lib/catalog';
import { SHOP_STATUSES, VIEWS, dbReady, listOrders, orderStats } from '@/lib/db';
import { emailReady } from '@/lib/mail';
import { phonepeReady } from '@/lib/phonepe';
import { rs } from '@/lib/pricing';
import { signOut } from './actions';
import css from './admin.module.css';
import { Alerts, AutoRefresh, OrderRow, QuickAction, SignInForm, StatusForm } from './controls';
import { signedIn } from './session';

export const metadata = { title: 'Shop orders', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

const TABS = [['open', 'To do'], ['new', 'New'], ['packed', 'Packed'], ['shipped', 'Shipped'], ['completed', 'Completed'], ['unpaid', 'Not paid'], ['cancelled', 'Cancelled'], ['all', 'All orders']];
const HINTS = {
  open: 'Everything that still needs packing, shipping or handing over.',
  new: 'Pack these first.',
  packed: 'Ready to ship or be collected.',
  shipped: 'On the way to customers.',
  completed: 'Delivered or collected.',
  unpaid: 'Don’t pack these. The customer started an online payment that isn’t confirmed.',
  cancelled: 'Orders that won’t be sent.',
  all: 'Every order, newest first.',
};
const STATUS = { awaiting_payment: 'Waiting for payment', payment_failed: 'Payment failed', new: 'New', packed: 'Packed', shipped: 'Shipped', completed: 'Completed', cancelled: 'Cancelled' };
const india = (o) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...o });
const when = india({ day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const fullDate = india({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

function payment(o) {
  if (o.payment_status === 'refunded') return ['Refunded', css.calm];
  if (o.payment_status === 'paid') return [o.payment_method === 'online' ? 'Paid online' : 'Cash received', css.good];
  if (o.payment_method === 'online') return [o.payment_status === 'failed' ? 'Payment failed' : 'Not paid', css.bad];
  if (o.status === 'cancelled') return ['Nothing to collect', css.calm];
  return [o.payment_method === 'store' ? 'Collect at store' : 'Collect cash', css.warn];
}

function nextStep(o) {
  const pickup = o.delivery === 'pickup';
  return { new: ['packed', pickup ? 'Mark ready' : 'Mark packed'], packed: pickup ? ['completed', 'Mark collected'] : ['shipped', 'Mark shipped'], shipped: ['completed', 'Mark delivered'] }[o.status];
}

function Brand() {
  return (
    <span className={css.brand}>
      <span>K·POP</span>
      <span>&amp; Trendy</span>
    </span>
  );
}

function Order({ o, canCheck }) {
  const [paid, tone] = payment(o);
  const unpaid = o.payment_method === 'online' && !['paid', 'refunded'].includes(o.payment_status);
  const choices = (unpaid ? ['cancelled'] : SHOP_STATUSES).filter((s) => s !== o.status);
  const pieces = o.items.reduce((a, l) => a + l.qty, 0);
  const pickup = o.delivery === 'pickup';
  const phone = o.phone.replace(/\D/g, '').slice(-10);
  const head = (
    <>
      <div className={css.who}>
        <h2>{o.customer_name}</h2>
        <span>{o.order_no}</span>
        <time dateTime={o.created_at.toISOString()}>{when.format(o.created_at)}</time>
      </div>
      <div className={css.thumbs}>
        {o.items.slice(0, 3).map((l) => byId(l.id) && <Image key={l.id} src={byId(l.id).img} alt="" width={44} height={44} />)}
        <span>{pieces} {pieces === 1 ? 'piece' : 'pieces'}</span>
      </div>
      <div className={css.money}>
        <strong>{rs(o.total)}</strong>
        <span className={css.tag + ' ' + tone}>{paid}</span>
      </div>
      <div className={css.state}>
        <span className={css.status} data-status={o.status}>{STATUS[o.status]}</span>
        <span>{pickup ? 'Store pickup' : 'Home delivery'}</span>
      </div>
    </>
  );
  return (
    <OrderRow head={head} label={o.order_no} action={<QuickAction key={o.status} order={o.order_no} next={nextStep(o)} canCheck={canCheck && unpaid && o.status !== 'cancelled'} />}>
      {o.status === 'cancelled' && o.payment_method === 'online' && o.payment_status === 'paid' && <p className={css.alert}>The customer paid for this order. Refund them in your PhonePe dashboard.</p>}
      <div className={css.columns}>
        <section>
          <h3>Items</h3>
          <ul className={css.items}>
            {o.items.map((l) => (
              <li key={l.id}>
                {byId(l.id) ? <Image src={byId(l.id).img} alt="" width={56} height={56} /> : <i />}
                <span>{l.name}<small>{rs(l.price)} each</small></span>
                <strong>× {l.qty}</strong>
              </li>
            ))}
          </ul>
          {o.gift_wrap && <p className={css.gift}><b>Gift wrap</b>{o.gift_note && <> with note: “{o.gift_note}”</>}</p>}
        </section>
        <section>
          <h3>{pickup ? 'Store pickup' : 'Deliver to'}</h3>
          <p>{o.customer_name}{!pickup && <><br />{o.address}</>}</p>
          <p className={css.email}>{o.email}</p>
          <div className={css.contact}>
            <a href={'tel:+91' + phone}>Call {o.phone}</a>
            <a href={'https://wa.me/91' + phone} target="_blank" rel="noreferrer">WhatsApp</a>
          </div>
        </section>
        <section>
          <h3>Payment</h3>
          <dl className={css.sums}>
            <div><dt>Items</dt><dd>{rs(o.subtotal)}</dd></div>
            {o.discount > 0 && <div><dt>Discount ({o.promo})</dt><dd>− {rs(o.discount)}</dd></div>}
            {o.gift_charge > 0 && <div><dt>Gift wrap</dt><dd>{rs(o.gift_charge)}</dd></div>}
            <div><dt>Delivery</dt><dd>{o.shipping ? rs(o.shipping) : 'Free'}</dd></div>
            <div className={css.total}><dt>Total</dt><dd>{rs(o.total)}</dd></div>
          </dl>
        </section>
      </div>
      <StatusForm order={o.order_no} status={o.status} choices={choices} />
    </OrderRow>
  );
}

function SignInPage({ children }) {
  return (
    <main className={css.signin}>
      <div className={css.art}>
        <Image src="/media/rose-geode.jpg" alt="" fill sizes="(max-width: 899px) 1px, 50vw" preload />
        <Brand />
        <p>Every sparkle, packed with care.</p>
      </div>
      <div className={css.signinSide}>
        <div className={css.card}>
          <div className={css.cardBrand}><Brand /></div>
          <span className={css.script}>hello, boss</span>
          <h1>Shop dashboard</h1>
          {children}
          <Link href="/" className={css.back}>← Back to shop</Link>
        </div>
      </div>
    </main>
  );
}

export default async function AdminPage({ searchParams }) {
  if (!adminReady()) return <SignInPage><p>The dashboard is closed. Set ADMIN_PASSWORD (at least 12 characters) in Vercel, then redeploy.</p></SignInPage>;
  if (!(await signedIn())) return <SignInPage><p>For shop staff only. Sign in to see and manage orders.</p><SignInForm /></SignInPage>;

  const q = await searchParams;
  const view = Object.hasOwn(VIEWS, q.view ?? '') ? q.view : 'open';
  const search = typeof q.q === 'string' ? q.q.trim().slice(0, 60) : '';
  const page = Math.min(Math.max(parseInt(q.page, 10) || 1, 1), 10000);
  let data;
  let problem = '';
  if (!dbReady()) problem = 'The orders database isn’t connected. Set DATABASE_URL, then redeploy.';
  else {
    try {
      data = await Promise.all([listOrders({ view, search, page }), orderStats()]);
    } catch (e) {
      console.error('[admin] load:', e.message);
      problem = 'Couldn’t load the orders. Please refresh in a moment.';
    }
  }
  const [{ orders, more }, stats] = data || [{ orders: [] }, {}];
  const pageHref = (n) => '/admin?' + new URLSearchParams({ ...(search ? { q: search } : { view }), page: n });
  const count = (n) => n + (n === 1 ? ' order' : ' orders');
  return (
    <div className={css.shell}>
      <AutoRefresh />
      <aside className={css.side}>
        <Brand />
        <nav className={css.tabs} aria-label="Orders by status">
          {TABS.map(([key, label]) => (
            <Link key={key} href={'/admin?view=' + key} prefetch={false} aria-current={!search && view === key ? 'page' : undefined}>{label}<span>{stats[key] ?? '–'}</span></Link>
          ))}
        </nav>
        <div className={css.sideEnd}>
          <Link href="/">View shop</Link>
          <form action={signOut}><button>Sign out</button></form>
        </div>
      </aside>
      <main className={css.main}>
        <header className={css.top}>
          <div>
            <h1>{search ? 'Search results' : TABS.find(([k]) => k === view)[1]}</h1>
            <p>{search ? <>For “{search}”. <Link href="/admin">Clear search</Link></> : HINTS[view]}</p>
          </div>
          <form className={css.search} action="/admin" role="search">
            <input key={search} name="q" type="search" defaultValue={search} placeholder="Name, phone or order no." aria-label="Search orders" />
            <button>Search</button>
          </form>
        </header>
        {problem ? <div className={css.empty}><strong>{problem}</strong></div> : (
          <>
            <section className={css.stats} aria-label={'Summary for ' + fullDate.format(new Date())}>
              <div className={css.hot}><span>To pack</span><strong>{stats.new}</strong><small>{stats.new ? 'waiting for you' : 'all caught up'}</small></div>
              <div><span>Packed</span><strong>{stats.packed}</strong><small>to ship or hand over</small></div>
              <div><span>Today</span><strong>{rs(stats.today_total)}</strong><small>{count(stats.today_count)}</small></div>
              <div><span>This month</span><strong>{rs(stats.month_total)}</strong><small>{count(stats.month_count)}</small></div>
            </section>
            <div className={css.list}>
              {orders.map((o) => <Order key={o.order_no} o={o} canCheck={phonepeReady()} />)}
              {!orders.length && <div className={css.empty}><strong>{search ? 'No orders match' : 'Nothing here'}</strong><span>{search ? 'Try part of the name, phone or order number.' : 'Orders will show up here on their own.'}</span></div>}
            </div>
            {(page > 1 || more) && (
              <nav className={css.pager} aria-label="Pages">
                {page > 1 && <Link href={pageHref(page - 1)} prefetch={false}>← Newer</Link>}
                {more && <Link href={pageHref(page + 1)} prefetch={false}>Older →</Link>}
              </nav>
            )}
          </>
        )}
        <Alerts email={emailReady()} whatsapp={whatsappReady()} />
      </main>
    </div>
  );
}
