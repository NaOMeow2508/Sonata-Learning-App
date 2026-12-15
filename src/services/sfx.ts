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
