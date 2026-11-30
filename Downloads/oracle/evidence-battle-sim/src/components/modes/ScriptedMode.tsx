import { useState } from 'react';
import { ScriptedQA } from '../../types';
import { parseScript } from '../../services/ai';
import { BackLink, Page } from '../ui';

interface ScriptedModeProps {
  onStartBattle: (script: ScriptedQA[]) => void;
  onBack: () => void;
}

const EXAMPLE = `Q: Where were you on the night of October 15th?
A: I was at the grocery store on Main Street.

Q: What time did you arrive at the store?
A: Around 8:30 PM.

Q: What did you see when you got there?
A: I saw the defendant's car in the parking lot.

Q: How do you know it was the defendant's car?
A: My neighbor told me it was his car.`;

export function ScriptedMode({ onStartBattle, onBack }: ScriptedModeProps) {
  const [text, setText] = useState('');
  const parsed = text.trim() ? parseScript(text) : [];

  return (
    <Page narrow>
      <BackLink onClick={onBack} />
      <p className="eyebrow mb-3">Your script</p>
      <h1 className="mb-3 text-4xl">Paste the examination</h1>
      <p className="mb-8 text-ink-muted">Start each question with <code className="kbd">Q:</code> and each answer with <code className="kbd">A:</code>. The answer key is built as you go.</p>

      <div className="mb-2 flex items-center justify-between">
        <label className="label mb-0">Script</label>
        <button onClick={() => setText(EXAMPLE)} className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink">Use an example</button>
      </div>
      <textarea className="input min-h-[360px] font-mono text-[13px] leading-relaxed" value={text} onChange={e => setText(e.target.value)} placeholder={EXAMPLE} />

      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-ink-muted">{text.trim() ? `${parsed.length} exchange${parsed.length === 1 ? '' : 's'} found` : ''}</p>
        <button disabled={parsed.length === 0} onClick={() => onStartBattle(parsed)} className="btn-primary px-6 py-3">Begin examination</button>
      </div>
    </Page>
  );
}
