import { useEffect, useRef, useState } from 'react';
import { createSynth } from './audio.js';
import { DURATION } from './score.js';

export function usePlayback(voices) {
  const synth = useRef(null);
  const starting = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    for (const [name, settings] of Object.entries(voices)) {
      synth.current?.setVoice(name, settings);
    }
  }, [voices]);

  useEffect(() => () => {
    synth.current?.close();
    synth.current = null;
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frame;
    const tick = () => {
      setTime(synth.current.position());
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  async function toggle() {
    if (playing) {
      synth.current.pause();
      setTime(synth.current.position());
      setPlaying(false);
      return;
    }
    if (starting.current) return;
    starting.current = true;
    setError('');
    try {
      synth.current ??= createSynth(voices);
      synth.current.seek(time);
      await synth.current.start();
      setPlaying(true);
    } catch {
      setError('Audio could not start. Press Play to retry.');
    } finally {
      starting.current = false;
    }
  }

  function seek(progress) {
    const seconds = Math.min(progress * DURATION, DURATION - 0.001);
    setTime(seconds);
    synth.current?.seek(seconds);
  }

  function restart() {
    setTime(0);
    synth.current?.restart();
  }

  async function audition(voice) {
    setError('');
    try {
      synth.current ??= createSynth(voices);
      await synth.current.auditionVoice(voice);
    } catch {
      setError('Audio could not start. Press Play to retry.');
    }
  }

  return { playing, time, error, toggle, seek, restart, audition };
}
