// Round state: score, clock, blooms and the words already found.
import {
  BLOOM_BONUS_PER_TILE,
  LENGTH_POINTS,
  MIN_WORD_LENGTH,
  POLLEN_BONUS,
  POLLEN_MIN_BLOOMED,
  ROUND_SECONDS,
  TARGET_SCORE,
} from "./config.js";
import { generateBoard } from "./board.js";
import { isPrefix, isWord } from "./words.js";

export const PHASE_HOWTO = "howto";
export const PHASE_PLAYING = "playing";
export const PHASE_OVER = "over";

export function scoreForWord(word, bloomedCount) {
  const base = LENGTH_POINTS[Math.min(word.length, 8)] ?? 100;
  const bloomBonus = bloomedCount * BLOOM_BONUS_PER_TILE;
  const pollenBonus = bloomedCount >= POLLEN_MIN_BLOOMED ? POLLEN_BONUS : 0;
  return { base, bloomBonus, pollenBonus, total: base + bloomBonus + pollenBonus };
}

export function wordStatus(text) {
  if (text.length === 0) return "empty";
  if (text.length >= MIN_WORD_LENGTH && isWord(text)) return "word";
  if (isPrefix(text)) return "prefix";
  return "dead";
}

export function createGame(seed) {
  const { cells, words } = generateBoard(seed);
  return {
    seed,
    cells,
    findable: words,
    bloomed: new Array(cells.length).fill(false),
    phase: PHASE_HOWTO,
    secondsLeft: ROUND_SECONDS,
    score: 0,
    bestScore: 0,
    selection: [],
    typed: "",
    foundWords: [],
    message: "",
    messageKind: "info",
    lastGain: 0,
  };
}

export function startRound(game) {
  game.phase = PHASE_PLAYING;
  game.secondsLeft = ROUND_SECONDS;
  game.score = 0;
  game.selection = [];
  game.typed = "";
  game.foundWords = [];
  game.bloomed = new Array(game.cells.length).fill(false);
  game.message = "Drag across letters to grow a word!";
  game.messageKind = "info";
  game.lastGain = 0;
}

export function tickSecond(game) {
  if (game.phase !== PHASE_PLAYING) return;
  game.secondsLeft = Math.max(0, game.secondsLeft - 1);
  if (game.secondsLeft === 0) endRound(game);
}

export function endRound(game) {
  game.phase = PHASE_OVER;
  game.selection = [];
  game.typed = "";
  if (game.score > game.bestScore) game.bestScore = game.score;
}

export function wonRound(game) {
  return game.score >= TARGET_SCORE;
}

export function longestFoundWord(game) {
  let longest = "";
  for (const entry of game.foundWords) {
    if (entry.word.length > longest.length) longest = entry.word;
  }
  return longest;
}

// Submit the current selection or typed word. Returns a result the UI can announce.
export function submitWord(game, word, path) {
  const clean = word.toUpperCase();
  if (game.phase !== PHASE_PLAYING) return { ok: false, reason: "not-playing" };
  if (clean.length < MIN_WORD_LENGTH) {
    game.message = "Words need at least 3 letters.";
    game.messageKind = "warn";
    return { ok: false, reason: "short" };
  }
  if (!isWord(clean)) {
    game.message = `"${clean}" is not in the garden dictionary.`;
    game.messageKind = "warn";
    return { ok: false, reason: "unknown" };
  }
  if (game.foundWords.some((entry) => entry.word === clean)) {
    game.message = `"${clean}" already bloomed. Find a new word!`;
    game.messageKind = "warn";
    return { ok: false, reason: "duplicate" };
  }
  const bloomedCount = path.filter((index) => game.bloomed[index]).length;
  const scored = scoreForWord(clean, bloomedCount);
  game.score += scored.total;
  game.lastGain = scored.total;
  game.foundWords.unshift({ word: clean, points: scored.total, pollen: scored.pollenBonus > 0 });
  for (const index of path) game.bloomed[index] = true;
  game.selection = [];
  game.typed = "";
  game.message =
    scored.pollenBonus > 0
      ? `${clean} +${scored.total} — Pollen bonus!`
      : `${clean} +${scored.total}`;
  game.messageKind = "good";
  return { ok: true, points: scored.total, pollen: scored.pollenBonus > 0 };
}

export function clearSelection(game) {
  game.selection = [];
  game.typed = "";
}
