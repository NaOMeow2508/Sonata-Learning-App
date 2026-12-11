import {recordingSources} from './recordingSources.ts';

export const recordedVoices: Record<string,string> = Object.fromEntries(
  Object.entries(recordingSources).map(([id,source])=>[id,source.replace(/^voices\//,'')]),
);

export function recordingUrl(audioId:string):string {
  const supplied=recordingSources[audioId];
  const scene=/^S01E01_(SC\d+[A-Z]?)_/.exec(audioId)?.[1].toLowerCase() ?? 'sc01'; // effects (magic.wav…) live in SC01's folder
  return '/picturebook/s01e01-'+scene+'/audio/'+(supplied ?? audioId.replace(/\.mp3$/,'.wav'));
}

