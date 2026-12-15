import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { SITE } from '../../lib/constants';
import PageHeader from './PageHeader';

export default function LegalLayout({ eyebrow, title, description, updated, sections, path }) {
  return (
    <>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: title }]}
      />
      <div className="container-page py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <article className="card p-6 sm:p-9">
            <p className="text-xs font-semibold text-slate-500">Last updated: {updated}</p>
            <div className="mt-6 space-y-9">
              {sections.map((section) => (
                <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`}>
                  <h2 id={`${section.id}-heading`} className="text-lg font-extrabold text-slate-900 sm:text-xl">
                    {section.title}
                  </h2>
                  <div className="mt-3 space-y-3 text-sm leading-7 text-slate-600">
                    {section.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                    {section.list && (
                      <ul className="list-disc space-y-2 pl-5 marker:text-brand-500">
                        {section.list.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              ))}
            </div>
            <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm leading-6 text-slate-600">Questions about this policy? We’re happy to help.</p>
              <a href={`mailto:${SITE.email}`} className="btn btn-secondary shrink-0 py-2 text-xs">
                <Mail className="h-4 w-4" aria-hidden="true" />
                {SITE.email}
              </a>
            </div>
          </article>

          <aside className="hidden lg:block">
            <nav className="sticky top-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card" aria-label="On this page">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">On this page</p>
              <ul className="mt-3 space-y-1.5">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} className="block rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-800">
                      {section.title}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-slate-100 pt-4 text-sm">
                <Link to={path === '/terms' ? '/privacy' : '/terms'} className="font-bold text-brand-700 transition hover:text-brand-900">
                  {path === '/terms' ? 'Read our Privacy Policy →' : 'Read our Terms of Use →'}
                </Link>
              </div>
            </nav>
          </aside>
        </div>
      </div>
    </>
  );
}
