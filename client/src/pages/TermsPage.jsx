import { SITE } from '../lib/constants';
import Seo from '../components/ui/Seo';
import LegalLayout from '../components/ui/LegalLayout';

const SECTIONS = [
  {
    id: 'about-these-terms',
    title: '1. About these terms',
    paragraphs: [
      `These Terms of Use govern your access to and use of the ${SITE.name} website and services (the “Service”). By browsing the Service you agree to these terms. If you do not agree, please do not use the Service.`,
      `${SITE.name} is an independent product discovery and advertising platform. We are not a retailer, marketplace or payment processor.`,
    ],
  },
  {
    id: 'how-the-service-works',
    title: '2. How the Service works',
    paragraphs: [
      'We publish product listings that describe items available from third-party partner stores, currently including Makro and Leroy Merlin. Each listing includes buttons that link to the relevant partner store’s website.',
      'When you click an external store button, you leave our Service and enter a third-party website. Any purchase you make is a direct transaction between you and that store, subject to the store’s own terms, prices, availability, delivery, returns and warranty policies.',
    ],
  },
  {
    id: 'product-information-and-prices',
    title: '3. Product information and prices',
    paragraphs: [
      'We work to keep product names, descriptions, specifications, images, ratings and prices accurate and up to date. However, listings are provided for general information only and may contain errors, omissions or outdated information.',
      'Prices shown on ShopScout are indicative and are displayed in South African Rand (ZAR). The final price, promotions, delivery costs and stock availability are determined solely by the partner store at the time of purchase. Always confirm these details on the partner store’s website before paying.',
    ],
  },
  {
    id: 'external-links',
    title: '4. External links and partner stores',
    list: [
      'External links are provided for convenience and open in a new browser tab where a store link is available.',
      'We are not responsible for the content, security, availability or privacy practices of third-party websites.',
      'Makro and Leroy Merlin are independent businesses and are not our agents. Their names, logos and trademarks belong to their respective owners.',
      'Where a product is not available at a partner store, the corresponding button is disabled and no link is provided.',
    ],
  },
  {
    id: 'accounts',
    title: '5. Accounts',
    paragraphs: [
      'Some features, such as administrative tools, require an account. You agree to provide accurate registration details and to keep your login credentials confidential. You are responsible for activity that occurs under your account.',
      'We may suspend or terminate accounts that are used fraudulently, unlawfully or in breach of these terms.',
    ],
  },
  {
    id: 'acceptable-use',
    title: '6. Acceptable use',
    paragraphs: ['You agree not to misuse the Service. In particular, you may not:'],
    list: [
      'Attempt to gain unauthorised access to the Service, its servers, databases or administrative areas.',
      'Use automated tools to scrape, overload or disrupt the Service or interfere with click and view tracking.',
      'Upload or transmit malicious code, spam or unlawful content.',
      'Copy, reproduce or resell substantial parts of the Service without our written permission.',
    ],
  },
  {
    id: 'intellectual-property',
    title: '7. Intellectual property',
    paragraphs: [
      `The ${SITE.name} name, design, original illustrations, text and software are owned by or licensed to us and are protected by applicable intellectual property laws. You may view and share links to our pages for personal, non-commercial use.`,
      'Third-party product names, brands and imagery remain the property of their respective owners and are used for identification and descriptive purposes.',
    ],
  },
  {
    id: 'disclaimer',
    title: '8. Disclaimers and limitation of liability',
    paragraphs: [
      'The Service is provided on an “as is” and “as available” basis without warranties of any kind, whether express or implied, to the fullest extent permitted by law.',
      `To the fullest extent permitted by law, ${SITE.name} and its operators will not be liable for any indirect, incidental or consequential loss arising from your use of the Service, your reliance on listing information, or any purchase or interaction between you and a partner store. Nothing in these terms limits rights that cannot be excluded under the Consumer Protection Act 68 of 2008 or other applicable South African law.`,
    ],
  },
  {
    id: 'changes',
    title: '9. Changes to the Service and these terms',
    paragraphs: [
      'We may update, suspend or discontinue any part of the Service, and may revise these terms from time to time. Updated terms take effect when published on this page with a revised “Last updated” date. Continued use of the Service after changes means you accept the revised terms.',
    ],
  },
  {
    id: 'contact',
    title: '10. Contact',
    paragraphs: [`If you have questions about these terms, contact us at ${SITE.email}.`],
  },
];

export default function TermsPage() {
  return (
    <>
      <Seo
        title="Terms of Use"
        description="Read the terms that govern the use of ShopScout, including how product listings, external partner store links and accounts work."
        path="/terms"
      />
      <LegalLayout
        eyebrow="Legal"
        title="Terms of Use"
        description="The rules for using ShopScout, our product listings and links to partner stores."
        updated="14 December 2026"
        sections={SECTIONS}
        path="/terms"
      />
    </>
  );
}
