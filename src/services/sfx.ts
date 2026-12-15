// Short rising two-note chime for "I can say it". Web Audio only, no asset; silent where audio is blocked or missing.
let ctx: AudioContext | undefined;
export function chime(): void {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    const t0 = ctx.currentTime;
    [[660, 0], [880, 0.12]].forEach(([freq, delay]) => {
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0 + delay);
      gain.gain.exponentialRampToValueAtTime(0.18, t0 + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + delay + 0.28);
      osc.connect(gain).connect(ctx!.destination);
      osc.start(t0 + delay);
      osc.stop(t0 + delay + 0.3);
    });
  } catch { /* no audio: the colour change still shows the result */ }
}

let magicPlayer: HTMLAudioElement | null = null;

/** The magic sound of the picturebook (SC01 effects folder), played when the child finds the right bin. One player is reused, so quick answers restart it instead of stacking copies. */
export function magic(): void {
  try {
    magicPlayer ??= new Audio('/picturebook/s01e01-sc01/audio/magic.wav');
    magicPlayer.pause();
    magicPlayer.currentTime = 0;
    void magicPlayer.play().catch(() => { /* blocked or missing audio: the star and the text still tell the child it was right */ });
  } catch { /* no Audio support */ }
}

/** Ends the magic sound (the page was paused or left). */
export function stopMagic(): void {
  try { magicPlayer?.pause(); if (magicPlayer) magicPlayer.currentTime = 0; } catch { /* nothing to stop */ }
}