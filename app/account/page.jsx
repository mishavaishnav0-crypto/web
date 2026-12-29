import AccountView from '@/components/AccountView';

export const metadata = { title: 'Your Account', robots: { index: false } };

export default async function AccountPage({ searchParams }) {
  const { next, tab } = await searchParams;
  return <AccountView next={typeof next === 'string' ? next : null} tab={typeof tab === 'string' ? tab : ''} />;
}
