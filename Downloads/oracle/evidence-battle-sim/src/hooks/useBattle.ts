import { useState, useRef, useCallback, useEffect } from 'react';
import {
  BattlePhase,
  BattleSessionV2,
  CaseType,
  CounselResponse,
  CustomRules,
  CaseLaw,
  ExaminationMode,
  ExaminationType,
  Grade,
  IssueKey,
  KeyedExchange,
  ObjectionRecord,
  ObjectionTarget,
  RulesetType,
  ScriptedQA,
  TranscriptEntry,
  CourtRole,
  WitnessArchetype,
} from '../types';
import { pickArchetype } from '../content/examStructures';
import {
  RulesContext,
  analyzeExchange,
  chooseIssues,
  generateCaseFile,
  generateCounselResponse,
  generateExamination,
  generateRephrase,
  generateRulingAndGrade,
} from '../services/ai';
import {
  ObjectionListener,
  Recording,
  SpeakingRole,
  SpeechInterrupted,
  fetchSpeech,
  recordUtterance,
  speak,
  stopSpeaking,
  transcribe,
  voiceFor,
  wakeWordSupported,
} from '../services/voice';

export interface StartConfig {
  mode: ExaminationMode;
  ruleset: RulesetType;
  examType: ExaminationType;
  customRules?: CustomRules;
  caseLaw?: CaseLaw;
  voice: boolean;
  caseType?: CaseType | 'RANDOM';
  seed?: { claims: string; keyFacts: string; parties: Record<string, string | undefined>; caseType: CaseType; materials?: string; witnessName?: string };
  script?: ScriptedQA[];
  witnessType?: WitnessArchetype | 'RANDOM';
  length?: number;
  objectionDensity?: 'realistic' | 'loaded';
  /** Objection ids to drill (Learn mode's "full examination" practice). */
  focusIds?: string[];
}

const WEAK_KEY = 'oracle.weakSpots';
function loadWeak(): string[] {
  try {
    const counts = JSON.parse(localStorage.getItem(WEAK_KEY) || '{}') as Record<string, number>;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
  } catch { return []; }
}
function bumpWeak(ids: string[]) {
  try {
    const counts = JSON.parse(localStorage.getItem(WEAK_KEY) || '{}') as Record<string, number>;
    ids.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
    localStorage.setItem(WEAK_KEY, JSON.stringify(counts));
  } catch { /* storage unavailable */ }
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export function useBattle() {
  const [session, setSession] = useState<BattleSessionV2 | null>(null);
  const [phase, setPhaseState] = useState<BattlePhase>('PREPARING');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [voice, setVoiceState] = useState(false);
  const [listening, setListening] = useState(false); // mic is recording the student
  const [level, setLevel] = useState(0);
  const [current, setCurrent] = useState<KeyedExchange | null>(null);
  const [objTarget, setObjTarget] = useState<ObjectionTarget>('QUESTION');
  const [objectionText, setObjectionText] = useState('');
  const [counsel, setCounsel] = useState<CounselResponse | null>(null);
  const [rebuttal, setRebuttal] = useState<string | undefined>(undefined);
  const [grade, setGrade] = useState<Grade | null>(null);

  // Refs hold the latest values for async flows (avoids stale closures).
  const S = useRef<BattleSessionV2 | null>(null);
  const cfg = useRef<StartConfig | null>(null);
  const token = useRef(0);          // bumps on every transition; stale async work checks it
  const phaseRef = useRef<BattlePhase>('PREPARING');
  const voiceRef = useRef(false);
  const beatIdx = useRef(0);
  const curRef = useRef<KeyedExchange | null>(null);
  const autoLaw = useRef<CaseLaw | null>(null); // case law detected inside the user's own case materials
  const analyses = useRef(new Map<string, Promise<{ questionIssue: IssueKey | null; answerIssue: IssueKey | null }>>());
  const listener = useRef<ObjectionListener | null>(null);
  const recording = useRef<Recording | null>(null);
  const objRef = useRef({ target: 'QUESTION' as ObjectionTarget, text: '', counsel: null as CounselResponse | null });

  const setPhase = (p: BattlePhase) => { phaseRef.current = p; setPhaseState(p); };
  const ctx = (): RulesContext => ({ ruleset: cfg.current!.ruleset, examType: cfg.current!.examType, customRules: cfg.current!.customRules, caseLaw: cfg.current!.caseLaw ?? autoLaw.current ?? undefined });

  const commit = (fn: (s: BattleSessionV2) => BattleSessionV2) => {
    if (!S.current) return;
    S.current = fn(S.current);
    setSession(S.current);
  };

  const addEntry = (role: CourtRole, speaker: string, content: string, type: TranscriptEntry['type']): TranscriptEntry => {
    const entry: TranscriptEntry = { id: crypto.randomUUID(), timestamp: new Date(), role, speaker, content, type };
    commit(s => ({ ...s, transcript: [...s.transcript, entry] }));
    return entry;
  };

  const witnessVoice = () => S.current?.caseFile?.witness.voice ?? 'FEMALE';
  const say = async (role: SpeakingRole, text: string, t: number) => {
    if (!voiceRef.current || t !== token.current) return;
    await speak(text, voiceFor(role, witnessVoice()));
  };

  const fail = (e: unknown) => {
    console.error(e);
    setBusy(false);
    setError(e instanceof Error ? e.message : 'Something went wrong.');
  };

  /* ------------ objection listening (voice mode) ------------ */

  const armListener = useCallback(() => {
    if (!voiceRef.current || !wakeWordSupported()) return;
    if (!listener.current) listener.current = new ObjectionListener(utt => objectRef.current(utt));
    listener.current.start();
  }, []);
  const disarmListener = () => listener.current?.stop();

  /* ------------ exchange generation ------------ */

  const scriptExchange = (i: number): KeyedExchange | null => {
    const qa = cfg.current?.script?.[i];
    if (!qa) return null;
    const ex: KeyedExchange = { id: qa.id + ':' + i, beatId: i + 1, question: qa.question, answer: qa.answer, questionIssue: null, answerIssue: null };
    const p = analyzeExchange(ctx(), qa, S.current?.transcript ?? []);
    analyses.current.set(ex.id, p);
    p.then(r => {
      ex.questionIssue = r.questionIssue;
      ex.answerIssue = r.answerIssue;
      commit(s => ({ ...s, exchanges: s.exchanges.map(e => (e.id === ex.id ? { ...e, ...r } : e)) }));
    }).catch(() => {});
    return ex;
  };

  const nextExchange = async (rephrase?: { ex: KeyedExchange; ruling: string }) => {
    const t = ++token.current;
    const s = S.current;
    if (!s) return;
    setPhase('PREPARING');
    setGrade(null); setCounsel(null); setRebuttal(undefined); setObjectionText('');

    let ex: KeyedExchange | null = null;
    try {
      if (rephrase && s.caseFile) {
        setBusy(true);
        setStatus('Counsel is rephrasing…');
        ex = await generateRephrase(ctx(), s.caseFile, rephrase.ex, rephrase.ruling, s.transcript);
      } else if (s.mode === 'SCRIPTED') {
        ex = scriptExchange(beatIdx.current);
      } else if (s.plan) {
        ex = s.plan.exchanges[beatIdx.current] ?? null;
      }
    } catch (e) { return fail(e); }
    if (t !== token.current) return;
    setBusy(false);
    setStatus('');

    if (!ex) { endSession(); return; }
    curRef.current = ex;
    setCurrent(ex);
    commit(s2 => ({ ...s2, exchanges: [...s2.exchanges, ex!] }));
    presentQuestion(ex);
  };

  const presentQuestion = async (ex: KeyedExchange) => {
    const t = ++token.current;
    setPhase('QUESTION');
    const entry = addEntry('EXAMINING_COUNSEL', 'Examining Counsel', ex.question, 'QUESTION');
    ex.questionEntryId = entry.id;
    if (!voiceRef.current) return; // text mode waits for "No objection"
    armListener();
    fetchSpeech(ex.answer, voiceFor('WITNESS', witnessVoice())).catch(() => {});
    try {
      await say('COUNSEL', ex.question, t);
      await sleep(1600); // objection window
    } catch (e) { if (e instanceof SpeechInterrupted) return; }
    if (t === token.current) presentAnswer(ex);
  };

  const recordMiss = (ex: KeyedExchange, target: ObjectionTarget) => {
    const check = (issue: IssueKey | null) => {
      if (!issue) return;
      commit(s => ({ ...s, missed: [...s.missed, { exchangeId: ex.id, target, text: target === 'QUESTION' ? ex.question : ex.answer, issue }] }));
    };
    const pending = analyses.current.get(ex.id);
    if (pending) pending.then(r => check(target === 'QUESTION' ? r.questionIssue : r.answerIssue)).catch(() => {});
    else check(target === 'QUESTION' ? ex.questionIssue : ex.answerIssue);
  };

  const presentAnswer = async (ex: KeyedExchange, skipMiss = false) => {
    if (!skipMiss) recordMiss(ex, 'QUESTION');
    const t = ++token.current;
    setPhase('ANSWER');
    const entry = addEntry('WITNESS', S.current?.caseFile?.witness.name || 'Witness', ex.answer, 'ANSWER');
    ex.answerEntryId = entry.id;
    if (!voiceRef.current) return;
    armListener();
    try {
      await say('WITNESS', ex.answer, t);
      await sleep(2200);
    } catch (e) { if (e instanceof SpeechInterrupted) return; }
    if (t === token.current) finishExchange(ex);
  };

  const finishExchange = (ex: KeyedExchange) => {
    recordMiss(ex, 'ANSWER');
    beatIdx.current += 1;
    nextExchange();
  };

  /* ------------ public: no objection (text mode) ------------ */

  const noObjection = useCallback(() => {
    const ex = curRef.current;
    if (!ex) return;
    if (phaseRef.current === 'QUESTION') presentAnswer(ex);
    else if (phaseRef.current === 'ANSWER') finishExchange(ex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ------------ public: object ------------ */

  const objectImpl = (utterance?: string) => {
    const p = phaseRef.current;
    if (p !== 'QUESTION' && p !== 'ANSWER') return;
    ++token.current;
    stopSpeaking();
    disarmListener();
    const target: ObjectionTarget = p === 'QUESTION' ? 'QUESTION' : 'ANSWER';
    objRef.current = { target, text: '', counsel: null };
    setObjTarget(target);
    setPhase('OBJECTING');
    if (voiceRef.current) captureSpeech(utterance ?? '').then(text => {
      if (phaseRef.current !== 'OBJECTING') return;
      if (text) submitObjection(text);
      else setStatus("Didn't catch that — type your objection or try the mic again.");
    });
  };
  const objectRef = useRef(objectImpl);
  objectRef.current = objectImpl;
  const object = useCallback((utt?: string) => objectRef.current(utt), []);

  /** Record the student until they pause, then transcribe. */
  const captureSpeech = async (prefix = ''): Promise<string> => {
    try {
      setListening(true);
      setStatus('Listening…');
      const rec = await recordUtterance({ onLevel: setLevel, noSpeechMs: 7000 });
      recording.current = rec;
      const blob = await rec.result;
      recording.current = null;
      setListening(false);
      setLevel(0);
      setStatus('Transcribing…');
      const text = await transcribe(blob);
      setStatus('');
      return [prefix, text].filter(Boolean).join(' ').trim();
    } catch (e) {
      console.error(e);
      setListening(false);
      setStatus('Microphone unavailable — type instead.');
      return prefix.trim().split(/\s+/).length > 2 ? prefix.trim() : '';
    }
  };

  const doneSpeaking = useCallback(() => recording.current?.stop(), []);

  const retryMic = useCallback(() => {
    const p = phaseRef.current;
    if (p === 'OBJECTING') captureSpeech().then(text => { if (text && phaseRef.current === 'OBJECTING') submitObjection(text); });
    if (p === 'REBUTTAL') captureSpeech().then(text => { if (phaseRef.current === 'REBUTTAL') submitRebuttal(text || undefined); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ------------ public: submit objection → counsel ------------ */

  const submitObjection = async (text: string) => {
    const ex = curRef.current;
    if (!ex || phaseRef.current !== 'OBJECTING') return;
    const t = ++token.current;
    objRef.current.text = text;
    setObjectionText(text);
    addEntry('OPPOSING_COUNSEL', 'You', text, 'OBJECTION');
    setPhase('COUNSEL');
    setBusy(true);
    setStatus('Examining counsel is responding…');
    try {
      const pending = analyses.current.get(ex.id);
      if (pending) { const r = await pending.catch(() => null); if (r) Object.assign(ex, r); }
      const c = await generateCounselResponse(ctx(), S.current!.caseFile, ex, objRef.current.target, text, S.current!.transcript);
      if (t !== token.current) return;
      objRef.current.counsel = c;
      setCounsel(c);
      setBusy(false);
      setStatus('');
      addEntry('EXAMINING_COUNSEL', 'Examining Counsel', c.speech, 'ARGUMENT');
      try { await say('COUNSEL', c.speech, t); } catch { /* interrupted */ }
      if (t !== token.current) return;
      if (c.stance === 'ARGUE') {
        setPhase('REBUTTAL');
        if (voiceRef.current) {
          const r = await captureSpeech();
          if ((phaseRef.current as BattlePhase) === 'REBUTTAL') submitRebuttal(r || undefined);
        }
      } else {
        rule(undefined);
      }
    } catch (e) { fail(e); }
  };

  const submitRebuttal = (text?: string) => {
    if (phaseRef.current !== 'REBUTTAL') return;
    recording.current?.stop();
    if (text) addEntry('OPPOSING_COUNSEL', 'You', text, 'ARGUMENT');
    setRebuttal(text);
    rule(text);
  };

  const rule = async (rebuttalText?: string) => {
    const ex = curRef.current!;
    const t = ++token.current;
    setPhase('RULING');
    setBusy(true);
    setStatus('The Court is considering the objection…');
    try {
      const g = await generateRulingAndGrade(ctx(), S.current!.caseFile, ex, objRef.current.target, objRef.current.text, objRef.current.counsel!, rebuttalText, S.current!.transcript);
      if (t !== token.current) return;
      setGrade(g);
      setBusy(false);
      setStatus('');
      addEntry('JUDGE', 'The Court', g.spokenRuling, 'RULING');
      const rec: ObjectionRecord = {
        id: crypto.randomUUID(), exchangeId: ex.id, target: objRef.current.target,
        targetText: objRef.current.target === 'QUESTION' ? ex.question : ex.answer,
        objectionText: objRef.current.text, counsel: objRef.current.counsel!, rebuttalText, grade: g,
      };
      commit(s => ({ ...s, objections: [...s.objections, rec] }));
      setPhase('RULED');
      try { await say('JUDGE', g.spokenRuling, t); } catch { /* interrupted */ }
    } catch (e) { fail(e); }
  };

  /* ------------ public: continue after ruling ------------ */

  const continueAfterRuling = useCallback(() => {
    if (phaseRef.current !== 'RULED') return;
    stopSpeaking();
    const ex = curRef.current!;
    const g = grade;
    const target = objRef.current.target;
    if (target === 'QUESTION') {
      if (g?.ruling === 'SUSTAINED') {
        if (S.current?.mode === 'SCRIPTED') { beatIdx.current += 1; nextExchange(); }
        else nextExchange({ ex, ruling: g.bestObjection });
      } else {
        presentAnswer(ex, true);
      }
    } else {
      beatIdx.current += 1;
      nextExchange();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grade]);

  /* ------------ lifecycle ------------ */

  /** Write the full examination for the current case file. Returns false if superseded. */
  const buildExamination = async (t: number): Promise<boolean> => {
    const c = cfg.current!;
    const cf = S.current!.caseFile!;
    setBusy(true);
    setStatus('Counsel is preparing the examination. Read the case file while you wait.');
    const length = c.length ?? 14;
    const loaded = c.objectionDensity === 'loaded';
    const ratio = loaded ? 0.72 : 0.45;
    const issues = chooseIssues(ctx(), cf.witness.archetype, Math.round(length * ratio), loadWeak(), c.focusIds ?? []);
    const plan = await generateExamination(ctx(), cf, issues, length, loaded);
    if (t !== token.current) return false;
    commit(x => ({ ...x, plan }));
    return true;
  };

  const start = useCallback(async (c: StartConfig) => {
    cfg.current = c;
    voiceRef.current = c.voice;
    setVoiceState(c.voice);
    beatIdx.current = 0;
    autoLaw.current = null;
    analyses.current.clear();
    curRef.current = null;
    setCurrent(null);
    setError('');
    setGrade(null); setCounsel(null);
    const s: BattleSessionV2 = {
      id: crypto.randomUUID(), mode: c.mode, ruleset: c.ruleset, customRules: c.customRules, caseLaw: c.caseLaw, startTime: new Date(),
      caseFile: null, plan: null, script: c.script, transcript: [], exchanges: [], objections: [], missed: [],
    };
    S.current = s;
    setSession(s);
    setPhase('PREPARING');
    const t = ++token.current;

    if (c.mode === 'SCRIPTED') { nextExchange(); return; }
    try {
      setBusy(true);
      setStatus(c.seed ? 'Building the case file from your facts…' : 'Drafting a fresh case file…');
      const archetype = pickArchetype(c.witnessType);
      const cf = await generateCaseFile(ctx(), { archetype, caseType: c.caseType, seed: c.seed });
      if (t !== token.current) return;
      commit(x => ({ ...x, caseFile: cf }));
      if (!c.caseLaw && cf.embeddedCaseLaw && cf.embeddedCaseLaw.length > 120) {
        autoLaw.current = { name: 'From your case materials', text: cf.embeddedCaseLaw };
        commit(x => ({ ...x, caseLaw: autoLaw.current! }));
      }
      if (!(await buildExamination(t))) return;
      setBusy(false);
      nextExchange();
    } catch (e) { fail(e); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const endSession = useCallback(() => {
    ++token.current;
    stopSpeaking();
    disarmListener();
    recording.current?.stop();
    setBusy(false);
    setStatus('');
    const s = S.current;
    if (s) {
      const weak = [
        ...s.missed.map(m => m.issue.objectionId),
        ...s.objections.filter(o => o.grade.total < 6 && o.grade.shouldHaveObjected).map(o => o.grade.bestObjection.toLowerCase().replace(/\s+/g, '_')),
      ];
      bumpWeak(weak);
    }
    setPhase('ENDED');
  }, []);

  const exit = useCallback(() => {
    ++token.current;
    stopSpeaking();
    disarmListener();
    recording.current?.stop();
    S.current = null;
    setSession(null);
  }, []);

  const setVoice = useCallback((on: boolean) => {
    voiceRef.current = on;
    setVoiceState(on);
    if (!on) { stopSpeaking(); disarmListener(); }
    else if (phaseRef.current === 'QUESTION' || phaseRef.current === 'ANSWER') armListener();
  }, [armListener]);

  const retry = useCallback(() => {
    setError('');
    const s = S.current;
    if (!s) return;
    if (!s.caseFile && s.mode !== 'SCRIPTED') { start(cfg.current!); return; }
    if (!s.plan && s.mode !== 'SCRIPTED') {
      const t = ++token.current;
      buildExamination(t).then(ok => { if (ok) { setBusy(false); nextExchange(); } }).catch(fail);
      return;
    }
    const p = phaseRef.current;
    if (p === 'COUNSEL') { setPhase('OBJECTING'); submitObjection(objRef.current.text); return; }
    if (p === 'RULING') { rule(rebuttal); return; }
    nextExchange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rebuttal, start]);

  useEffect(() => () => { stopSpeaking(); listener.current?.stop(); }, []);

  return {
    session, phase, status, busy, error, voice, listening, level,
    current, objTarget, objectionText, counsel, rebuttal, grade,
    start, noObjection, object, submitObjection, submitRebuttal, doneSpeaking, retryMic,
    continueAfterRuling, endSession, exit, setVoice, retry,
  };
}
