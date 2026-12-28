import Link from 'next/link';
import { POLICY_LINKS } from '@/lib/policies';

export default function PolicyLinks() {
  return (
    <nav className="policy-links" aria-label="Help and policies">
      {POLICY_LINKS.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
    </nav>
  );
}
