// Snapshot of published dialogue lines cited by Teil 1 (SC01 v1.0, SC02 v1.1).
// Source of truth: project-hub AI_Release files; hash checked by tests when the hub is present.
import type {Source} from '../types.ts';

const SC01 = {
  file: 'S01E01_SC01_Opening_READY_FOR_AI.md',
  version: '1.0',
  sha: '2D95E13E1B79219A6D4EF9B4533B92655C3B104A3A3B089C317386BB4D057A8C',
};
const SC02 = {
  file: 'S01E01_SC02_READY_FOR_AI.md',
  version: '1.1',
  sha: '4726DDCF7FE292DE157C3C1AFDC7B2328E8E8B86BC316560E909F2953BA7C648',
};

const line = (
  scene: 'SC01' | 'SC02',
  n: number,
  speaker: string,
  text: string,
): Source => {
  const rel = scene === 'SC01' ? SC01 : SC02;
  return {
    id: `src.S01E01.${scene}.${String(n).padStart(2, '0')}`,
    episode: 'S01E01',
    scene,
    releaseVersion: rel.version,
    releaseStatus: 'READY_FOR_AI',
    releaseFile: rel.file,
    releaseSha256: rel.sha,
    speaker,
    text,
    type: 'P',
  };
};

export const SOURCES: Source[] = [
  line('SC01', 1, 'SONATA', 'Was ist denn hier alles? Und warum bin ich im Netz?'),
  line('SC01', 2, '孩子', 'Wer spricht da?'),
  line('SC01', 3, 'SONATA', 'Ich. Hier unten!'),
  line('SC01', 4, '孩子', 'Du bist eine Katze!'),
  line('SC01', 5, 'SONATA', 'Ja! Eine Katze im Netz. Hilf mir bitte!'),
  line('SC01', 6, '孩子', 'Entschuldigung! Können Sie mir bitte helfen?'),
  line('SC01', 7, '工作人员', 'Ja. Was ist los?'),
  line('SC01', 8, '孩子', 'Die Katze da. Sie kommt nicht raus.'),
  line('SC01', 9, '工作人员', 'Bleib bitte hier. Ich kümmere mich darum.'),
  line('SC01', 10, 'SONATA', 'Danke. Meine Ohren sind wieder frei!'),
  line('SC01', 11, '孩子', 'Sie sagt Danke!'),
  line('SC01', 12, '工作人员', 'Ich höre nur „miau“.'),
  line('SC01', 13, 'SONATA', 'Du verstehst mich wirklich?'),
  line('SC01', 14, '孩子', 'Ja. Und die anderen nicht?'),
  line('SC02', 1, 'SONATA', 'Nein. Nur du.'),
  line('SC02', 2, 'SONATA', 'Ich heiße Sonata. Und du?'),
  line('SC02', 3, '孩子', 'Ich heiße Lin Ming.'),
  line('SC02', 4, 'SONATA', 'Hallo, Lin Ming! Ich suche meinen Bruder. Er heißt Marzipan.'),
  line('SC02', 5, '孩子', 'Wo ist er?'),
  line('SC02', 6, 'SONATA', 'Das weiß ich nicht.'),
  line('SC02', 7, 'SONATA', 'Schau! Da leuchtet etwas! Das ist sein Zeichen. Er war hier!'),
  line('SC02', 8, 'SONATA', 'Hier liegt so viel Müll. Ich finde seine Spur nicht.'),
  line('SC02', 9, '孩子', 'Was machen wir jetzt?'),
  line('SC02', 10, 'SONATA', 'Erst mal zuhören. Ganz leise.'),
];

export const ALLOWED_RELEASES = [
  {scene: 'SC01', version: '1.0', sha256: SC01.sha, file: SC01.file},
  {scene: 'SC02', version: '1.1', sha256: SC02.sha, file: SC02.file},
] as const;
