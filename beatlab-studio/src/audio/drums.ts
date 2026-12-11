import type { DrumKitParams, DrumVoice } from '../core/types';
import { noiseSource } from './noise';

/** Estado de "choke": o hi-hat fechado corta o aberto. */
export interface ChokeState { openHat?: GainNode }

function env(ctx: BaseAudioContext, time: number, peak: number, decay: number) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, time);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), time + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, time + decay);
  return g;
}

const METAL = [263, 400, 421, 474, 587, 845];

function metallic(ctx: BaseAudioContext, time: number, end: number, tune: number, dest: AudioNode) {
  const mix = ctx.createGain();
  mix.gain.value = 0.18;
  const nodes = METAL.map((fr) => {
    const o = ctx.createOscillator();
    o.type = 'square';
    o.frequency.value = fr * 1.55 * tune;
    o.connect(mix);
    o.start(time);
    o.stop(end);
    return o;
  });
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 10000;
  bp.Q.value = 0.8;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 7000;
  mix.connect(bp).connect(hp).connect(dest);
  return nodes[0];
}

/** Bateria 100% sintetizada (sons originais, sem samples de terceiros). */
export function playDrum(
  ctx: BaseAudioContext,
  dest: AudioNode,
  voice: DrumVoice,
  time: number,
  velocity: number,
  kit: DrumKitParams,
  choke: ChokeState,
) {
  const tune = Math.pow(2, kit.tune * 0.75);
  const dk = kit.decay;
  const v = Math.max(0.05, velocity);
  switch (voice) {
    case 'kick': {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(160 * tune, time);
      o.frequency.exponentialRampToValueAtTime(48 * tune, time + 0.11);
      const g = env(ctx, time, 1.1 * v, 0.5 * dk);
      o.connect(g).connect(dest);
      o.start(time);
      o.stop(time + 0.55 * dk + 0.05);
      const n = noiseSource(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2500;
      const ng = env(ctx, time, 0.25 * v, 0.012);
      n.connect(hp).connect(ng).connect(dest);
      n.start(time);
      n.stop(time + 0.03);
      break;
    }
    case 'snare': {
      const n = noiseSource(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'highpass';
      bp.frequency.value = 1400 * tune;
      const ng = env(ctx, time, 0.55 * v, 0.2 * dk);
      n.connect(bp).connect(ng).connect(dest);
      n.start(time);
      n.stop(time + 0.25 * dk);
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(220 * tune, time);
      o.frequency.exponentialRampToValueAtTime(170 * tune, time + 0.08);
      const og = env(ctx, time, 0.55 * v, 0.11 * dk);
      o.connect(og).connect(dest);
      o.start(time);
      o.stop(time + 0.15 * dk);
      break;
    }
    case 'clap': {
      const n = noiseSource(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1300 * tune;
      bp.Q.value = 1.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      [0, 0.011, 0.022].forEach((o) => {
        g.gain.setValueAtTime(0.9 * v, time + o);
        g.gain.exponentialRampToValueAtTime(0.08 * v, time + o + 0.009);
      });
      g.gain.setValueAtTime(0.7 * v, time + 0.031);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.031 + 0.18 * dk);
      n.connect(bp).connect(g).connect(dest);
      n.start(time);
      n.stop(time + 0.25 * dk);
      break;
    }
    case 'hat': {
      if (choke.openHat) {
        choke.openHat.gain.cancelScheduledValues(time);
        choke.openHat.gain.setTargetAtTime(0, time, 0.008);
        choke.openHat = undefined;
      }
      const g = env(ctx, time, 0.55 * v, 0.055 * dk);
      g.connect(dest);
      metallic(ctx, time, time + 0.08 * dk, tune, g);
      break;
    }
    case 'openhat': {
      const g = env(ctx, time, 0.45 * v, 0.38 * dk);
      const chokeGain = ctx.createGain();
      g.connect(chokeGain).connect(dest);
      metallic(ctx, time, time + 0.42 * dk, tune, g);
      choke.openHat = chokeGain;
      break;
    }
    case 'perc': {
      const mix = ctx.createGain();
      [560, 845].forEach((fr) => {
        const o = ctx.createOscillator();
        o.type = 'square';
        o.frequency.value = fr * tune;
        o.connect(mix);
        o.start(time);
        o.stop(time + 0.25 * dk);
      });
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 900 * tune;
      bp.Q.value = 2;
      const g = env(ctx, time, 0.35 * v, 0.16 * dk);
      mix.connect(bp).connect(g).connect(dest);
      break;
    }
    case 'tom': {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(200 * tune, time);
      o.frequency.exponentialRampToValueAtTime(105 * tune, time + 0.25);
      const g = env(ctx, time, 0.85 * v, 0.38 * dk);
      o.connect(g).connect(dest);
      o.start(time);
      o.stop(time + 0.42 * dk);
      break;
    }
    case 'fx': {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(2200 * tune, time);
      o.frequency.exponentialRampToValueAtTime(70 * tune, time + 0.3 * dk);
      const n = noiseSource(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 4;
      bp.frequency.setValueAtTime(5000, time);
      bp.frequency.exponentialRampToValueAtTime(300, time + 0.35 * dk);
      const g = env(ctx, time, 0.3 * v, 0.4 * dk);
      o.connect(bp);
      n.connect(bp);
      bp.connect(g).connect(dest);
      o.start(time);
      n.start(time);
      o.stop(time + 0.45 * dk);
      n.stop(time + 0.45 * dk);
      break;
    }
  }
}
