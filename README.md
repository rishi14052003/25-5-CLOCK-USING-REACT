# 25 + 5 Clock

A Pomodoro timer for the browser, built with React 19 and Create React App. Start with a 25-minute session and a 5-minute break. The fourth completed session earns a 15-minute long break.

## Run locally

Install Node.js with npm, then run `npm ci` and `npm start` from the project folder. The app opens at `http://localhost:3000`. The beep and font are bundled with the app. Setup requires no environment variables or API keys.

| Command | What it does |
| --- | --- |
| `npm start` | Run the development server |
| `npm test -- --watchAll=false` | Run the timer and interface tests once |
| `npm run build` | Create the production bundle in `build/` |

## Using the clock

- Choose 25/5, 50/10, or 15/3, or set each length from 1 to 60 minutes. Pause the timer to change lengths. Reset restores the 25/5 defaults and rewinds the alert.
- The clock uses a deadline to stay in time when a browser tab is throttled. Each phase shows `00:00` for one second before switching. Turn off **Auto-start next phase** in Settings to wait at the next phase's full length.
- Settings also controls the long break, sound, volume, browser notifications, and system, light, or dark appearance. The browser asks for notification permission on the first start when notifications are enabled.
- **Today** tracks completed sessions and whole minutes spent focusing, including partial sessions. Daily totals roll over at local midnight. Lengths, presets, settings, and stats are saved in this browser. Reopening the clock starts a fresh, paused session.
- A gradient ring shows the time remaining. The last ten seconds add a heartbeat effect. Digit rolls, phase ripples, particles, and confetti respect the system's reduced-motion preference.

| Shortcut | Action |
| --- | --- |
| Space | Start or pause |
| R | Reset |
| ↑ or ↓ | Increase or decrease the session length |
| M | Mute or unmute |

Shortcuts are active outside form controls. Press Escape to close Settings.

## Project structure

```text
.
├── public/
│   ├── clock.svg
│   ├── index.html
│   ├── manifest.json
│   └── robots.txt
├── src/
│   ├── assets/sounds/beep.wav
│   ├── components/
│   │   ├── AnimatedButton.jsx
│   │   ├── Controls.jsx
│   │   ├── Header.jsx
│   │   ├── LengthControl.jsx
│   │   ├── ParticlesBackground.jsx
│   │   ├── PresetButtons.jsx
│   │   ├── ProgressRing.jsx
│   │   ├── SessionCounter.jsx
│   │   ├── SettingsPanel.jsx
│   │   └── TimerDisplay.jsx
│   ├── hooks/
│   │   ├── useDocumentTitle.js
│   │   ├── useKeyboardShortcuts.js
│   │   ├── useLocalStorage.js
│   │   ├── useMediaQuery.js
│   │   ├── useNotifications.js
│   │   └── useTimer.js
│   ├── styles/
│   │   ├── animations.css
│   │   ├── App.css
│   │   ├── SettingsPanel.css
│   │   └── variables.css
│   ├── utils/
│   │   ├── constants.js
│   │   ├── formatTime.js
│   │   └── motionConstants.js
│   ├── App.jsx
│   ├── App.test.jsx
│   ├── index.css
│   ├── index.js
│   └── setupTests.js
├── .gitignore
├── package-lock.json
├── package.json
└── README.md
```

## Screenshots

_Screenshot placeholder · Desktop clock, mobile clock, and Settings drawer._

The phase alert is the [freeCodeCamp testable-projects beep](https://cdn.freecodecamp.org/testable-projects-fcc/audio/BeepSound.wav).
