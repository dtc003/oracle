import React, { useState } from 'react';
import { CaseType, ExaminationType, CaseBasedModeConfig, WitnessArchetype } from '../../types';
import { BackLink, Option, Page, Section } from '../ui';
import { ExamTypePicker, WitnessPicker } from './WitnessPicker';

interface CaseBasedModeProps {
  onStartBattle: (config: CaseBasedModeConfig) => void;
  onBack: () => void;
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

export function CaseBasedMode({ onStartBattle, onBack }: CaseBasedModeProps) {
  const [caseType, setCaseType] = useState<CaseType>('CIVIL');
  const [examinationType, setExaminationType] = useState<ExaminationType>('DIRECT');
  const [witnessType, setWitnessType] = useState<WitnessArchetype | 'RANDOM'>('LAY');
  const [parties, setParties] = useState({ plaintiff: '', defendant: '', prosecution: '' });
  const [claims, setClaims] = useState('');
  const [keyFacts, setKeyFacts] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartBattle({ caseType, parties, claims, keyFacts, examinationType, witnessType });
  };
  const loadExample = () => {
    const ex = EXAMPLES[caseType];
    setParties(ex.parties); setClaims(ex.claims); setKeyFacts(ex.keyFacts);
  };

  return (
    <Page>
      <BackLink onClick={onBack} />
      <p className="eyebrow mb-3">Your case</p>
      <h1 className="mb-10 text-4xl">Describe the case</h1>

      <form onSubmit={submit}>
        <Section step="01" title="The case" aside={<button type="button" onClick={loadExample} className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink">Fill in an example</button>}>
          <div className="mb-6 grid max-w-md grid-cols-2 gap-3">
            <Option selected={caseType === 'CIVIL'} onClick={() => setCaseType('CIVIL')} title="Civil" />
            <Option selected={caseType === 'CRIMINAL'} onClick={() => setCaseType('CRIMINAL')} title="Criminal" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label">{caseType === 'CIVIL' ? 'Plaintiff' : 'Prosecution'}</label>
              <input className="input" required value={caseType === 'CIVIL' ? parties.plaintiff : parties.prosecution}
                onChange={e => setParties(p => caseType === 'CIVIL' ? { ...p, plaintiff: e.target.value } : { ...p, prosecution: e.target.value })} />
            </div>
            <div>
              <label className="label">Defendant</label>
              <input className="input" required value={parties.defendant} onChange={e => setParties(p => ({ ...p, defendant: e.target.value }))} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">{caseType === 'CIVIL' ? 'Claims' : 'Charges'}</label>
              <input className="input" required value={claims} onChange={e => setClaims(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Key facts</label>
              <textarea className="input min-h-[160px]" required value={keyFacts} onChange={e => setKeyFacts(e.target.value)}
                placeholder="One fact per line. The more specific, the better the examination." />
            </div>
          </div>
        </Section>
        <Section step="02" title="Witness"><WitnessPicker value={witnessType} onChange={setWitnessType} /></Section>
        <Section step="03" title="Examination"><ExamTypePicker value={examinationType} onChange={setExaminationType} /></Section>
        <div className="flex justify-end border-t border-line pt-8">
          <button type="submit" className="btn-primary px-6 py-3">Begin examination</button>
        </div>
      </form>
    </Page>
  );
}
