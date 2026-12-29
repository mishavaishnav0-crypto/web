import { FREE_DELIVERY_FROM, SHIPPING } from './pricing.js';
import { DELIVERY_TIME, SHOP } from './site.js';

const REACH = `Call or message ${SHOP.phoneText}, or email ${SHOP.email}.`;

// Each section is [heading, paragraph or list of points].
export const POLICIES = {
  contact: {
    title: 'Contact us', script: 'say hello', description: `Phone, email and address of ${SHOP.name}, Udaipur.`,
    intro: 'Questions about an order, a product or a store pickup? We’re happy to help.',
    sections: [
      ['Order help and complaints', `Please keep your order number ready. ${REACH}`],
    ],
  },
  shipping: {
    title: 'Delivery & pickup', script: 'on its way', description: 'Delivery areas, times and charges, and free store pickup in Udaipur.',
    intro: 'We deliver across India, or you can collect from our store.',
    sections: [
      ['Home delivery', [
        'We deliver anywhere in India.',
        `Orders usually arrive in ${DELIVERY_TIME}. Remote areas, festivals or bad weather can add some time.`,
        `Delivery costs ₹${SHIPPING}, and is free when your bag is ₹${FREE_DELIVERY_FROM} or more after discounts.`,
      ]],
      ['Store pickup', ['Pickup is free from our Shaktinagar, Udaipur store.', 'Orders are usually ready within 2 hours while the store is open. We’ll message you when yours is ready.']],
      ['If your order is late or lost', `Tell us your order number and we’ll find out what happened. If a prepaid order can’t be delivered, we refund it in full. ${REACH}`],
    ],
  },
  refunds: {
    title: 'Cancellation, returns & refunds', script: 'good to know', description: 'When an order can be cancelled, and what we do if an item arrives damaged or wrong.',
    intro: 'We don’t accept returns, exchanges or refunds because you changed your mind. If we made a mistake or your item arrives damaged, we’ll put it right.',
    sections: [
      ['Cancelling an order', ['You can cancel free of charge any time before your order is dispatched.', 'Once it has been dispatched, it can’t be cancelled.', 'If you already paid online, we refund the full amount.']],
      ['Damaged, faulty or wrong items', ['Tell us within 48 hours of delivery, with your order number and clear photos of the item and packaging.', 'Once we’ve checked them, you can choose a free replacement or a full refund. If the piece is out of stock, we refund you.', 'If we need the item back, we pay for its return.']],
      ['How refunds are paid', ['Online payments go back to the original payment method.', 'Cash on delivery and pay-at-store orders are refunded by UPI or bank transfer.', 'We send refunds within 5–7 working days of approving them. Your bank may take a little longer to show the money.']],
      ['Your rights', 'Nothing here limits the rights you have under Indian consumer law.'],
      ['Ask for help', REACH],
    ],
  },
  terms: {
    title: 'Terms & conditions', script: 'the fine print', description: `Terms for shopping with ${SHOP.name}.`,
    intro: `This website is run by ${SHOP.name}, ${SHOP.address}. By placing an order you agree to these terms.`,
    sections: [
      ['Our products', ['We sell imitation (artificial) fashion jewellery. It is not made of gold, silver or precious stones, and gemstone names in product titles describe colour or style only.', 'The anti-tarnish finish slows down tarnishing but doesn’t last forever. It depends on wear and care.', 'Colours can look slightly different on your screen.']],
      ['Prices and payment', ['Prices are in Indian rupees. Delivery and gift wrap charges are shown before you order.', 'You can pay by the methods shown at checkout. Online payments are handled by our payment partner on its own secure page.']],
      ['Orders', ['Please give a correct name, phone number and address so we can deliver.', 'We may cancel an order if an item is out of stock, a price was clearly wrong, or we can’t reach you or deliver to your address. If you’ve paid, we refund you in full.']],
      ['Delivery, cancellation and refunds', 'Our delivery page and our cancellation, returns and refunds page are part of these terms.'],
      ['Photos and content', 'Please ask us before using the photos, text or logo from this website.'],
      ['Law', 'These terms follow the laws of India. Courts in Udaipur, Rajasthan have jurisdiction, unless consumer law lets you go elsewhere.'],
      ['Contact', REACH],
    ],
  },
  privacy: {
    title: 'Privacy policy', script: 'your details', description: `How ${SHOP.name} collects, uses and protects your details.`,
    intro: `${SHOP.name} collects only what we need to prepare, deliver and support your order.`,
    sections: [
      ['What we collect', ['Your name, phone number, email and delivery address.', 'Your email and internet address when you ask for a sign-in code. We delete these code records after about a day.', 'What you ordered, any gift note, and whether it has been paid.', 'We never see or store your card number, UPI PIN or bank password. You enter those only with the payment company.']],
      ['How we use it', ['To prepare, deliver and support your order, including calling or messaging you about it.', 'To handle payments and refunds, prevent misuse, and keep the records the law requires.', 'We don’t sell your details.']],
      ['Who we share it with', ['Delivery companies, to bring you your order.', 'Our payment partner, PhonePe, if you pay online.', 'Google (Gmail), which sends sign-in codes and order alerts, and Meta (WhatsApp), which sends order alerts to our shop.', 'The companies that host our website and order database, Vercel and Neon. This information is stored in the United States.', 'Government authorities, when the law requires it.']],
      ['On your device', 'Your bag, wishlist, account details and recent order numbers are saved in your own browser so the site works between visits. Clearing your browser data removes them. If you sign in, a cookie keeps you signed in for up to 60 days. We don’t use advertising cookies.'],
      ['How long we keep it', 'We keep order records for as long as we need them for support, accounts and legal requirements, then delete them.'],
      ['Your choices', `You can ask to see, correct or delete your details, or complain about how we used them. We may need to keep some order records by law. ${REACH}`],
    ],
  },
};
export const POLICY_LINKS = [['Contact us', '/contact'], ['Delivery & pickup', '/shipping'], ['Returns & refunds', '/refunds'], ['Terms', '/terms'], ['Privacy', '/privacy']];
