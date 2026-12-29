import { notFound } from 'next/navigation';
import Announcement from '@/components/Announcement';
import CategoryView from '@/components/CategoryView';
import Header from '@/components/Header';
import JsonLd from '@/components/JsonLd';
import MiniFooter from '@/components/MiniFooter';
import { CATEGORIES, byId, catBySlug } from '@/lib/catalog';
import { SITE_NAME, SITE_URL } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }) {
  const c = CATEGORIES[catBySlug((await params).slug)];
  if (!c) return {};
  const description = `Shop anti-tarnish ${c.name.toLowerCase()} in Udaipur. ${c.desc}`;
  return { title: c.name, description, alternates: { canonical: c.href }, openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_IN', title: c.name, description, url: c.href, images: [{ url: byId(c.cover).img, alt: c.name }] } };
}

export default async function CategoryPage({ params }) {
  const index = catBySlug((await params).slug);
  if (index < 0) notFound();
  const c = CATEGORIES[index];
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: c.name, item: SITE_URL + c.href },
    ],
  };
  return (
    <>
      <JsonLd data={crumbs} />
      <Announcement>Free delivery over ₹499 &nbsp;✦&nbsp; Same-day pickup in Shaktinagar, Udaipur</Announcement>
      <Header />
      <CategoryView index={index} />
      <MiniFooter />
    </>
  );
}
