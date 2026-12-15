import { Clock, Mail, MessageCircle, Store } from 'lucide-react';
import { SITE } from '../lib/constants';
import Seo from '../components/ui/Seo';
import PageHeader from '../components/ui/PageHeader';

const FAQS = [
  {
    question: 'Can I buy products directly from ShopScout?',
    answer:
      'No. ShopScout is a product discovery website. When you click “View on Makro” or “View on Leroy Merlin”, you are taken to the official partner store to complete your purchase.',
  },
  {
    question: 'Where do I track an order or arrange a return?',
    answer:
      'Orders, deliveries, payments and returns are handled entirely by the store where you bought the product. Please contact Makro or Leroy Merlin directly with your order number.',
  },
  {
    question: 'How do I report an incorrect price or product detail?',
    answer: `Send us an email at ${SITE.email} with the product name and a short description of what looks wrong. We review every report and update listings as quickly as possible.`,
  },
  {
    question: 'Are the prices on ShopScout live?',
    answer:
      'Prices shown are indicative and are provided to help you compare. Always confirm the final price, availability and delivery costs on the partner store’s website before paying.',
  },
];

export default function ContactPage() {
  return (
    <>
      <Seo
        title="Contact us"
        description="Get in touch with the ShopScout team for questions, feedback, product suggestions or corrections."
        path="/contact"
      />
      <PageHeader
        eyebrow="Contact"
        title="We’d love to hear from you."
        description="Questions about a listing, feedback on the site or a product we should feature? Reach out and we’ll get back to you."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
      />

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
          <div className="space-y-4 lg:col-span-2">
            <a href={`mailto:${SITE.email}`} className="card group flex items-start gap-4 p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-cardHover sm:p-6">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900">Email us</h2>
                <p className="mt-1 truncate text-sm font-semibold text-brand-700">{SITE.email}</p>
                <p className="mt-1.5 text-sm leading-6 text-slate-500">The best way to reach the team for any non-urgent question.</p>
              </div>
            </a>

            <div className="card flex items-start gap-4 p-5 sm:p-6">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-100 text-accent-600">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900">Response times</h2>
                <p className="mt-1.5 text-sm leading-6 text-slate-500">We aim to reply within two business days, Monday to Friday (excluding South African public holidays).</p>
              </div>
            </div>

            <div className="card flex items-start gap-4 p-5 sm:p-6">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <Store className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900">Order enquiries?</h2>
                <p className="mt-1.5 text-sm leading-6 text-slate-500">
                  ShopScout does not process orders. For delivery, payment or return questions, please contact Makro or Leroy Merlin directly.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-3">
            <section className="card p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-900 text-white">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">Send us a message</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Tell us what you need help with — a listing correction, a product suggestion, a partnership enquiry or general feedback. Include as much
                    detail as you can (product name, page link and what you expected to see) so we can help faster.
                  </p>
                  <a href={`mailto:${SITE.email}?subject=ShopScout%20enquiry`} className="btn btn-primary mt-5">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Email {SITE.email}
                  </a>
                </div>
              </div>
            </section>

            <section className="card p-6 sm:p-8" aria-labelledby="faq-heading">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Quick answers</p>
              <h2 id="faq-heading" className="mt-1.5 text-xl font-extrabold text-slate-900">
                Frequently asked questions
              </h2>
              <div className="mt-4 divide-y divide-slate-100">
                {FAQS.map((faq) => (
                  <details key={faq.question} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-800 marker:hidden">
                      {faq.question}
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition group-open:rotate-45 group-open:bg-brand-100 group-open:text-brand-700" aria-hidden="true">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 pr-8 text-sm leading-6 text-slate-500">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
