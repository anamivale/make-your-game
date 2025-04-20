import { gameState } from "./globalVariables.js";
import {
  levelElement,
  linesElement,
  scoreElement,
  timerElement,
} from "./main.js";

export function updateScore() {
  scoreElement.textContent = gameState.score;
  levelElement.textContent = gameState.level;
  linesElement.textContent = gameState.lines;
 
}

export function updateTimer() {
  if (!gameState.startTime) return;

  const currentTime = Date.now();
  gameState.currentTime = Math.floor(
    (currentTime - gameState.startTime- gameState.totalPausedTime) / 1000
  );

  const minutes = Math.floor(gameState.currentTime / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (gameState.currentTime % 60).toString().padStart(2, "0");

  timerElement.textContent = `${minutes}:${seconds}`;
}
