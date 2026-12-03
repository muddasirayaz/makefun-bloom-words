// Pointer and keyboard input: drag a path, or type a word and press Enter.
import { areAdjacent, findPathForWord } from "./board.js";
import { PHASE_PLAYING, clearSelection, submitWord } from "./game.js";

export function createInput(game, rerender) {
  let dragging = false;

  function selectionWord() {
    return game.selection.map((index) => game.cells[index]).join("");
  }

  function finishSelection() {
    if (!dragging) return;
    dragging = false;
    if (game.selection.length >= 3) {
      submitWord(game, selectionWord(), [...game.selection]);
    } else {
      clearSelection(game);
    }
    rerender();
  }

  function onTilePointer(index, kind, event) {
    if (game.phase !== PHASE_PLAYING) return;
    if (kind === "down") {
      event.preventDefault();
      dragging = true;
      game.typed = "";
      game.selection = [index];
      rerender();
      return;
    }
    if (kind === "enter" && dragging) {
      const last = game.selection[game.selection.length - 1];
      if (index === last) return;
      // Dragging back onto the previous tile undoes the last step.
      if (game.selection.length >= 2 && index === game.selection[game.selection.length - 2]) {
        game.selection.pop();
        rerender();
        return;
      }
      if (game.selection.includes(index)) return;
      if (areAdjacent(last, index)) {
        game.selection.push(index);
        rerender();
      }
    }
  }

  function onKeyDown(event) {
    if (game.phase !== PHASE_PLAYING) return;
    if (event.key === "Enter") {
      event.preventDefault();
      if (game.selection.length >= 3) {
        submitWord(game, selectionWord(), [...game.selection]);
      } else if (game.typed.length >= 3) {
        const path = findPathForWord(game.cells, game.typed);
        if (path) submitWord(game, game.typed, path);
        else {
          game.message = `"${game.typed}" cannot be traced on this board.`;
          game.messageKind = "warn";
          game.typed = "";
        }
      }
      rerender();
      return;
    }
    if (event.key === "Backspace") {
      event.preventDefault();
      if (game.selection.length > 0) game.selection.pop();
      else game.typed = game.typed.slice(0, -1);
      rerender();
      return;
    }
    if (event.key === "Escape") {
      clearSelection(game);
      rerender();
      return;
    }
    if (/^[a-zA-Z]$/.test(event.key) && game.selection.length === 0) {
      game.typed = (game.typed + event.key.toUpperCase()).slice(0, 10);
      rerender();
    }
  }

  window.addEventListener("pointerup", finishSelection);
  window.addEventListener("keydown", onKeyDown);
  return { onTilePointer };
}
