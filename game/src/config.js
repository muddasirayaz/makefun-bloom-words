// Bloom Words tuning: grid, clock, scoring and the win target.
export const GRID_SIZE = 5;
export const ROUND_SECONDS = 90;
export const TARGET_SCORE = 1500;
export const MIN_WORD_LENGTH = 3;
export const MIN_BOARD_WORDS = 14;
// Points by word length; longer words bloom brighter.
export const LENGTH_POINTS = { 3: 100, 4: 200, 5: 400, 6: 700, 7: 1000, 8: 1400 };
export const BLOOM_BONUS_PER_TILE = 50;
export const POLLEN_BONUS = 150;
export const POLLEN_MIN_BLOOMED = 2;
// Letter pool weighted toward common English letters; vowels guaranteed separately.
export const LETTER_POOL =
  "EEEEEEEEAAAAIIIIOOOOUUUUNNNNRRRRTTTTLLLLSSSSDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ";
export const VOWELS = "AEIOU";
