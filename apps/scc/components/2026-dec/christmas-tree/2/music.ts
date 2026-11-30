// The music, made here and not played from a recording: the chorus of Last Christmas (George Michael,
// 1984), its tune sung without words by a small choir and doubled by a celesta, over its four chords
// on strings, with a bass, a chime and sleigh bells, in a hall. Round and round. The tune was written
// out from memory of the song, not from a score: its notes and lengths are the first thing to correct
// by ear. The composition is in copyright; a public showing needs its licence. The choir has no
// consonants: each note is sung on the vowel of the next syllable of lyrics.ts (the words when there
// are any, syllables of its own when not). The heads' mouths go through the whole syllable: the lips
// of its first consonant, its vowel, the vowel it glides to, the lips of its last consonant.
//
// One audio context, made inside the tap that leaves the intro. Notes are put on the context's clock a
// quarter of a second ahead, from a timer; the context is suspended while the page is hidden.

import { syllableAt, type Lip, type Syllable, type VowelKey } from "./lyrics";

const BPM = 107;
const STEP = 60 / BPM / 2; // an eighth note, s
const BAR = 8; // steps
const AHEAD = 0.25; // s

// [MIDI note (0 = rest), eighths], D major: eight bars
const TUNE: readonly (readonly [number, number])[] = [
  [76, 3], [76, 2], [74, 2], [69, 1],
  [76, 1], [76, 1], [78, 1], [74, 3], [71, 1], [71, 1],
  [76, 1], [76, 1], [78, 1], [74, 3], [0, 1], [71, 1],
  [73, 1], [74, 1], [73, 1], [71, 3], [0, 2],
  [78, 3], [76, 3], [0, 1], [71, 1],
  [78, 1], [79, 1], [78, 1], [76, 4], [0, 1],
  [74, 1], [73, 1], [74, 1], [73, 1], [73, 1], [74, 1], [73, 1], [69, 5], [0, 4],
];
// two bars each: D, B minor, E minor, A; the bass's note, then the strings' three
const CHORDS: readonly { bass: number; pad: readonly number[] }[] = [
  { bass: 38, pad: [62, 66, 69] },
  { bass: 35, pad: [62, 66, 71] },
  { bass: 40, pad: [64, 67, 71] },
  { bass: 33, pad: [64, 69, 73] },
];
const LOOP = CHORDS.length * 2 * BAR; // steps

// A sung vowel: the three resonances of the mouth that make it (Hz), how wide the mouth is open for
// it and how round the lips are (1 an O, −1 spread).
type Vowel = { formants: readonly [number, number, number]; open: number; round: number };
const AH: Vowel = { formants: [800, 1150, 2900], open: 1, round: -0.15 };
const OH: Vowel = { formants: [450, 800, 2830], open: 0.72, round: 1 };
const EH: Vowel = { formants: [530, 1840, 2480], open: 0.6, round: -0.9 };
const OO: Vowel = { formants: [325, 700, 2700], open: 0.38, round: 1 };
const EE: Vowel = { formants: [300, 2300, 3000], open: 0.34, round: -1 };
const VOWELS: Record<VowelKey, Vowel> = { ah: AH, oh: OH, eh: EH, ee: EE, oo: OO };
// what the lips show of a consonant: how far open, how round (null: as the vowel beside it), and for how long (s)
const LIPS: Record<Exclude<Lip, "none">, { open: number; round: number | null; lasts: number }> = {
  shut: { open: 0, round: 0, lasts: 0.07 },
  bite: { open: 0.07, round: -0.4, lasts: 0.07 },
  round: { open: 0.2, round: 1, lasts: 0.06 },
  narrow: { open: 0.16, round: null, lasts: 0.045 },
};

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

// where each note of the tune starts, in steps, and the syllable sung on it
const STARTS = new Map<number, { note: number; length: number; syllable: Syllable }>();
{
  let at = 0;
  let sung = 0;
  for (const [note, length] of TUNE) {
    if (note) STARTS.set(at, { note, length, syllable: syllableAt(sung++) });
    at += length;
  }
}

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };
type Sung = { from: number; to: number; syllable: Syllable };
const SHUT = { open: 0, round: 0 };

export function createMusic() {
  let context: AudioContext | null = null;
  let dry: GainNode | null = null;
  let hall: GainNode | null = null;
  let noise: AudioBuffer | null = null;
  let timer = 0;
  let step = 0;
  let nextTime = 0;
  // the notes of the tune now on the clock
  const sung: Sung[] = [];
  let line = -1;

  /** Sends a sound out, and a share of it into the hall. */
  const send = (node: AudioNode, wet: number) => {
    if (!context || !dry || !hall) return;
    node.connect(dry);
    const share = context.createGain();
    share.gain.value = wet;
    node.connect(share).connect(hall);
  };
  const envelope = (ctx: AudioContext, when: number, length: number, level: number, attack: number, release: number) => {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(level, when + attack);
    gain.gain.setValueAtTime(level, Math.max(when + attack, when + length - 0.02));
    gain.gain.linearRampToValueAtTime(0, when + length + release);
    return gain;
  };

  /** The choir: a few voices an octave apart, each a buzz through the vowel's three resonances, with the slow waver of a held voice. */
  const sing = (ctx: AudioContext, when: number, length: number, note: number, vowel: Vowel) => {
    const gain = envelope(ctx, when, length, 0.5, 0.045, 0.12);
    const bands = vowel.formants.map((frequency, i) => {
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = frequency;
      band.Q.value = 9;
      const level = ctx.createGain();
      level.gain.value = [1, 0.55, 0.22][i];
      band.connect(level).connect(gain);
      return band;
    });
    const waver = ctx.createOscillator();
    waver.frequency.value = 5.4;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, when);
    depth.gain.linearRampToValueAtTime(14, when + 0.35); // cents, once the note is held
    waver.connect(depth);
    waver.start(when);
    waver.stop(when + length + 0.2);
    // men an octave under the tune, women on it, none quite in tune with another
    for (const [shift, cents, level] of [[-12, -9, 1], [-12, 8, 1], [0, 5, 0.5], [0, -6, 0.5]] as const) {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = hz(note + shift);
      osc.detune.value = cents;
      depth.connect(osc.detune);
      const part = ctx.createGain();
      part.gain.value = level * 0.5;
      osc.connect(part);
      for (const band of bands) part.connect(band);
      osc.start(when);
      osc.stop(when + length + 0.2);
    }
    send(gain, 0.5);
  };
  /** A struck bar of metal: the note, a bright partial above it, and a fast fall. The celesta, an octave over the tune. */
  const strike = (ctx: AudioContext, when: number, note: number, level: number, ring: number, partials: readonly (readonly [number, number])[], wet: number) => {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(level, when + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + ring);
    for (const [ratio, share] of partials) {
      const osc = ctx.createOscillator();
      osc.frequency.value = hz(note) * ratio;
      const part = ctx.createGain();
      part.gain.value = share;
      osc.connect(part).connect(gain);
      osc.start(when);
      osc.stop(when + ring + 0.05);
    }
    send(gain, wet);
  };
  /** Strings: saws through a low-pass, coming in slowly. */
  const strings = (ctx: AudioContext, when: number, length: number, notes: readonly number[]) => {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1500;
    const gain = envelope(ctx, when, length, 0.03, 0.4, 0.5);
    filter.connect(gain);
    for (const note of notes) {
      for (const [shift, cents] of [[0, -6], [0, 7], [12, 3]] as const) {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = hz(note + shift);
        osc.detune.value = cents;
        osc.connect(filter);
        osc.start(when);
        osc.stop(when + length + 0.6);
      }
    }
    send(gain, 0.45);
  };
  /** A plucked bass: a triangle that falls away. */
  const pluck = (ctx: AudioContext, when: number, note: number, level: number) => {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = hz(note);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(level, when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.7);
    osc.connect(gain);
    osc.start(when);
    osc.stop(when + 0.75);
    send(gain, 0.1);
  };
  /** Sleigh bells: noise ringing in two narrow high bands. */
  const jingle = (ctx: AudioContext, when: number, level: number) => {
    if (!noise) return;
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.11);
    for (const frequency of [6200, 9400]) {
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = frequency;
      band.Q.value = 6;
      source.connect(band).connect(gain);
    }
    source.start(when, Math.random() * 0.5, 0.14);
    send(gain, 0.3);
  };

  const play = (ctx: AudioContext, at: number, when: number) => {
    const inBar = at % BAR;
    const chord = CHORDS[Math.floor(at / (BAR * 2))];
    const start = STARTS.get(at);
    if (start) {
      const length = start.length * STEP * 0.9;
      sing(ctx, when, length, start.note, VOWELS[start.syllable.vowel]);
      strike(ctx, when, start.note + 12, 0.1, 1.1, [[1, 1], [4, 0.22], [6.3, 0.06]], 0.4);
      sung.push({ from: when, to: when + length, syllable: start.syllable });
    }
    if (at % (BAR * 2) === 0) {
      strings(ctx, when, BAR * 2 * STEP, chord.pad);
      // a tubular chime where the chord changes
      strike(ctx, when, chord.bass + 36, 0.07, 3.2, [[1, 1], [2.76, 0.5], [5.4, 0.3], [8.9, 0.12]], 0.6);
    }
    // the bass on one and three, and leading back in on the last eighth of every second bar
    if (inBar === 0 || inBar === 4) pluck(ctx, when, chord.bass, 0.3);
    else if (at % (BAR * 2) === BAR * 2 - 1) pluck(ctx, when, chord.bass + 7, 0.16);
    // sleigh bells on every eighth, the beat's louder
    jingle(ctx, when, inBar % 2 === 0 ? 0.09 : 0.04);
  };

  const pump = () => {
    if (!context || context.state !== "running") return;
    // a timer held back for long (a tab in the background) does not play the gap in a rush afterwards
    if (nextTime < context.currentTime) nextTime = context.currentTime + 0.05;
    while (nextTime < context.currentTime + AHEAD) {
      play(context, step, nextTime);
      step = (step + 1) % LOOP;
      nextTime += STEP;
    }
  };

  return {
    /** Call inside a tap: only there may a mobile browser start sound. */
    start() {
      if (context) {
        void context.resume();
        return;
      }
      const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return;
      // on iOS, heard with the ring switch off as a recording would be
      const session = (navigator as AudioSessionNavigator).audioSession;
      if (session) session.type = "playback";
      const ctx = new Context();
      context = ctx;
      const squeeze = ctx.createDynamicsCompressor();
      const master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(squeeze).connect(ctx.destination);
      dry = ctx.createGain();
      dry.connect(master);
      // the hall: noise dying away over two and a half seconds, each ear its own
      const rate = ctx.sampleRate;
      const echo = ctx.createBuffer(2, Math.floor(rate * 2.5), rate);
      for (let channel = 0; channel < 2; channel += 1) {
        const data = echo.getChannelData(channel);
        for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
      }
      const room = ctx.createConvolver();
      room.buffer = echo;
      hall = ctx.createGain();
      hall.gain.value = 0.5;
      hall.connect(room).connect(master);
      noise = ctx.createBuffer(1, rate, rate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
      void ctx.resume();
      nextTime = ctx.currentTime + 0.1;
      timer = window.setInterval(pump, 50);
    },
    /**
     * The mouth that sings the tune at this moment: the viseme of the syllable's first consonant, then
     * its vowel (widest just after it opens, easing while the note is held, wavering as the voice
     * does, and turning into the vowel it glides to), then the viseme of its last consonant. Between
     * syllables it shuts.
     */
    mouth() {
      if (!context || context.state !== "running") return SHUT;
      // what is heard now was put on the clock this long ago
      const now = context.currentTime - (context.outputLatency || 0);
      while (sung.length && sung[0].to + 0.1 < now) sung.shift();
      let found: Sung | null = null;
      for (const note of sung) {
        if (now < note.from) break;
        found = note;
      }
      if (!found) return SHUT;
      const { onset, vowel, glide, coda, line: sungLine } = found.syllable;
      line = sungLine;
      const age = now - found.from;
      const left = found.to - now;
      const length = found.to - found.from;
      // the vowel, on its way to the one it ends as over the note's last two fifths
      const first = VOWELS[vowel];
      const second = glide ? VOWELS[glide] : first;
      const turn = glide ? Math.min(1, Math.max(0, (age / length - 0.6) / 0.4)) : 0;
      const held = 0.72 + 0.28 * Math.exp(-age / 0.3) + 0.06 * Math.sin(age * 2 * Math.PI * 5.4) * Math.min(1, age / 0.35);
      let open = (first.open + (second.open - first.open) * turn) * held;
      let round = first.round + (second.round - first.round) * turn;
      // a short note has less room for its consonants
      const room = Math.min(1, length / 0.25);
      // the note is over: the mouth rests until the next
      if (left < 0) open = 0;
      else if (onset !== "none" && age < LIPS[onset].lasts * room) {
        open = LIPS[onset].open;
        round = LIPS[onset].round ?? round;
      } else if (coda !== "none" && left < LIPS[coda].lasts * room) {
        open = LIPS[coda].open;
        round = LIPS[coda].round ?? round;
      }
      return { open, round };
    },
    /** The line of the words being sung, or last sung; −1 before the first. Kept up by `mouth`, which is asked every frame. */
    line: () => line,
    /** The page is hidden: the context's clock, and with it everything already on it, stops. */
    pause() {
      void context?.suspend();
    },
    resume() {
      void context?.resume();
    },
    close() {
      window.clearInterval(timer);
      void context?.close();
      context = null;
      dry = null;
      hall = null;
      sung.length = 0;
    },
  };
}
