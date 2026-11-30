import { useState } from 'react';
import { ExaminationMode, RulesetType, User, CustomRules } from '../../types';
import { canAccessMode, canUseCustomRules } from '../../config/subscriptionPlans';
import { extractPdfText } from '../../services/pdfText';
import { Option, Page, Section, Spinner } from '../ui';

interface ModeSelectorProps {
  user: User | null;
  onSelectMode: (mode: ExaminationMode, ruleset: RulesetType, customRules?: CustomRules) => void;
  onUpgrade: () => void;
  onLogin: () => void;
}

const load = (k: string) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const save = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* quota or disabled */ } };

const MODES: { id: ExaminationMode; title: string; description: string }[] = [
  { id: 'AI_GENERATED', title: 'Generated case', description: 'A fresh case file and a full examination written for the witness type you choose.' },
  { id: 'CASE_BASED', title: 'Your case', description: 'Enter the facts of your competition case. The examination is built from them.' },
  { id: 'SCRIPTED', title: 'Your script', description: 'Paste a Q&A script, such as your own direct, and practice objecting to it.' },
];

export function ModeSelector({ user, onSelectMode, onUpgrade }: ModeSelectorProps) {
  const tier = user?.subscription.tier || 'FREE';
  const customAllowed = canUseCustomRules(tier);
  const [ruleset, setRuleset] = useState<RulesetType>('AMTA');
  const [mode, setMode] = useState<ExaminationMode>('AI_GENERATED');
  const [rulesName, setRulesName] = useState(() => load('oracle.customRulesName'));
  const [rulesText, setRulesText] = useState(() => load('oracle.customRulesText'));
  const [parsing, setParsing] = useState('');
  const [parseError, setParseError] = useState('');

  const onFile = async (f: File) => {
    setParseError('');
    try {
      let text = '';
      if (f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) {
        setParsing('Reading PDF…');
        const r = await extractPdfText(f, (p, n) => setParsing(`Reading page ${p} of ${n}…`));
        text = r.text;
      } else {
        text = await f.text();
      }
      if (text.length < 500) throw new Error('We could not find much text in that file. If it is a scanned PDF, try a text-based version.');
      const name = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      setRulesName(name); setRulesText(text);
      save('oracle.customRulesName', name); save('oracle.customRulesText', text);
    } catch (e) {
      setParseError(e instanceof Error ? e.message : 'Could not read that file.');
    } finally {
      setParsing('');
    }
  };

  const needsUpgrade = (ruleset === 'CUSTOM' && !customAllowed) || !canAccessMode(mode, tier);
  const ready = ruleset === 'AMTA' || rulesText.length >= 500;

  const go = () => {
    if (needsUpgrade) return onUpgrade();
    onSelectMode(mode, ruleset, ruleset === 'CUSTOM' ? { name: rulesName || 'Uploaded rules', text: rulesText } : undefined);
  };

  return (
    <Page>
      <div className="max-w-3xl pb-12 pt-6">
        <p className="eyebrow mb-5">Evidence training for mock trial</p>
        <h1 className="text-5xl leading-[1.05] sm:text-6xl">Hear it. Object. <span className="italic text-ink-muted">Win the argument.</span></h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
          Sit through a realistic examination, object at the right moment, argue it out with opposing counsel,
          and get a ruling with coaching on every call.
        </p>
      </div>

      <Section step="01" title="Rules of evidence">
        <div className="grid gap-3 sm:grid-cols-2">
          <Option selected={ruleset === 'AMTA'} onClick={() => setRuleset('AMTA')} title="AMTA Midlands Rules of Evidence"
            description="The official AMTA competition rules, updated September 15, 2025." />
          <Option selected={ruleset === 'CUSTOM'} onClick={() => setRuleset('CUSTOM')} title="Upload your rules" badge={customAllowed ? undefined : 'PRO'}
            description="Upload the rules PDF for your state or circuit. Every ruling will cite it." />
        </div>

        {ruleset === 'CUSTOM' && (
          <div className="mt-4 card p-5">
            {!customAllowed ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-ink-muted">Uploading your own rules is part of Pro.</p>
                <button onClick={onUpgrade} className="btn-primary">See Pro</button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  {parsing ? (
                    <p className="flex items-center gap-2 text-sm text-ink-muted"><Spinner /> {parsing}</p>
                  ) : rulesText ? (
                    <>
                      <p className="truncate font-medium">{rulesName}</p>
                      <p className="text-sm text-ink-muted">{rulesText.length.toLocaleString()} characters extracted{rulesText.length > 45000 ? ' · the first 45,000 are used' : ''}</p>
                    </>
                  ) : (
                    <p className="text-sm text-ink-muted">PDF, .txt, or .md. The file stays on your device.</p>
                  )}
                  {parseError && <p className="mt-1 text-sm text-oxblood">{parseError}</p>}
                </div>
                <label className="btn-secondary cursor-pointer">
                  {rulesText ? 'Replace file' : 'Choose file'}
                  <input type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" className="hidden"
                    onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
                </label>
              </div>
            )}
          </div>
        )}
      </Section>

      <Section step="02" title="Practice">
        <div className="grid gap-3 md:grid-cols-3">
          {MODES.map(m => (
            <Option key={m.id} selected={mode === m.id} onClick={() => setMode(m.id)} title={m.title} description={m.description}
              badge={m.id === 'AI_GENERATED' ? 'FREE' : canAccessMode(m.id, tier) ? undefined : 'PRO'} />
          ))}
        </div>
      </Section>

      <div className="flex items-center justify-end gap-4 border-t border-line pt-8">
        {needsUpgrade && <span className="text-sm text-ink-muted">This combination needs Pro.</span>}
        <button onClick={go} disabled={!needsUpgrade && !ready} className="btn-primary px-6 py-3">
          {needsUpgrade ? 'See Pro' : 'Continue'}
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 3l5 5-5 5" /></svg>
        </button>
      </div>
    </Page>
  );
}
