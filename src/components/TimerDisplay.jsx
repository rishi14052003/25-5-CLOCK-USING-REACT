import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "../hooks/useMediaQuery";
import formatTime from "../utils/formatTime";
import { ROLL_SECONDS, URGENT_SECONDS } from "../utils/motionConstants";
import ProgressRing from "./ProgressRing";

function RollingDigit({ glyph, reduced }) {
  return (
    <span className={`digit-slot${glyph === ":" ? " digit-colon" : ""}`}>
      <AnimatePresence initial={false}>
        <motion.span className="digit-face" key={glyph} data-glyph={glyph}
          initial={reduced ? false : { y: "-72%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { y: "72%", opacity: 0 }}
          transition={{ duration: reduced ? 0 : ROLL_SECONDS }} />
      </AnimatePresence>
    </span>
  );
}

export default function TimerDisplay({ mode, timeLeft, duration, isRunning, phaseId }) {
  const reduced = useReducedMotion();
  const display = formatTime(timeLeft);
  const urgent = isRunning && timeLeft <= URGENT_SECONDS;
  const phase = phaseId ?? mode;
  const initialPhase = useRef(phase);
  const transitioned = useRef(false);
  useEffect(() => {
    if (phase !== initialPhase.current) transitioned.current = true;
  }, [phase]);
  const hasTransition = transitioned.current || phase !== initialPhase.current;
  const progress = duration > 0 ? Math.min(1, Math.max(0, timeLeft / duration)) : 0;

  return (
    <div className="timer-dial" data-urgent={urgent}>
      {hasTransition && !reduced && <span key={phase} aria-hidden="true" className="phase-ripple" />}
      <ProgressRing progress={progress} />
      <div className="dial-content">
        <span id="timer-label" key={mode} className="mode-label"><span className="mode-dot" aria-hidden="true" />{mode}</span>
        <div id="time-left" aria-live="polite" aria-atomic="true" className="time-readout">
          <span className="sr-only">{display}</span>
          <span className="rolling-time" aria-hidden="true">
            {Array.from(display, (glyph, index) => <RollingDigit key={index} glyph={glyph} reduced={reduced} />)}
          </span>
        </div>
        <span className="timer-status"><i aria-hidden="true" />{isRunning ? "Running" : "Paused"}</span>
      </div>
    </div>
  );
}
