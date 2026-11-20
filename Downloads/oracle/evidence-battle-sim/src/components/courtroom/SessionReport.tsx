import { BattleSessionV2 } from '../../types';

export function SessionReport({ session, onExit }: { session: BattleSessionV2; onExit: () => void }) {
  const objs = session.objections;
  const avg = objs.length ? objs.reduce((s, o) => s + o.grade.total, 0) / objs.length : 0;
  const good = objs.filter(o => o.grade.shouldHaveObjected && o.grade.scores.identification >= 3).length;
  const unnecessary = objs.filter(o => !o.grade.shouldHaveObjected).length;
  const opportunities = good + session.missed.length + objs.filter(o => o.grade.shouldHaveObjected && o.grade.scores.identification < 3).length;
  const catchRate = opportunities ? Math.round((good / opportunities) * 100) : 0;

  const byType = new Map<string, { caught: number; missed: number }>();
  objs.filter(o => o.grade.shouldHaveObjected).forEach(o => {
    const k = o.grade.bestObjection || 'Other';
    const v = byType.get(k) || { caught: 0, missed: 0 };
    if (o.grade.scores.identification >= 3) v.caught++; else v.missed++;
    byType.set(k, v);
  });
  session.missed.forEach(m => {
    const v = byType.get(m.issue.objectionName) || { caught: 0, missed: 0 };
    v.missed++;
    byType.set(m.issue.objectionName, v);
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-black font-serif text-navy-900">Session review</h1>
          <p className="text-gray-600">{session.caseFile?.caption || 'Scripted examination'}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 text-center">
            {[
              ['Catch rate', `${catchRate}%`],
              ['Avg objection score', objs.length ? avg.toFixed(1) : '—'],
              ['Missed', String(session.missed.length)],
              ['Unnecessary objections', String(unnecessary)],
            ].map(([l, v]) => (
              <div key={l} className="bg-navy-50 rounded-lg p-4">
                <div className="text-3xl font-black text-navy-900">{v}</div>
                <div className="text-xs text-gray-600 mt-1">{l}</div>
              </div>
            ))}
          </div>
        </div>

        {byType.size > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-xl font-bold font-serif text-navy-900 mb-4">By objection type</h2>
            <div className="space-y-2">
              {[...byType.entries()].sort((a, b) => b[1].missed - a[1].missed).map(([k, v]) => (
                <div key={k} className="flex items-center gap-3 text-sm">
                  <span className="w-56 font-semibold text-gray-800">{k}</span>
                  <div className="flex-1 h-3 bg-gray-100 rounded overflow-hidden flex">
                    <div className="bg-green-500" style={{ width: `${(v.caught / (v.caught + v.missed)) * 100}%` }} />
                    <div className="bg-orange-400" style={{ width: `${(v.missed / (v.caught + v.missed)) * 100}%` }} />
                  </div>
                  <span className="w-24 text-right text-gray-600">{v.caught} caught · {v.missed} missed</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-3">Your weakest types get planted more often in your next sessions.</p>
          </div>
        )}

        {objs.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-xl font-bold font-serif text-navy-900 mb-4">Your objections</h2>
            <div className="space-y-4">
              {objs.map(o => (
                <div key={o.id} className="border-l-4 border-navy-600 pl-4">
                  <p className="text-xs text-gray-500 uppercase">{o.target === 'QUESTION' ? 'Question' : 'Answer'}: “{o.targetText}”</p>
                  <p className="text-sm mt-1"><span className="font-semibold">You:</span> {o.objectionText}</p>
                  <p className="text-sm"><span className="font-semibold">Ruling:</span> {o.grade.ruling} · {o.grade.total}/10</p>
                  <p className="text-sm text-gray-700 mt-1">{o.grade.feedback}</p>
                  <p className="text-sm text-navy-900 mt-1"><span className="font-semibold">Model:</span> {o.grade.modelObjection}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {session.missed.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-xl font-bold font-serif text-navy-900 mb-4">What you let in</h2>
            <div className="space-y-4">
              {session.missed.map((m, i) => (
                <div key={i} className="border-l-4 border-orange-500 pl-4">
                  <p className="text-xs text-gray-500 uppercase">{m.target === 'QUESTION' ? 'Question' : 'Answer'}: “{m.text}”</p>
                  <p className="text-sm mt-1"><span className="font-semibold">{m.issue.objectionName}</span> (Rule {m.issue.rule}) — {m.issue.explanation}</p>
                  {m.issue.colorableResponse && m.issue.colorableResponse.toLowerCase() !== 'none' && (
                    <p className="text-xs text-gray-600 mt-1">Expect counsel to respond: {m.issue.colorableResponse}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <button onClick={onExit} className="w-full bg-gold-600 hover:bg-gold-700 text-white font-bold py-4 rounded-xl text-lg">Back to home</button>
      </div>
    </div>
  );
}
