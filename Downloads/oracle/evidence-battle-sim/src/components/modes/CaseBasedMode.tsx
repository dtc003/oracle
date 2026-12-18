import { CASE_MATERIALS_LIMIT } from '../../services/ai';
import React, { useEffect, useState } from 'react';
import { CaseType, ExaminationType, CaseBasedModeConfig, WitnessArchetype } from '../../types';
import { extractPdfText } from '../../services/pdfText';
import { extractWitnesses } from '../../services/ai';
import { listSavedCases, getSavedCase, saveCase, deleteSavedCase, SavedCaseMeta } from '../../services/caseStore';
import { ARCHETYPES } from '../../content/examStructures';
import { BackLink, Option, Page, Section, Spinner } from '../ui';
import { ExamTypePicker, WitnessPicker } from './WitnessPicker';

interface CaseBasedModeProps {
  onStartBattle: (config: CaseBasedModeConfig) => void;
  onBack: () => void;
  savedEnabled?: boolean;
}

const EXAMPLES = {
  CIVIL: {
    parties: { plaintiff: 'Jane Smith', defendant: 'ABC Corporation', prosecution: '' },
    claims: 'Product liability: defective coffee maker',
    keyFacts: `Plaintiff bought a coffee maker from defendant in January 2024.
The coffee maker exploded on February 1, 2024, burning plaintiff's hands.
Plaintiff needed emergency treatment and has permanent scarring.
Defendant knew of similar incidents with this model before the sale.
No recall was issued.`,
  },
  CRIMINAL: {
    parties: { plaintiff: '', defendant: 'John Doe', prosecution: 'State of Midlands' },
    claims: 'Burglary in the first degree',
    keyFacts: `Defendant allegedly broke into a residence on Main Street on October 15, 2024.
The homeowner was present during the break-in.
Police found defendant's fingerprints on a window.
$5,000 of stolen items were recovered from defendant's vehicle.
Defendant says he was at a friend's house at the time.`,
  },
};

export function CaseBasedMode({ onStartBattle, onBack, savedEnabled }: CaseBasedModeProps) {
  const [caseType, setCaseType] = useState<CaseType>('CIVIL');
  const [examinationType, setExaminationType] = useState<ExaminationType>('DIRECT');
  const [witnessType, setWitnessType] = useState<WitnessArchetype | 'RANDOM'>('LAY');
  const [parties, setParties] = useState({ plaintiff: '', defendant: '', prosecution: '' });
  const [claims, setClaims] = useState('');
  const [keyFacts, setKeyFacts] = useState('');

  // Uploaded / selected case packet
  const [fileName, setFileName] = useState('');
  const [materials, setMaterials] = useState('');
  const [parsing, setParsing] = useState('');
  const [fileError, setFileError] = useState('');
  const [manual, setManual] = useState(false);
  const [fromSaved, setFromSaved] = useState(false);

  // Witnesses found in the uploaded case
  const [witnesses, setWitnesses] = useState<{ name: string; role: string; archetype: WitnessArchetype }[]>([]);
  const [witnessesBusy, setWitnessesBusy] = useState(false);
  const [chosenWitness, setChosenWitness] = useState<'random' | string>('random');

  const runExtract = async (text: string) => {
    setWitnesses([]); setChosenWitness('random'); setWitnessesBusy(true);
    try { setWitnesses(await extractWitnesses(text)); } catch { /* ignore */ } finally { setWitnessesBusy(false); }
  };

  // Saved cases library
  const [saved, setSaved] = useState<SavedCaseMeta[]>([]);
  const [savedError, setSavedError] = useState('');
  const [loadingId, setLoadingId] = useState('');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');

  const refreshSaved = () => { if (savedEnabled) listSavedCases().then(setSaved).catch(() => {}); };
  useEffect(refreshSaved, [savedEnabled]);

  const onFile = async (f: File) => {
    setFileError('');
    try {
      let text = '';
      if (f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) {
        setParsing('Reading PDF…');
        text = (await extractPdfText(f, (p, n) => setParsing(`Reading page ${p} of ${n}…`))).text;
      } else {
        text = await f.text();
      }
      if (text.trim().length < 200) throw new Error('We could not find enough text in that file. If it is a scanned PDF, try a text-based version.');
      setFileName(f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
      setMaterials(text);
      setFromSaved(false);
      setSaveState('idle');
      runExtract(text);
    } catch (e) {
      setFileError(e instanceof Error ? e.message : 'Could not read that file.');
    } finally {
      setParsing('');
    }
  };

  const clearFile = () => { setFileName(''); setMaterials(''); setFileError(''); setFromSaved(false); setSaveState('idle'); setWitnesses([]); setChosenWitness('random'); };

  const selectSaved = async (c: SavedCaseMeta) => {
    setSavedError(''); setLoadingId(c.id);
    try {
      const full = await getSavedCase(c.id);
      setMaterials(full.text);
      setFileName(full.name);
      setFromSaved(true);
      setSaveState('saved');
      if (full.caseType) setCaseType(full.caseType);
      runExtract(full.text);
    } catch (e) {
      setSavedError(e instanceof Error ? e.message : 'Could not load that case.');
    } finally {
      setLoadingId('');
    }
  };

  const doSave = async () => {
    setSaveState('saving'); setSavedError('');
    try {
      await saveCase(fileName || 'Untitled case', materials, caseType);
      setSaveState('saved');
      refreshSaved();
    } catch (e) {
      setSaveState('idle');
      setSavedError(e instanceof Error ? e.message : 'Could not save.');
    }
  };

  const removeSaved = async (id: string) => {
    try { await deleteSavedCase(id); setSaved(s => s.filter(c => c.id !== id)); } catch { /* ignore */ }
  };

  const hasMaterials = materials.trim().length >= 200;
  const canStart = hasMaterials || (manual && claims.trim() && keyFacts.trim());

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canStart) return;
    let chosenName: string | undefined;
    let chosenArch: WitnessArchetype | 'RANDOM' = witnessType;
    if (hasMaterials && witnesses.length) {
      const w = chosenWitness === 'random' ? witnesses[Math.floor(Math.random() * witnesses.length)] : witnesses.find(x => x.name === chosenWitness);
      if (w) { chosenName = w.name; chosenArch = w.archetype; }
    }
    onStartBattle({ caseType, parties, claims, keyFacts, materials: hasMaterials ? materials : undefined, examinationType, witnessType: chosenArch, witnessName: chosenName });
  };
  const loadExample = () => {
    const ex = EXAMPLES[caseType];
    setParties(ex.parties); setClaims(ex.claims); setKeyFacts(ex.keyFacts);
  };

  return (
    <Page>
      <BackLink onClick={onBack} />
      <p className="eyebrow mb-3">Your case</p>
      <h1 className="mb-10 text-4xl">Bring your own case</h1>

      <form onSubmit={submit}>
        {savedEnabled && saved.length > 0 && (
          <Section step="01" title="Your saved cases">
            <div className="divide-y divide-line overflow-hidden rounded-lg border border-line">
              {saved.map(c => (
                <div key={c.id} className={`flex items-center justify-between gap-4 px-4 py-3 ${fromSaved && fileName === c.name ? 'bg-paper' : 'bg-surface'}`}>
                  <button type="button" onClick={() => selectSaved(c)} className="min-w-0 flex-1 text-left">
                    <p className="truncate font-medium text-ink">{c.name}</p>
                    <p className="text-xs text-ink-muted">
                      {c.caseType ? `${c.caseType === 'CRIMINAL' ? 'Criminal' : 'Civil'} · ` : ''}{c.charCount.toLocaleString()} chars
                      {c.createdAt ? ` · saved ${new Date(c.createdAt).toLocaleDateString()}` : ''}
                    </p>
                  </button>
                  <div className="flex shrink-0 items-center gap-2">
                    {loadingId === c.id ? <Spinner /> : (
                      <button type="button" onClick={() => selectSaved(c)}
                        className={`btn py-1.5 text-sm ${fromSaved && fileName === c.name ? 'bg-ink text-paper' : 'border border-line-strong text-ink hover:border-ink'}`}>
                        {fromSaved && fileName === c.name ? 'Selected' : 'Use'}
                      </button>
                    )}
                    <button type="button" onClick={() => removeSaved(c.id)} className="btn-ghost py-1.5 text-sm" aria-label="Delete">Delete</button>
                  </div>
                </div>
              ))}
            </div>
            {savedError && <p className="mt-2 text-sm text-oxblood">{savedError}</p>}
          </Section>
        )}

        <Section step={savedEnabled && saved.length > 0 ? '02' : '01'} title="Upload your case packet">
          <p className="mb-4 max-w-2xl text-sm text-ink-muted">
            Upload the case file (PDF, .txt, or .md) and the app reads it and builds the examination from the real parties,
            facts, exhibits, and witness accounts — no retyping. Everything stays on your device until you start.
          </p>
          <div className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                {parsing ? (
                  <p className="flex items-center gap-2 text-sm text-ink-muted"><Spinner /> {parsing}</p>
                ) : hasMaterials ? (
                  <>
                    <p className="truncate font-medium">{fileName}{fromSaved ? ' · from your saved cases' : ''}</p>
                    <p className="text-sm text-ink-muted">{materials.length.toLocaleString()} characters{materials.length > CASE_MATERIALS_LIMIT ? ` · first ${CASE_MATERIALS_LIMIT.toLocaleString()} used` : ''}</p>
                  </>
                ) : (
                  <p className="text-sm text-ink-muted">No file yet. PDF works best for case packets.</p>
                )}
                {fileError && <p className="mt-1 text-sm text-oxblood">{fileError}</p>}
              </div>
              <div className="flex items-center gap-3">
                {hasMaterials && !parsing && <button type="button" onClick={clearFile} className="btn-ghost">Clear</button>}
                <label className="btn-secondary cursor-pointer">
                  {hasMaterials ? 'Replace file' : 'Choose file'}
                  <input type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" className="hidden"
                    onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
                </label>
              </div>
            </div>
            {savedEnabled && hasMaterials && !fromSaved && (
              <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
                {saveState === 'saved' ? (
                  <p className="text-sm text-verdict-sustained">Saved to your cases.</p>
                ) : (
                  <button type="button" onClick={doSave} disabled={saveState === 'saving'} className="btn-secondary py-2 text-sm">
                    {saveState === 'saving' ? <><Spinner /> Saving</> : 'Save to my cases'}
                  </button>
                )}
                <span className="text-xs text-ink-muted">Reuse this packet later without re-uploading.</span>
              </div>
            )}
          </div>
          {!hasMaterials && (
            <button type="button" onClick={() => setManual(m => !m)} className="mt-4 text-sm text-ink-muted underline underline-offset-4 hover:text-ink">
              {manual ? 'Hide manual entry' : "Don't have a file? Enter the facts manually"}
            </button>
          )}
        </Section>

        {!hasMaterials && manual && (
          <Section title="Case facts" aside={<button type="button" onClick={loadExample} className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink">Fill in an example</button>}>
            <div className="mb-6 grid max-w-md grid-cols-2 gap-3">
              <Option selected={caseType === 'CIVIL'} onClick={() => setCaseType('CIVIL')} title="Civil" />
              <Option selected={caseType === 'CRIMINAL'} onClick={() => setCaseType('CRIMINAL')} title="Criminal" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label">{caseType === 'CIVIL' ? 'Plaintiff' : 'Prosecution'}</label>
                <input className="input" value={caseType === 'CIVIL' ? parties.plaintiff : parties.prosecution}
                  onChange={e => setParties(p => caseType === 'CIVIL' ? { ...p, plaintiff: e.target.value } : { ...p, prosecution: e.target.value })} />
              </div>
              <div>
                <label className="label">Defendant</label>
                <input className="input" value={parties.defendant} onChange={e => setParties(p => ({ ...p, defendant: e.target.value }))} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">{caseType === 'CIVIL' ? 'Claims' : 'Charges'}</label>
                <input className="input" value={claims} onChange={e => setClaims(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Key facts</label>
                <textarea className="input min-h-[160px]" value={keyFacts} onChange={e => setKeyFacts(e.target.value)}
                  placeholder="One fact per line. The more specific, the better the examination." />
              </div>
            </div>
          </Section>
        )}

        <Section title="Witness" aside={hasMaterials && witnessesBusy ? <span className="flex items-center gap-2 text-sm text-ink-muted"><Spinner /> Finding witnesses…</span> : undefined}>
          {hasMaterials ? (
            witnesses.length ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Option selected={chosenWitness === 'random'} onClick={() => setChosenWitness('random')} title="Choose for me"
                  description="A witness from your case, picked at random." />
                {witnesses.map(w => (
                  <Option key={w.name} selected={chosenWitness === w.name} onClick={() => setChosenWitness(w.name)} title={w.name}
                    description={`${w.role}${ARCHETYPES[w.archetype] ? ` · ${ARCHETYPES[w.archetype].label}` : ''}`} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-muted">{witnessesBusy ? 'Reading your case for its witnesses…' : "We'll pick a witness from your case to examine."}</p>
            )
          ) : (
            <WitnessPicker value={witnessType} onChange={setWitnessType} />
          )}
        </Section>
        <Section title="Examination"><ExamTypePicker value={examinationType} onChange={setExaminationType} /></Section>

        <div className="flex items-center justify-end gap-4 border-t border-line pt-8">
          {!canStart && <span className="text-sm text-ink-muted">Pick a saved case, upload a file, or enter the facts to continue.</span>}
          <button type="submit" disabled={!canStart} className="btn-primary px-6 py-3">Begin examination</button>
        </div>
      </form>
    </Page>
  );
}
