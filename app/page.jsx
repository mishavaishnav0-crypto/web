import Announcement from '@/components/Announcement';
import JsonLd from '@/components/JsonLd';
import Arrivals from '@/components/home/Arrivals';
import Hero from '@/components/home/Hero';
import { AntiTarnishPromise, Collections, GardenEdit, InstagramCta, Marquee, SiteFooter } from '@/components/home/Sections';
import { INSTAGRAM, SHOP, SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata = { alternates: { canonical: '/' } };

const store = {
  '@context': 'https://schema.org',
  '@type': 'JewelryStore',
  name: SHOP.name,
  telephone: '+91' + SHOP.phone,
  email: SHOP.email,
  alternateName: SITE_NAME,
  url: SITE_URL,
  image: SITE_URL + '/media/petal-studs.jpg',
  priceRange: '₹100–₹360',
  address: { '@type': 'PostalAddress', streetAddress: 'Shaktinagar', addressLocality: 'Udaipur', addressRegion: 'Rajasthan', postalCode: '313001', addressCountry: 'IN' },
  sameAs: [INSTAGRAM],
};

export default function Home() {
  return (
    <>
      <JsonLd data={store} />
      <Announcement>Anti-tarnish jewellery &nbsp;✦&nbsp; Visit our store in Shaktinagar, Udaipur</Announcement>
      <main>
        <Hero />
        <Marquee />
        <Arrivals />
        <GardenEdit />
        <Collections />
        <AntiTarnishPromise />
        <InstagramCta />
      </main>
      <SiteFooter />
    </>
  );
}
