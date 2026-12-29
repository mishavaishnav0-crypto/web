'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { bagCount, useStore } from '@/lib/store';
import { INSTAGRAM } from '@/lib/site';

const LINKS = [['New In', '/#new'], ['Collections', '/#collections'], ['Store', '/#visit']];

export default function Header({ variant = 'bar', accountHref = '/account' }) {
  const store = useStore();
  const [open, setOpen] = useState(false);
  const nav = useRef(null);
  const burger = useRef(null);
  const close = () => setOpen(false);
  const who = !store.user ? 'Sign in' : store.user.name ? 'Hi, ' + store.user.name.split(' ')[0] : 'My account';

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      burger.current?.focus();
    };
    const onOutside = (e) => {
      if (!nav.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onOutside);
    };
  }, [open]);

  return (
    <nav ref={nav} className={'site-nav ' + variant} aria-label="Main">
      <div className="nav-links">
        {LINKS.map(([label, href]) => (
          <Link key={href} href={href}>{label}</Link>
        ))}
      </div>
      <Link href="/" className="brand" onClick={close}>
        <span className="brand-name">K·POP</span>
        <span className="brand-script">&amp; Trendy</span>
      </Link>
      <div className="nav-actions">
        {variant === 'hero' && <a className="nav-insta" href={INSTAGRAM}>Instagram</a>}
        <Link href={accountHref} className="nav-account">{who}</Link>
        <Link href="/cart" className="nav-bag">Bag · <span key={bagCount(store)} className="mi-pop">{bagCount(store)}</span></Link>
        <button ref={burger} type="button" className="nav-burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
          <span className="burger-bars" aria-hidden="true"><i /><i /><i /></span>
        </button>
      </div>
      <div id="mobile-menu" className="mobile-menu" hidden={!open}>
        {LINKS.map(([label, href]) => (
          <Link key={href} href={href} onClick={close}>{label}</Link>
        ))}
        <Link href={accountHref} onClick={close}>{who}</Link>
        <a href={INSTAGRAM} onClick={close}>Instagram</a>
      </div>
    </nav>
  );
}
