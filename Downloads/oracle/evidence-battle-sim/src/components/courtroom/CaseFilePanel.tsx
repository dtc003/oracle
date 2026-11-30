import { CaseFile } from '../../types';
import { ARCHETYPES } from '../../content/examStructures';

export function CaseFilePanel({ caseFile }: { caseFile: CaseFile }) {
  const w = caseFile.witness;
  return (
    <div className="space-y-7 text-[15px] leading-relaxed text-ink-soft">
      <div>
        <p className="eyebrow mb-2">{caseFile.caseType === 'CRIMINAL' ? 'Criminal' : 'Civil'} case</p>
        <h2 className="text-3xl">{caseFile.caption}</h2>
        <p className="mt-3">{caseFile.summary}</p>
      </div>
      <div>
        <p className="eyebrow mb-2">Key facts</p>
        <ul className="space-y-1.5">{caseFile.keyFacts.map((f, i) => <li key={i} className="flex gap-3"><span className="text-ink-faint">—</span><span>{f}</span></li>)}</ul>
      </div>
      {caseFile.exhibits.length > 0 && (
        <div>
          <p className="eyebrow mb-2">Exhibits</p>
          <ul className="space-y-2">{caseFile.exhibits.map(e => <li key={e.id}><span className="font-medium text-ink">{e.id}. {e.title}.</span> {e.description}</li>)}</ul>
        </div>
      )}
      <div>
        <p className="eyebrow mb-2">Witness</p>
        <p><span className="font-medium text-ink">{w.name}</span>, {w.role} · {ARCHETYPES[w.archetype]?.label}. Called by {w.calledBy}.</p>
        <p className="mt-1 text-ink-muted">{w.background}</p>
      </div>
      <div>
        <p className="eyebrow mb-2">{w.archetype === 'EXPERT' ? 'Report summary' : 'Sworn statement'}</p>
        <blockquote className="whitespace-pre-wrap border-l border-line-strong pl-5 font-serif text-[16.5px] leading-[1.7] text-ink">{w.statement}</blockquote>
      </div>
    </div>
  );
}
