import { products } from '@/lib/catalog';
import { POLICIES } from '@/lib/policies';
import { SITE_URL } from '@/lib/site';

export default function sitemap() {
  return [{ url: SITE_URL }, ...products.map((p) => ({ url: SITE_URL + p.href, images: [SITE_URL + p.img] })), ...Object.keys(POLICIES).map((k) => ({ url: SITE_URL + '/' + k }))];
}
