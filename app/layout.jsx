import { Bodoni_Moda, Cinzel_Decorative, Jost, Pinyon_Script } from 'next/font/google';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import './globals.css';

const bodoni = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--font-bodoni' });
const pinyon = Pinyon_Script({ subsets: ['latin'], weight: '400', variable: '--font-pinyon' });
const cinzel = Cinzel_Decorative({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-cinzel' });
const jost = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], variable: '--font-jost' });

const title = 'Anti-Tarnish Jewellery in Udaipur | ' + SITE_NAME;
const description = 'Shop anti-tarnish chain pendants, bracelets and earrings from ₹100 at K-POP & Trendy, Shaktinagar, Udaipur. Korean, traditional and trendy styles. Free delivery over ₹499.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: '%s | ' + SITE_NAME },
  description,
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_IN', title, description, images: ['/media/petal-studs.jpg'] },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={[bodoni, pinyon, cinzel, jost].map((f) => f.variable).join(' ')}>
      <body>{children}</body>
    </html>
  );
}
