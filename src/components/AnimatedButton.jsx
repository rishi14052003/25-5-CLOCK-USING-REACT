import { useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { SPRING } from "../utils/motionConstants";

export default function AnimatedButton({ children, className = "", onClick, disabled, ...props }) {
  const reduced = useReducedMotion();
  const [ripple, setRipple] = useState(null);

  function handleClick(event) {
    if (!reduced) {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = event.detail ? event.clientX - rect.left : rect.width / 2;
      const y = event.detail ? event.clientY - rect.top : rect.height / 2;
      const diameter = Math.hypot(rect.width, rect.height) * 2;
      setRipple(previous => ({ key: (previous?.key || 0) + 1, x, y, diameter }));
    }
    onClick?.(event);
  }

  return (
    <motion.button
      {...props}
      type="button"
      className={`animated-button ${className}`}
      disabled={disabled}
      whileHover={reduced || disabled ? undefined : { y: -2 }}
      whileTap={reduced || disabled ? undefined : { scale: 0.96 }}
      transition={SPRING}
      onClick={handleClick}
    >
      {children}
      {ripple && !reduced && (
        <span aria-hidden="true" key={ripple.key} className="button-ripple"
          style={{ left: ripple.x, top: ripple.y, width: ripple.diameter, height: ripple.diameter }} />
      )}
    </motion.button>
  );
}
