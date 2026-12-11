import { describe, expect, it } from 'vitest';
import { collectEvents, swingOffset } from '../audio/events';
import { encodeWav } from '../audio/wav';
import { createClip, createFromTemplate, createProject, createTrack, stepsFrom, TEMPLATES } from './factory';
import { formatPosition, inScale, midiToFreq, snap } from './music';
import { parseProjectFile } from '../storage/file';

describe('music', () => {
  it('converte MIDI em frequência', () => {
    expect(midiToFreq(69)).toBeCloseTo(440);
    expect(midiToFreq(81)).toBeCloseTo(880);
  });
  it('formata posição compasso.tempo.semicolcheia', () => {
    expect(formatPosition(0, 4)).toBe('001.1.1');
    expect(formatPosition(5.25, 4)).toBe('002.2.2');
  });
  it('escalas e grade', () => {
    expect(inScale(64, 0, 'major')).toBe(true);
    expect(inScale(63, 0, 'major')).toBe(false);
    expect(snap(1.13, 0.25)).toBe(1.25);
  });
});

describe('collectEvents', () => {
  const p = createProject();
  const piano = createTrack('instrument', 0, 'piano');
  const clip = createClip('instrument', 4, 4);
  clip.notes = [
    { id: 'a', pitch: 60, start: 0, length: 1, velocity: 1 },
    { id: 'b', pitch: 62, start: 3.5, length: 2, velocity: 1 }, // passa do fim do clipe
    { id: 'c', pitch: 64, start: 5, length: 1, velocity: 1 }, // fora do clipe
  ];
  piano.clips.push(clip);
  const drums = createTrack('drums', 1);
  const dc = createClip('drums', 0, 8);
  dc.pattern!.lanes.kick = stepsFrom('x...x...x...x...');
  dc.pattern!.lanes.hat = stepsFrom('.x.x.x.x.x.x.x.x');
  drums.clips.push(dc);
  p.tracks.push(piano, drums);

  it('usa posições absolutas e corta notas no fim do clipe', () => {
    const ev = collectEvents(p, 0, 16).filter((e) => e.type === 'note');
    expect(ev.map((e) => e.beat)).toEqual([4, 7.5]);
    expect(ev[1].type === 'note' && ev[1].length).toBe(0.5);
  });
  it('janela é [from, to) sem duplicar eventos entre ticks', () => {
    const a = collectEvents(p, 0, 2.03).length + collectEvents(p, 2.03, 4.6).length + collectEvents(p, 4.6, 8).length;
    expect(a).toBe(collectEvents(p, 0, 8).length);
  });
  it('padrão de bateria se repete pelo comprimento do clipe', () => {
    const kicks = collectEvents(p, 0, 16).filter((e) => e.type === 'drum' && e.voice === 'kick');
    expect(kicks.map((k) => k.beat)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });
  it('aplica swing nos passos ímpares', () => {
    dc.pattern!.swing = 0.5;
    const hats = collectEvents(p, 0, 1).filter((e) => e.type === 'drum' && e.voice === 'hat');
    expect(hats[0].beat).toBeCloseTo(0.25 + swingOffset(0.5));
    dc.pattern!.swing = 0;
  });
});

describe('modelos', () => {
  it('todos os modelos geram eventos tocáveis', () => {
    for (const t of TEMPLATES) {
      const p = createFromTemplate(t.id, t.label);
      expect(p.tracks.length).toBeGreaterThan(0);
      if (t.id !== 'empty') expect(collectEvents(p, 0, 16).length).toBeGreaterThan(10);
    }
  });
});

describe('WAV', () => {
  it('gera cabeçalho e amostras corretos (16 bits)', () => {
    const l = new Float32Array([0, 1, -1, 0.5]);
    const buf = encodeWav([l, l], 44100, 16);
    const dv = new DataView(buf);
    const s = (o: number) => String.fromCharCode(...new Uint8Array(buf, o, 4));
    expect(s(0)).toBe('RIFF');
    expect(s(8)).toBe('WAVE');
    expect(dv.getUint16(22, true)).toBe(2);
    expect(dv.getUint32(24, true)).toBe(44100);
    expect(dv.getUint32(40, true)).toBe(4 * 2 * 2);
    expect(dv.getInt16(44 + 4 * 1, true)).toBe(32767);
    expect(dv.getInt16(44 + 4 * 2, true)).toBe(-32768);
  });
  it('24 bits e 32 float têm o tamanho certo', () => {
    const l = new Float32Array(10);
    expect(encodeWav([l, l], 48000, 24).byteLength).toBe(44 + 10 * 2 * 3);
    expect(encodeWav([l], 48000, 32).byteLength).toBe(44 + 10 * 4);
  });
});

describe('arquivo de projeto', () => {
  it('importa com novo id e valida estrutura', () => {
    const p = createFromTemplate('house', 'X');
    const imp = parseProjectFile(JSON.stringify({ app: 'beatlab-studio', project: p }));
    expect(imp.id).not.toBe(p.id);
    expect(imp.tracks.length).toBe(p.tracks.length);
    expect(() => parseProjectFile('{"a":1}')).toThrow();
    expect(() => parseProjectFile('nada')).toThrow();
  });
});
