import { useEffect, useRef, useState } from "react";

export default function SessionCounter({ sessions, minutes }) {
  const previous = useRef(sessions);
  const [celebration, setCelebration] = useState(0);
  useEffect(() => {
    if (sessions > previous.current) setCelebration(key => key + 1);
    previous.current = sessions;
  }, [sessions]);
  return (
    <section className="daily-stats" aria-labelledby="today-heading">
      <h2 id="today-heading" className="section-heading">Today</h2>
      <dl className="stats-strip">
        <div className="stat">
          <dt>Sessions</dt>
          <dd>{sessions}{celebration > 0 && <span aria-hidden="true" key={celebration} className="completion-badge">+1 🍅</span>}</dd>
        </div>
        <div className="stat"><dt>Focus minutes</dt><dd>{minutes}</dd></div>
      </dl>
    </section>
  );
}
