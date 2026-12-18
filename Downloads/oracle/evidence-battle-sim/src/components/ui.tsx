import { ReactNode } from 'react';
import { User } from '../types';

export function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2.5 text-ink" aria-label="Objection Oracle home">
      <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="6" fill="#151513" />
        <circle cx="16" cy="16" r="8.5" fill="none" stroke="#F5F3EE" strokeWidth="2.2" />
        <rect x="15" y="6" width="2" height="20" fill="#7A2121" />
      </svg>
      <span className="font-serif text-[19px] tracking-tight">Objection Oracle</span>
    </button>
  );
}

export function TopNav({ user, onHome, onLearn, onAccount, onSignIn, onPricing, onSignOut }: {
  user: User | null;
  onHome: () => void;
  onLearn?: () => void;
  onAccount: () => void;
  onSignIn: () => void;
  onPricing: () => void;
  onSignOut: () => void;
}) {
  const pro = user && user.subscription.tier !== 'FREE';
  return (
    <header className="border-b border-line bg-paper/90 backdrop-blur sticky top-0 z-20">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Wordmark onClick={onHome} />
        <nav className="flex items-center gap-1 text-sm">
          {onLearn && <button onClick={onLearn} className="btn-ghost">Learn</button>}
          {!pro && <button onClick={onPricing} className="btn-ghost">Pricing</button>}
          {user ? (
            <>
              <button onClick={onAccount} className="btn-ghost">
                Account{pro && <span className="ml-1.5 rounded-sm bg-ink px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-paper">PRO</span>}
              </button>
              <button onClick={onSignOut} className="btn-ghost">Sign out</button>
            </>
          ) : (
            <button onClick={onSignIn} className="btn-secondary ml-2">Sign in</button>
          )}
        </nav>
      </div>
    </header>
  );
}

export function Page({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return <main className={`mx-auto px-6 py-12 ${narrow ? 'max-w-2xl' : 'max-w-6xl'}`}>{children}</main>;
}

export function BackLink({ onClick, children = 'Back' }: { onClick: () => void; children?: ReactNode }) {
  return (
    <button onClick={onClick} className="mb-8 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M10 3 5 8l5 5" /></svg>
      {children}
    </button>
  );
}

export function Spinner({ className = '' }: { className?: string }) {
  return <span className={`inline-block h-4 w-4 animate-spin rounded-full border-[1.5px] border-current border-r-transparent ${className}`} aria-hidden />;
}

export function Option({ selected, onClick, title, description, badge, disabled }: {
  selected: boolean; onClick: () => void; title: string; description?: string; badge?: string; disabled?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className={`option ${selected ? 'option-selected' : ''} disabled:opacity-50 disabled:cursor-not-allowed`}>
      <div className="flex items-start justify-between gap-3">
        <span className="font-medium text-ink">{title}</span>
        {badge && <span className="shrink-0 rounded-sm border border-line-strong px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-ink-muted">{badge}</span>}
      </div>
      {description && <p className="mt-1 text-sm leading-snug text-ink-muted">{description}</p>}
    </button>
  );
}

export function Section({ step, title, children, aside }: { step?: string; title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border-t border-line py-8">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <div className="flex items-baseline gap-3">
          {step && <span className="font-serif text-sm text-ink-faint">{step}</span>}
          <h2 className="text-2xl">{title}</h2>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
