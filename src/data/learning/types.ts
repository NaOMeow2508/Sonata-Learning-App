// Canonical learning content contract (Phase 1a). See project-hub spec §4A.
export type Pos = 'n' | 'v' | 'adj' | 'adv' | 'int' | 'pron' | 'qw' | 'onom';
export const POS_VALUES: readonly Pos[] = ['n', 'v', 'adj', 'adv', 'int', 'pron', 'qw', 'onom'];
export type ReviewState = 'pending' | 'approved';
// core: everyday communication (asking for help, where, thanks); theme: sorting, materials, colours, transport; story: words mostly seen in the story.
export type Tier = 'core' | 'theme' | 'story';
export const TIERS: readonly Tier[] = ['core', 'theme', 'story'];

export type Lexeme = {
  kind: 'lexeme';
  id: string; // lex.<slug(lemma)>.<pos>.<senseId>
  lemma: string;
  pos: Pos;
  senseId: number;
  senseNote: {zh: string};
  article?: 'der' | 'die' | 'das';
  plural?: string; // nouns only; absent for nouns without a usual plural (checked by tests)
  note?: string; // short Chinese teaching hint: contrasts, register, why the story form differs from the lemma
  exampleSourceId?: string; // hand-picked example line, must be one of sourceIds; otherwise chosen by pickExample
  forms: string[]; // surface forms found in the published lines; the lemma itself need not appear
  sourceIds: string[];
  introducedIn: string; // informational only, never part of identity
  tier: Tier;
  reviewState: ReviewState;
};

export type Pattern = {
  kind: 'pattern';
  id: string; // pat.<slug>, slug is author-set and globally unique
  slug: string;
  text: string;
  zh: string; // Chinese meaning shown on the card and in quiz prompts
  note: string; // short Chinese usage hint (who it is said to, what to practise)
  sourceIds: string[];
  introducedIn: string;
  tier: Tier;
  reviewState: ReviewState;
};

export type Source = {
  id: string; // src.<episode>.<scene>.<NN>
  episode: string;
  scene: string;
  releaseVersion: string;
  releaseStatus: 'READY_FOR_AI' | 'APPROVED';
  releaseFile: string;
  releaseSha256: string;
  speaker: string;
  text: string;
  zh: string;
  type: 'P' | 'E' | 'L' | 'A' | 'F';
};

export type QuizItem = {
  id: string;
  targetId: string; // <refId>:passive
  prompt: string;
  options: string[];
  answerIndex: number;
};

export type Registry = {
  lexemes: Lexeme[];
  patterns: Pattern[];
  sources: Source[];
  quizzes: QuizItem[];
};
