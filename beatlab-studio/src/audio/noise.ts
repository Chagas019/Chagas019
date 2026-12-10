const cache = new WeakMap<BaseAudioContext, AudioBuffer>();
/** Buffer de ruído branco compartilhado (2 s), criado uma vez por contexto. */
export function noiseBuffer(ctx: BaseAudioContext) {
  let b = cache.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = b.getChannelData(0);
    let seed = 22222;
    for (let i = 0; i < d.length; i++) {
      seed = (seed * 16807) % 2147483647;
      d[i] = (seed / 2147483647) * 2 - 1;
    }
    cache.set(ctx, b);
  }
  return b;
}
export function noiseSource(ctx: BaseAudioContext) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuffer(ctx);
  s.loop = true;
  return s;
}
