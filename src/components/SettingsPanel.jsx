import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { MIN_LENGTH, MAX_LENGTH } from "../utils/constants";
import "../styles/SettingsPanel.css";

const FOCUSABLE = 'button:enabled, input:enabled, select:enabled, [tabindex="0"]';
const PERCENT = 100;
const DRAWER_SPRING = { type: "spring", stiffness: 320, damping: 34 };

function Switch({ children, checked, onChange }) {
  return (
    <label className="settings-row">
      <span>{children}</span>
      <input className="settings-switch" type="checkbox" role="switch"
        checked={checked} onChange={event => onChange(event.target.checked)} />
    </label>
  );
}

function LongBreakInput({ value, onChange }) {
  const [draft, setDraft] = useState(String(value));
  function edit(event) {
    const { value: text, valueAsNumber: minutes } = event.target;
    setDraft(text);
    if (Number.isInteger(minutes) && minutes >= MIN_LENGTH && minutes <= MAX_LENGTH) onChange(minutes);
  }
  function commit() {
    const minutes = draft.trim() === "" ? value : Math.round(Number(draft));
    const next = Number.isFinite(minutes) ? Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, minutes)) : value;
    setDraft(String(next));
    onChange(next);
  }
  return (
    <label className="settings-row">
      <span>Long break<small>After every four sessions</small></span>
      <span className="settings-minutes">
        <input aria-label="Long break length in minutes" type="number" min={MIN_LENGTH}
          max={MAX_LENGTH} step="1" value={draft} onChange={edit} onBlur={commit}
          onKeyDown={event => { if (event.key === "Enter") event.currentTarget.blur(); }} />
        <span aria-hidden="true">min</span>
      </span>
    </label>
  );
}

export default function SettingsPanel({ open, onClose, settings, onChange }) {
  const panelRef = useRef(null);
  const closeButtonRef = useRef(null);
  const closeRef = useRef(onClose);
  const reduced = useReducedMotion();

  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!open) return;
    const returnTarget = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    function handleKey(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
      } else if (event.key === "Tab") {
        const controls = panelRef.current?.querySelectorAll(FOCUSABLE);
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        const atEdge = document.activeElement === (event.shiftKey ? first : last);
        if (atEdge) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    }
    function keepFocus(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) closeButtonRef.current?.focus();
    }
    document.addEventListener("keydown", handleKey);
    document.addEventListener("focusin", keepFocus);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("focusin", keepFocus);
      document.body.style.overflow = oldOverflow;
      if (returnTarget?.isConnected) returnTarget.focus();
    };
  }, [open]);

  const drawerMotion = reduced ? { duration: 0 } : DRAWER_SPRING;
  const volumePercent = Math.round(settings.volume * PERCENT);
  return (
    <AnimatePresence>
      {open && (
        <motion.div key="settings" className="settings-overlay"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.18 }}>
          <div className="settings-backdrop" aria-hidden="true" onClick={onClose} />
          <motion.aside ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="settings-heading"
            className="settings-panel" initial={{ x: reduced ? 0 : "100%" }} animate={{ x: 0 }}
            exit={{ x: reduced ? 0 : "100%" }} transition={drawerMotion}>
            <header className="settings-heading">
              <h2 id="settings-heading">Settings</h2>
              <button ref={closeButtonRef} className="settings-close" type="button" aria-label="Close settings" onClick={onClose}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </header>
            <fieldset>
              <legend>Timer</legend>
              <LongBreakInput value={settings.longBreakLength} onChange={value => onChange("longBreakLength", value)} />
              <Switch checked={settings.autoStart} onChange={value => onChange("autoStart", value)}>Auto-start next phase</Switch>
            </fieldset>
            <fieldset>
              <legend>Alerts</legend>
              <Switch checked={!settings.muted} onChange={value => onChange("muted", !value)}>Play sound</Switch>
              <label className="settings-volume">
                <span>Volume <span>{volumePercent}%</span></span>
                <input type="range" min="0" max={PERCENT} step="1" value={volumePercent} aria-label="Volume"
                  aria-valuetext={`${volumePercent}%`} onChange={event => onChange("volume", Number(event.target.value) / PERCENT)} />
              </label>
              <Switch checked={settings.notifications} onChange={value => onChange("notifications", value)}>Browser notifications</Switch>
            </fieldset>
            <fieldset>
              <legend>Appearance</legend>
              <label className="settings-row">
                <span>Theme</span>
                <select value={settings.theme} onChange={event => onChange("theme", event.target.value)}>
                  <option value="system">System</option>
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                </select>
              </label>
            </fieldset>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
