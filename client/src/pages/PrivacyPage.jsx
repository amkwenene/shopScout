import { SITE } from '../lib/constants';
import Seo from '../components/ui/Seo';
import LegalLayout from '../components/ui/LegalLayout';

const SECTIONS = [
  {
    id: 'overview',
    title: '1. Overview',
    paragraphs: [
      `${SITE.name} respects your privacy and is committed to protecting your personal information in line with the Protection of Personal Information Act 4 of 2013 (POPIA). This Privacy Policy explains what information we collect, why we collect it and how we use it.`,
      'This policy applies to the ShopScout website and services. It does not apply to Makro, Leroy Merlin or any other third-party website you visit through a link on ShopScout.',
    ],
  },
  {
    id: 'information-we-collect',
    title: '2. Information we collect',
    paragraphs: ['We collect limited information to operate and improve the Service:'],
    list: [
      'Account information: if you register, we collect your username, email address and a securely hashed version of your password. We never store your password in plain text.',
      'Engagement data: when you view a product page or click an external store button, we record the product, the store clicked (Makro or Leroy Merlin) and the date and time. This helps us understand which products are popular.',
      'Technical data: like most websites, our servers and hosting providers may process basic technical information such as IP address, browser type, device type, requested pages and timestamps for security and reliability purposes.',
      'Local storage: your browser may store a small session marker so a product view is only counted once per browsing session. This stays on your device.',
    ],
  },
  {
    id: 'how-we-use-information',
    title: '3. How we use information',
    list: [
      'To provide, secure and maintain the Service and display product listings.',
      'To create and manage your account and authenticate you when you sign in.',
      'To produce aggregated reports about product views, store clicks and popular categories so we can improve our content and advertising.',
      'To detect, prevent and address fraud, abuse, security incidents and technical problems.',
      'To respond to your enquiries and comply with legal obligations.',
    ],
  },
  {
    id: 'cookies',
    title: '4. Cookies and similar technologies',
    paragraphs: [
      'We use a strictly necessary, HTTP-only cookie to keep signed-in users authenticated. This cookie contains a signed session token and cannot be read by browser scripts.',
      'We do not use third-party advertising cookies or cross-site tracking pixels. You can block or delete cookies in your browser settings, but signing in will not work without the authentication cookie.',
    ],
  },
  {
    id: 'sharing',
    title: '5. Sharing of information',
    paragraphs: [
      'We do not sell your personal information. We may share information only in limited circumstances:',
    ],
    list: [
      'Service providers: trusted hosting, database and infrastructure providers that process data on our behalf under appropriate confidentiality and security obligations.',
      'Legal requirements: where required by law, court order or a lawful request from a competent authority.',
      'Business transfers: in connection with a merger, acquisition or sale of assets, subject to continued protection of personal information.',
      'Aggregated statistics: we may publish or share non-identifiable, aggregated insights about product interest and store clicks.',
    ],
  },
  {
    id: 'external-links',
    title: '6. Links to partner stores',
    paragraphs: [
      'Clicking “View on Makro” or “View on Leroy Merlin” takes you to a third-party website. Once you leave ShopScout, the partner store’s privacy policy and cookie practices apply. We encourage you to review those policies before making a purchase.',
    ],
  },
  {
    id: 'retention-and-security',
    title: '7. Retention and security',
    paragraphs: [
      'We keep personal information only for as long as necessary for the purposes described in this policy or as required by law. Account information is retained while your account remains active. Aggregated engagement records may be kept for reporting purposes.',
      'We use appropriate technical and organisational safeguards, including password hashing, encrypted connections where available, access controls and security headers. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.',
    ],
  },
  {
    id: 'your-rights',
    title: '8. Your rights under POPIA',
    paragraphs: ['Subject to applicable law, you have the right to:'],
    list: [
      'Request access to the personal information we hold about you.',
      'Request correction or deletion of inaccurate, irrelevant, excessive or unlawfully obtained information.',
      'Object to the processing of your personal information in certain circumstances.',
      'Withdraw consent where processing is based on consent.',
      'Lodge a complaint with the Information Regulator of South Africa.',
    ],
  },
  {
    id: 'children',
    title: '9. Children',
    paragraphs: ['The Service is intended for general audiences and is not directed at children under the age of 13. We do not knowingly collect personal information from children.'],
  },
  {
    id: 'changes-and-contact',
    title: '10. Changes and contact',
    paragraphs: [
      'We may update this Privacy Policy from time to time. Changes will be posted on this page with a revised “Last updated” date.',
      `To exercise your privacy rights or ask a question about this policy, email us at ${SITE.email}.`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <Seo
        title="Privacy Policy"
        description="Learn what information ShopScout collects, how we use cookies and engagement data, and your rights under POPIA."
        path="/privacy"
      />
      <LegalLayout
        eyebrow="Legal"
        title="Privacy Policy"
        description="How ShopScout collects, uses and protects your information — and the choices you have."
        updated="14 December 2026"
        sections={SECTIONS}
        path="/privacy"
      />
    </>
  );
}
