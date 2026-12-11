export type BitDepth = 16 | 24 | 32;

/** Codifica PCM em WAV (16/24 bits inteiros ou 32 bits float). */
export function encodeWav(channels: Float32Array[], sampleRate: number, bitDepth: BitDepth = 16): ArrayBuffer {
  const numCh = channels.length;
  const len = channels[0]?.length ?? 0;
  const bytes = bitDepth / 8;
  const dataSize = len * numCh * bytes;
  const buf = new ArrayBuffer(44 + dataSize);
  const dv = new DataView(buf);
  const str = (o: number, s: string) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF');
  dv.setUint32(4, 36 + dataSize, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  dv.setUint32(16, 16, true);
  dv.setUint16(20, bitDepth === 32 ? 3 : 1, true); // 3 = IEEE float
  dv.setUint16(22, numCh, true);
  dv.setUint32(24, sampleRate, true);
  dv.setUint32(28, sampleRate * numCh * bytes, true);
  dv.setUint16(32, numCh * bytes, true);
  dv.setUint16(34, bitDepth, true);
  str(36, 'data');
  dv.setUint32(40, dataSize, true);
  let o = 44;
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < numCh; c++) {
      const s = Math.max(-1, Math.min(1, channels[c][i]));
      if (bitDepth === 16) {
        dv.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      } else if (bitDepth === 24) {
        const v = Math.round(s < 0 ? s * 0x800000 : s * 0x7fffff);
        dv.setUint8(o, v & 0xff);
        dv.setUint8(o + 1, (v >> 8) & 0xff);
        dv.setUint8(o + 2, (v >> 16) & 0xff);
      } else {
        dv.setFloat32(o, s, true);
      }
      o += bytes;
    }
  }
  return buf;
}
