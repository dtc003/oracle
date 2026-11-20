import { useState } from 'react';
import { CaseFile } from '../../types';

export function CaseFilePanel({ caseFile }: { caseFile: CaseFile }) {
  const [open, setOpen] = useState(false);
  const w = caseFile.witness;
  return (
    <div className="bg-white rounded-xl shadow-lg p-5 text-sm">
      <button onClick={() => setOpen(!open)} className="w-full flex justify-between items-center font-bold text-navy-900 font-serif text-lg">
        Case file <span className="text-sm text-gray-500">{open ? 'Hide' : 'Show'}</span>
      </button>
      {!open && <p className="text-gray-600 mt-2 line-clamp-3">{caseFile.summary}</p>}
      {open && (
        <div className="mt-3 space-y-4 text-gray-800">
          <p>{caseFile.summary}</p>
          <div>
            <p className="font-bold text-xs uppercase text-gray-500 mb-1">Key facts</p>
            <ul className="list-disc pl-5 space-y-1">{caseFile.keyFacts.map((f, i) => <li key={i}>{f}</li>)}</ul>
          </div>
          {caseFile.exhibits.length > 0 && (
            <div>
              <p className="font-bold text-xs uppercase text-gray-500 mb-1">Exhibits</p>
              <ul className="space-y-1">{caseFile.exhibits.map(e => <li key={e.id}><span className="font-semibold">{e.id}: {e.title}</span> — {e.description}</li>)}</ul>
            </div>
          )}
          <div>
            <p className="font-bold text-xs uppercase text-gray-500 mb-1">Witness: {w.name}, {w.role}</p>
            <p className="text-gray-600 mb-2">{w.background}</p>
            <p className="font-bold text-xs uppercase text-gray-500 mb-1">Sworn statement</p>
            <p className="whitespace-pre-wrap bg-amber-50 border border-amber-200 rounded p-3 font-serif leading-relaxed">{w.statement}</p>
          </div>
        </div>
      )}
    </div>
  );
}
