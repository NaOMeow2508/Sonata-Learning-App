// Teil 1 canonical content (S01E01). Every sourceIds list is verified by tests (spec §4A.2 V4/V5).
import type {Lexeme, Pattern, QuizItem} from '../types.ts';
import {slugOf} from '../../../services/learningRegistry.ts';

const EP = 'S01E01';
const lex = (
  lemma: string,
  pos: Lexeme['pos'],
  senseId: number,
  zh: string,
  forms: string[],
  sourceIds: string[],
  extra: {article?: Lexeme['article']} = {},
): Lexeme => ({
  kind: 'lexeme',
  id: `lex.${slugOf(lemma)}.${pos}.${senseId}`,
  lemma,
  pos,
  senseId,
  senseNote: {zh},
  ...extra,
  forms,
  sourceIds,
  introducedIn: EP,
  reviewState: 'pending',
});

const S = (scene: 'SC01' | 'SC02', n: number) => `src.${EP}.${scene}.${String(n).padStart(2, '0')}`;

export const LEXEMES: Lexeme[] = [
  lex('Katze', 'n', 1, '猫', ['Katze'], [S('SC01', 4), S('SC01', 5), S('SC01', 8)], {article: 'die'}),
  lex('Netz', 'n', 1, '网', ['Netz'], [S('SC01', 1), S('SC01', 5)], {article: 'das'}),
  lex('Ohr', 'n', 1, '耳朵', ['Ohren'], [S('SC01', 10)], {article: 'das'}),
  lex('frei', 'adj', 1, '自由的；空闲的', ['frei'], [S('SC01', 10)]),
  lex('Bruder', 'n', 1, '兄弟（哥哥或弟弟）', ['Bruder'], [S('SC02', 4)], {article: 'der'}),
  lex('Müll', 'n', 1, '垃圾', ['Müll'], [S('SC02', 8)], {article: 'der'}),
  lex('Zeichen', 'n', 1, '记号、标记', ['Zeichen'], [S('SC02', 7)], {article: 'das'}),
  lex('Spur', 'n', 1, '痕迹、线索', ['Spur'], [S('SC02', 8)], {article: 'die'}),
  lex('bitte', 'adv', 1, '请', ['bitte'], [S('SC01', 5), S('SC01', 6), S('SC01', 9)]),
  lex('Danke', 'int', 1, '谢谢', ['Danke'], [S('SC01', 10), S('SC01', 11)]),
  lex('Entschuldigung', 'int', 1, '打扰一下、对不起', ['Entschuldigung'], [S('SC01', 6)]),
  lex('helfen', 'v', 1, '帮助', ['helfen', 'hilf'], [S('SC01', 5), S('SC01', 6)]),
  lex('miau', 'onom', 1, '喵（猫叫声）', ['miau'], [S('SC01', 12)]),
  lex('hier', 'adv', 1, '这里', ['hier'], [S('SC01', 1), S('SC01', 3), S('SC01', 9), S('SC02', 7), S('SC02', 8)]),
  lex('unten', 'adv', 1, '下面', ['unten'], [S('SC01', 3)]),
  lex('Wer', 'qw', 1, '谁', ['Wer'], [S('SC01', 2)]),
  lex('Wo', 'qw', 1, '哪里', ['Wo'], [S('SC02', 5)]),
  lex('Was', 'qw', 1, '什么', ['Was'], [S('SC01', 1), S('SC01', 7), S('SC02', 9)]),
  lex('ich', 'pron', 1, '我', ['Ich'], [
    S('SC01', 1), S('SC01', 3), S('SC01', 9), S('SC01', 12),
    S('SC02', 2), S('SC02', 3), S('SC02', 4), S('SC02', 6), S('SC02', 8),
  ]),
  lex('du', 'pron', 1, '你', ['Du'],[S('SC01', 4), S('SC01', 13), S('SC02', 1), S('SC02', 2)]),
];

const pat = (slug: string, text: string, sourceIds: string[]): Pattern => ({
  kind: 'pattern',
  id: `pat.${slug}`,
  slug,
  text,
  sourceIds,
  introducedIn: EP,
  reviewState: 'pending',
});

export const PATTERNS: Pattern[] = [
  pat('ich-heisse', 'Ich heiße Sonata.', [S('SC02', 2)]),
  pat('und-du', 'Und du?', [S('SC02', 2)]),
  pat('ich-heisse-name', 'Ich heiße Lin Ming.', [S('SC02', 3)]),
  pat('ich-suche', 'Ich suche meinen Bruder.', [S('SC02', 4)]),
  pat('er-heisst', 'Er heißt Marzipan.', [S('SC02', 4)]),
  pat('wo-ist-er', 'Wo ist er?', [S('SC02', 5)]),
  pat('das-weiss-ich-nicht', 'Das weiß ich nicht.', [S('SC02', 6)]),
  pat('was-machen-wir-jetzt', 'Was machen wir jetzt?', [S('SC02', 9)]),
  pat('erst-mal-zuhoeren', 'Erst mal zuhören.', [S('SC02', 10)]),
  pat('hier-liegt-muell', 'Hier liegt so viel Müll.', [S('SC02', 8)]),
  pat('wer-spricht-da', 'Wer spricht da?', [S('SC01', 2)]),
  pat('hier-unten', 'Ich. Hier unten!', [S('SC01', 3)]),
  pat('du-bist-eine-katze', 'Du bist eine Katze!', [S('SC01', 4)]),
  pat('katze-im-netz', 'Eine Katze im Netz.', [S('SC01', 5)]),
  pat('hilf-mir-bitte', 'Hilf mir bitte!', [S('SC01', 5)]),
  pat('koennen-sie-helfen', 'Können Sie mir bitte helfen?', [S('SC01', 6)]),
  pat('entschuldigung', 'Entschuldigung!', [S('SC01', 6)]),
  pat('die-katze-da', 'Die Katze da. Sie kommt nicht raus.', [S('SC01', 8)]),
  pat('bleib-hier', 'Bleib bitte hier.', [S('SC01', 9)]),
  pat('danke-ohren', 'Danke. Meine Ohren sind wieder frei!', [S('SC01', 10)]),
  pat('sie-sagt-danke', 'Sie sagt Danke!', [S('SC01', 11)]),
  pat('nur-miau', 'Ich höre nur „miau“.', [S('SC01', 12)]),
  pat('verstehst-mich', 'Du verstehst mich wirklich?', [S('SC01', 13)]),
  pat('und-die-anderen', 'Ja. Und die anderen nicht?', [S('SC01', 14)]),
];

// Quiz items: options must be registered forms or pattern texts (V8). Target = <refId>:passive.
export const QUIZZES: QuizItem[] = [
  {id: 'quiz.S01E01.SC01.001', targetId: 'lex.katze.n.1:passive', prompt: '“猫”用德语怎么说？', options: ['Katze', 'Netz', 'Müll'], answerIndex: 0},
  {id: 'quiz.S01E01.SC01.002', targetId: 'lex.netz.n.1:passive', prompt: '“网”用德语怎么说？', options: ['Katze', 'Netz', 'Müll'], answerIndex: 1},
  {id: 'quiz.S01E01.SC01.003', targetId: 'lex.danke.int.1:passive', prompt: '对别人帮忙表示感谢，应说？', options: ['Bitte', 'Danke', 'Wer'], answerIndex: 1},
  {id: 'quiz.S01E01.SC01.004', targetId: 'lex.entschuldigung.int.1:passive', prompt: '想向陌生人开口求助，先说？', options: ['Entschuldigung', 'Danke', 'Miau'], answerIndex: 0},
  {id: 'quiz.S01E01.SC01.005', targetId: 'pat.koennen-sie-helfen:passive', prompt: '礼貌请求帮助的完整句是？', options: ['Können Sie mir bitte helfen?', 'Ich heiße Sonata.', 'Wer spricht da?'], answerIndex: 0},
  {id: 'quiz.S01E01.SC02.001', targetId: 'pat.ich-heisse:passive', prompt: '自我介绍，应该说？', options: ['Ich heiße Sonata.', 'Ich suche meinen Bruder.', 'Das weiß ich nicht.'], answerIndex: 0},
  {id: 'quiz.S01E01.SC02.002', targetId: 'pat.das-weiss-ich-nicht:passive', prompt: '“我不知道。”的德语是？', options: ['Das weiß ich nicht.', 'Wo ist er?', 'Erst mal zuhören.'], answerIndex: 0},
  {id: 'quiz.S01E01.SC02.003', targetId: 'lex.muell.n.1:passive', prompt: '“这里垃圾好多”中的关键词是？', options: ['Müll', 'Bruder', 'Spur'], answerIndex: 0},
  {id: 'quiz.S01E01.SC02.004', targetId: 'pat.ich-suche:passive', prompt: 'Ich suche meinen ___. （选择填空）', options: ['Bruder', 'Katze', 'Netz'], answerIndex: 0},
];
