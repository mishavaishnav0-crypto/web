import AccountView from '@/components/AccountView';

export const metadata = { title: 'Your Account', robots: { index: false } };

export default async function AccountPage({ searchParams }) {
  const { mode, next, tab } = await searchParams;
  const initialMode = mode === 'signup' ? 'signup' : 'signin';
  return <AccountView key={initialMode + next} initialMode={initialMode} next={typeof next === 'string' ? next : null} tab={typeof tab === 'string' ? tab : ''} />;
}
