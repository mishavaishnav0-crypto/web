import { notFound } from 'next/navigation';
import Announcement from '@/components/Announcement';
import Header from '@/components/Header';
import MiniFooter from '@/components/MiniFooter';
import { POLICIES } from '@/lib/policies';
import { INSTAGRAM, SHOP } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(POLICIES).map((info) => ({ info }));

const find = async (params) => {
  const { info } = await params;
  return Object.hasOwn(POLICIES, info) ? { info, ...POLICIES[info] } : null;
};

export async function generateMetadata({ params }) {
  const p = await find(params);
  return p ? { title: p.title, description: p.description, alternates: { canonical: '/' + p.info } } : {};
}

export default async function InfoPage({ params }) {
  const p = await find(params);
  if (!p) notFound();
  return (
    <>
      <Announcement>Anti-tarnish jewellery &nbsp;✦&nbsp; Shaktinagar, Udaipur</Announcement>
      <Header />
      <main className="info">
        <span className="info-script">{p.script}</span>
        <h1>{p.title}</h1>
        <p className="info-intro">{p.intro}</p>
        {p.info === 'contact' && (
          <dl className="info-card">
            <div><dt>Shop</dt><dd>{SHOP.name}</dd></div>
            <div><dt>Payments received by</dt><dd>{SHOP.payee}</dd></div>
            <div><dt>Phone</dt><dd><a href={'tel:+91' + SHOP.phone}>{SHOP.phoneText}</a></dd></div>
            <div><dt>Email</dt><dd><a href={'mailto:' + SHOP.email}>{SHOP.email}</a></dd></div>
            <div><dt>Address</dt><dd>{SHOP.address}</dd></div>
            <div><dt>Instagram</dt><dd><a href={INSTAGRAM}>@kpop_imitation_shop</a></dd></div>
          </dl>
        )}
        {p.sections.map(([heading, body]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            {Array.isArray(body) ? <ul>{body.map((b) => <li key={b}>{b}</li>)}</ul> : <p>{body}</p>}
          </section>
        ))}
        {p.info !== 'contact' && <p className="info-date">Last updated: 28 December 2026</p>}
      </main>
      <MiniFooter />
    </>
  );
}
