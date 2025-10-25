import { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import confetti from 'canvas-confetti';
import Header from './components/Header';
import LengthControl from './components/LengthControl';
import TimerDisplay from './components/TimerDisplay';
import Controls from './components/Controls';
import SessionCounter from './components/SessionCounter';
import PresetButtons from './components/PresetButtons';
import SettingsPanel from './components/SettingsPanel';
import ParticlesBackground from './components/ParticlesBackground';
import useTimer from './hooks/useTimer';
import useLocalStorage from './hooks/useLocalStorage';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';
import useDocumentTitle from './hooks/useDocumentTitle';
import useNotifications from './hooks/useNotifications';
import useMediaQuery, { useReducedMotion } from './hooks/useMediaQuery';
import { DEFAULT_SETTINGS, MIN_LENGTH, MAX_LENGTH, SESSION } from './utils/constants';
import beep from './assets/sounds/beep.wav';
import './styles/variables.css';
import './styles/App.css';
import './styles/animations.css';

const DARK_SCHEME = '(prefers-color-scheme: dark)';
const THEMES = ['system', 'light', 'dark'];
const BURSTS = {
  session: { particleCount: 64, spread: 72, colors: ['#80b5ff', '#93e4db', '#f7bb83'] },
  break: { particleCount: 20, spread: 45, colors: ['#82dab5', '#afe8dc'] },
};

function validSettings(value) {
  return value && Number.isInteger(value.longBreakLength)
    && value.longBreakLength >= MIN_LENGTH && value.longBreakLength <= MAX_LENGTH
    && ['autoStart', 'muted', 'notifications'].every(key => typeof value[key] === 'boolean')
    && Number.isFinite(value.volume) && value.volume >= 0 && value.volume <= 1
    && THEMES.includes(value.theme);
}

export default function App() {
  const [settings, setSettings] = useLocalStorage('pomodoro.settings', DEFAULT_SETTINGS, validSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const audioRef = useRef(null);
  const systemTheme = useMediaQuery(DARK_SCHEME) ? 'dark' : 'light';
  const reducedMotion = useReducedMotion();
  const theme = settings.theme === 'system' ? systemTheme : settings.theme;
  const { requestPermission, notify } = useNotifications(settings.notifications);

  function finishPhase({ mode, nextMode }) {
    const audio = audioRef.current;
    if (audio && !settings.muted) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
    notify(`${mode} complete`, `${nextMode} ${settings.autoStart ? 'has started.' : 'is ready.'}`);
    if (!reducedMotion && !document.hidden) {
      confetti({
        ...(mode === SESSION ? BURSTS.session : BURSTS.break),
        origin: { y: 0.55 },
        disableForReducedMotion: true,
      });
    }
  }

  const timer = useTimer({
    longBreakLength: settings.longBreakLength,
    autoStart: settings.autoStart,
    onPhaseEnd: finishPhase,
  });

  useEffect(() => {
    audioRef.current.volume = settings.volume;
  }, [settings.volume]);

  useEffect(() => {
    if (reducedMotion) confetti.reset();
    return () => confetti.reset();
  }, [reducedMotion]);

  function toggleTimer() {
    if (timer.isRunning) {
      timer.pause();
    } else {
      requestPermission();
      timer.start();
    }
  }

  function resetTimer() {
    timer.reset();
    const audio = audioRef.current;
    audio.pause();
    audio.currentTime = 0;
    confetti.reset();
  }

  function changeSetting(key, value) {
    setSettings(previous => ({ ...previous, [key]: value }));
    if (key === 'notifications' && value) requestPermission(true);
  }

  useKeyboardShortcuts({
    enabled: !settingsOpen,
    onToggle: toggleTimer,
    onReset: resetTimer,
    onSessionChange: delta => timer.setLength('session', timer.sessionLength + delta),
    onMute: () => changeSetting('muted', !settings.muted),
  });
  useDocumentTitle(timer);

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
      <main className="App" data-mode={timer.mode} data-running={timer.isRunning} data-theme={theme}>
        <ParticlesBackground />
        <div className="clock-card">
          <Header onOpenSettings={() => setSettingsOpen(true)} />
          <div className="clock-layout">
            <section className="timer-section" aria-label="Countdown">
              <TimerDisplay mode={timer.mode} timeLeft={timer.timeLeft} duration={timer.duration}
                isRunning={timer.isRunning} phaseId={timer.phaseEvent?.id} />
              <Controls isRunning={timer.isRunning} onToggle={toggleTimer} onReset={resetTimer} />
            </section>
            <section className="setup-section" aria-label="Timer setup">
              <PresetButtons sessionLength={timer.sessionLength} breakLength={timer.breakLength}
                onSelect={timer.applyPreset} disabled={timer.isRunning} />
              <div className="length-controls">
                {['session', 'break'].map(kind => (
                  <LengthControl key={kind} kind={kind} value={timer[`${kind}Length`]}
                    onChange={value => timer.setLength(kind, value)} disabled={timer.isRunning} />
                ))}
              </div>
              <SessionCounter sessions={timer.completedSessions} minutes={timer.focusMinutes} />
            </section>
          </div>
          <p className="shortcut-hint" aria-label="Keyboard shortcuts">
            <span><kbd>Space</kbd> Start / pause</span>
            <span><kbd>R</kbd> Reset</span>
            <span><kbd>↑</kbd><kbd>↓</kbd> Session length</span>
            <span><kbd>M</kbd> Mute</span>
          </p>
        </div>
        <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)}
          settings={settings} onChange={changeSetting} />
        <audio id="beep" ref={audioRef} src={beep} preload="auto" muted={settings.muted} />
      </main>
    </MotionConfig>
  );
}
