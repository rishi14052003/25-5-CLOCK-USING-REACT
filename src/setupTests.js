import "@testing-library/jest-dom";
import { configure } from "@testing-library/react";

// The clock's permanent element IDs are also its freeCodeCamp integration contract.
configure({ testIdAttribute: "id" });

// jsdom has no 2D canvas. The browser checks exercise the real confetti renderer.
jest.mock("canvas-confetti", () => Object.assign(jest.fn(), { reset: jest.fn() }));

Object.defineProperty(window, "matchMedia", {
  configurable: true,
  value: media => ({
    media,
    matches: false,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }),
});
