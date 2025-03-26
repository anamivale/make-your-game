// Constants and configurations

import {
  createEmptyGrid,
  createPiece,
  render,
  renderNextPiece,
} from "./createElements.js";
import { CELL_SIZE, COLS, ROWS, gameState } from "./globalVariables.js";
import { updateScore, updateTimer } from "./updateUi.js";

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
function init() {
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

// Remove completed lines
function removeLines() {
  let linesCleared = 0;

  for (let y = ROWS - 1; y >= 0; y--) {
    if (gameState.grid[y].every((value) => value !== 0)) {
      // Remove the line
      gameState.grid.splice(y, 1);
      // Add a new empty line at the top
      gameState.grid.unshift(Array(COLS).fill(0));
      linesCleared++;
      // Check the same row again since we've moved rows down
      y++;
    }
  }

  if (linesCleared > 0) {
    // Update score and level

    gameState.score += 10 * gameState.level * linesCleared;
    gameState.lines += linesCleared ;

    // Level up every 10 lines
    const newLevel = Math.floor(gameState.lines / 10) + 1;
    if (newLevel > gameState.level) {
      gameState.level = newLevel;
      // Speed up the game
      gameState.dropInterval = Math.max(
        100,
        1000 - (gameState.level - 1) * 100
      );
      console.log(gameState.dropInterval);
    }

    updateScore();
  }
}

// Update score display

// Game over
function gameOver() {
  gameState.gameOver = true;
  gameOverMenu.style.visibility = "visible";
  cancelAnimationFrame(animationId);

  gameState.piece = null;
  gameState.nextPiece = null;
  gameState.startTime = null;
}

// Pause/resume the game
function togglePause() {
  gameState.paused = !gameState.paused;

  if (gameState.paused) {
    pauseMenu.style.visibility = "visible";
    cancelAnimationFrame(animationId);
  } else {
    pauseMenu.style.visibility = "hidden";
    lastFrameTime = performance.now();
    animationId = requestAnimationFrame(gameLoop);
  }
}

// Render the game board efficiently

// Main game loop
function gameLoop(timestamp) {
  const deltaTime = timestamp - lastFrameTime;
  lastFrameTime = timestamp;

  // Check if enough time has passed to move the piece down
  gameState.lastDropTime += deltaTime;
  if (gameState.lastDropTime >= gameState.dropInterval) {
    moveDown();
    gameState.lastDropTime = 0;
  }

  // Update timer
  updateTimer();

  // Render the game
  render();

  // Continue the game loop
  animationId = requestAnimationFrame(gameLoop);
}

// Keyboard controls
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
  gameState.currentShape = gameState.nextShape;
  gameState.nextShape = getRandomShape();
  setTimeout(updateNextPieceDisplay, 100);
}

/**
 * Updates the display for the next piece preview.
 */
function updateNextPieceDisplay() {
  let nextPieceGrid = document.getElementById("tetris-next");

  for (let i = 4; i < 12; i++) {
    const cell = nextPieceGrid.children[i];
    cell.style.backgroundColor = "";
  }

  const offsetX = 1;
  const offsetY = 1;
  gameState.nextShape.shape.forEach(([x, y]) => {
    const newX = x + offsetX;
    const newY = y + offsetY;
    let index = newY * 4 + newX;
    if (gameState.nextShape.index === 0) {
      index--;
    }
    if (nextPieceGrid.children[index]) {
      const cell = nextPieceGrid.children[index];
      cell.style.backgroundColor = gameState.nextShape.color;
    }
  });
}

/**
 * Draws the game board and the current falling shape.
 */
function draw() {
  const cells = document.querySelectorAll(".cell");
  cells.forEach((cell) => {
    const x = parseInt(cell.dataset.x);
    const y = parseInt(cell.dataset.y);

    if (y >= 0 && gameState.occupiedBlocks[y][x]) {
      cell.style.backgroundColor = gameState.occupiedBlocks[y][x];
    } else {
      cell.style.backgroundColor = "";
    }
  });

  gameState.currentShape.shape.forEach(([x, y]) => {
    const newX = x + gameState.currentShape.location[0];
    const newY = y + gameState.currentShape.location[1];
    if (newY >= 0) {
      const cell = document.querySelector(
        `.cell[data-x="${newX}"][data-y="${newY}"]`
      );
      if (cell) {
        cell.style.backgroundColor = gameState.currentShape.color;
      }
    }
  });
}

/**
 * Updates the game state, handling movement, timing, and drawing.
 */
export function update(time = 0) {
  const deltaTime = time - gameState.lastTime;
  if (deltaTime < FRAME_TIME) {
    gameState.animationId = requestAnimationFrame(update);
    return;
  }

  gameState.dropCounter += deltaTime;

  if (
    gameState.dropCounter > GAME_SPEED / gameState.level &&
    gameState.state === 1
  ) {
    gameState.direction = "down";
    moveShape();
    gameState.dropCounter = 0;
  }

  if (gameState.timerRunning && gameState.state === 1) {
    updateTimer(time);
  }

  if (gameState.state === 1) {
    draw();
  }
  gameState.lastTime = time;
  gameState.animationId = requestAnimationFrame(update);
}

/**
 * Starts a new game by resetting the game state and initializing components.
 */
export function startGame() {
  gameState.occupiedBlocks = createEmptyBoard();
  gameState.score = 0;
  gameState.level = 1;
  gameState.lines = 0;
  gameState.state = 1;
  gameState.lives = STARTING_LIVES;
  gameState.timeElapsed = 0;
  gameState.lastTimerUpdate = 0;
  gameState.timerRunning = true;
  togglePauseMenu(false);

  document.getElementById("score").textContent = gameState.score;
  document.getElementById("lines").textContent = gameState.lines;
  document.getElementById("minutes").textContent = "00";
  document.getElementById("seconds").textContent = "00";
  updateLivesDisplay();

  createBoard();
  createShapes();
  createShape();

  let wasRunning = gameState.state === 1;
  if (wasRunning) {
    gameState.state = 0;
    gameState.timerRunning = false;
  }

  gameState.state = 1;
  gameState.timerRunning = true;

  gameState.lastTime = 0;
  gameState.dropCounter = 0;
  update();
}
setupEventListeners();

document.addEventListener("DOMContentLoaded", () => {
  const startButton = document.querySelector(".start");
  startButton.addEventListener("click", () => {
    document.querySelector(".start").textContent = "restart"
    startGame();
  });
});
// Button event listeners
restartButton.addEventListener("click", init);
continueButton.addEventListener("click", togglePause);
newGameButton.addEventListener("click", init);

// Start the game

document.getElementById("start").addEventListener("click", () => {
  init();
  document.getElementById("start").style.display = "none";
});
