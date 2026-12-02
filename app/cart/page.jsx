import Announcement from '@/components/Announcement';
import CartView from '@/components/CartView';
import Header from '@/components/Header';
import MiniFooter from '@/components/MiniFooter';

export const metadata = { title: 'Your Bag', robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <Announcement>Free delivery over ₹499 &nbsp;✦&nbsp; Same-day pickup in Shaktinagar, Udaipur</Announcement>
      <Header accountHref="/account?next=cart" />
      <CartView />
      <MiniFooter />
    </>
  );
}
