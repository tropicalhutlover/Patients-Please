// Seed for a shift's patient queue.
// - Normal play: a fresh random seed every shift, so patients differ each run.
// - Grading/demo: open the game with ?seed=demo (e.g. localhost:5173/?seed=demo)
//   and every shift gets the same, reproducible patients.

export function getRunSeed() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("seed");
    if (fromUrl) return fromUrl;
  } catch {
    // No window (tests) or blocked access: fall through to a random seed.
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
