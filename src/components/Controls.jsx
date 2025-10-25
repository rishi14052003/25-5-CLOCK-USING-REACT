import { useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { SPRING } from "../utils/motionConstants";
import AnimatedButton from "./AnimatedButton";

export default function Controls({ isRunning, onToggle, onReset }) {
  const [resets, setResets] = useState(0);
  const reduced = useReducedMotion();
  const transition = reduced ? { duration: 0 } : SPRING;
  // Both shapes have the same number of vertices for path interpolation.
  const left = isRunning ? "M5 4 L10 4 L10 20 L5 20 Z" : "M6 3 L12 6.5 L12 17.5 L6 21 Z";
  const right = isRunning ? "M14 4 L19 4 L19 20 L14 20 Z" : "M12 6.5 L21 12 L21 12 L12 17.5 Z";

  function reset() {
    setResets(previous => previous + 1);
    onReset();
  }
  return (
    <div className="timer-controls">
      <AnimatedButton id="start_stop" className="start-button" aria-label={isRunning ? "Pause timer" : "Start timer"} onClick={onToggle}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <motion.path initial={false} animate={{ d: left }} transition={transition} />
          <motion.path initial={false} animate={{ d: right }} transition={transition} />
        </svg>
        {isRunning ? "Pause" : "Start"}
      </AnimatedButton>
      <AnimatedButton id="reset" className="reset-button" aria-label="Reset timer" title="Reset timer" onClick={reset}>
        <motion.svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true" initial={false} animate={{ rotate: reduced ? 0 : resets * 360 }} transition={transition}>
          <path d="M4 4v5h5M4.5 8a8 8 0 1 1-.3 7" />
        </motion.svg>
      </AnimatedButton>
    </div>
  );
}
