import { SECONDS_PER_MINUTE } from './constants';

/** Formats a remaining duration in seconds as MM:SS. */
export default function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / SECONDS_PER_MINUTE);
  const remainder = total % SECONDS_PER_MINUTE;
  return [minutes, remainder].map((part) => String(part).padStart(2, '0')).join(':');
}
