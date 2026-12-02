import { products } from '@/lib/catalog';
import { SITE_URL } from '@/lib/site';

export default function sitemap() {
  return [{ url: SITE_URL }, ...products.map((p) => ({ url: SITE_URL + p.href, images: [SITE_URL + p.img] }))];
}
