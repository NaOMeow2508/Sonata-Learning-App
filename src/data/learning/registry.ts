// Canonical content registry for Phase 1a (Teil 1 of S01E01 only).
import type {Registry} from './types.ts';
import {LEXEMES, PATTERNS, QUIZZES} from './S01E01/teil1.ts';
import {SOURCES} from './S01E01/sources.ts';

export const REGISTRY: Registry = {
  lexemes: LEXEMES,
  patterns: PATTERNS,
  sources: SOURCES,
  quizzes: QUIZZES,
};
