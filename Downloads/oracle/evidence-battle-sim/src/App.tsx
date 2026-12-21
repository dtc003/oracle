import { useState, useEffect, useCallback, useRef } from 'react';
import { ModeSelector, HomeTrack } from './components/modes/ModeSelector';
import { ScriptedMode } from './components/modes/ScriptedMode';
import { CaseBasedMode } from './components/modes/CaseBasedMode';
import { AIGeneratedMode } from './components/modes/AIGeneratedMode';
import { BattleArena } from './components/BattleArena';
import { PricingPage } from './components/pricing/PricingPage';
import { AuthPage } from './components/auth/AuthPage';
import { SignupAfterPayment } from './components/auth/SignupAfterPayment';
import { SuccessPage } from './components/SuccessPage';
import { BattleProvider, useBattleContext } from './context/BattleContext';
import {
  ExaminationMode,
  RulesetType,
  ScriptedQA,
  CaseBasedModeConfig,
  AIGeneratedModeConfig,
  User,
  CustomRules,
  CaseLaw
} from './types';
import { onAuthChange, getCurrentUser, signOut } from './services/auth';
import { canAccessMode, canUseVoice } from './config/subscriptionPlans';
import { createPortalSession } from './services/stripe';
import { claimAccess, emailQualifiesForAutoPro } from './services/entitlements';
import { NavMode, Page, Spinner, TopNav } from './components/ui';
import { RedeemCode } from './components/RedeemCode';
import { FeedbackWidget } from './components/FeedbackWidget';
import { LearnMode } from './components/learn/LearnMode';
import { ContentCheck } from './components/check/ContentCheck';
import { LearnRuleset, PACKS } from './content/learn';

type AppScreen = 'HOME' | 'LEARN' | 'CHECK' | 'AUTH' | 'SCRIPTED_SETUP' | 'CASE_BASED_SETUP' | 'AI_GENERATED_SETUP' | 'BATTLE' | 'PRICING' | 'ACCOUNT' | 'SUCCESS' | 'SIGNUP_AFTER_PAYMENT';

function AppContent() {
  // Detect initial screen from URL
  const getInitialScreen = (): AppScreen => {
    const path = window.location.pathname;
    if (path.includes('/signup-after-payment')) return 'SIGNUP_AFTER_PAYMENT';
    if (path.includes('/success') || new URLSearchParams(window.location.search).get('session_id')) return 'SUCCESS';
    if (window.location.hash.startsWith('#learn')) return 'LEARN';
    return 'HOME';
  };

  const [screen, setScreen] = useState<AppScreen>(getInitialScreen());
  const [selectedRuleset, setSelectedRuleset] = useState<RulesetType>('AMTA');
  const [customRules, setCustomRules] = useState<CustomRules | undefined>(undefined);
  const [caseLaw, setCaseLaw] = useState<CaseLaw | undefined>(undefined);
  const [density, setDensity] = useState<'realistic' | 'loaded'>('realistic');
  const [portalError, setPortalError] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  // Which home tile is open: Practice objecting or Check my content. Remembered between visits.
  const [homeTrack, setHomeTrackState] = useState<HomeTrack>(() => {
    try { return localStorage.getItem('oracle.track') === 'CHECK' ? 'CHECK' : 'PRACTICE'; } catch { return 'PRACTICE'; }
  });
  const setHomeTrack = (t: HomeTrack) => {
    setHomeTrackState(t);
    try { localStorage.setItem('oracle.track', t); } catch { /* storage disabled */ }
  };

  const { start } = useBattleContext();
  const tier = user?.subscription.tier || 'FREE';
  const voiceAllowed = canUseVoice(tier);

  const refreshUser = useCallback(async () => {
    try { setUser(await getCurrentUser()); } catch { /* ignore */ }
  }, []);

  // Listen to auth state changes (but don't force navigation)
  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          setUser(await getCurrentUser());
        } catch (err) {
          console.error('Error loading user data:', err);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Auto-grant Pro once for allowlisted school/org email domains (e.g. byu.edu).
  const autoClaimed = useRef(false);
  useEffect(() => {
    if (!user || autoClaimed.current) return;
    if (user.subscription.tier === 'FREE' && emailQualifiesForAutoPro(user.email)) {
      autoClaimed.current = true;
      claimAccess().then(r => { if (r.tier === 'PRO') refreshUser(); });
    }
  }, [user, refreshUser]);

  // On the post-payment success page, the webhook may still be landing — poll briefly.
  useEffect(() => {
    if (screen !== 'SUCCESS') return;
    window.history.replaceState({}, document.title, window.location.pathname);
    if (!user || user.subscription.tier !== 'FREE') return;
    const timers = [1200, 3000, 6000].map(ms => setTimeout(refreshUser, ms));
    return () => timers.forEach(clearTimeout);
  }, [screen, user, refreshUser]);

  const handleLogout = async () => {
    try {
      await signOut();
      setUser(null);
      setScreen('HOME');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleModeSelect = (mode: ExaminationMode, ruleset: RulesetType, custom?: CustomRules, law?: CaseLaw, dens?: 'realistic' | 'loaded') => {
    setCaseLaw(law);
    if (dens) setDensity(dens);
    setSelectedRuleset(ruleset);
    setCustomRules(custom);

    // Check if user can access this mode
    const userTier = user?.subscription.tier || 'FREE';
    const hasAccess = canAccessMode(mode, userTier);

    // AI_GENERATED is always free and accessible
    if (mode === 'AI_GENERATED') {
      setScreen('AI_GENERATED_SETUP');
      return;
    }

    // Premium modes require login + subscription
    if (!hasAccess) {
      // Show paywall
      setScreen('PRICING');
      return;
    }

    // User has access, proceed
    switch (mode) {
      case 'SCRIPTED':
        setScreen('SCRIPTED_SETUP');
        break;
      case 'CASE_BASED':
        setScreen('CASE_BASED_SETUP');
        break;
    }
  };

  const handleScriptedStart = (script: ScriptedQA[]) => {
    start({ mode: 'SCRIPTED', ruleset: selectedRuleset, customRules, caseLaw, examType: 'DIRECT', script, voice: false, objectionDensity: density });
    setScreen('BATTLE');
  };

  const handleCaseBasedStart = (config: CaseBasedModeConfig) => {
    start({
      mode: 'CASE_BASED', ruleset: selectedRuleset, customRules, caseLaw, examType: config.examinationType, voice: false, witnessType: config.witnessType, objectionDensity: density,
      seed: { claims: config.claims, keyFacts: config.keyFacts, parties: config.parties, caseType: config.caseType, materials: config.materials, witnessName: config.witnessName },
    });
    setScreen('BATTLE');
  };

  const handleAIGeneratedStart = (config: AIGeneratedModeConfig) => {
    start({
      mode: 'AI_GENERATED', ruleset: selectedRuleset, customRules, caseLaw, voice: false, objectionDensity: density,
      examType: config.examinationType || 'DIRECT', caseType: config.preferredScenarioType || 'RANDOM', witnessType: config.witnessType,
    });
    setScreen('BATTLE');
  };

  const openPortal = async () => {
    setPortalError('');
    const { url, error } = await createPortalSession();
    if (url) window.location.href = url;
    else setPortalError(error || 'Could not open the billing portal.');
  };

  // After signing in, go back to where the person was (Learn or Check my content), not always home.
  const returnTo = useRef<AppScreen>('HOME');
  const signIn = () => {
    returnTo.current = screen === 'LEARN' || screen === 'CHECK' ? screen : 'HOME';
    setScreen('AUTH');
  };

  const goHome = () => {
    if (window.location.hash) window.history.pushState(null, '', window.location.pathname);
    setScreen('HOME');
  };
  const handleBack = goHome;

  const openLearn = () => {
    if (!window.location.hash.startsWith('#learn')) window.history.pushState(null, '', '#learn');
    setScreen('LEARN');
    window.scrollTo({ top: 0 });
  };

  /** Top bar: Practice objecting and Check my content open the home page with that tile selected. */
  const openTrack = (t: HomeTrack) => {
    setHomeTrack(t);
    goHome();
    // Bring the three tiles and the chosen mode's options into view under the hero.
    requestAnimationFrame(() => document.getElementById('modes')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const onNavMode = (m: NavMode) => (m === 'LEARN' ? openLearn() : openTrack(m));
  const navActive: NavMode | null =
    screen === 'LEARN' ? 'LEARN'
    : screen === 'CHECK' ? 'CHECK'
    : screen === 'HOME' ? homeTrack
    : screen === 'SCRIPTED_SETUP' || screen === 'CASE_BASED_SETUP' || screen === 'AI_GENERATED_SETUP' ? 'PRACTICE'
    : null;

  const openCheck = (ruleset: RulesetType, custom?: CustomRules, law?: CaseLaw) => {
    setSelectedRuleset(ruleset); setCustomRules(custom); setCaseLaw(law);
    setScreen('CHECK');
    window.scrollTo({ top: 0 });
  };

  /** Learn mode's "full examination drill": a generated exam loaded with the chosen objection types. */
  const startFocusedBattle = (objectionIds: string[], topicId?: string, learnRuleset: LearnRuleset = 'AMTA') => {
    const pack = PACKS[learnRuleset];
    const t = topicId ? pack.topicById[topicId] : undefined;
    const examType = t?.battle.examType ?? (objectionIds.includes('argumentative') ? 'CROSS' : 'DIRECT');
    // Utah drills run on the built-in Utah rulebook through the custom-rules path of the battle engine.
    const ruleset: RulesetType = learnRuleset === 'UTAH' ? 'CUSTOM' : 'AMTA';
    const custom: CustomRules | undefined = learnRuleset === 'UTAH' ? { name: 'Utah Simplified Mock Trial Rules of Evidence (2027)', text: pack.fullText } : undefined;
    setSelectedRuleset(ruleset); setCustomRules(custom); setCaseLaw(undefined);
    start({
      mode: 'AI_GENERATED', ruleset, customRules: custom, voice: false, objectionDensity: 'loaded', examType, caseType: 'RANDOM',
      witnessType: t?.battle.witness ?? 'RANDOM', focusIds: objectionIds,
    });
    setScreen('BATTLE');
  };

  // Back/forward between Learn pages and the home screen.
  useEffect(() => {
    const onPop = () => {
      if (window.location.hash.startsWith('#learn')) setScreen('LEARN');
      else setScreen(s => (s === 'LEARN' ? 'HOME' : s));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleExit = () => {
    if (window.location.hash.startsWith('#learn')) setScreen('LEARN');
    else setScreen('HOME');
  };

  if (authLoading) {
    return <div className="flex min-h-screen items-center justify-center gap-3 text-ink-muted"><Spinner /> Loading</div>;
  }

  if (screen === 'BATTLE') {
    return <BattleArena onExit={handleExit} canUseVoice={voiceAllowed} onUpgrade={() => setScreen('PRICING')} />;
  }
  if (screen === 'AUTH') return <AuthPage onComplete={() => setScreen(returnTo.current)} />;
  if (screen === 'SIGNUP_AFTER_PAYMENT') return <SignupAfterPayment onComplete={() => setScreen('HOME')} />;

  const body = (() => {
    switch (screen) {
      case 'PRICING':
        return <PricingPage user={user} onClose={() => setScreen('HOME')} />;
      case 'SCRIPTED_SETUP':
        return <ScriptedMode onStartBattle={handleScriptedStart} onBack={handleBack} />;
      case 'CASE_BASED_SETUP':
        return <CaseBasedMode onStartBattle={handleCaseBasedStart} onBack={handleBack} savedEnabled={!!user && voiceAllowed} />;
      case 'AI_GENERATED_SETUP':
        return <AIGeneratedMode onStartBattle={handleAIGeneratedStart} onBack={handleBack} />;
      case 'LEARN':
        return <LearnMode onFullBattle={startFocusedBattle} email={user?.email} user={user} onLogin={signIn} />;
      case 'CHECK':
        return <ContentCheck user={user} ruleset={selectedRuleset} customRules={customRules} caseLaw={caseLaw}
          onUpgrade={() => setScreen('PRICING')} onLogin={signIn} onBack={goHome} />;
      case 'SUCCESS':
        return <SuccessPage onContinue={() => setScreen('HOME')} />;
      case 'ACCOUNT':
        return (
          <Page narrow>
            <p className="eyebrow mb-3">Account</p>
            <h1 className="mb-10 text-4xl">{user?.displayName || 'Your account'}</h1>
            {user && (
              <>
                <dl className="divide-y divide-line border-y border-line text-sm">
                  {[['Email', user.email], ['Plan', user.subscription.tier === 'FREE' ? 'Free' : user.subscription.tier === 'PREMIUM' ? 'Pro Annual' : 'Pro']].map(([k, v]) => (
                    <div key={k} className="flex justify-between py-4"><dt className="text-ink-muted">{k}</dt><dd className="font-medium">{v}</dd></div>
                  ))}
                </dl>
                <div className="mt-8 flex flex-wrap gap-3">
                  {user.subscription.tier !== 'FREE'
                    ? (user.subscription.source === 'stripe' || !user.subscription.source
                        ? <button onClick={openPortal} className="btn-primary">Manage subscription</button>
                        : <span className="btn-secondary cursor-default">Pro via {user.subscription.source === 'domain' ? 'school email' : 'team code'}</span>)
                    : <button onClick={() => setScreen('PRICING')} className="btn-primary">Upgrade to Pro</button>}
                  <button onClick={handleLogout} className="btn-secondary">Sign out</button>
                </div>
                {portalError && <p className="mt-4 text-sm text-oxblood">{portalError}</p>}
                {user.subscription.tier === 'FREE' && (
                  <div className="mt-10 border-t border-line pt-8">
                    <p className="eyebrow mb-1">Team or school access</p>
                    <p className="mb-4 text-sm text-ink-muted">On a team with an access code? Redeem it here to unlock Pro. BYU addresses unlock automatically.</p>
                    <RedeemCode onGranted={refreshUser} />
                  </div>
                )}
              </>
            )}
          </Page>
        );
      default:
        return <ModeSelector user={user} onSelectMode={handleModeSelect} onUpgrade={() => setScreen('PRICING')} onLogin={signIn}
          onLearn={openLearn} onCheck={openCheck} track={homeTrack} onTrack={setHomeTrack} />;
    }
  })();

  return (
    <div className="min-h-screen">
      <TopNav user={user} active={navActive} onHome={goHome} onMode={onNavMode} onAccount={() => setScreen('ACCOUNT')} onSignIn={signIn}
        onPricing={() => setScreen('PRICING')} onSignOut={handleLogout} />
      {body}
      <FeedbackWidget email={user?.email} />
      <footer className="mx-auto max-w-6xl border-t border-line px-6 py-8 text-xs text-ink-muted">
        Objection Oracle is a training tool. Rulings are for practice and are not legal advice.
      </footer>
    </div>
  );
}

function App() {
  return (
    <BattleProvider>
      <AppContent />
    </BattleProvider>
  );
}

export default App;
