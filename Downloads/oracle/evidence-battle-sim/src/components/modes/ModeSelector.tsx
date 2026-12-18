import { useState } from 'react';
import { ExaminationMode, RulesetType, User, CustomRules, CaseLaw } from '../../types';
import { canAccessMode, canUseCustomRules, canUseCaseLaw } from '../../config/subscriptionPlans';
import { extractPdfText } from '../../services/pdfText';
import { RULES_LIMIT, CASE_LAW_LIMIT } from '../../services/ai';
import { AMTA_CASE_LAW_NAME, AMTA_CASE_LAW_TEXT } from '../../content/amtaCaseLaw';
import { Option, Page, Section, Spinner } from '../ui';

interface ModeSelectorProps {
  user: User | null;
  onSelectMode: (mode: ExaminationMode, ruleset: RulesetType, customRules?: CustomRules, caseLaw?: CaseLaw, density?: 'realistic' | 'loaded') => void;
  onUpgrade: () => void;
  onLogin: () => void;
  onLearn: () => void;
  onCheck: (ruleset: RulesetType, customRules?: CustomRules, caseLaw?: CaseLaw) => void;
}

type Track = 'PRACTICE' | 'CHECK' | 'LEARN';
const TRACKS: { id: Track; title: string; description: string; badge?: string }[] = [
  { id: 'PRACTICE', title: 'Practice objecting', description: 'Sit through an examination, object in real time, argue it, and get a ruling.' },
  { id: 'CHECK', title: 'Check my content', description: 'Paste a direct, cross, opening, or closing. See every objection you\'ll face and how to answer it.', badge: 'NEW' },
  { id: 'LEARN', title: 'Learn the rules', description: 'Rule-by-rule lessons, examples, flashcards, and drills on each rule. AMTA rules.', badge: 'BETA' },
];

const load = (k: string) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const save = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* quota or disabled */ } };

const MODES: { id: ExaminationMode; title: string; description: string }[] = [
  { id: 'AI_GENERATED', title: 'Generated case', description: 'A fresh case file and a full examination written for the witness type you choose.' },
  { id: 'CASE_BASED', title: 'Your case', description: 'Enter the facts of your competition case. The examination is built from them.' },
  { id: 'SCRIPTED', title: 'Your script', description: 'Paste a Q&A script, such as your own direct, and practice objecting to it.' },
];

/** Pull text out of an uploaded PDF/txt/md file. */
async function readFile(f: File, onProgress: (s: string) => void): Promise<{ name: string; text: string }> {
  let text = '';
  if (f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) {
    onProgress('Reading PDF…');
    text = (await extractPdfText(f, (p, n) => onProgress(`Reading page ${p} of ${n}…`))).text;
  } else {
    text = await f.text();
  }
  const name = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
  return { name, text };
}

/** A Pro-gated PDF/text uploader used for both the rules and the case-law slots. */
function Uploader({ allowed, onUpgrade, name, text, busy, error, hint, onFile, onClear, limit }: {
  limit: number; allowed: boolean; onUpgrade: () => void; name: string; text: string; busy: string; error: string; hint: string;
  onFile: (f: File) => void; onClear: () => void;
}) {
  if (!allowed) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-ink-muted">This is part of Pro.</p>
        <button onClick={onUpgrade} className="btn-primary">See Pro</button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        {busy ? (
          <p className="flex items-center gap-2 text-sm text-ink-muted"><Spinner /> {busy}</p>
        ) : text ? (
          <>
            <p className="truncate font-medium">{name}</p>
            <p className="text-sm text-ink-muted">{text.length.toLocaleString()} characters extracted{text.length > limit ? ` · only the first ${limit.toLocaleString()} are used` : ' · all of it is used'}</p>
          </>
        ) : (
          <p className="text-sm text-ink-muted">{hint}</p>
        )}
        {error && <p className="mt-1 text-sm text-oxblood">{error}</p>}
      </div>
      <div className="flex items-center gap-3">
        {text && !busy && <button onClick={onClear} className="btn-ghost">Remove</button>}
        <label className="btn-secondary cursor-pointer">
          {text ? 'Replace file' : 'Choose file'}
          <input type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
        </label>
      </div>
    </div>
  );
}

export function ModeSelector({ user, onSelectMode, onUpgrade, onLogin, onLearn, onCheck }: ModeSelectorProps) {
  const [track, setTrack] = useState<Track>(() => (load('oracle.track') as Track) || 'PRACTICE');
  const pickTrack = (t: Track) => { setTrack(t); save('oracle.track', t); };
  const tier = user?.subscription.tier || 'FREE';
  const customAllowed = canUseCustomRules(tier);
  const caseLawAllowed = canUseCaseLaw(tier);

  const [ruleset, setRuleset] = useState<RulesetType>('AMTA');
  const [mode, setMode] = useState<ExaminationMode>('AI_GENERATED');
  const [density, setDensity] = useState<'realistic' | 'loaded'>('realistic');

  const [rulesName, setRulesName] = useState(() => load('oracle.customRulesName'));
  const [rulesText, setRulesText] = useState(() => load('oracle.customRulesText'));
  const [rulesParsing, setRulesParsing] = useState('');
  const [rulesError, setRulesError] = useState('');

  const [lawName, setLawName] = useState(() => load('oracle.caseLawName'));
  const [lawText, setLawText] = useState(() => load('oracle.caseLawText'));
  const [lawParsing, setLawParsing] = useState('');
  const [lawError, setLawError] = useState('');
  const [caseLawChoice, setCaseLawChoice] = useState<'none' | 'amta' | 'upload'>('none');

  const handleUpload = (kind: 'rules' | 'law') => async (f: File) => {
    const setBusy = kind === 'rules' ? setRulesParsing : setLawParsing;
    const setErr = kind === 'rules' ? setRulesError : setLawError;
    setErr('');
    try {
      const { name, text } = await readFile(f, setBusy);
      const min = kind === 'rules' ? 500 : 300;
      if (text.length < min) throw new Error('We could not find enough text in that file. If it is a scanned PDF, try a text-based version.');
      if (kind === 'rules') { setRulesName(name); setRulesText(text); save('oracle.customRulesName', name); save('oracle.customRulesText', text); }
      else { setLawName(name); setLawText(text); save('oracle.caseLawName', name); save('oracle.caseLawText', text); }
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not read that file.');
    } finally {
      setBusy('');
    }
  };

  const clearLaw = () => { setLawName(''); setLawText(''); save('oracle.caseLawName', ''); save('oracle.caseLawText', ''); };
  const pickCaseLaw = (c: 'none' | 'amta' | 'upload') => {
    if ((c === 'amta' || c === 'upload') && !caseLawAllowed) return onUpgrade();
    setCaseLawChoice(c);
  };

  const needsUpgrade = (ruleset === 'CUSTOM' && !customAllowed) || !canAccessMode(mode, tier);
  const ready = ruleset === 'AMTA' || rulesText.length >= 500;

  const caseLawPayload = (() => {
    if (!caseLawAllowed) return undefined;
    if (caseLawChoice === 'amta' && ruleset === 'AMTA') return { name: AMTA_CASE_LAW_NAME, text: AMTA_CASE_LAW_TEXT };
    if (caseLawChoice === 'upload' && lawText.length >= 300) return { name: lawName || 'Case law', text: lawText };
    return undefined;
  })();

  const go = () => {
    if (track === 'CHECK') {
      if (!user) return onLogin();
      if (ruleset === 'CUSTOM' && !customAllowed) return onUpgrade();
      return onCheck(ruleset, ruleset === 'CUSTOM' ? { name: rulesName || 'Uploaded rules', text: rulesText } : undefined, caseLawPayload);
    }
    if (needsUpgrade) return onUpgrade();
    onSelectMode(
      mode,
      ruleset,
      ruleset === 'CUSTOM' ? { name: rulesName || 'Uploaded rules', text: rulesText } : undefined,
      caseLawPayload,
      density,
    );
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

      <section className="border-t border-line py-8">
        <div className="grid gap-3 md:grid-cols-3">
          {TRACKS.map(t => (
            <Option key={t.id} selected={track === t.id} onClick={() => pickTrack(t.id)} title={t.title} description={t.description} badge={t.badge} />
          ))}
        </div>
      </section>

      {track === 'LEARN' ? (
        <div className="border-t border-line py-10">
          <p className="mb-6 max-w-2xl text-ink-muted">
            Every Midlands rule explained in plain English, with examples you can test yourself on, notes on how real courtrooms differ,
            linked Midlands case law, flashcards for rule numbers and names, and practice where you object, defend, or rule.
            Free for everyone. Learn mode uses the AMTA rules only for now.
          </p>
          <button onClick={onLearn} className="btn-primary px-6 py-3">Open Learn mode</button>
        </div>
      ) : (<>
      <Section step="01" title="Rules of evidence">
        <div className="grid gap-3 sm:grid-cols-2">
          <Option selected={ruleset === 'AMTA'} onClick={() => setRuleset('AMTA')} title="AMTA Midlands Rules of Evidence"
            description="The official AMTA competition rules, updated September 15, 2025." />
          <Option selected={ruleset === 'CUSTOM'} onClick={() => setRuleset('CUSTOM')} title="Upload your rules" badge={customAllowed ? undefined : 'PRO'}
            description="Upload the rules PDF for your state or circuit. Every ruling will cite it." />
        </div>
        {ruleset === 'CUSTOM' && (
          <div className="mt-4 card p-5">
            <Uploader limit={RULES_LIMIT} allowed={customAllowed} onUpgrade={onUpgrade} name={rulesName} text={rulesText} busy={rulesParsing} error={rulesError}
              hint="PDF, .txt, or .md. The file stays on your device." onFile={handleUpload('rules')} onClear={() => { setRulesName(''); setRulesText(''); save('oracle.customRulesName', ''); save('oracle.customRulesText', ''); }} />
          </div>
        )}
      </Section>

      <Section step="02" title="Case law" aside={<span className="text-sm text-ink-muted">Optional{caseLawAllowed ? '' : ' · Pro'}</span>}>
        <p className="mb-4 max-w-2xl text-sm text-ink-muted">
          Turn case law on and opposing counsel and the judge argue and rule using it, citing cases by name. A good rules
          argument can still beat a case-law one — knowing when is the skill.
        </p>
        <div className={`grid gap-3 ${ruleset === 'AMTA' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          <Option selected={caseLawChoice === 'none'} onClick={() => pickCaseLaw('none')} title="Rules only"
            description="Bare-bones. Objections under the rules, no case law." />
          {ruleset === 'AMTA' && (
            <Option selected={caseLawChoice === 'amta'} onClick={() => pickCaseLaw('amta')} title="AMTA case law" badge={caseLawAllowed ? undefined : 'PRO'}
              description="The Midlands case law, applied to any case you practice." />
          )}
          <Option selected={caseLawChoice === 'upload'} onClick={() => pickCaseLaw('upload')} title="Upload your own" badge={caseLawAllowed ? undefined : 'PRO'}
            description="Your state or circuit's case law as a PDF." />
        </div>
        {caseLawChoice === 'upload' && caseLawAllowed && (
          <div className="mt-4 card p-5">
            <Uploader limit={CASE_LAW_LIMIT} allowed={caseLawAllowed} onUpgrade={onUpgrade} name={lawName} text={lawText} busy={lawParsing} error={lawError}
              hint="PDF, .txt, or .md — e.g. the case-law section of your case packet." onFile={handleUpload('law')} onClear={clearLaw} />
          </div>
        )}
      </Section>

      {track === 'PRACTICE' && (<>
      <Section step="03" title="Practice">
        <div className="grid gap-3 md:grid-cols-3">
          {MODES.map(m => (
            <Option key={m.id} selected={mode === m.id} onClick={() => setMode(m.id)} title={m.title} description={m.description}
              badge={m.id === 'AI_GENERATED' ? 'FREE' : canAccessMode(m.id, tier) ? undefined : 'PRO'} />
          ))}
        </div>
      </Section>

      <Section step="04" title="Objection density">
        <div className="grid gap-3 sm:grid-cols-2">
          <Option selected={density === 'realistic'} onClick={() => setDensity('realistic')} title="Realistic"
            description="True to trial: plenty of clean questions, so knowing when not to object counts." />
          <Option selected={density === 'loaded'} onClick={() => setDensity('loaded')} title="Loaded (drill)"
            description="More objectionable questions, more clearly flagged — reps on spotting and naming objections." />
        </div>
      </Section>

      </>)}

      <div className="flex items-center justify-end gap-4 border-t border-line pt-8">
        {track === 'PRACTICE' && needsUpgrade && <span className="text-sm text-ink-muted">This combination needs Pro.</span>}
        {track === 'CHECK' && !user && <span className="text-sm text-ink-muted">Content checks need a free account. Each account gets one free check.</span>}
        <button onClick={go} disabled={track === 'PRACTICE' ? (!needsUpgrade && !ready) : (ruleset === 'CUSTOM' && customAllowed && !ready)} className="btn-primary px-6 py-3">
          {track === 'CHECK' ? (!user ? 'Create an account to check' : 'Continue') : needsUpgrade ? 'See Pro' : 'Continue'}
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 3l5 5-5 5" /></svg>
        </button>
      </div>
      </>)}
    </Page>
  );
}
