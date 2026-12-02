// The live address, used for canonical links, the sitemap and structured data.
// NEXT_PUBLIC_SITE_URL wins; on Vercel the production domain is used automatically.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (vercel ? 'https://' + vercel : 'http://localhost:3000')).replace(/\/$/, '');
export const SITE_NAME = 'K-POP & Trendy';
export const INSTAGRAM = 'https://instagram.com/k_pop_imitation_shop';
