// Canonical learning content contract (Phase 1a). See project-hub spec §4A.
export type Pos = 'n' | 'v' | 'adj' | 'adv' | 'int' | 'pron' | 'qw' | 'onom';
export const POS_VALUES: readonly Pos[] = ['n', 'v', 'adj', 'adv', 'int', 'pron', 'qw', 'onom'];
export type ReviewState = 'pending' | 'approved';

export type Lexeme = {
  kind: 'lexeme';
  id: string; // lex.<slug(lemma)>.<pos>.<senseId>
  lemma: string;
  pos: Pos;
  senseId: number;
  senseNote: {zh: string};
  article?: 'der' | 'die' | 'das';
  forms: string[];
  sourceIds: string[];
  introducedIn: string; // informational only, never part of identity
  reviewState: ReviewState;
};

export type Pattern = {
  kind: 'pattern';
  id: string; // pat.<slug>, slug is author-set and globally unique
  slug: string;
  text: string;
  sourceIds: string[];
  introducedIn: string;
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
