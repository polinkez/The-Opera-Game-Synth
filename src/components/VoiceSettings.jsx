import Slider from './Slider.jsx';
import Knob from './Knob.jsx';

const WAVES = ['Sine', 'Square', 'Triangle', 'Sawtooth'];
const SLIDERS = [['volume', 'Volume'], ['release', 'Release']];
const KNOBS = [['attack', 'Attack'], ['cutoff', 'Cutoff'], ['pan', 'Pan']];

export default function VoiceSettings({ settings, onChange }) {
  return (
    <>
      <section className="field type" aria-labelledby="lbl-type">
        <div className="label" id="lbl-type">Waveform</div>
        <div className="waves" role="group" aria-label="Waveform">
          {WAVES.map((label) => {
            const wave = label.toLowerCase();
            return (
              <button
                key={wave}
                type="button"
                className="wave"
                data-wave={wave}
                aria-pressed={settings.wave === wave}
                onClick={() => onChange('wave', wave)}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="sliders">
        {SLIDERS.map(([name, label]) => (
          <div className="field" key={name}>
            <div className="label">{label}</div>
            <div className="slider-wrap">
              <Slider label={label} value={settings[name]} onChange={(value) => onChange(name, value)} />
            </div>
          </div>
        ))}
      </div>

      <div className="knobs">
        {KNOBS.map(([name, label]) => (
          <div className="field field--knob" key={name}>
            <div className="label label--knob">{label}</div>
            <Knob label={label} value={settings[name]} onChange={(value) => onChange(name, value)} />
          </div>
        ))}
      </div>
    </>
  );
}
