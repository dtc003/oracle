import { ReactNode } from 'react';
import {
  ARTICLE_NAMES, LESSON_BY_RULE, OMITTED_BY_RULE, TOPIC_BY_ID, getRule, topicsForRule, baseRule,
} from '../../content/learn';
import { DrillMode } from '../../services/learnAI';
import { BackLink, Page } from '../ui';
import { AskCoach } from './AskCoach';
import { BetaBadge, Block, Bullets, CaseList, DraftNote, ExampleCard, Paras, RuleText, Scripts, SuggestCorrection } from './parts';
import { LearnRoute } from './route';

const MODES: { id: DrillMode; title: string; blurb: string }[] = [
  { id: 'OBJECT', title: 'Object', blurb: 'You\'re opposing counsel. Spot it, name it, or let it in.' },
  { id: 'DEFEND', title: 'Defend', blurb: 'You asked the question. Answer the objection.' },
  { id: 'JUDGE', title: 'Judge', blurb: 'Both sides argue. You rule.' },
];

function PracticePanel({ kind, id, objectionIds, go, onFullBattle }: {
  kind: 'topic' | 'rule'; id: string; objectionIds: string[]; go: (r: LearnRoute) => void; onFullBattle?: () => void;
}) {
  return (
    <div className="card p-5">
      <p className="eyebrow mb-1">Practice this {kind === 'topic' ? 'objection' : 'rule'}</p>
      <p className="mb-4 text-sm text-ink-muted">Five quick moments, a mix of real problems and traps.</p>
      <div className="space-y-2">
        {MODES.map(m => (
          <button key={m.id} onClick={() => go({ view: 'practice', kind, id, mode: m.id })}
            className="option w-full">
            <span className="font-medium">{m.title}</span>
            <span className="mt-0.5 block text-sm text-ink-muted">{m.blurb}</span>
          </button>
        ))}
      </div>
      {objectionIds.length > 0 && onFullBattle && (
        <button onClick={onFullBattle} className="btn-secondary mt-4 w-full">Full examination drill</button>
      )}
    </div>
  );
}

function Layout({ main, side }: { main: ReactNode; side: ReactNode }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0">{main}</div>
      <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">{side}</aside>
    </div>
  );
}

export function LessonPage({ route, go, onFullBattle, email }: {
  route: Extract<LearnRoute, { view: 'topic' | 'rule' }>;
  go: (r: LearnRoute) => void;
  onFullBattle: (objectionIds: string[], topicId?: string) => void;
  email?: string;
}) {
  const back = <BackLink onClick={() => go({ view: 'home' })}>All rules</BackLink>;

  /* ---------------- Core topic ---------------- */
  if (route.view === 'topic') {
    const t = TOPIC_BY_ID[route.id];
    if (!t) return <Page>{back}<p>That lesson wasn't found.</p></Page>;
    return (
      <Page>
        {back}
        <Layout
          main={
            <>
              <p className="eyebrow mb-3">Core objection · Rules {t.rules.join(', ')} <BetaBadge /></p>
              <h1 className="mb-5 text-5xl leading-tight">{t.title}</h1>
              <p className="mb-4 max-w-2xl font-serif text-xl leading-snug text-ink-soft">{t.summary}</p>
              <DraftNote />

              <Block title="The rule">
                <div className="space-y-2">{t.rules.map(r => <RuleText key={r} refNum={r} />)}</div>
              </Block>
              <Block title="What it means"><Paras items={t.explanation} /></Block>
              <Block title="Run the test"><Bullets items={t.test} numbered /></Block>
              <Block title="How to say it">
                <div className="grid gap-6 md:grid-cols-2">
                  <Scripts label="Objecting" items={t.sayIt} />
                  <div><p className="eyebrow mb-3">Responding</p><Bullets items={t.respond} /></div>
                </div>
              </Block>
              <Block title="Examples">
                <div className="space-y-3">{t.examples.map((ex, i) => <ExampleCard key={i} ex={ex} n={i + 1} />)}</div>
              </Block>
              <Block title="Common mistakes"><Bullets items={t.pitfalls} /></Block>
              <Block title="In real courtrooms"><Bullets items={t.realWorld} /></Block>
              {t.caseLaw && t.caseLaw.length > 0 && <Block title="Midlands case law"><CaseList refs={t.caseLaw} /></Block>}
              <Block title="Ask a question">
                <AskCoach
                  lesson={{ title: t.title, ruleRefs: t.rules, summary: t.summary, explanation: t.explanation, realWorld: t.realWorld, caseIds: (t.caseLaw ?? []).map(c => c.id) }}
                  starters={[`What's the most common mistake with ${t.title.toLowerCase().replace(/ \(.*/, '')}?`, 'Give me another example', 'How would a judge likely rule on a close call?']}
                />
              </Block>
            </>
          }
          side={
            <>
              <PracticePanel kind="topic" id={t.id} objectionIds={t.objectionIds} go={go} onFullBattle={() => onFullBattle(t.objectionIds, t.id)} />
              <div className="card p-5">
                <p className="eyebrow mb-3">Rules in this lesson</p>
                <div className="flex flex-wrap gap-2">
                  {t.rules.map(r => (
                    <button key={r} onClick={() => go({ view: 'rule', id: baseRule(r) })} className="rounded-sm border border-line-strong px-2 py-1 text-sm hover:border-ink">{r}</button>
                  ))}
                </div>
              </div>
              <SuggestCorrection lessonKey={`topic/${t.id}`} email={email} />
            </>
          }
        />
      </Page>
    );
  }

  /* ---------------- Single rule ---------------- */
  const rule = getRule(route.id);
  if (!rule) return <Page>{back}<p>That rule wasn't found.</p></Page>;

  if (rule.omitted) {
    const n = OMITTED_BY_RULE[rule.number];
    return (
      <Page narrow>
        {back}
        <p className="eyebrow mb-3">Rule {rule.number} · Article {rule.article} <BetaBadge /></p>
        <h1 className="mb-4 text-4xl">Omitted in Midlands</h1>
        {n && (
          <>
            <p className="mb-2 text-sm text-ink-muted">In the Federal Rules of Evidence, Rule {rule.number} is:</p>
            <p className="mb-6 font-serif text-2xl leading-snug">{n.federalTitle}</p>
            <Paras items={[n.note]} />
          </>
        )}
        <div className="mt-8"><SuggestCorrection lessonKey={`rule/${rule.number}`} email={email} /></div>
      </Page>
    );
  }

  const l = LESSON_BY_RULE[rule.number];
  const topics = topicsForRule(rule.number);
  const practice = l?.practice !== false;
  return (
    <Page>
      {back}
      <Layout
        main={
          <>
            <p className="eyebrow mb-3">Rule {rule.number} · Article {rule.article}: {ARTICLE_NAMES[rule.article]} <BetaBadge /></p>
            <h1 className="mb-5 text-4xl leading-tight sm:text-5xl">{rule.title}</h1>
            {l && <p className="mb-4 max-w-2xl font-serif text-xl leading-snug text-ink-soft">{l.summary}</p>}
            <DraftNote />

            <Block title="The rule"><RuleText refNum={rule.number} defaultOpen={rule.text.length < 2500} /></Block>
            {l && <Block title="What it means"><Paras items={l.explanation} /></Block>}
            {topics.length > 0 && (
              <div className="mb-2 rounded-lg border border-line bg-surface px-5 py-4">
                <p className="text-sm text-ink-muted">This rule is covered in depth in the core lesson{topics.length > 1 ? 's' : ''}:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {topics.map(t => <button key={t.id} onClick={() => go({ view: 'topic', id: t.id })} className="btn-secondary">{t.title} →</button>)}
                </div>
              </div>
            )}
            {l && (l.sayIt || l.respond) && (
              <Block title="How to say it">
                <div className="grid gap-6 md:grid-cols-2">
                  {l.sayIt && <Scripts label="Objecting" items={l.sayIt} />}
                  {l.respond && <div><p className="eyebrow mb-3">Responding</p><Bullets items={l.respond} /></div>}
                </div>
              </Block>
            )}
            {l?.examples && l.examples.length > 0 && (
              <Block title="Examples"><div className="space-y-3">{l.examples.map((ex, i) => <ExampleCard key={i} ex={ex} n={i + 1} />)}</div></Block>
            )}
            {l?.realWorld && <Block title="In real courtrooms"><Bullets items={l.realWorld} /></Block>}
            {l?.caseLaw && l.caseLaw.length > 0 && <Block title="Midlands case law"><CaseList refs={l.caseLaw} /></Block>}
            {l && (
              <Block title="Ask a question">
                <AskCoach
                  lesson={{ title: `Rule ${rule.number}: ${rule.title}`, ruleRefs: [rule.number], summary: l.summary, explanation: l.explanation, realWorld: l.realWorld ?? [], caseIds: (l.caseLaw ?? []).map(c => c.id) }}
                  starters={['Explain this like I\'m new to mock trial', 'When would this come up in a round?', 'How is this different in real court?']}
                />
              </Block>
            )}
          </>
        }
        side={
          <>
            {practice && l && (
              <PracticePanel kind="rule" id={rule.number} objectionIds={l.objectionIds ?? []} go={go}
                onFullBattle={() => onFullBattle(l.objectionIds ?? [])} />
            )}
            <SuggestCorrection lessonKey={`rule/${rule.number}`} email={email} />
          </>
        }
      />
    </Page>
  );
}
