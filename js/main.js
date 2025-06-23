// Constants and configurations

import {
  createEmptyGrid,
  createPiece,
  render,
  renderNextPiece,
} from "./createElements.js";
import { CELL_SIZE, COLS, ROWS, gameState } from "./globalVariables.js";
import { showFailureStory, story } from "./storyboard.js";
import { updateScore, updateTimer } from "./updateUi.js";
import { showNameInput } from "./scoreboard.js";

// DOM Elements
export const gameContainer = document.getElementById("game-container");
export const nextPieceContainer = document.getElementById("next-piece");
export const scoreElement = document.getElementById("score");
export const levelElement = document.getElementById("level");
export const linesElement = document.getElementById("lines");
export const livesElement = document.getElementById("lives");
export const timerElement = document.getElementById("timer");
const gameOverMenu = document.getElementById("game-over");
const pauseMenu = document.getElementById("pause-menu");
const restartButton = document.getElementById("restart-button");
const continueButton = document.getElementById("continue-button");
const newGameButton = document.getElementById("new-game-button");

// Set dimensions
gameContainer.style.width = `${COLS * CELL_SIZE}px`;
gameContainer.style.height = `${ROWS * CELL_SIZE}px`;
nextPieceContainer.style.width = `${(4 * CELL_SIZE) / 1.5}px`;
nextPieceContainer.style.height = `${(4 * CELL_SIZE) / 1.5}px`;

// Game loop variables
let animationId = null;
let lastFrameTime = 0;

// Initialize the game
export function init() {
  // Reset game state
  gameState.activeCells.forEach((cell) => {
    cell.remove();
  });
  gameState.activeCells.clear();

  gameState.grid = createEmptyGrid();
  gameState.piece = null;
  gameState.nextPiece = null;
  gameState.score = 0;
  gameState.level = 1;
  gameState.lines = 0;
  gameState.lives = 3;
  gameState.startTime = Date.now();
  gameState.currentTime = 0;
  gameState.gameOver = false;
  gameState.paused = false;
  gameState.lastDropTime = 0;
  gameState.dropInterval = 1000;
  gameState.activeCells = new Map();
  // Update UI
  scoreElement.textContent = "0";
  levelElement.textContent = "1";
  linesElement.textContent = "0";
  livesElement.textContent = "3";
  timerElement.textContent = "00:00";

  // Create new pieces
  gameState.nextPiece = createPiece();
  spawnPiece();

  // Hide menus
  gameOverMenu.style.visibility = "hidden";
  pauseMenu.style.visibility = "hidden";
  // Start the game loop
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
  lastFrameTime = performance.now();
  animationId = requestAnimationFrame(gameLoop);
}

// Spawn a new tetromino
function spawnPiece() {
  gameState.piece = gameState.nextPiece;
  gameState.nextPiece = createPiece();
  renderNextPiece();

  // Check for game over
  if (collides(gameState.piece, 0, 0)) {
    gameState.lives--;
    livesElement.textContent = gameState.lives;

    if (gameState.lives <= 0) {
      gameOver();
      return;
    } else {
      // Clear a few rows to make space
      // Clear the entire grid
      gameState.grid = createEmptyGrid();

      // Clear all DOM cells from the game container
      gameState.activeCells.forEach((cell) => {
        cell.remove(); // Remove the cell from the DOM
      });
      gameState.activeCells.clear(); // Clear the activeCells map

      // Render the updated (empty) grid
      render();
    }
  }
}

// Check collision
function collides(piece, offsetX = 0, offsetY = 0) {
  const shape = piece.shape;
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x] !== 0) {
        const newX = piece.x + x + offsetX;
        const newY = piece.y + y + offsetY;
        if (
          newX < 0 ||
          newX >= COLS ||
          newY >= ROWS ||
          (newY >= 0 && gameState.grid[newY][newX])
        ) {
          return true;
        }
      }
    }
  }
  return false;
}

// Rotate a tetromino
function rotatePiece() {
  const piece = gameState.piece;
  // Clone the shape to avoid modifying the original
  const shape = piece.shape.map((row) => [...row]);
  const newShape = [];
  if (piece.typeId === 4) return;

  // Create empty matrix of same dimensions
  for (let i = 0; i < shape[0].length; i++) {
    newShape.push(new Array(shape.length).fill(0));
  }

  // Perform rotation
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      newShape[x][shape.length - 1 - y] = shape[y][x];
    }
  }

  const originalShape = piece.shape;
  piece.shape = newShape;

  // Wall kick: try to adjust position if rotation causes collision
  const kicks = [0, 1, -1, 2, -2];
  let rotated = false;

  for (const kick of kicks) {
    if (!collides(piece, kick, 0)) {
      piece.x += kick;
      rotated = true;
      break;
    }
  }

  // If all kicks fail, revert rotation
  if (!rotated) {
    piece.shape = originalShape;
  }
}

// Move tetromino down
function moveDown() {
  if (!gameState.piece) return;

  if (!collides(gameState.piece, 0, 1)) {
    gameState.piece.y++;
    return true;
  }

  // Lock the piece and generate a new one
  mergePiece();
  removeLines();
  spawnPiece();
  return false;
}

// Hard drop tetromino
function hardDrop() {
  if (!gameState.piece) return;

  while (!collides(gameState.piece, 0, 1)) {
    gameState.piece.y++;
  }

  // Lock the piece and generate a new one
  mergePiece();
  removeLines();
  spawnPiece();
  updateScore();
}

// Merge tetromino with the grid
function mergePiece() {
  const piece = gameState.piece;
  const shape = piece.shape;

  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x] !== 0) {
        const gridY = piece.y + y;
        const gridX = piece.x + x;
        if (gridY >= 0) {
          gameState.score += 4;
          gameState.grid[gridY][gridX] = piece.typeId;
        }
      }
    }
  }

}

function removeLines() {
  let linesCleared = 0;

  for (let y = ROWS - 1; y >= 0; y--) {
    if (gameState.grid[y].every((value) => value !== 0)) {
      gameState.grid.splice(y, 1);
      gameState.grid.unshift(Array(COLS).fill(0));
      linesCleared++;
      y++;
    }
  }

  if (linesCleared > 0) {

    gameState.score += 10 * gameState.level * linesCleared;

    gameState.lines += linesCleared;

    const newLevel = Math.floor(gameState.lines / 2);

    updateScore();

    if (newLevel > gameState.level) {
      gameState.level = newLevel;
      // gameState.dropInterval = Math.max(
      //   100,
      //   1000 - (gameState.level - 1) * 100
      // );
      console.log(gameState.dropInterval);
      story()

    }


  }
}



export function gameOver() {

  gameState.gameOver = true;
  if (gameState.level < 10) {
    showFailureStory()
  }
  if (gameState.level >= 10) {
    document.getElementById("game-over-text").textContent = "You won"
  }

  // Show name input for scoreboard
  setTimeout(() => {
    showNameInput();
  }, 1000); // Small delay to let any alerts finish

  gameOverMenu.style.visibility = "visible";
  cancelAnimationFrame(animationId);

  gameState.piece = null;
  gameState.nextPiece = null;
  // Don't reset startTime and totalPausedTime yet - needed for scoreboard
}

function togglePause() {
  gameState.paused = !gameState.paused;

  if (gameState.paused) {
    gameState.pauseStart = Date.now()
    pauseMenu.style.visibility = "visible";
    cancelAnimationFrame(animationId);
  } else {
    if (gameState.pauseStart) {
      gameState.totalPausedTime += Date.now() - gameState.pauseStart;
      gameState.pauseStart = null;
    }
    pauseMenu.style.visibility = "hidden";
    lastFrameTime = performance.now();
    animationId = requestAnimationFrame(gameLoop);
  }
}


function gameLoop(timestamp) {
  const deltaTime = timestamp - lastFrameTime;
  lastFrameTime = timestamp;

  gameState.lastDropTime += deltaTime;
  if (gameState.lastDropTime >= gameState.dropInterval) {
    moveDown();
    gameState.lastDropTime = 0;
  }

  updateTimer();

  render();

  animationId = requestAnimationFrame(gameLoop);
}

document.addEventListener("keydown", (e) => {
  if (gameState.gameOver) return;

  switch (e.key) {
    case "ArrowLeft":
      if (!gameState.paused && !collides(gameState.piece, -1, 0)) {
        gameState.piece.x--;
      }
      break;
    case "ArrowRight":
      if (!gameState.paused && !collides(gameState.piece, 1, 0)) {
        gameState.piece.x++;
      }
      break;
    case "ArrowDown":
      if (!gameState.paused) {
        moveDown();
      }
      break;
    case "ArrowUp":
      if (!gameState.paused) {
        rotatePiece();
      }
      break;
    case " ":
      if (!gameState.paused) {
        hardDrop();
      }
      break;
    case "p":
    case "P":
      togglePause();
      break;
  }
});

// Button event listeners
restartButton.addEventListener("click", init);
continueButton.addEventListener("click", togglePause);
newGameButton.addEventListener("click", init);

// Listen for new game requests from scoreboard
window.addEventListener('newGameRequested', init);

// Start the game

document.getElementById("start").addEventListener("click", () => {
  alert("Every journey begins with a single block. You learn how pieces fall, how they rest, how they align.")
  init();
  document.getElementById("start").style.display = "none";
});