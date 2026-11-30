import { ExaminationType, WitnessArchetype } from '../../types';
import { ARCHETYPES, ARCHETYPE_ORDER } from '../../content/examStructures';
import { Option } from '../ui';

export function WitnessPicker({ value, onChange }: { value: WitnessArchetype | 'RANDOM'; onChange: (v: WitnessArchetype | 'RANDOM') => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Option selected={value === 'RANDOM'} onClick={() => onChange('RANDOM')} title="Surprise me" description="Any witness type, chosen at random." />
      {ARCHETYPE_ORDER.map(a => (
        <Option key={a} selected={value === a} onClick={() => onChange(a)} title={ARCHETYPES[a].label} description={ARCHETYPES[a].short} />
      ))}
    </div>
  );
}

export function ExamTypePicker({ value, onChange }: { value: ExaminationType; onChange: (v: ExaminationType) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Option selected={value === 'DIRECT'} onClick={() => onChange('DIRECT')} title="Direct examination"
        description="You're opposing counsel. Watch for leading questions, narratives, hearsay, and speculation." />
      <Option selected={value === 'CROSS'} onClick={() => onChange('CROSS')} title="Cross-examination"
        description="You're defending your witness. Watch for argumentative, compound, and misleading questions." />
    </div>
  );
}
