// Four-color palette and shared class strings for all primary game screens.
// background: white, surface: cream, accent: pink, ink: black.

export const PALETTE = {
  background: "#ffffff",
  surface: "#fefcd0",
  accent: "#c381b5",
  ink: "#000000",
};

// Page-level wrapper: white background with black text.
export const PAGE_CLASS = "min-h-screen bg-game-bg text-game-ink";

// Plain button classes for buttons that do not use GameButton.
export const ACCENT_BUTTON_CLASS =
  "px-6 py-3 bg-game-accent text-game-ink border-2 border-game-ink font-semibold transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-game-ink disabled:opacity-60 disabled:cursor-not-allowed";

export const SURFACE_BUTTON_CLASS =
  "px-6 py-3 bg-game-surface text-game-ink border-2 border-game-ink font-semibold transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-game-ink disabled:opacity-60 disabled:cursor-not-allowed";
