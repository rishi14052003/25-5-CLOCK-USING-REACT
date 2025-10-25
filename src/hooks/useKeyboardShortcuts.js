import { useEffect } from "react";

const INTERACTIVE = [
  "button", "input", "select", "textarea", "a[href]", "summary",
  '[contenteditable]:not([contenteditable="false"])',
  '[role="switch"]', '[role="textbox"]', '[role="dialog"]',
].join(",");

/** Bind clock shortcuts while leaving native form, editing, and browser shortcuts intact. */
export default function useKeyboardShortcuts({ onToggle, onReset, onSessionChange, onMute, enabled = true }) {
  useEffect(() => {
    if (!enabled) return;
    function handleKey(event) {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target?.closest?.(INTERACTIVE) || document.activeElement?.closest(INTERACTIVE)) return;
      const key = event.key.toLowerCase();
      if (event.repeat && !["arrowup", "arrowdown"].includes(key)) return;

      switch (key) {
        case " ": onToggle(); break;
        case "r": onReset(); break;
        case "arrowup": onSessionChange(1); break;
        case "arrowdown": onSessionChange(-1); break;
        case "m": onMute(); break;
        default: return;
      }
      event.preventDefault();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onToggle, onReset, onSessionChange, onMute, enabled]);
}
