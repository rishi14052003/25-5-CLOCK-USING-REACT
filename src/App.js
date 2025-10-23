import React, { useState, useEffect, useRef } from 'react';
import './App.css';

const App = () => {
  const [sessionLength, setSessionLength] = useState(1);
  const [breakLength, setBreakLength] = useState(1);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isRunning, setIsRunning] = useState(false);
  const [isSession, setIsSession] = useState(true);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!isRunning) setTimeLeft(isSession ? sessionLength * 60 : breakLength * 60);
  }, [sessionLength, breakLength, isSession, isRunning]);

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes < 10 ? '0' + minutes : minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
  };

  const playBeep = () => {
    const beep = document.getElementById('beep');
    if (beep) beep.play();
  };

  const stopBeep = () => {
    const beep = document.getElementById('beep');
    if (beep) {
      beep.pause();
      beep.currentTime = 0;
    }
  };

  const reset = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setIsSession(true);
    setSessionLength(1);
    setBreakLength(1);
    setTimeLeft(60);
    stopBeep();
  };

  const switchMode = () => {
    setIsSession((prev) => {
      const nextMode = !prev;
      setTimeLeft(nextMode ? sessionLength * 60 : breakLength * 60);
      return nextMode;
    });
  };

  const tick = () => {
    setTimeLeft((prevTime) => {
      if (prevTime <= 0) {
        playBeep();
        switchMode();
        return prevTime;
      }
      return prevTime - 1;
    });
  };

  const startStop = () => {
    if (isRunning) {
      clearInterval(intervalRef.current);
      setIsRunning(false);
    } else {
      intervalRef.current = setInterval(tick, 1000);
      setIsRunning(true);
    }
  };

  const adjustLength = (type, action) => {
    if (isRunning) return;
    if (type === 'session') {
      setSessionLength((prev) => {
        if (action === 'increment' && prev < 60) return prev + 1;
        if (action === 'decrement' && prev > 1) return prev - 1;
        return prev;
      });
    }
    if (type === 'break') {
      setBreakLength((prev) => {
        if (action === 'increment' && prev < 60) return prev + 1;
        if (action === 'decrement' && prev > 1) return prev - 1;
        return prev;
      });
    }
  };

  return (
    <div className="App">
      <h1>25 + 5 Clock</h1>
      <div className="length-controls">
        <div>
          <div id="break-label">Break Length</div>
          <button id="break-decrement" onClick={() => adjustLength('break', 'decrement')}>-</button>
          <span id="break-length">{breakLength}</span>
          <button id="break-increment" onClick={() => adjustLength('break', 'increment')}>+</button>
        </div>
        <div>
          <div id="session-label">Session Length</div>
          <button id="session-decrement" onClick={() => adjustLength('session', 'decrement')}>-</button>
          <span id="session-length">{sessionLength}</span>
          <button id="session-increment" onClick={() => adjustLength('session', 'increment')}>+</button>
        </div>
      </div>
      <div className="timer">
        <div id="timer-label">{isSession ? 'Session' : 'Break'}</div>
        <div id="time-left">{formatTime(timeLeft)}</div>
      </div>
      <div className="controls">
        <button id="start_stop" onClick={startStop}>⏯️</button>
        <button id="reset" onClick={reset}>🔁</button>
      </div>
      <audio
        id="beep"
        preload="auto"
        src="https://cdn.freecodecamp.org/testable-projects-fcc/audio/BeepSound.wav"
      ></audio>
    </div>
  );
};

export default App;
