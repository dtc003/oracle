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

export type NavMode = 'PRACTICE' | 'CHECK' | 'LEARN';

const NAV_MODES: { id: NavMode; label: string; short: string }[] = [
  { id: 'PRACTICE', label: 'Practice objecting', short: 'Practice' },
  { id: 'CHECK', label: 'Check my content', short: 'Check content' },
  { id: 'LEARN', label: 'Learn the rules', short: 'Learn' },
];

export function TopNav({ user, active, onHome, onMode, onAccount, onSignIn, onPricing, onSignOut }: {
  user: User | null;
  active?: NavMode | null;
  onHome: () => void;
  onMode?: (m: NavMode) => void;
  onAccount: () => void;
  onSignIn: () => void;
  onPricing: () => void;
  onSignOut: () => void;
}) {
  const pro = user && user.subscription.tier !== 'FREE';
  const modeLink = (m: typeof NAV_MODES[number], mobile: boolean) => {
    const on = active === m.id;
    return (
      <button key={m.id} onClick={() => onMode?.(m.id)} aria-current={on ? 'page' : undefined}
        className={mobile
          ? `flex-1 border-b-2 py-2.5 text-center text-sm ${on ? 'border-ink font-medium text-ink' : 'border-transparent text-ink-muted hover:text-ink'}`
          : `btn-ghost whitespace-nowrap ${on ? 'font-medium !text-ink underline decoration-oxblood decoration-2 underline-offset-[10px]' : ''}`}>
        {mobile ? m.short : m.label}
      </button>
    );
  };
  return (
    <header className="border-b border-line bg-paper/90 backdrop-blur sticky top-0 z-20">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Wordmark onClick={onHome} />
        {onMode && <nav aria-label="Modes" className="hidden flex-1 items-center gap-1 text-sm lg:flex lg:pl-6">{NAV_MODES.map(m => modeLink(m, false))}</nav>}
        <nav className="flex items-center gap-1 text-sm">
          {!pro && <button onClick={onPricing} className="btn-ghost">Pricing</button>}
          {user ? (
            <>
              <button onClick={onAccount} className="btn-ghost">
                Account{pro && <span className="ml-1.5 rounded-sm bg-ink px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-paper">PRO</span>}
              </button>
              <button onClick={onSignOut} className="btn-ghost hidden sm:inline-flex">Sign out</button>
            </>
          ) : (
            <button onClick={onSignIn} className="btn-secondary ml-1 sm:ml-2">Sign in</button>
          )}
        </nav>
      </div>
      {onMode && (
        <nav aria-label="Modes" className="mx-auto flex max-w-6xl border-t border-line px-2 lg:hidden">
          {NAV_MODES.map(m => modeLink(m, true))}
        </nav>
      )}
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
