import { useId } from "react";
import { DIAL } from "../utils/motionConstants";

const { size, center, radius, tickCount, ticksPerMajor } = DIAL;
const perimeter = 2 * Math.PI * radius;

const tickMarks = Array.from({ length: tickCount }, (_, index) => (
  <line key={index} x1={center} x2={center} y1="5" y2={index % ticksPerMajor === 0 ? 12 : 8}
    className={index % ticksPerMajor === 0 ? "dial-major" : "dial-minor"}
    transform={`rotate(${360 * index / tickCount} ${center} ${center})`} />
));

export default function ProgressRing({ progress }) {
  const id = useId().replace(/:/g, "");
  const gradient = `ring-gradient-${id}`;
  const glow = `ring-glow-${id}`;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="progress-ring" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradient} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0" stopColor="var(--ring-start)" />
          <stop offset="1" stopColor="var(--ring-end)" />
        </linearGradient>
        <filter id={glow} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
      </defs>
      <g strokeWidth="1.5" strokeLinecap="round">{tickMarks}</g>
      <circle cx={center} cy={center} r={radius} className="ring-track" strokeWidth="5" fill="none" />
      <g transform={`rotate(-90 ${center} ${center})`} stroke={`url(#${gradient})`} fill="none" strokeLinecap="round"
        strokeDasharray={perimeter} strokeDashoffset={perimeter * (1 - progress)} className="ring-arc" opacity={progress > 0 ? 1 : 0}>
        <circle cx={center} cy={center} r={radius} strokeWidth="7" filter={`url(#${glow})`} className="ring-halo" />
        <circle cx={center} cy={center} r={radius} strokeWidth="4.5" />
      </g>
      <circle cx={center} cy={center - radius} r="3.5" fill="var(--ring-end)" />
    </svg>
  );
}
