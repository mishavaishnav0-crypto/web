import { SITE_URL } from '@/lib/site';

// Bag, checkout and account carry noindex tags, so crawlers must be able to reach them.
export default function robots() {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: SITE_URL + '/sitemap.xml' };
}
