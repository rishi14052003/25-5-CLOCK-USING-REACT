import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { MAX_LENGTH, MIN_LENGTH } from "../utils/constants";
import { ROLL_SECONDS } from "../utils/motionConstants";
import AnimatedButton from "./AnimatedButton";

const roll = {
  enter: direction => ({ y: `${direction * 80}%`, opacity: 0 }),
  current: { y: "0%", opacity: 1 },
  exit: direction => ({ y: `${direction * -80}%`, opacity: 0 }),
};

function StepButton({ direction, kind, disabled, onClick }) {
  const increment = direction > 0;
  const action = increment ? "increment" : "decrement";
  return (
    <AnimatedButton id={`${kind}-${action}`} className="step-button" disabled={disabled} onClick={onClick}
      aria-label={`${increment ? "Increase" : "Decrease"} ${kind} length`}>
      <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d="M4 9h10" />{increment && <path d="M9 4v10" />}
      </svg>
    </AnimatedButton>
  );
}

export default function LengthControl({ kind, value, onChange, disabled }) {
  const reduced = useReducedMotion();
  const feedback = useAnimationControls();
  const previous = useRef(value);
  const direction = value >= previous.current ? 1 : -1;
  useEffect(() => { previous.current = value; }, [value]);
  const label = kind === "session" ? "Session" : "Break";

  function change(step) {
    const next = Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, value + step));
    if (next === MIN_LENGTH || next === MAX_LENGTH) {
      if (!reduced) {
        feedback.start({ x: [0, -3, 3, -2, 0], color: ["var(--text)", "var(--alert)", "var(--text)"], transition: { duration: ROLL_SECONDS } });
      }
    }
    onChange(next);
  }

  return (
    <div className="length-row" role="group" aria-labelledby={`${kind}-label`}>
      <span id={`${kind}-label`} className="length-label">{label} length</span>
      <div className="stepper">
        <StepButton kind={kind} direction={-1} onClick={() => change(-1)} disabled={disabled} />
        <motion.span animate={feedback} className="length-value" id={`${kind}-length`}>
          <span className="sr-only">{value}</span>
          <AnimatePresence initial={false} custom={direction}>
            <motion.span key={value} className="length-face" data-glyph={value} aria-hidden="true" custom={direction}
              variants={roll} initial={reduced ? false : "enter"} animate="current" exit={reduced ? { opacity: 0 } : "exit"}
              transition={{ duration: reduced ? 0 : ROLL_SECONDS }} />
          </AnimatePresence>
        </motion.span>
        <StepButton kind={kind} direction={1} onClick={() => change(1)} disabled={disabled} />
      </div>
    </div>
  );
}
