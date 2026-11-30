import { useState } from 'react';
import { AIGeneratedModeConfig, ExaminationType, WitnessArchetype } from '../../types';
import { BackLink, Option, Page, Section } from '../ui';
import { ExamTypePicker, WitnessPicker } from './WitnessPicker';

interface AIGeneratedModeProps {
  onStartBattle: (config: AIGeneratedModeConfig) => void;
  onBack: () => void;
}

export function AIGeneratedMode({ onStartBattle, onBack }: AIGeneratedModeProps) {
  const [scenarioType, setScenarioType] = useState<'CIVIL' | 'CRIMINAL' | 'RANDOM'>('RANDOM');
  const [examType, setExamType] = useState<ExaminationType>('DIRECT');
  const [witness, setWitness] = useState<WitnessArchetype | 'RANDOM'>('RANDOM');

  return (
    <Page>
      <BackLink onClick={onBack} />
      <p className="eyebrow mb-3">Generated case</p>
      <h1 className="mb-10 text-4xl">Set up the examination</h1>

      <Section step="01" title="Witness">
        <WitnessPicker value={witness} onChange={setWitness} />
      </Section>
      <Section step="02" title="Examination">
        <ExamTypePicker value={examType} onChange={setExamType} />
      </Section>
      <Section step="03" title="Case">
        <div className="grid gap-3 sm:grid-cols-3">
          <Option selected={scenarioType === 'RANDOM'} onClick={() => setScenarioType('RANDOM')} title="Either" />
          <Option selected={scenarioType === 'CIVIL'} onClick={() => setScenarioType('CIVIL')} title="Civil" />
          <Option selected={scenarioType === 'CRIMINAL'} onClick={() => setScenarioType('CRIMINAL')} title="Criminal" />
        </div>
      </Section>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
        <p className="max-w-md text-sm text-ink-muted">
          It takes about 30–60 seconds to write the case file and the full examination. You can read the witness statement while you wait.
        </p>
        <button onClick={() => onStartBattle({ preferredScenarioType: scenarioType, examinationType: examType, witnessType: witness })} className="btn-primary px-6 py-3">
          Begin examination
        </button>
      </div>
    </Page>
  );
}
