import { useCallback, useRef } from "react";

/** Request notification access during a user gesture and announce completed phases when permitted. */
export default function useNotifications(enabled) {
  const requested = useRef(false);
  const requestPermission = useCallback(async (allow = enabled) => {
    const api = window.Notification;
    if (!allow || !api || requested.current || api.permission !== "default") return;
    requested.current = true;
    try {
      await api.requestPermission();
    } catch {
      // Some browsers expose notifications but restrict them in embedded or private contexts.
    }
  }, [enabled]);

  const notify = useCallback((title, body) => {
    const NotificationConstructor = window.Notification;
    if (!enabled || NotificationConstructor?.permission !== "granted") return;
    try {
      new NotificationConstructor(title, { body, tag: "pomodoro-phase" });
    } catch {
      // Mobile browsers may require a service worker to display notifications.
    }
  }, [enabled]);
  return { requestPermission, notify };
}
