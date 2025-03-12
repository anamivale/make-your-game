import { startGame, update } from "./main.js";
import { checkCollision, mergeShape, moveShape, rotateShape } from "./move.js";
import { shapes } from "./shapes.js";
import { CENTER, COLORS, gameState } from "./variables.js";

export function handleInput(e) {
  if (gameState.state === 2 && e.key !== " ") {
    return;
  }
  if (e.key === "Enter" && gameState.state === 3) {
    startGame();
    return;
  }

  if (e.key === "p") {
    e.preventDefault();
    if (gameState.state === 1) {
      gameState.state = 0;
      gameState.timerRunning = false;
      togglePauseMenu(true);
    } else if (gameState.state === 0) {
      gameState.state = 1;
      gameState.timerRunning = true;
      togglePauseMenu(false);
      gameState.lastTimerUpdate = 0;
      update();
    }
    return;
  }

  if (gameState.state !== 1) return;

  e.preventDefault();
  switch (e.key) {
    case "ArrowLeft":
      gameState.direction = "left";
      moveShape();
      break;
    case "ArrowRight":
      gameState.direction = "right";
      moveShape();
      break;
    case "ArrowDown":
      gameState.direction = "down";
      moveShape();
      break;
    case "ArrowUp":
      rotateShape();
      break;
    case " ":
      while (!checkCollision()) {
        gameState.currentShape.location[1]++;
      }
      gameState.currentShape.location[1]--;
      mergeShape();
      break;
  }
}

/**
 * Sets up event listeners for keyboard and visibility changes.
 */
export function setupEventListeners() {
  document.addEventListener("keydown", handleInput);
  setupButtonListeners();
}

/**
 * Adds event listeners for game control buttons (resume, restart, quit).
 */
export function setupButtonListeners() {
  const resumeBtn = document.getElementById("resume-button");
  const restartBtn = document.getElementById("restart-btn");
  const quitBtn = document.getElementById("quit");
  const restart = document.getElementById("restart");

  resumeBtn.addEventListener("click", () => {
    gameState.state = 1;
    gameState.timerRunning = true;
    togglePauseMenu(false);
    gameState.lastTimerUpdate = 0;
    update();
  });

  restartBtn.addEventListener("click", () => {
    gameOverMenu(false);
    startGame();
  });

  quitBtn.addEventListener("click", handleQuit);

  restart.addEventListener("click", () => {
    startGame();
  });
}

/**
 * Handles the quit button click.
 * Asks for confirmation before reloading the page.
 */
function handleQuit() {
  if (confirm("Are you sure you want to quit the game")) {
    window.location.reload();
  }
}

export function getRandomShape() {
  const randomShape = Math.floor(Math.random() * shapes.length);
  const randomColor = randomShape;
  const shape = JSON.parse(JSON.stringify(shapes[randomShape]));
  return {
    index: randomShape,
    shape,
    color: COLORS[randomColor],
    location: [CENTER, 0],
    rotation: 0,
  };
}

export function updateTimer(currentTime) {
  if (!gameState.lastTimerUpdate) gameState.lastTimerUpdate = currentTime;

  if (currentTime - gameState.lastTimerUpdate >= 1000) {
    gameState.timeElapsed++;

    const minutes = Math.floor(gameState.timeElapsed / 60);
    const seconds = gameState.timeElapsed % 60;

    document.getElementById("minutes").textContent = minutes
      .toString()
      .padStart(2, "0");
    document.getElementById("seconds").textContent = seconds
      .toString()
      .padStart(2, "0");

    gameState.lastTimerUpdate = currentTime;
  }
}

export function updateLivesDisplay() {
  const livesDisplay = document.getElementById("lives");
  livesDisplay.textContent = gameState.lives;
}

export function togglePauseMenu(show) {
  const pauseMenu = document.getElementById("gamePausedModal");
  pauseMenu.classList.toggle("hidden", !show);
}

export function gameOverMenu(show) {
  const gameOver = document.getElementById("gameOverModal");
  let overtext = document.getElementById("gametext");
  overtext.textContent = show
    ? `Game Over! High Score ${gameState.score}`
    : "Game Restarted!";
  gameOver.classList.toggle("hidden", !show);
}

export function updateScore() {
  let basePoints = 10;

  const linePoints = basePoints * gameState.linesCleared;
  gameState.score += linePoints;
  gameState.lines += gameState.linesCleared;
  document.getElementById("score").textContent = gameState.score;
  document.getElementById("lines").textContent =gameState.lines
}
