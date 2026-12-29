// The live address, used for canonical links, the sitemap and structured data.
// NEXT_PUBLIC_SITE_URL wins; on Vercel the production domain is used automatically.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (vercel ? 'https://' + vercel : 'http://localhost:3000')).replace(/\/$/, '');
export const SITE_NAME = 'K-POP & Trendy';
export const INSTAGRAM = 'https://www.instagram.com/kpop_imitation_shop';
export const SHOP = {
  name: 'K-POP & Trendy Imitation Shop',
  // The person who receives payments. PhonePe asks for this name on the contact page.
  payee: 'Misha Vaishnav',
  phone: '8302148061',
  phoneText: '+91 83021 48061',
  email: 'mishavaishnav0@gmail.com',
  address: 'Shaktinagar, Udaipur, Rajasthan 313001',
};
export const DELIVERY_TIME = '5–7 days';
