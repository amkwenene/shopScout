import { CircleCheck, ShieldCheck } from 'lucide-react';
import Logo from '../ui/Logo';

export default function AuthShell({ title, subtitle, children, footer, sideTitle, sideText, sidePoints = [] }) {
  return (
    <div className="container-page py-8 sm:py-14">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card lg:grid-cols-2">
        <div className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 p-7 text-white sm:p-10">
          <div className="absolute inset-0 bg-hero-grid opacity-60" aria-hidden="true" />
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-400/20 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true" />
          <div className="relative">
            <Logo onDark showTagline={false} />
            <h2 className="mt-8 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">{sideTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-brand-100/80">{sideText}</p>

            {sidePoints.length > 0 && (
              <ul className="mt-7 space-y-3.5">
                {sidePoints.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-brand-50">
                    <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-300" aria-hidden="true" />
                    <span className="leading-6 text-brand-100/90">{point}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-10 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs leading-5 text-brand-100/80">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-300" aria-hidden="true" />
              <span>Your password is hashed and your session is protected with a secure, HTTP-only cookie.</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-10">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p>
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-6 border-t border-slate-100 pt-5 text-sm text-slate-500">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
