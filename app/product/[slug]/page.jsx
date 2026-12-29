import { notFound } from 'next/navigation';
import Announcement from '@/components/Announcement';
import Header from '@/components/Header';
import JsonLd from '@/components/JsonLd';
import MiniFooter from '@/components/MiniFooter';
import ProductView from '@/components/ProductView';
import { CATEGORIES, bySlug, products } from '@/lib/catalog';
import { SITE_NAME, SITE_URL } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }) {
  const p = bySlug((await params).slug);
  if (!p) return {};
  const title = `${p.name} – ₹${p.price}`;
  const description = `${p.name}, ₹${p.price}. ${p.desc}`;
  return { title, description, alternates: { canonical: p.href }, openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_IN', title, description, url: p.href, images: [{ url: p.img, alt: p.name }] } };
}

export default async function ProductPage({ params }) {
  const p = bySlug((await params).slug);
  if (!p) notFound();
  const url = SITE_URL + p.href;
  const product = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    image: [SITE_URL + p.img],
    description: p.desc,
    sku: p.id,
    category: p.cat,
    brand: { '@type': 'Brand', name: SITE_NAME },
    offers: { '@type': 'Offer', url, price: p.price, priceCurrency: 'INR' },
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: p.cat, item: SITE_URL + CATEGORIES[p.ci].href },
      { '@type': 'ListItem', position: 3, name: p.name, item: url },
    ],
  };
  return (
    <>
      <JsonLd data={product} />
      <JsonLd data={crumbs} />
      <Announcement>Free delivery over ₹499 &nbsp;✦&nbsp; Same-day pickup in Shaktinagar, Udaipur</Announcement>
      <Header />
      <ProductView key={p.id} id={p.id} />
      <MiniFooter />
    </>
  );
}
