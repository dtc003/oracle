import { Page } from './ui';

export function SuccessPage({ onContinue }: { onContinue: () => void }) {
  return (
    <Page narrow>
      <div className="pt-12">
        <p className="eyebrow mb-3">Payment received</p>
        <h1 className="text-5xl">Welcome to Pro.</h1>
        <p className="mt-5 text-lg text-ink-muted">Voice mode, your own rules of evidence, and practice on your own cases and scripts are now unlocked.</p>
        <button onClick={onContinue} className="btn-primary mt-10 px-6 py-3">Start a session</button>
      </div>
    </Page>
  );
}
