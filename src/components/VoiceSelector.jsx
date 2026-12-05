import crosshair from '../assets/crosshair.svg';
import rook from '../assets/piece-rook.svg';
import bishop from '../assets/piece-bishop.svg';
import knight from '../assets/piece-knight.svg';

const pieces = { rook, bishop, knight };
const labels = { rook: 'Rook', bishop: 'Bishop', knight: 'Knight' };

export default function VoiceSelector({ voice, onChange }) {
  return (
    <div className="voices" role="group" aria-label="Voice">
      {Object.keys(pieces).map((name) => {
        const selected = name === voice;
        return (
          <button
            key={name}
            type="button"
            className={`voice voice--${name}`}
            data-voice={name}
            aria-pressed={selected}
            aria-label={`${labels[name]} voice`}
            onClick={() => onChange(name)}
          >
            {selected && <img className="voice__crosshair" src={crosshair} alt="" />}
            <img className="voice__piece" src={pieces[name]} alt="" />
            {selected && (
              <svg className="voice__label" width="213" height="125" viewBox="0 0 213 125" aria-hidden="true">
                <text className="voice__label-halo" x="106.5" y="0" textAnchor="middle">{labels[name]}</text>
                <text className="voice__label-ink" x="106.5" y="0" textAnchor="middle">{labels[name]}</text>
              </svg>
            )}
          </button>
        );
      })}
    </div>
  );
}
