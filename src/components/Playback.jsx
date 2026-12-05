import Slider from './Slider.jsx';
import playIcon from '../assets/play.svg';
import rotate from '../assets/rotate-ccw.svg';
import { DURATION, SECTION_STARTS } from '../synth/score.js';

const SECTIONS = ['Opening', 'Attack', 'Checkmate'];

export default function Playback({ progress, onProgress, onRestart, playing, onToggle, move, error }) {
  const section = progress < SECTION_STARTS[1] / DURATION ? 0 : progress < SECTION_STARTS[2] / DURATION ? 1 : 2;

  return (
    <div className="playback">
      {move && <span className="move-caption">{move.notation}</span>}
      <button type="button" className="play" onClick={onToggle} aria-label={playing ? 'Pause' : 'Play'}>
        {playing
          ? <span className="pause-icon" aria-hidden="true" />
          : <img className="play__icon" src={playIcon} alt="" width="11" height="13" />}
        <span>{playing ? 'Pause' : 'Play'}</span>
      </button>
      <div className="playback__track">
        <div className="playback__sections" aria-hidden="true">
          {SECTIONS.map((label, index) => (
            <span key={label} data-current={index === section}>{label}</span>
          ))}
        </div>
        <Slider label="Playback position" value={progress} onChange={onProgress} className="slider--playback" step={0.001} />
      </div>
      <button type="button" className="restart" aria-label="Restart" title="Restart with a new arrangement" onClick={onRestart}>
        <img src={rotate} alt="" width="18" height="18" />
      </button>
      {error && <span className="playback__error" role="alert">{error}</span>}
    </div>
  );
}
