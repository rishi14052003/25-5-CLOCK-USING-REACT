import { useEffect, useRef } from "react";
import formatTime from "../utils/formatTime";

/** Show the running phase and countdown in the tab and restore the original title on pause. */
export default function useDocumentTitle({ timeLeft, mode, isRunning }) {
  const originalTitle = useRef(document.title);
  useEffect(() => {
    if (!isRunning) return;
    const phase = String(mode).toLowerCase();
    const label = phase.includes("long") ? "Long break" : phase.includes("break") ? "Break" : "Session";
    const previous = originalTitle.current;
    document.title = `🍅 ${formatTime(timeLeft)} – ${label}`;
    return () => { document.title = previous; };
  }, [timeLeft, mode, isRunning]);
}
