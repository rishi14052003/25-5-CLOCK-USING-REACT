import { PRESETS } from "../utils/constants";
import AnimatedButton from "./AnimatedButton";

const names = { 25: "Classic", 50: "Deep work", 15: "Quick focus" };

export default function PresetButtons({ sessionLength, breakLength, onSelect, disabled }) {
  return (
    <div className="preset-group" role="group" aria-labelledby="preset-heading">
      <h2 id="preset-heading" className="section-heading">Presets</h2>
      <div className="preset-list">
        {PRESETS.map(({ session, break: rest }) => (
          <AnimatedButton key={session} className="preset-button" disabled={disabled}
            aria-pressed={sessionLength === session && breakLength === rest}
            aria-label={`Use ${session}/${rest} preset`} onClick={() => onSelect(session, rest)}>
            <span className="preset-values">{session}<span className="preset-slash">/</span>{rest}</span>
            <span className="preset-name">{names[session]}</span>
          </AnimatedButton>
        ))}
      </div>
    </div>
  );
}
