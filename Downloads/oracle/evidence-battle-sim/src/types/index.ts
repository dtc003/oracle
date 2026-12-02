// Ruleset types
export type RulesetType = 'AMTA' | 'CUSTOM';

export type WitnessArchetype = 'LAY' | 'PARTY' | 'CHARACTER' | 'EXPERT' | 'POLICE';

export interface CustomRules {
  name: string;
  text: string;
}

export interface CaseLaw {
  name: string;
  text: string;
}

export interface Rule {
  number: string;
  title: string;
  text: string;
  commonObjections: string[];
}

export interface Ruleset {
  type: RulesetType;
  name: string;
  description: string;
  rules: Rule[];
}

// Examination modes
export type ExaminationMode = 'SCRIPTED' | 'CASE_BASED' | 'AI_GENERATED';
export type ExaminationType = 'DIRECT' | 'CROSS';
export type CaseType = 'CIVIL' | 'CRIMINAL';

// Courtroom roles
export type CourtRole = 'EXAMINING_COUNSEL' | 'WITNESS' | 'OPPOSING_COUNSEL' | 'JUDGE';

// Transcript and dialogue
export interface TranscriptEntry {
  id: string;
  timestamp: Date;
  role: CourtRole;
  speaker: string; // "Examining Counsel", "Witness", "You (Opposing Counsel)", "Judge"
  content: string;
  type: 'QUESTION' | 'ANSWER' | 'OBJECTION' | 'ARGUMENT' | 'RULING' | 'STATEMENT';
}

// Objection flow
export type ObjectionState = 'NONE' | 'OBJECTION_MADE' | 'ARGUING' | 'RULED';

export interface Objection {
  id: string;
  timestamp: Date;
  objectionName: string; // "Hearsay", "Leading", "Relevance", etc.
  grounds: string; // "FRE 802", "FRE 611(c)", etc.
  ruleText?: string;
  targetEntryId: string; // Which question/answer triggered this objection
}

export interface CounterArgument {
  id: string;
  timestamp: Date;
  content: string; // AI's counter-argument as examining counsel
  citeRules?: string[];
}

export interface Rebuttal {
  id: string;
  timestamp: Date;
  content: string; // User's rebuttal to counter-argument
}

export interface JudgeRuling {
  id: string;
  timestamp: Date;
  decision: 'SUSTAINED' | 'OVERRULED';
  justification: string;
  rulesApplied: string[];
}

export interface ObjectionBattle {
  objection: Objection;
  counterArgument: CounterArgument;
  rebuttal?: Rebuttal; // Optional user rebuttal
  ruling: JudgeRuling;
}

// Case and scenario data
export interface CaseData {
  id: string;
  caseType: CaseType;
  parties: {
    plaintiff?: string;
    defendant?: string;
    prosecution?: string;
  };
  claims: string;
  keyFacts: string;
  examinationType: ExaminationType;
  createdAt: Date;
  userId: string;
}

export interface WitnessData {
  name: string;
  role: string; // "Plaintiff", "Defendant", "Expert", "Eyewitness", etc.
  background: string;
}

export interface GeneratedScenario {
  id: string;
  caseData: CaseData;
  witness: WitnessData;
  scenarioSummary: string;
  createdAt: Date;
}

// Scripted examination
export interface ScriptedQA {
  id: string;
  question: string;
  answer: string;
  order: number;
}

// Battle session state
export interface BattleSession {
  id: string;
  userId: string;
  mode: ExaminationMode;
  ruleset: RulesetType;
  startTime: Date;
  endTime?: Date;

  // Mode-specific data
  caseData?: CaseData;
  scenario?: GeneratedScenario;
  script?: ScriptedQA[];

  // Session data
  transcript: TranscriptEntry[];
  objectionBattles: ObjectionBattle[];
  currentState: ObjectionState;

  // Metadata
  isActive: boolean;
  completionStatus: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
}

// User stats and performance
export interface UserStats {
  userId: string;
  totalBattles: number;
  totalObjections: number;
  sustainedObjections: number;
  overruledObjections: number;
  rulesCited: Record<string, number>; // rule number -> count
  averageArgumentQuality?: number;
  lastActive: Date;
}

// Subscription and payment types
export type SubscriptionTier = 'FREE' | 'PRO' | 'PREMIUM';
export type SubscriptionStatus = 'ACTIVE' | 'CANCELED' | 'PAST_DUE' | 'TRIALING' | 'INACTIVE';

export interface SubscriptionPlan {
  tier: SubscriptionTier;
  name: string;
  price: number; // in cents
  interval: 'month' | 'year';
  features: string[];
  battlesPerMonth: number | null; // null = unlimited
  stripeProductId?: string;
  stripePriceId?: string;
}

export interface UserSubscription {
  userId: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  /** How Pro was granted: paid via Stripe, an allowlisted email domain, or a team access code. */
  source?: 'stripe' | 'domain' | 'code';
  accessCode?: string;
  currentPeriodStart?: Date;
  currentPeriodEnd?: Date;
  cancelAtPeriodEnd: boolean;
  battlesUsedThisMonth: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  subscription: UserSubscription;
  stats: UserStats;
  createdAt: Date;
  lastLoginAt: Date;
}

// Configuration for different modes
export interface ScriptedModeConfig {
  script: string; // Raw pasted script
}

export interface CaseBasedModeConfig {
  caseType: CaseType;
  parties: {
    plaintiff?: string;
    defendant?: string;
    prosecution?: string;
  };
  claims: string;
  keyFacts: string;
  /** Raw text of an uploaded case packet; when present, the case is generated from it. */
  materials?: string;
  examinationType: ExaminationType;
  witnessType?: WitnessArchetype | 'RANDOM';
  witnessName?: string;
}

export interface AIGeneratedModeConfig {
  // No config needed - AI generates everything
  preferredScenarioType?: 'CIVIL' | 'CRIMINAL' | 'RANDOM';
  examinationType?: ExaminationType;
  witnessType?: WitnessArchetype | 'RANDOM';
}


// ===== Content engine v2: case file -> exam plan -> keyed exchanges =====

export type ObjectionTarget = 'QUESTION' | 'ANSWER';

export interface ObjectionType {
  id: string;
  name: string;
  target: ObjectionTarget | 'EITHER';
  rule: string;
  description: string;
  directOnly?: boolean; // e.g. leading
  crossOnly?: boolean;  // e.g. beyond scope
}

export interface Exhibit {
  id: string;
  title: string;
  description: string;
}

export interface CaseWitness {
  archetype: WitnessArchetype;
  name: string;
  role: string;
  calledBy: string;
  voice: 'MALE' | 'FEMALE';
  background: string;
  personalKnowledge: string[];
  doesNotKnow: string[];
  statement: string;
}

export interface CaseFile {
  caption: string;
  caseType: CaseType;
  summary: string;
  keyFacts: string[];
  exhibits: Exhibit[];
  witness: CaseWitness;
  examinationType: ExaminationType;
  examiningParty: string;
  /** Case law / controlling authority found inside the user's own case materials (case-based mode). */
  embeddedCaseLaw?: string;
}

export interface PlannedIssue {
  objectionId: string;
  target: ObjectionTarget;
}

export interface ExamBeat {
  id: number;
  topic: string;
  purpose: string;
  plannedIssue: PlannedIssue | null;
}

export interface ExamPlan {
  theory: string;
  beats: ExamBeat[];
  /** The complete examination, written up front. */
  exchanges: KeyedExchange[];
}

export interface IssueKey {
  objectionId: string;
  objectionName: string;
  rule: string;
  explanation: string;
  colorableResponse: string;
}

export interface KeyedExchange {
  id: string;
  beatId: number;
  question: string;
  answer: string;
  questionIssue: IssueKey | null;
  answerIssue: IssueKey | null;
  questionEntryId?: string;
  answerEntryId?: string;
}

export type BattlePhase =
  | 'PREPARING'
  | 'QUESTION'
  | 'ANSWER'
  | 'OBJECTING'
  | 'COUNSEL'
  | 'REBUTTAL'
  | 'RULING'
  | 'RULED'
  | 'ENDED';

export interface CounselResponse {
  stance: 'WITHDRAW' | 'REPHRASE' | 'ARGUE';
  speech: string;
}

export interface Grade {
  ruling: 'SUSTAINED' | 'OVERRULED';
  spokenRuling: string;
  shouldHaveObjected: boolean;
  bestObjection: string;
  rule: string;
  scores: {
    identification: number; // 0-4
    citation: number;       // 0-2
    argument: number;       // 0-2
    rebuttal: number | null;// 0-2
  };
  total: number; // 0-10 normalized
  feedback: string;
  modelObjection: string;
}

export interface ObjectionRecord {
  id: string;
  exchangeId: string;
  target: ObjectionTarget;
  targetText: string;
  objectionText: string;
  counsel: CounselResponse;
  rebuttalText?: string;
  grade: Grade;
}

export interface MissedIssue {
  exchangeId: string;
  target: ObjectionTarget;
  text: string;
  issue: IssueKey;
}

export interface BattleSessionV2 {
  id: string;
  mode: ExaminationMode;
  ruleset: RulesetType;
  customRules?: CustomRules;
  caseLaw?: CaseLaw;
  startTime: Date;
  caseFile: CaseFile | null;
  plan: ExamPlan | null;
  script?: ScriptedQA[];
  transcript: TranscriptEntry[];
  exchanges: KeyedExchange[];
  objections: ObjectionRecord[];
  missed: MissedIssue[];
}
