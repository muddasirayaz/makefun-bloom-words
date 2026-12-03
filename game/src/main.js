// Boot: read the seed and shot scene, build the page, run the clock.
import { createGame, startRound, tickSecond } from "./game.js";
import { createInput } from "./input.js";
import { buildLayout, renderGame } from "./render.js";
import { stageShot } from "./shots.js";

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get("seed") ?? "1") || 1;
const shot = params.get("shot");

const game = createGame(seed);
const refs = buildLayout(document.getElementById("app"));

function rerender() {
  renderGame(game, refs, actions);
}

const input = createInput(game, rerender);
const actions = {
  onTilePointer: input.onTilePointer,
  onStart: () => {
    startRound(game);
    rerender();
  },
  onRestart: () => {
    const fresh = createGame(seed + game.foundWords.length + 1);
    fresh.bestScore = game.bestScore;
    Object.assign(game, fresh);
    startRound(game);
    rerender();
  },
};

if (shot) {
  stageShot(shot, game);
  rerender();
} else {
  rerender();
  window.setInterval(() => {
    tickSecond(game);
    rerender();
  }, 1000);
}
