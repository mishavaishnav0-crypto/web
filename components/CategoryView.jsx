'use client';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import Toast from '@/components/Toast';
import { CATEGORIES, inCat } from '@/lib/catalog';
import { useToast } from '@/lib/useToast';

export default function CategoryView({ index }) {
  const [toast, showToast] = useToast(2200);
  const c = CATEGORIES[index];
  const items = inCat(index);
  return (
    <main className="cat">
      <span className="cat-note">{c.note}</span>
      <h1>{c.name}</h1>
      <p>{c.desc}</p>
      <nav aria-label="Categories">
        {CATEGORIES.map((x) => <Link key={x.slug} href={x.href} aria-current={x === c ? 'page' : undefined}>{x.name}</Link>)}
      </nav>
      <div className="cat-count">{items.length} pieces</div>
      <div className="cat-grid mi-stagger">
        {items.map((p) => <ProductCard key={p.id} product={p} onAdded={showToast} />)}
      </div>
      <Toast message={toast} />
    </main>
  );
}
