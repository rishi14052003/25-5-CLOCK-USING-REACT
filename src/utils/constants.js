export const MIN_LENGTH = 1;
export const MAX_LENGTH = 60;
export const DEFAULT_SESSION_LENGTH = 25;
export const DEFAULT_BREAK_LENGTH = 5;
export const DEFAULT_LONG_BREAK_LENGTH = 15;
export const SESSIONS_PER_LONG_BREAK = 4;
export const SECONDS_PER_MINUTE = 60;
export const MS_PER_SECOND = 1000;
export const MS_PER_MINUTE = MS_PER_SECOND * SECONDS_PER_MINUTE;
export const TIMER_POLL_MS = 250;

export const SESSION = 'Session';
export const BREAK = 'Break';
export const LONG_BREAK = 'Long Break';
export const PRESETS = [
  { session: DEFAULT_SESSION_LENGTH, break: DEFAULT_BREAK_LENGTH },
  { session: 50, break: 10 },
  { session: 15, break: 3 },
];

export const DEFAULT_SETTINGS = {
  longBreakLength: DEFAULT_LONG_BREAK_LENGTH,
  autoStart: true,
  muted: false,
  volume: 0.7,
  notifications: true,
  theme: 'system',
};

export const LENGTHS_KEY = 'pomodoro-clock.v1.lengths';
export const STATS_KEY = 'pomodoro-clock.v1.stats';
