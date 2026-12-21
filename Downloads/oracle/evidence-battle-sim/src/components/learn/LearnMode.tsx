import { useEffect, useMemo, useState } from 'react';
import { LearnPackContext, LearnRuleset, PACKS, packRule, useLearnPack } from '../../content/learn';
import { Page } from '../ui';
import { Flashcards } from './Flashcards';
import { Match } from './Match';
import { User } from '../../types';
import { LessonPage } from './LessonPage';
import { BetaBadge } from './parts';
import { PracticeDrill } from './PracticeDrill';
import { LearnRoute, isBareLearnHash, learnHash, parseLearnHash, parseLearnRuleset } from './route';

const RULESET_KEY = 'oracle.learnRuleset';
const storedRuleset = (): LearnRuleset => { try { return localStorage.getItem(RULESET_KEY) === 'UTAH' ? 'UTAH' : 'AMTA'; } catch { return 'AMTA'; } };

/** The rulebook switch at the top of every Learn page. */
function RulesetToggle({ value, onChange }: { value: LearnRuleset; onChange: (r: LearnRuleset) => void }) {
  return (
    <div className="mx-auto max-w-6xl px-6 pt-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="eyebrow">Rulebook</span>
        <div role="radiogroup" aria-label="Rulebook" className="inline-flex rounded-full border border-line-strong p-0.5">
          {(['AMTA', 'UTAH'] as LearnRuleset[]).map(id => (
            <button key={id} role="radio" aria-checked={value === id} onClick={() => onChange(id)}
              className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${value === id ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'}`}>
              {PACKS[id].label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Home({ go, onSwitch }: { go: (r: LearnRoute) => void; onSwitch: (r: LearnRuleset) => void }) {
  const pack = useLearnPack();
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const utah = pack.id === 'UTAH';
  const rules = useMemo(() => pack.rules.filter(r => {
    if (!query) return true;
    const l = pack.lessonByRule[r.number];
    return r.number.includes(query) || r.title.toLowerCase().includes(query) || (l?.summary.toLowerCase().includes(query) ?? false)
      || pack.cards.some(c => c.rule === r.number && c.name.toLowerCase().includes(query));
  }), [query, pack]);
  const topics = pack.topics.filter(t => !query || t.title.toLowerCase().includes(query) || t.rules.some(r => r.includes(query)));
  const articles = [...new Set(rules.map(r => r.article))];

  return (
    <Page>
      <div className="max-w-3xl pb-10 pt-2">
        <p className="eyebrow mb-4">Learn the rules <BetaBadge /></p>
        {utah ? (
          <h1 className="text-5xl leading-[1.05] sm:text-6xl">Utah mock trial rules, <span className="italic text-ink-muted">rule by rule.</span></h1>
        ) : (
          <h1 className="text-5xl leading-[1.05] sm:text-6xl">Midlands Rules of Evidence, <span className="italic text-ink-muted">rule by rule.</span></h1>
        )}
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">
          {utah
            ? 'The Utah Simplified Mock Trial Rules of Evidence and the trial rules from the Utah Rules of Competition. Plain-English lessons, how Utah differs from AMTA and real courtrooms, and practice drills for each rule.'
            : 'Plain-English lessons, examples to test yourself on, how real courtrooms differ, and practice drills for each rule.'}
        </p>
        {!utah && (
          <p className="mt-3 text-sm text-ink-muted">Competing in Utah? <button onClick={() => onSwitch('UTAH')} className="underline decoration-line-strong underline-offset-4 hover:text-ink">Switch to the Utah rules</button>.</p>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          <button onClick={() => go({ view: 'topic', id: 'hearsay' })} className="btn-primary px-5 py-3">Start with hearsay</button>
          <button onClick={() => go({ view: 'cards' })} className="btn-secondary px-5 py-3">Flashcards · {pack.cards.length} cards</button>
          <button onClick={() => go({ view: 'match' })} className="btn-secondary px-5 py-3">Match game</button>
        </div>
        <p className="mt-5 text-xs text-ink-muted">{pack.versionNote} Lessons are drafts under coach review.</p>
      </div>

      <div className="mb-10">
        <input className="input max-w-md" value={q} onChange={e => setQ(e.target.value)} placeholder={utah ? 'Search by number or name (e.g. 803, excited, 4.13)' : 'Search by number or name (e.g. 803, excited, habit)'} />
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
          <h2 className="mb-4 text-2xl">{a === 'C'
            ? <><span className="mr-3 font-serif text-sm text-ink-faint">Utah</span>{pack.articleNames[a]}</>
            : <><span className="mr-3 font-serif text-sm text-ink-faint">Article {a}</span>{pack.articleNames[a]}</>}</h2>
          <div className="divide-y divide-line border-y border-line">
            {rules.filter(r => r.article === a).map(r => {
              const l = pack.lessonByRule[r.number];
              const omitted = pack.omittedByRule[r.number];
              return (
                <button key={r.number} onClick={() => go({ view: 'rule', id: r.number })}
                  className={`grid w-full grid-cols-[88px_minmax(0,1fr)] gap-4 py-3.5 text-left hover:bg-surface sm:grid-cols-[88px_minmax(0,320px)_minmax(0,1fr)] ${r.omitted ? 'opacity-60' : ''}`}>
                  <span className="pl-2 font-serif text-lg">{r.number}</span>
                  <span className="font-medium">{r.omitted ? (omitted ? `${utah ? 'Not applicable' : 'Omitted'} (federal: ${omitted.federalTitle})` : utah ? 'Not applicable' : 'Omitted') : r.title}</span>
                  <span className="col-span-2 col-start-2 text-sm text-ink-muted sm:col-span-1 sm:col-start-auto">{r.omitted ? `Not part of the ${pack.shortName} rules` : l?.summary}</span>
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

/** Where a page lives in the other rulebook, or the Learn home if it has no twin there. */
function twinRoute(route: LearnRoute, target: LearnRuleset): LearnRoute {
  const pack = PACKS[target];
  if (route.view === 'topic') return pack.topicById[route.id] ? route : { view: 'home' };
  if (route.view === 'rule') { const r = packRule(pack, route.id); return r && !r.omitted ? route : { view: 'home' }; }
  if (route.view === 'practice') {
    const ok = route.kind === 'topic' ? !!pack.topicById[route.id] : !!pack.lessonByRule[route.id];
    return ok ? route : { view: 'home' };
  }
  return route;
}

export function LearnMode({ onFullBattle, email, user, onLogin }: {
  onFullBattle: (objectionIds: string[], topicId?: string, ruleset?: LearnRuleset) => void;
  email?: string;
  user: User | null;
  onLogin: () => void;
}) {
  const [route, setRoute] = useState<LearnRoute>(() => parseLearnHash(window.location.hash) ?? { view: 'home' });
  const [ruleset, setRuleset] = useState<LearnRuleset>(() => {
    const h = window.location.hash;
    return isBareLearnHash(h) ? storedRuleset() : parseLearnRuleset(h) ?? storedRuleset();
  });

  // The top bar opens a bare "#learn": show the student's last rulebook and put it in the address.
  useEffect(() => {
    if (isBareLearnHash(window.location.hash) && ruleset === 'UTAH') window.history.replaceState(null, '', learnHash({ view: 'home' }, 'UTAH'));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash;
      const r = parseLearnHash(h);
      if (!r) return;
      setRoute(r);
      if (!isBareLearnHash(h)) setRuleset(parseLearnRuleset(h) ?? 'AMTA');
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('popstate', onHash); };
  }, []);

  const go = (r: LearnRoute, rs: LearnRuleset = ruleset) => {
    const h = learnHash(r, rs);
    if (window.location.hash !== h) window.history.pushState(null, '', h);
    setRoute(r);
    window.scrollTo({ top: 0 });
  };

  const switchRuleset = (rs: LearnRuleset) => {
    if (rs === ruleset) return;
    try { localStorage.setItem(RULESET_KEY, rs); } catch { /* ignore */ }
    setRuleset(rs);
    go(twinRoute(route, rs), rs);
  };

  const pack = PACKS[ruleset];
  const goHere = (r: LearnRoute) => go(r);
  let view;
  switch (route.view) {
    case 'topic':
    case 'rule':
      view = <LessonPage key={`${ruleset}/${route.view}/${route.id}`} route={route} go={goHere} onFullBattle={onFullBattle} email={email} />;
      break;
    case 'cards':
      view = <Flashcards key={ruleset} go={goHere} />;
      break;
    case 'match':
      view = <Match key={ruleset} go={goHere} user={user} onLogin={onLogin} />;
      break;
    case 'practice':
      view = <PracticeDrill key={`${ruleset}/${route.kind}/${route.id}`} route={route} go={goHere} onFullBattle={onFullBattle} />;
      break;
    default:
      view = <Home go={goHere} onSwitch={switchRuleset} />;
  }

  return (
    <LearnPackContext.Provider value={pack}>
      <RulesetToggle value={ruleset} onChange={switchRuleset} />
      {view}
    </LearnPackContext.Provider>
  );
}
