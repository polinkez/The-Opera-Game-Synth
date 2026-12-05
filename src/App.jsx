import { useLayoutEffect, useRef, useState } from 'react';
import VoiceSelector from './components/VoiceSelector.jsx';
import Chessboard from './components/Chessboard.jsx';
import VoiceSettings from './components/VoiceSettings.jsx';
import Playback from './components/Playback.jsx';
import titleImg from './assets/title-the-opera-game.svg';
import gameImg from './assets/title-game-overlay.svg';
import { DURATION, INITIAL_VOICES } from './synth/score.js';
import { moveAt } from './synth/operaGame.js';
import { usePlayback } from './synth/usePlayback.js';

export default function App() {
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const [voice, setVoice] = useState('rook'); // state shown in the final Figma frame
  const [settings, setSettings] = useState(INITIAL_VOICES);
  const playback = usePlayback(settings);
  const move = playback.playing || playback.time > 0 ? moveAt(playback.time) : null;

  function selectVoice(name) {
    setVoice(name);
    playback.audition(name);
  }

  function changeSetting(name, value) {
    setSettings((current) => ({
      ...current,
      [voice]: { ...current[voice], [name]: value },
    }));
  }

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const frame = frameRef.current;
    const fitFrameToWidth = () => {
      const scale = stage.clientWidth / frame.offsetWidth;
      stage.style.setProperty('--frame-scale', scale);
    };

    fitFrameToWidth();
    const observer = new ResizeObserver(fitFrameToWidth);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return (
    <main className="stage" ref={stageRef} aria-label="The Opera Game">
      <div className="frame" ref={frameRef}>
        <VoiceSelector voice={voice} onChange={selectVoice} />

        <h1 className="title" aria-label="The Opera Game">
          <img src={titleImg} alt="" />
        </h1>

        <Chessboard move={move} time={playback.time} />

        <div className="title-game" aria-hidden="true">
          <img src={gameImg} alt="" />
        </div>

        <VoiceSettings settings={settings[voice]} onChange={changeSetting} />
        <Playback
          progress={playback.time / DURATION}
          onProgress={playback.seek}
          onRestart={playback.restart}
          playing={playback.playing}
          onToggle={playback.toggle}
          move={move}
          error={playback.error}
        />
      </div>
    </main>
  );
}
