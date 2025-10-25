import AnimatedButton from "./AnimatedButton";

export default function Header({ onOpenSettings }) {
  return (
    <header className="clock-header">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="16" cy="18" r="9" />
            <path d="M13 4h6m-3 0v3m7 3 2-2m-9 9 4-4" />
            <circle cx="16" cy="18" r="1.4" fill="currentColor" stroke="none" />
          </svg>
        </span>
        <h1>25 + 5 Clock</h1>
      </div>
      <AnimatedButton id="settings-trigger" className="settings-button" aria-label="Open settings" aria-haspopup="dialog" onClick={onOpenSettings}>
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h6m4 0h6M4 17h10m4 0h2" />
          <circle cx="12" cy="7" r="2" /><circle cx="16" cy="17" r="2" />
        </svg>
        <span>Settings</span>
      </AnimatedButton>
    </header>
  );
}
