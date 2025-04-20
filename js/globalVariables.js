import { createEmptyGrid } from "./createElements.js";

export const COLS = 10;
export const ROWS = 20;
export const CELL_SIZE = 30;
export const COLORS = [
  null,
  "#FF0D72", // I
  "#0DC2FF", // J
  "#0DFF72", // L
  "#F538FF", // O
  "#FF8E0D", // S
  "#FFE138", // T
  "#3877FF", // Z
];

// Tetromino shapes
export  const SHAPES = [
  null,
  [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ], // I
  [
    [2, 0, 0],
    [2, 2, 2],
    [0, 0, 0],
  ], // J
  [
    [0, 0, 3],
    [3, 3, 3],
    [0, 0, 0],
  ], // L
  [
    [0, 4, 4],
    [0, 4, 4],
    [0, 0, 0],
  ], // O
  [
    [0, 5, 5],
    [5, 5, 0],
    [0, 0, 0],
  ], // S
  [
    [0, 6, 0],
    [6, 6, 6],
    [0, 0, 0],
  ], // T
  [
    [7, 7, 0],
    [0, 7, 7],
    [0, 0, 0],
  ], // Z
];

// Initialize game state
export  let gameState = {
  grid: createEmptyGrid(),
  piece: null,
  nextPiece: null,
  score: 0,
  level: 1,
  lines: 0,
  lives: 3,
  startTime: null,
  currentTime: 0,
  gameOver: false,
  paused: false,
  lastDropTime: 0,
  dropInterval: 1000,
  activeCells: new Map(),
  pauseStart : null,
  totalPausedTime :0,
};