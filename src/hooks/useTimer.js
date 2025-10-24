import { useCallback, useEffect, useReducer, useRef } from 'react';
import {
  BREAK, DEFAULT_BREAK_LENGTH, DEFAULT_SESSION_LENGTH, DEFAULT_SETTINGS, LENGTHS_KEY,
  LONG_BREAK, MAX_LENGTH, MIN_LENGTH, MS_PER_MINUTE, MS_PER_SECOND, PRESETS, SESSION,
  SECONDS_PER_MINUTE, SESSIONS_PER_LONG_BREAK, STATS_KEY, TIMER_POLL_MS,
} from '../utils/constants';
import { readStoredValue, writeStoredValue } from './useLocalStorage';

const validLength = (n) => Number.isInteger(n) && n >= MIN_LENGTH && n <= MAX_LENGTH;
const dayStart = (now) => new Date(now).setHours(0, 0, 0, 0);
const remainingSeconds = (ms) => Math.max(0, Math.ceil(ms / MS_PER_SECOND));
const validCount = (n) => Number.isSafeInteger(n) && n >= 0;

function presetFor(session, breakMinutes) {
  return PRESETS.some((p) => p.session === session && p.break === breakMinutes)
    ? `${session}/${breakMinutes}` : null;
}

function freshPhase(mode, minutes) {
  return {
    mode,
    duration: minutes * SECONDS_PER_MINUTE,
    timeLeft: minutes * SECONDS_PER_MINUTE,
    remainingMs: minutes * MS_PER_MINUTE,
  };
}

function newDay(day, cycle = 0) {
  return { day, cycle, completedSessions: 0, focusMs: 0 };
}

function initialize() {
  const today = dayStart(Date.now());
  const lengths = readStoredValue(LENGTHS_KEY, {
    sessionLength: DEFAULT_SESSION_LENGTH, breakLength: DEFAULT_BREAK_LENGTH,
  }, (v) => v && validLength(v.sessionLength) && validLength(v.breakLength));
  const stats = readStoredValue(STATS_KEY, () => newDay(today), (v) =>
    v && Number.isFinite(v.day) && validCount(v.focusMs) && validCount(v.completedSessions)
    && validCount(v.cycle) && v.cycle < SESSIONS_PER_LONG_BREAK);
  return {
    sessionLength: lengths.sessionLength,
    breakLength: lengths.breakLength,
    ...freshPhase(SESSION, lengths.sessionLength),
    isRunning: false,
    endTime: null,
    accountedAt: null,
    stats: stats.day === today ? stats : newDay(today, stats.cycle),
    phaseEvent: null,
    eventId: 0,
  };
}

function completePhase(state, switchedAt, settings) {
  const completedMode = state.mode;
  let nextMode = SESSION;
  let minutes = state.sessionLength;
  if (completedMode === SESSION) {
    state.stats.cycle = (state.stats.cycle + 1) % SESSIONS_PER_LONG_BREAK;
    if (switchedAt >= state.stats.day) state.stats.completedSessions += 1;
    const isLongBreak = state.stats.cycle === 0;
    nextMode = isLongBreak ? LONG_BREAK : BREAK;
    minutes = isLongBreak ? settings.longBreakLength : state.breakLength;
  }
  Object.assign(state, freshPhase(nextMode, minutes));
  state.eventId += 1;
  state.phaseEvent = { id: state.eventId, mode: completedMode, nextMode };
  state.isRunning = settings.autoStart;
  state.accountedAt = switchedAt;
  state.endTime = state.isRunning ? switchedAt + state.remainingMs : null;
}

// Each deadline includes a separate one-second hold after the countdown reaches zero.
// Replaying elapsed boundaries from their original timestamps keeps a throttled tab in sync.
function advance(state, now, settings, force = false) {
  const today = dayStart(now);
  if (!state.isRunning) {
    return today === state.stats.day ? state : { ...state, stats: newDay(today, state.stats.cycle) };
  }
  const seconds = remainingSeconds(state.endTime - now);
  if (!force && today === state.stats.day && seconds === state.timeLeft
    && now < state.endTime + MS_PER_SECOND) return state;

  const stats = today === state.stats.day ? { ...state.stats } : newDay(today, state.stats.cycle);
  const next = { ...state, stats };
  while (next.isRunning) {
    if (next.mode === SESSION) {
      const from = Math.max(next.accountedAt, today);
      stats.focusMs += Math.max(0, Math.min(next.endTime, now) - from);
    }
    const switchesAt = next.endTime + MS_PER_SECOND;
    if (now < switchesAt) {
      next.accountedAt = now;
      next.remainingMs = next.endTime - now;
      next.timeLeft = remainingSeconds(next.remainingMs);
      break;
    }
    completePhase(next, switchesAt, settings);
  }
  return next;
}

function changeLength(state, kind, value) {
  if (state.isRunning || !Number.isInteger(value)) return state;
  const minutes = Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, value));
  const isSession = kind === 'session';
  if (!isSession && kind !== 'break') return state;
  const field = isSession ? 'sessionLength' : 'breakLength';
  if (minutes === state[field]) return state;
  const mode = isSession ? SESSION : BREAK;
  const phase = mode === state.mode ? freshPhase(mode, minutes) : {};
  return { ...state, ...phase, [field]: minutes };
}

function reducer(state, action) {
  const { now, settings } = action;
  switch (action.type) {
    case 'tick':
      return advance(state, now, settings);
    case 'start':
      if (state.isRunning) return state;
      return { ...advance(state, now, settings), isRunning: true, endTime: now + state.remainingMs, accountedAt: now };
    case 'pause': {
      if (!state.isRunning) return state;
      const next = advance(state, now, settings, true);
      return { ...next, isRunning: false, endTime: null, accountedAt: null };
    }
    case 'reset':
      return {
        ...advance(state, now, settings, true),
        ...freshPhase(SESSION, DEFAULT_SESSION_LENGTH),
        sessionLength: DEFAULT_SESSION_LENGTH,
        breakLength: DEFAULT_BREAK_LENGTH,
        isRunning: false, endTime: null, accountedAt: null, phaseEvent: null,
      };
    case 'length':
      return changeLength(state, action.kind, action.value);
    case 'preset':
      if (state.isRunning || !presetFor(action.session, action.breakMinutes)) return state;
      return {
        ...state, ...freshPhase(SESSION, action.session),
        sessionLength: action.session, breakLength: action.breakMinutes,
      };
    case 'longBreakLength':
      if (state.isRunning || state.mode !== LONG_BREAK
        || state.duration === action.value * SECONDS_PER_MINUTE) return state;
      return { ...state, ...freshPhase(LONG_BREAK, action.value) };
    default:
      return state;
  }
}

/**
 * Controls a deadline-based Pomodoro clock. Lengths and daily statistics persist locally.
 * onPhaseEnd receives {id, mode, nextMode} once when a transition is observed.
 */
export default function useTimer({
  longBreakLength = DEFAULT_SETTINGS.longBreakLength,
  autoStart = DEFAULT_SETTINGS.autoStart,
  onPhaseEnd,
} = {}) {
  const [state, dispatch] = useReducer(reducer, undefined, initialize);
  const send = useCallback((type, args) => {
    dispatch({ type, now: Date.now(), settings: { longBreakLength, autoStart }, ...args });
  }, [longBreakLength, autoStart]);

  useEffect(() => {
    if (!state.isRunning) return undefined;
    const interval = window.setInterval(() => send('tick'), TIMER_POLL_MS);
    return () => window.clearInterval(interval);
  }, [state.isRunning, send]);

  useEffect(() => {
    dispatch({ type: 'longBreakLength', value: longBreakLength });
  }, [longBreakLength]);

  useEffect(() => {
    let timeout;
    function scheduleMidnight() {
      const now = Date.now();
      const nextMidnight = new Date(now);
      nextMidnight.setDate(nextMidnight.getDate() + 1);
      nextMidnight.setHours(0, 0, 0, 0);
      timeout = window.setTimeout(() => {
        send('tick');
        scheduleMidnight();
      }, nextMidnight.getTime() - now);
    }
    function resync() {
      if (document.visibilityState !== 'hidden') send('tick');
    }
    scheduleMidnight();
    document.addEventListener('visibilitychange', resync);
    window.addEventListener('pageshow', resync);
    window.addEventListener('focus', resync);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener('visibilitychange', resync);
      window.removeEventListener('pageshow', resync);
      window.removeEventListener('focus', resync);
    };
  }, [send]);

  const lastDelivered = useRef(0);
  useEffect(() => {
    if (state.phaseEvent && lastDelivered.current !== state.phaseEvent.id) {
      lastDelivered.current = state.phaseEvent.id;
      onPhaseEnd?.(state.phaseEvent);
    }
  }, [state.phaseEvent, onPhaseEnd]);

  const { sessionLength, breakLength, stats } = state;
  const preset = presetFor(sessionLength, breakLength);
  useEffect(() => {
    writeStoredValue(LENGTHS_KEY, { sessionLength, breakLength, preset });
  }, [sessionLength, breakLength, preset]);

  const focusMinutes = Math.floor(stats.focusMs / MS_PER_MINUTE);
  const latest = useRef(state);
  useEffect(() => { latest.current = state; }, [state]);
  useEffect(() => {
    writeStoredValue(STATS_KEY, latest.current.stats);
  }, [stats.day, stats.completedSessions, stats.cycle, focusMinutes, state.isRunning]);
  useEffect(() => {
    function flush() {
      const current = advance(latest.current, Date.now(), { longBreakLength, autoStart }, true);
      writeStoredValue(STATS_KEY, current.stats);
    }
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [longBreakLength, autoStart]);

  return {
    timeLeft: state.timeLeft, duration: state.duration, mode: state.mode, isRunning: state.isRunning,
    sessionLength, breakLength, preset, completedSessions: stats.completedSessions, focusMinutes,
    phaseEvent: state.phaseEvent,
    start: useCallback(() => send('start'), [send]),
    pause: useCallback(() => send('pause'), [send]),
    reset: useCallback(() => send('reset'), [send]),
    setLength: useCallback((kind, value) => send('length', { kind, value }), [send]),
    applyPreset: useCallback((session, breakMinutes) => send('preset', { session, breakMinutes }), [send]),
  };
}
