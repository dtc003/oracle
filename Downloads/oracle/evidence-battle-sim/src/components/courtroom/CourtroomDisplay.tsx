import { useEffect, useRef } from 'react';
import { TranscriptEntry } from '../../types';

interface Props { transcript: TranscriptEntry[]; witnessName?: string }

function label(e: TranscriptEntry, witnessName?: string) {
  switch (e.type) {
    case 'QUESTION': return { tag: 'Q', who: 'Examining counsel' };
    case 'ANSWER': return { tag: 'A', who: witnessName || 'Witness' };
    case 'OBJECTION': return { tag: '', who: 'You' };
    case 'RULING': return { tag: '', who: 'The Court' };
    default: return { tag: '', who: e.role === 'OPPOSING_COUNSEL' ? 'You' : 'Examining counsel' };
  }
}

export function CourtroomDisplay({ transcript, witnessName }: Props) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [transcript.length]);

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl px-8 py-10">
        <p className="eyebrow mb-8 text-center">Transcript of proceedings</p>
        {transcript.length === 0 && <p className="text-center text-ink-faint">The examination will appear here.</p>}
        <ol className="space-y-5">
          {transcript.map(e => {
            const { tag, who } = label(e, witnessName);
            const isYou = who === 'You';
            const isCourt = e.type === 'RULING';
            return (
              <li key={e.id} className={`grid grid-cols-[2.25rem_1fr] gap-x-3 ${isYou ? 'border-l-2 border-oxblood -ml-[2px] pl-0' : ''} ${isCourt ? 'rounded-md bg-ink/[0.035] py-3' : ''}`}>
                <span className={`pt-[3px] text-right font-serif text-lg leading-none ${tag ? 'text-ink' : 'text-transparent'}`}>{tag || '·'}</span>
                <div>
                  <p className={`mb-1 text-[11px] font-medium uppercase tracking-eyebrow ${isYou ? 'text-oxblood' : 'text-ink-muted'}`}>{who}</p>
                  <p className={`text-[15.5px] leading-relaxed ${isCourt ? 'font-serif text-[17px] italic' : ''} ${e.type === 'ANSWER' ? 'text-ink-soft' : 'text-ink'}`}>{e.content}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <div ref={end} className="h-8" />
      </div>
    </div>
  );
}
