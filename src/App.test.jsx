import { StrictMode } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App";

const field = id => screen.getByTestId(id);
const click = id => fireEvent.click(field(id));
const preset = pair => screen.getByRole("button", { name: `Use ${pair} preset` });
function advance(ms) {
  act(() => { jest.advanceTimersByTime(ms); });
}

function openClock() {
  return render(<StrictMode><App /></StrictMode>);
}

beforeEach(() => {
  localStorage.clear();
  jest.useFakeTimers("modern");
  jest.setSystemTime(new Date(2026, 0, 10, 12));
  jest.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  jest.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});

afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test("starts with a 25-minute session and a five-minute break", () => {
  openClock();
  expect(field("session-label")).toBeVisible();
  expect(field("break-label")).toBeVisible();
  expect(field("session-length")).toHaveTextContent(/^25$/);
  expect(field("break-length")).toHaveTextContent(/^5$/);
  expect(field("timer-label")).toHaveTextContent(/^Session$/i);
  expect(field("time-left")).toHaveTextContent(/^25:00$/);
  expect(field("time-left")).toHaveAttribute("aria-live", "polite");
});

test.each([["session", 25], ["break", 5]])("%s lengths respond to both buttons and stay between one and sixty", (kind, initial) => {
  openClock();
  click(`${kind}-increment`);
  expect(field(`${kind}-length`)).toHaveTextContent(String(initial + 1));
  click(`${kind}-decrement`);
  expect(field(`${kind}-length`)).toHaveTextContent(String(initial));
  for (let step = 0; step <= initial; step++) click(`${kind}-decrement`);
  expect(field(`${kind}-length`)).toHaveTextContent(/^1$/);
  expect(field("time-left")).toHaveTextContent(kind === "session" ? /^01:00$/ : /^25:00$/);
  for (let step = 0; step <= 60; step++) click(`${kind}-increment`);
  expect(field(`${kind}-length`)).toHaveTextContent(/^60$/);
});

test("lengths and presets lock while running and unlock on pause", () => {
  openClock();
  click("start_stop");
  for (const kind of ["session", "break"]) {
    expect(field(`${kind}-increment`)).toBeDisabled();
    expect(field(`${kind}-decrement`)).toBeDisabled();
  }
  for (const pair of ["25/5", "50/10", "15/3"]) expect(preset(pair)).toBeDisabled();
  click("start_stop");
  expect(field("session-increment")).toBeEnabled();
  expect(preset("50/10")).toBeEnabled();
});

test("a paused clock holds its time and reset stops and rewinds the audio", () => {
  openClock();
  click("start_stop");
  advance(3000);
  expect(field("time-left")).toHaveTextContent(/^24:57$/);
  expect(document.title).toBe("🍅 24:57 – Session");
  click("start_stop");
  advance(5000);
  expect(field("time-left")).toHaveTextContent(/^24:57$/);
  click("start_stop");
  field("beep").currentTime = 0.2;
  click("reset");
  expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
  expect(field("beep").currentTime).toBe(0);
  advance(5000);
  expect(field("time-left")).toHaveTextContent(/^25:00$/);
  expect(field("timer-label")).toHaveTextContent(/^Session$/i);
});

test("shows zero for one second, beeps once, and loads the configured break", () => {
  openClock();
  fireEvent.click(preset("15/3"));
  click("break-increment");
  click("start_stop");
  advance(15 * 60 * 1000);
  expect(field("time-left")).toHaveTextContent(/^00:00$/);
  advance(999);
  expect(field("timer-label")).toHaveTextContent(/^Session$/i);
  expect(field("time-left")).toHaveTextContent(/^00:00$/);
  advance(1);
  expect(field("timer-label")).toHaveTextContent(/^Break$/i);
  expect(field("time-left")).toHaveTextContent(/^04:00$/);
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
  click("reset");
  expect(field("session-length")).toHaveTextContent(/^25$/);
  expect(field("break-length")).toHaveTextContent(/^5$/);
  expect(field("time-left")).toHaveTextContent(/^25:00$/);
  expect(field("timer-label")).toHaveTextContent(/^Session$/i);
});

test.each([["50/10", 50, 10], ["15/3", 15, 3], ["25/5", 25, 5]])("preset %s applies both lengths and updates the countdown", (pair, session, rest) => {
  openClock();
  fireEvent.click(preset("15/3"));
  fireEvent.click(preset(pair));
  expect(field("session-length")).toHaveTextContent(new RegExp(`^${session}$`));
  expect(field("break-length")).toHaveTextContent(new RegExp(`^${rest}$`));
  expect(field("time-left")).toHaveTextContent(new RegExp(`^${session}:00$`));
});

test("remembers the selected lengths and settings while reopening a stopped session", () => {
  const { unmount } = openClock();
  fireEvent.click(preset("50/10"));
  fireEvent.click(screen.getByRole("button", { name: "Open settings" }));
  fireEvent.click(screen.getByRole("switch", { name: "Play sound" }));
  fireEvent.change(screen.getByLabelText("Theme"), { target: { value: "dark" } });
  fireEvent.click(screen.getByRole("button", { name: "Close settings" }));
  click("start_stop");
  advance(2000);
  unmount();
  openClock();
  advance(2000);
  expect(field("time-left")).toHaveTextContent(/^50:00$/);
  expect(field("session-decrement")).toBeEnabled();
  fireEvent.click(screen.getByRole("button", { name: "Open settings" }));
  expect(screen.getByRole("switch", { name: "Play sound" })).not.toBeChecked();
  expect(screen.getByLabelText("Theme")).toHaveValue("dark");
});

test("keyboard shortcuts adjust and run the timer while form-control focus suppresses them", () => {
  openClock();
  fireEvent.keyDown(document.body, { key: "ArrowUp" });
  expect(field("time-left")).toHaveTextContent(/^26:00$/);
  fireEvent.keyDown(field("session-decrement"), { key: "ArrowDown" });
  expect(field("time-left")).toHaveTextContent(/^26:00$/);
  fireEvent.keyDown(document.body, { key: " " });
  advance(1000);
  expect(field("time-left")).toHaveTextContent(/^25:59$/);
  fireEvent.keyDown(document.body, { key: "r" });
  expect(field("time-left")).toHaveTextContent(/^25:00$/);
});

test("the fourth session loads the chosen long break, respects mute and auto-start, and daily stats clear at midnight", () => {
  jest.setSystemTime(new Date(2026, 0, 10, 23, 52, 52));
  openClock();
  for (let step = 1; step < 25; step++) click("session-decrement");
  for (let step = 1; step < 5; step++) click("break-decrement");
  fireEvent.click(screen.getByRole("button", { name: "Open settings" }));
  fireEvent.change(screen.getByLabelText("Long break length in minutes"), { target: { value: "9" } });
  fireEvent.click(screen.getByRole("switch", { name: "Play sound" }));
  fireEvent.click(screen.getByRole("switch", { name: "Auto-start next phase" }));
  fireEvent.click(screen.getByRole("button", { name: "Close settings" }));
  for (let phase = 0; phase < 7; phase++) {
    click("start_stop");
    advance(61_000);
    expect(field("session-increment")).toBeEnabled();
  }
  expect(field("timer-label")).toHaveTextContent(/^Long Break$/i);
  expect(field("time-left")).toHaveTextContent(/^09:00$/);
  expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  const stats = within(screen.getByRole("region", { name: "Today" })).getAllByRole("definition");
  expect(stats[0]).toHaveTextContent(/^4/);
  expect(stats[1]).toHaveTextContent(/^4$/);
  advance(1000);
  expect(stats[0]).toHaveTextContent(/^0/);
  expect(stats[1]).toHaveTextContent(/^0$/);
  expect(field("time-left")).toHaveTextContent(/^09:00$/);
});

test("focus minutes count elapsed focus across pauses before the session finishes", () => {
  openClock();
  click("start_stop");
  advance(40_000);
  click("start_stop");
  advance(90_000);
  const stats = within(screen.getByRole("region", { name: "Today" })).getAllByRole("definition");
  expect(stats[1]).toHaveTextContent(/^0$/);
  click("start_stop");
  advance(20_000);
  expect(stats[1]).toHaveTextContent(/^1$/);
  expect(stats[0]).toHaveTextContent(/^0$/);
  expect(field("time-left")).toHaveTextContent(/^24:00$/);
});

test("requests notification permission on first start and sends a phase notification when granted", () => {
  const original = Object.getOwnPropertyDescriptor(window, "Notification");
  const api = jest.fn();
  api.permission = "default";
  api.requestPermission = jest.fn(() => {
    api.permission = "granted";
    return Promise.resolve("granted");
  });
  Object.defineProperty(window, "Notification", { configurable: true, value: api });
  try {
    openClock();
    fireEvent.click(preset("15/3"));
    expect(api.requestPermission).not.toHaveBeenCalled();
    click("start_stop");
    click("start_stop");
    click("start_stop");
    advance(15 * 60 * 1000 + 1000);
    expect(api.requestPermission).toHaveBeenCalledTimes(1);
    expect(api).toHaveBeenCalledWith(expect.stringMatching(/session/i), expect.objectContaining({ body: expect.stringMatching(/break/i) }));
  } finally {
    if (original) Object.defineProperty(window, "Notification", original);
    else delete window.Notification;
  }
});
