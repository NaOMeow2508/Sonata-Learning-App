// Pure validation for the canonical registry and Source references (spec v0.3 §4A.1–4A.2).
import {POS_VALUES} from '../data/learning/types.ts';
import type {Registry} from '../data/learning/types.ts';

export type AllowedRelease = {scene: string; version: string; sha256: string; file: string};

// ASCII lowercase slug; umlauts expanded. Used for lexeme IDs and checked by tests.
export function slugOf(s: string): string {
  return s
    .normalize('NFC')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '');
}

// Tokenization shared by V4, V5, V8 (§4A.2): NFC, drop quotes, punctuation to space, lowercase, split on whitespace.
export function tokens(text: string): string[] {
  return text
    .normalize('NFC')
    .replace(/[„“”"'’‘「」]/g, '')
    .replace(/[.,!?;:—–…()\-]/g, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

export function containsSeq(hay: string[], needle: string[]): boolean {
  if (needle.length === 0) return false;
  for (let i = 0; i + needle.length <= hay.length; i++) {
    let ok = true;
    for (let j = 0; j < needle.length; j++) {
      if (hay[i + j] !== needle[j]) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}

const sameSet = (a: string[], b: string[]) => {
  const sa = [...new Set(a)].sort();
  const sb = [...new Set(b)].sort();
  return sa.length === sb.length && sa.every((v, i) => v === sb[i]);
};

/** Text a learner sees for an entity and the only form quiz options may take: article + lemma for nouns, lemma otherwise, the full text for patterns. */
export function teachingText(e: Registry['lexemes'][number] | Registry['patterns'][number]): string {
  if (e.kind === 'pattern') return e.text;
  return e.article ? `${e.article} ${e.lemma}` : e.lemma;
}

const key = (s: string) => s.normalize('NFC').trim().toLowerCase();

/** Returns a list of human-readable errors; an empty list means the registry passes. */
export function validateRegistry(reg: Registry, allowed: readonly AllowedRelease[]): string[] {
  const errors: string[] = [];
  const err = (m: string) => errors.push(m);
  const srcTok = new Map(reg.sources.map((s) => [s.id, tokens(s.text)] as const));

  // --- Sources ---
  const srcIds = new Set<string>();
  for (const s of reg.sources) {
    if (srcIds.has(s.id)) err(`duplicate source id ${s.id}`);
    srcIds.add(s.id);
    const ok = allowed.some((a) => a.scene === s.scene && a.version === s.releaseVersion && a.sha256 === s.releaseSha256 && a.file === s.releaseFile);
    if (!ok) err(`source ${s.id} is not from an allowed published release (V3/V7)`);
    if (s.releaseStatus !== 'READY_FOR_AI' && s.releaseStatus !== 'APPROVED') err(`source ${s.id} has invalid releaseStatus`);
    if (s.type !== 'P') err(`source ${s.id} type ${s.type} is not allowed in Teil 1 (V3)`);
    if (!s.text.trim()) err(`source ${s.id} has empty text`);
  }

  // --- Identity: lexemes ---
  const ids = new Set<string>();
  const identity = new Set<string>();
  const senseNotes = new Set<string>();
  const formOwner = new Map<string, string>();
  for (const l of reg.lexemes) {
    if (ids.has(l.id)) err(`duplicate id ${l.id}`);
    ids.add(l.id);
    if (!(POS_VALUES as readonly string[]).includes(l.pos)) err(`${l.id}: invalid pos ${l.pos}`);
    if (!Number.isInteger(l.senseId) || l.senseId < 1) err(`${l.id}: senseId must be a positive integer`);
    const expectedId = `lex.${slugOf(l.lemma)}.${l.pos}.${l.senseId}`;
    if (l.id !== expectedId) err(`${l.id}: id does not match fields (expected ${expectedId})`);
    const ik = `${key(l.lemma)}|${l.pos}|${l.senseId}`;
    if (identity.has(ik)) err(`${l.id}: duplicate identity (lemma, pos, senseId)`);
    identity.add(ik);
    const sn = `${key(l.lemma)}|${l.pos}|${key(l.senseNote.zh)}`;
    if (!l.senseNote.zh.trim()) err(`${l.id}: senseNote.zh is required`);
    if (senseNotes.has(sn)) err(`${l.id}: senseNote duplicates another sense of the same lemma and pos`);
    senseNotes.add(sn);
    if (l.forms.length === 0) err(`${l.id}: forms must not be empty`);
    for (const f of l.forms) {
      const fk = tokens(f).join(' ');
      const owner = formOwner.get(fk);
      if (owner && owner !== l.id) err(`${l.id}: surface form "${f}" already belongs to ${owner}`);
      formOwner.set(fk, l.id);
    }
  }

  // --- Identity: patterns ---
  const patText = new Map<string, string>();
  for (const p of reg.patterns) {
    if (ids.has(p.id)) err(`duplicate id ${p.id}`);
    ids.add(p.id);
    if (p.id !== `pat.${p.slug}`) err(`${p.id}: id does not match slug`);
    const tk = tokens(p.text).join(' ');
    if (patText.has(tk)) err(`${p.id}: normalized text duplicates ${patText.get(tk)}`);
    patText.set(tk, p.id);
  }

  // --- References: V1, V4, V5, V6 ---
  for (const l of reg.lexemes) {
    if (l.sourceIds.length === 0) err(`${l.id}: sourceIds must not be empty (Teil 1 requires a P source)`);
    if (l.exampleSourceId && !l.sourceIds.includes(l.exampleSourceId)) err(`${l.id}: exampleSourceId is not one of its sourceIds`);
    for (const sid of l.sourceIds) {
      if (!srcIds.has(sid)) err(`${l.id}: unknown source ${sid} (V1)`);
    }
    const expected = reg.sources
      .filter((s) => l.forms.some((f) => containsSeq(srcTok.get(s.id) ?? [], tokens(f))))
      .map((s) => s.id);
    if (!sameSet(expected, l.sourceIds)) err(`${l.id}: sourceIds ${JSON.stringify(l.sourceIds)} must equal computed ${JSON.stringify(expected)} (V4)`);
    for (const f of l.forms) {
      if (!l.sourceIds.some((sid) => containsSeq(srcTok.get(sid) ?? [], tokens(f)))) err(`${l.id}: form "${f}" not found in its sources (V6)`);
    }
  }
  for (const p of reg.patterns) {
    if (p.sourceIds.length === 0) err(`${p.id}: sourceIds must not be empty`);
    for (const sid of p.sourceIds) {
      if (!srcIds.has(sid)) err(`${p.id}: unknown source ${sid} (V1)`);
    }
    const expected = reg.sources.filter((s) => containsSeq(srcTok.get(s.id) ?? [], tokens(p.text))).map((s) => s.id);
    if (!sameSet(expected, p.sourceIds)) err(`${p.id}: sourceIds ${JSON.stringify(p.sourceIds)} must equal computed ${JSON.stringify(expected)} (V5)`);
  }

  // --- V8: quizzes ---
  const quizIds = new Set<string>();
  // V8 (revised 2026-12-15): options are teaching texts (article + lemma, or the pattern text), and the right one must be the target's own.
  const entities = new Map<string, Registry['lexemes'][number] | Registry['patterns'][number]>([...reg.lexemes, ...reg.patterns].map((e) => [e.id, e]));
  const shown = new Set([...entities.values()].map(teachingText));
  for (const q of reg.quizzes) {
    if (quizIds.has(q.id)) err(`duplicate quiz id ${q.id}`);
    quizIds.add(q.id);
    const refId = q.targetId.replace(/:(passive|active)$/, '');
    if (!ids.has(refId)) err(`${q.id}: targetId ${q.targetId} does not reference a registered entity (V8)`);
    if (q.options.length < 2) err(`${q.id}: needs at least two options`);
    if (!Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex >= q.options.length) err(`${q.id}: answerIndex out of range`);
    const target = entities.get(refId);
    if (target && q.options[q.answerIndex] !== teachingText(target)) err(`${q.id}: the right option is not the target's teaching text (V8)`);
    if (new Set(q.options.map((o) => tokens(o).join(' '))).size !== q.options.length) err(`${q.id}: options must be distinct`);
    for (const o of q.options) {
      if (!shown.has(o)) err(`${q.id}: option "${o}" is not a registered teaching text (V8)`);
    }
  }

  return errors;
}

/** Reverse index sourceId -> entity ids (§4A.2). Null-prototype object. */
export function buildSourceUsage(reg: Registry): Record<string, string[]> {
  const usage: Record<string, string[]> = Object.create(null);
  for (const e of [...reg.lexemes, ...reg.patterns]) {
    for (const sid of e.sourceIds) (usage[sid] ??= []).push(e.id);
  }
  return usage;
}
