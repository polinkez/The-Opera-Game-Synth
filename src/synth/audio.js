import { DURATION, SCORE, beatTime } from './score.js';

const LOOKAHEAD = 0.12;
const MIN_GAIN = 0.0001;
const AUDITION_PITCHES = { rook: 50, bishop: 69, knight: 77 };
// Phrases that the knight takes over from the bishop, expressed in beats.
const ARRANGEMENTS = [[], [[0, 8]], [[4, 8], [48, 52]]];
const ARRANGEMENT_STORAGE_KEY = 'opera-game:last-opening';

function lastOpening() {
  try {
    const saved = window.localStorage.getItem(ARRANGEMENT_STORAGE_KEY);
    return saved === null ? -1 : Number(saved);
  } catch {
    return -1;
  }
}

export function createSynth(initialVoices) {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) throw new Error('This browser does not support Web Audio.');

  const context = new Context();
  const master = context.createGain();
  master.gain.value = 0.72;
  const compressor = context.createDynamicsCompressor();
  master.connect(compressor);
  compressor.connect(context.destination);

  const channels = {};
  const active = new Set();
  let audition = null;
  let offset = 0;
  let origin = 0;
  let timer = null;
  let cycle = 0;
  let index = 0;
  let firstCycle = 0;
  const arrangements = [];

  function arrangementFor(loop) {
    while (arrangements.length <= loop) {
      const previous = arrangements.length ? arrangements.at(-1) : lastOpening();
      const choices = ARRANGEMENTS.map((_, id) => id).filter(id => id !== previous);
      const choice = choices[Math.floor(Math.random() * choices.length)];
      if (arrangements.length === 0) {
        try {
          window.localStorage.setItem(ARRANGEMENT_STORAGE_KEY, String(choice));
        } catch {
          // Local file storage may be unavailable in some browsers.
        }
      }
      arrangements.push(choice);
    }
    return ARRANGEMENTS[arrangements[loop]];
  }

  function setVoice(voice, settings) {
    const channel = channels[voice];
    channel.settings = settings;
    const now = context.currentTime;
    channel.gain.gain.setTargetAtTime(settings.volume, now, 0.02);
    channel.filter.frequency.setTargetAtTime(130 * (13000 / 130) ** (settings.cutoff / 100), now, 0.02);
    channel.pan.pan.setTargetAtTime((settings.pan - 50) / 50, now, 0.02);
  }

  for (const [voice, settings] of Object.entries(initialVoices)) {
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.65;
    const pan = context.createStereoPanner();
    const gain = context.createGain();
    filter.connect(pan);
    pan.connect(gain);
    gain.connect(master);
    channels[voice] = { filter, pan, gain };
    setVoice(voice, settings);
  }

  function playNote({ voice, midi, duration, level: amplitude }, when) {
    const { settings, filter } = channels[voice];
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const attack = Math.min(duration * 0.8, 0.004 + 0.48 * (settings.attack / 100) ** 2);
    const release = 0.045 + 1.6 * settings.release ** 2;
    const end = when + duration + release;
    oscillator.type = settings.wave;
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    envelope.gain.setValueAtTime(MIN_GAIN, when);
    envelope.gain.exponentialRampToValueAtTime(amplitude, when + attack);
    envelope.gain.exponentialRampToValueAtTime(amplitude * 0.7, when + duration);
    envelope.gain.exponentialRampToValueAtTime(MIN_GAIN, end);
    oscillator.connect(envelope);
    envelope.connect(filter);
    const playingNote = { oscillator, envelope };
    active.add(playingNote);
    oscillator.onended = () => {
      active.delete(playingNote);
      if (audition === playingNote) audition = null;
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(when);
    oscillator.stop(end);
    return playingNote;
  }

  function playScoreNote(note, when, loop, duration = note.duration) {
    const phrases = arrangementFor(firstCycle + loop);
    const alternateVoice = note.voice === 'bishop' && phrases.some(([from, to]) =>
      note.time >= beatTime(from) && note.time < beatTime(to));
    const voice = alternateVoice ? 'knight' : note.voice;
    playNote({ ...note, voice, duration }, when);
  }

  function fadeOut({ oscillator, envelope }) {
    const now = context.currentTime;
    envelope.gain.cancelScheduledValues(now);
    envelope.gain.setTargetAtTime(MIN_GAIN, now, 0.004);
    oscillator.stop(now + 0.017);
  }

  function silence() {
    for (const note of active) fadeOut(note);
    active.clear();
    audition = null;
  }

  function schedule() {
    const now = context.currentTime;
    const elapsed = now - origin;
    if (elapsed >= (cycle + 1) * DURATION) {
      cycle = Math.floor(elapsed / DURATION);
      index = 0;
    }
    while (true) {
      const note = SCORE[index];
      const when = origin + cycle * DURATION + note.time;
      if (when > now + LOOKAHEAD) return;
      if (when >= now - 0.035) playScoreNote(note, Math.max(now + 0.003, when), cycle);
      index += 1;
      if (index === SCORE.length) {
        index = 0;
        cycle += 1;
      }
    }
  }

  function align() {
    origin = context.currentTime + 0.045 - offset;
    cycle = 0;
    index = SCORE.findIndex((note) => note.time >= offset);
    if (index === -1) {
      index = 0;
      cycle += 1;
    }
    // Re-enter held notes when resuming or seeking into a phrase.
    if (offset > 0) {
      const when = origin + offset;
      for (const note of SCORE) {
        const remaining = note.time + note.duration - offset;
        if (note.time < offset && remaining > 0.015) {
          playScoreNote(note, when, 0, remaining);
        }
      }
    }
    schedule();
  }

  function elapsedTime() {
    if (timer === null) return offset;
    return Math.max(offset, context.currentTime - origin);
  }

  function seek(seconds, nextArrangement = false) {
    firstCycle += Math.floor(elapsedTime() / DURATION) + (nextArrangement ? 1 : 0);
    offset = Math.min(DURATION - 0.001, Math.max(0, seconds));
    if (timer !== null) {
      silence();
      align();
    }
  }

  return {
    setVoice,
    position: () => elapsedTime() % DURATION,
    async auditionVoice(voice) {
      await context.resume();
      if (audition) fadeOut(audition);
      const note = { voice, midi: AUDITION_PITCHES[voice], duration: 0.21, level: timer === null ? 0.41 : 0.24 };
      audition = playNote(note, context.currentTime + 0.012);
    },
    async start() {
      await context.resume();
      if (timer !== null) return;
      align();
      timer = window.setInterval(schedule, 25);
    },
    pause() {
      const elapsed = elapsedTime();
      firstCycle += Math.floor(elapsed / DURATION);
      offset = elapsed % DURATION;
      window.clearInterval(timer);
      timer = null;
      silence();
    },
    seek,
    restart() { seek(0, arrangements.length > 0); },
    close() {
      window.clearInterval(timer);
      timer = null;
      return context.close();
    },
  };
}
