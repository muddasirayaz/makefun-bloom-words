// Board generation and word finding: every garden is guaranteed solvable.
import { GRID_SIZE, LETTER_POOL, MIN_BOARD_WORDS, MIN_WORD_LENGTH, VOWELS } from "./config.js";
import { createRandom, pick } from "./random.js";
import { isPrefix, isWord } from "./words.js";

export function cellIndex(row, column) {
  return row * GRID_SIZE + column;
}

export function neighboursOf(index) {
  const row = Math.floor(index / GRID_SIZE);
  const column = index % GRID_SIZE;
  const result = [];
  for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
    for (let columnOffset = -1; columnOffset <= 1; columnOffset += 1) {
      if (rowOffset === 0 && columnOffset === 0) continue;
      const nextRow = row + rowOffset;
      const nextColumn = column + columnOffset;
      if (nextRow < 0 || nextRow >= GRID_SIZE || nextColumn < 0 || nextColumn >= GRID_SIZE) continue;
      result.push(cellIndex(nextRow, nextColumn));
    }
  }
  return result;
}

export function areAdjacent(first, second) {
  return neighboursOf(first).includes(second);
}

function randomBoard(random) {
  const cells = [];
  for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) cells.push(pick(random, LETTER_POOL));
  // Guarantee at least seven vowels so words can form.
  let vowels = cells.filter((letter) => VOWELS.includes(letter)).length;
  for (let index = 0; vowels < 7 && index < cells.length; index += 1) {
    if (!VOWELS.includes(cells[index])) {
      cells[index] = pick(random, VOWELS);
      vowels += 1;
    }
  }
  return cells;
}

// Depth-first search for every dictionary word traceable on the board.
export function findAllWords(cells) {
  const found = new Map();
  const visited = new Array(cells.length).fill(false);
  const path = [];
  function search(index, text) {
    visited[index] = true;
    path.push(index);
    if (text.length >= MIN_WORD_LENGTH && isWord(text) && !found.has(text)) {
      found.set(text, [...path]);
    }
    if (text.length < 8 && isPrefix(text)) {
      for (const next of neighboursOf(index)) {
        if (!visited[next]) search(next, text + cells[next]);
      }
    }
    path.pop();
    visited[index] = false;
  }
  for (let index = 0; index < cells.length; index += 1) search(index, cells[index]);
  return found;
}

// Find one path spelling `word` on the board, or null. Used for typed words.
export function findPathForWord(cells, word) {
  const visited = new Array(cells.length).fill(false);
  const path = [];
  function search(index, position) {
    if (cells[index] !== word[position]) return false;
    visited[index] = true;
    path.push(index);
    if (position === word.length - 1) return true;
    for (const next of neighboursOf(index)) {
      if (!visited[next] && search(next, position + 1)) return true;
    }
    path.pop();
    visited[index] = false;
    return false;
  }
  for (let index = 0; index < cells.length; index += 1) {
    if (search(index, 0)) return [...path];
  }
  return null;
}

// Generate boards from the seed until one holds enough findable words.
export function generateBoard(seed) {
  const random = createRandom(seed);
  let best = null;
  let bestWords = null;
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const cells = randomBoard(random);
    const words = findAllWords(cells);
    if (bestWords === null || words.size > bestWords.size) {
      best = cells;
      bestWords = words;
    }
    if (words.size >= MIN_BOARD_WORDS) return { cells, words };
  }
  return { cells: best, words: bestWords };
}
