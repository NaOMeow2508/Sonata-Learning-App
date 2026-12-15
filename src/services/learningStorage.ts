// One storage for the learning store, shared by the Learn page and the mother's record card.
// localStorage can throw on access in strict privacy modes; fall back to a store that never saves.
import {holdingStorage} from './learningStore.ts';
import type {StorageLike} from './learningStore.ts';

const memory: StorageLike = {getItem: () => null, setItem: () => { throw new Error('storage unavailable'); }};
// holdingStorage keeps unsaved changes in memory so several actions in one visit all survive a failing write.
let held: StorageLike | undefined;
export function storage(): StorageLike {
  held ??= holdingStorage((() => { try { return localStorage; } catch { return memory; } })());
  return held;
}
