// DOM rendering: garden grid, heads-up display and the three screens.
import { GRID_SIZE, TARGET_SCORE } from "./config.js";
import { PHASE_HOWTO, PHASE_OVER, PHASE_PLAYING, longestFoundWord, wonRound, wordStatus } from "./game.js";

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function buildLayout(root) {
  root.replaceChildren();
  const header = element("header", "topbar");
  header.append(
    element("h1", "title", "Bloom Words"),
    element("p", "tagline", "Grow words. Bloom the garden."),
  );
  const hud = element("section", "hud");
  hud.setAttribute("aria-label", "Score and time");
  const scoreBox = element("div", "hud-box");
  scoreBox.append(element("span", "hud-label", "Score"), element("strong", "hud-value", "0"));
  scoreBox.querySelector(".hud-value").id = "score-value";
  const targetBox = element("div", "hud-box");
  targetBox.append(element("span", "hud-label", "Target"), element("strong", "hud-value", String(TARGET_SCORE)));
  const timeBox = element("div", "hud-box");
  timeBox.append(element("span", "hud-label", "Time"), element("strong", "hud-value", "90"));
  timeBox.querySelector(".hud-value").id = "time-value";
  const bestBox = element("div", "hud-box");
  bestBox.append(element("span", "hud-label", "Best"), element("strong", "hud-value", "0"));
  bestBox.querySelector(".hud-value").id = "best-value";
  hud.append(scoreBox, targetBox, timeBox, bestBox);
  const timerTrack = element("div", "timer-track");
  const timerFill = element("div", "timer-fill");
  timerFill.id = "timer-fill";
  timerTrack.append(timerFill);
  const current = element("p", "current-word", "Drag or type a word");
  current.id = "current-word";
  current.setAttribute("role", "status");
  current.setAttribute("aria-live", "polite");
  const message = element("p", "message", "");
  message.id = "message";
  const main = element("main", "layout");
  const boardWrap = element("section", "board-wrap");
  const board = element("div", "board");
  board.id = "board";
  board.setAttribute("role", "grid");
  board.setAttribute("aria-label", "Letter garden, 5 by 5");
  boardWrap.append(board);
  const side = element("aside", "side");
  const foundTitle = element("h2", "side-title", "Words bloomed");
  const foundList = element("ul", "found-list");
  foundList.id = "found-list";
  const hint = element(
    "p",
    "hint",
    "Tip: words through bloomed tiles earn +50 each. Two or more bloomed tiles add a +150 Pollen bonus!",
  );
  side.append(foundTitle, foundList, hint);
  main.append(boardWrap, side);
  const overlay = element("section", "overlay");
  overlay.id = "overlay";
  root.append(header, hud, timerTrack, current, message, main, overlay);
  return { board, overlay, foundList };
}

function renderBoard(game, boardNode, onTilePointer) {
  boardNode.replaceChildren();
  boardNode.style.setProperty("--grid-size", String(GRID_SIZE));
  game.cells.forEach((letter, index) => {
    const tile = element("button", "tile", letter);
    tile.type = "button";
    tile.dataset.index = String(index);
    tile.setAttribute("role", "gridcell");
    tile.setAttribute("aria-label", `Letter ${letter}, row ${Math.floor(index / GRID_SIZE) + 1}, column ${(index % GRID_SIZE) + 1}`);
    if (game.bloomed[index]) tile.classList.add("bloomed");
    const order = game.selection.indexOf(index);
    if (order !== -1) {
      tile.classList.add("selected");
      tile.dataset.order = String(order + 1);
    }
    tile.addEventListener("pointerdown", (event) => onTilePointer(index, "down", event));
    tile.addEventListener("pointerenter", (event) => onTilePointer(index, "enter", event));
    boardNode.append(tile);
  });
}

function renderFound(game, listNode) {
  listNode.replaceChildren();
  if (game.foundWords.length === 0) {
    listNode.append(element("li", "found-empty", "No words yet — find your first bloom!"));
    return;
  }
  for (const entry of game.foundWords.slice(0, 12)) {
    const item = element("li", entry.pollen ? "found-item pollen" : "found-item");
    item.append(
      element("span", "found-word", entry.word),
      element("span", "found-points", `+${entry.points}`),
    );
    listNode.append(item);
  }
}

function renderOverlay(game, overlayNode, actions) {
  overlayNode.replaceChildren();
  if (game.phase === PHASE_PLAYING) {
    overlayNode.hidden = true;
    return;
  }
  overlayNode.hidden = false;
  const card = element("div", "card");
  if (game.phase === PHASE_HOWTO) {
    card.append(
      element("h2", "card-title", "How to play Bloom Words"),
      element("p", "card-text", "Drag across touching letters (diagonals count) to spell words of 3+ letters — or type a word and press Enter."),
      element("p", "card-text", "Every word you find blooms its tiles. Later words through bloomed tiles earn +50 per tile, and 2+ bloomed tiles add a +150 Pollen bonus."),
      element("p", "card-text", `You have 90 seconds. Reach ${TARGET_SCORE} points to win the garden!`),
    );
    const start = element("button", "primary-button", "Start growing");
    start.type = "button";
    start.addEventListener("click", actions.onStart);
    card.append(start);
  } else if (game.phase === PHASE_OVER) {
    const won = wonRound(game);
    card.append(
      element("h2", "card-title", won ? "You bloomed the garden!" : "Time to rest the garden"),
      element("p", "card-score", `${game.score} points`),
      element(
        "p",
        "card-text",
        won
          ? `You beat the ${TARGET_SCORE} target with ${game.foundWords.length} words. Longest: ${longestFoundWord(game) || "—"}.`
          : `Target was ${TARGET_SCORE}. You found ${game.foundWords.length} words. Longest: ${longestFoundWord(game) || "—"}.`,
      ),
      element("p", "card-text", `Best score: ${game.bestScore}`),
    );
    const again = element("button", "primary-button", "Play again");
    again.type = "button";
    again.addEventListener("click", actions.onRestart);
    card.append(again);
  }
  overlayNode.append(card);
}

export function renderGame(game, refs, actions) {
  renderBoard(game, refs.board, actions.onTilePointer);
  renderFound(game, refs.foundList);
  renderOverlay(game, refs.overlay, actions);
  document.getElementById("score-value").textContent = String(game.score);
  document.getElementById("time-value").textContent = String(game.secondsLeft);
  document.getElementById("best-value").textContent = String(game.bestScore);
  const fill = document.getElementById("timer-fill");
  fill.style.width = `${(game.secondsLeft / 90) * 100}%`;
  fill.classList.toggle("low", game.secondsLeft <= 15 && game.phase === PHASE_PLAYING);
  const current = document.getElementById("current-word");
  const text = game.selection.length > 0 ? game.selection.map((index) => game.cells[index]).join("") : game.typed;
  if (text) {
    const status = wordStatus(text);
    current.textContent = text;
    current.dataset.status = status;
  } else {
    current.textContent = game.phase === PHASE_PLAYING ? "Drag or type a word" : "Bloom Words";
    current.dataset.status = "empty";
  }
  const messageNode = document.getElementById("message");
  messageNode.textContent = game.message;
  messageNode.dataset.kind = game.messageKind;
}
