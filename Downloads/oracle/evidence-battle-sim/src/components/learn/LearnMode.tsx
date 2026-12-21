import { useEffect, useMemo, useState } from 'react';
import { ARTICLE_NAMES, LESSON_BY_RULE, LEARN_VERSION_NOTE, MIDLANDS_RULES, OMITTED_BY_RULE, RULE_CARDS, TOPICS } from '../../content/learn';
import { Page } from '../ui';
import { Flashcards } from './Flashcards';
import { Match } from './Match';
import { User } from '../../types';
import { LessonPage } from './LessonPage';
import { BetaBadge } from './parts';
import { PracticeDrill } from './PracticeDrill';
import { LearnRoute, learnHash, parseLearnHash } from './route';

function Home({ go }: { go: (r: LearnRoute) => void }) {
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const rules = useMemo(() => MIDLANDS_RULES.filter(r => {
    if (!query) return true;
    const l = LESSON_BY_RULE[r.number];
    return r.number.includes(query) || r.title.toLowerCase().includes(query) || (l?.summary.toLowerCase().includes(query) ?? false)
      || RULE_CARDS.some(c => c.rule === r.number && c.name.toLowerCase().includes(query));
  }), [query]);
  const topics = TOPICS.filter(t => !query || t.title.toLowerCase().includes(query) || t.rules.some(r => r.includes(query)));
  const articles = [...new Set(rules.map(r => r.article))];

  return (
    <Page>
      <div className="max-w-3xl pb-10 pt-2">
        <p className="eyebrow mb-4">Learn the rules <BetaBadge /></p>
        <h1 className="text-5xl leading-[1.05] sm:text-6xl">Midlands Rules of Evidence, <span className="italic text-ink-muted">rule by rule.</span></h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">
          Plain-English lessons, examples to test yourself on, how real courtrooms differ, and practice drills for each rule.
          Learn mode covers the AMTA rules only for now.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button onClick={() => go({ view: 'topic', id: 'hearsay' })} className="btn-primary px-5 py-3">Start with hearsay</button>
          <button onClick={() => go({ view: 'cards' })} className="btn-secondary px-5 py-3">Flashcards · {RULE_CARDS.length} cards</button>
          <button onClick={() => go({ view: 'match' })} className="btn-secondary px-5 py-3">Match game</button>
        </div>
        <p className="mt-5 text-xs text-ink-muted">{LEARN_VERSION_NOTE} Lessons are drafts under coach review.</p>
      </div>

      <div className="mb-10">
        <input className="input max-w-md" value={q} onChange={e => setQ(e.target.value)} placeholder="Search by number or name (e.g. 803, excited, habit)" />
      </div>

      {topics.length > 0 && (
        <section className="border-t border-line py-8">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="text-2xl">Core objections</h2>
            <span className="text-sm text-ink-muted">The ones you'll hear every round</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map(t => (
              <button key={t.id} onClick={() => go({ view: 'topic', id: t.id })} className="option">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-serif text-xl">{t.title}</span>
                  <span className="shrink-0 text-xs text-ink-muted">{t.rules.join(' · ')}</span>
                </div>
                <p className="mt-2 text-sm leading-snug text-ink-muted">{t.summary}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {articles.map(a => (
        <section key={a} className="border-t border-line py-8">
          <h2 className="mb-4 text-2xl"><span className="mr-3 font-serif text-sm text-ink-faint">Article {a}</span>{ARTICLE_NAMES[a]}</h2>
          <div className="divide-y divide-line border-y border-line">
            {rules.filter(r => r.article === a).map(r => {
              const l = LESSON_BY_RULE[r.number];
              const omitted = OMITTED_BY_RULE[r.number];
              return (
                <button key={r.number} onClick={() => go({ view: 'rule', id: r.number })}
                  className={`grid w-full grid-cols-[64px_minmax(0,1fr)] gap-4 py-3.5 text-left hover:bg-surface sm:grid-cols-[64px_minmax(0,320px)_minmax(0,1fr)] ${r.omitted ? 'opacity-60' : ''}`}>
                  <span className="pl-2 font-serif text-lg">{r.number}</span>
                  <span className="font-medium">{r.omitted ? (omitted ? `Omitted (federal: ${omitted.federalTitle})` : 'Omitted') : r.title}</span>
                  <span className="col-span-2 col-start-2 text-sm text-ink-muted sm:col-span-1 sm:col-start-auto">{r.omitted ? 'Not part of the Midlands rules' : l?.summary}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      {rules.length === 0 && topics.length === 0 && <p className="text-ink-muted">Nothing matches "{q}".</p>}
    </Page>
  );
}

export function LearnMode({ onFullBattle, email, user, onLogin }: {
  onFullBattle: (objectionIds: string[], topicId?: string) => void;
  email?: string;
  user: User | null;
  onLogin: () => void;
}) {
  const [route, setRoute] = useState<LearnRoute>(() => parseLearnHash(window.location.hash) ?? { view: 'home' });

  useEffect(() => {
    const onHash = () => { const r = parseLearnHash(window.location.hash); if (r) setRoute(r); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = (r: LearnRoute) => {
    const h = learnHash(r);
    if (window.location.hash !== h) window.history.pushState(null, '', h);
    setRoute(r);
    window.scrollTo({ top: 0 });
  };

  switch (route.view) {
    case 'topic':
    case 'rule':
      return <LessonPage key={`${route.view}/${route.id}`} route={route} go={go} onFullBattle={onFullBattle} email={email} />;
    case 'cards':
      return <Flashcards go={go} />;
    case 'match':
      return <Match go={go} user={user} onLogin={onLogin} />;
    case 'practice':
      return <PracticeDrill key={`${route.kind}/${route.id}`} route={route} go={go} onFullBattle={onFullBattle} />;
    default:
      return <Home go={go} />;
  }
}
