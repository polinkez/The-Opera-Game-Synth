import { useRef } from 'react';

const clamp = (value) => Math.min(100, Math.max(0, value));
const END_ANGLE = 135;

function pointerAngle(event) {
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  const x = event.clientX - left - width / 2;
  const y = event.clientY - top - height / 2;
  if (Math.hypot(x, y) < width * 0.15) return null;
  return Math.atan2(x, -y) * 180 / Math.PI;
}

function valueAtAngle(angle) {
  return clamp(Math.round((angle + END_ANGLE) * 100 / (2 * END_ANGLE)));
}

export default function Knob({ label, value, onChange }) {
  const drag = useRef(null);
  const angle = value * (2 * END_ANGLE) / 100 - END_ANGLE;

  function onKeyDown(event) {
    const amounts = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, Home: -100, End: 100 };
    const amount = amounts[event.key];
    if (amount === undefined) return;
    event.preventDefault();
    onChange(clamp(value + amount));
  }

  function onPointerDown(event) {
    if (event.button !== 0 || drag.current) return;
    const angle = pointerAngle(event);
    drag.current = { id: event.pointerId, y: event.clientY, value, angle, rotation: angle };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (angle !== null) onChange(valueAtAngle(angle));
  }

  function onPointerMove(event) {
    const active = drag.current;
    if (active?.id !== event.pointerId) return;
    if (active.angle === null) {
      onChange(clamp(active.value + Math.round((active.y - event.clientY) / 1.5)));
      return;
    }
    const angle = pointerAngle(event);
    if (angle === null) return;

    // Unwrap the pointer angle so crossing the lower gap cannot jump to the opposite limit.
    const delta = (angle - active.angle + 540) % 360 - 180;
    active.angle = angle;
    active.rotation = Math.min(180, Math.max(-180, active.rotation + delta));
    onChange(valueAtAngle(active.rotation));
  }

  return (
    <div
      className="knob"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onLostPointerCapture={(event) => {
        if (drag.current?.id === event.pointerId) drag.current = null;
      }}
    >
      <svg className="knob__face" viewBox="0 0 62 62" aria-hidden="true">
        <path className="knob__arc" d="M10.5 51.5 A29 29 0 1 1 51.5 51.5" />
        <circle cx="10.5" cy="51.5" r="1.5" />
        <circle cx="51.5" cy="51.5" r="1.5" />
        <line className="knob__tick" x1="31" y1="7" x2="31" y2="24" transform={`rotate(${angle} 31 31)`} />
        <text x="14" y="61" textAnchor="middle">{label === 'Pan' ? 'L' : '−'}</text>
        <text x="48" y="61" textAnchor="middle">{label === 'Pan' ? 'R' : '+'}</text>
      </svg>
    </div>
  );
}
