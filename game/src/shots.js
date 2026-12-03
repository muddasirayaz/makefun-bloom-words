// Screenshot scenes behind ?shot=howto|play|end. Each plays the real rules forward
// from the seeded board, so the frame is what a short game really looks like.
import { PHASE_HOWTO, endRound, startRound, submitWord } from "./game.js";

export function stageShot(name, game) {
  if (name === "howto" || name === undefined || name === null) {
    game.phase = PHASE_HOWTO;
    return;
  }
  startRound(game);
  // Autopilot: take the longest findable words first, as a strong player would.
  const ranked = [...game.findable.entries()].sort((a, b) => b[0].length - a[0].length);
  const count = name === "end" ? 10 : 5;
  for (const [word, path] of ranked.slice(0, count)) {
    submitWord(game, word, path);
  }
  if (name === "end") {
    game.secondsLeft = 0;
    endRound(game);
  } else {
    game.secondsLeft = 47;
    // Leave a promising half-typed word on screen so feedback colours show.
    const next = ranked[count];
    if (next) game.typed = next[0].slice(0, 3);
  }
}
