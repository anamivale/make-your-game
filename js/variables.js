import { createEmptyBoard } from "./shapes.js";
export const GAME_SPEED = 1000;
export const MAX_LEVEL = 10;
export const STARTING_LIVES = 3;
export const FPS = 60;
export const FRAME_TIME = 1000 / FPS;
export const COLORS = [
  "red",
  "blue",
  "green",
  "orange",
  "purple",
  "yellow",
  "darkblue",
];
export const BOARD_HEIGHT = 20;
export const BOARD_WIDTH = 10;
export const CENTER = Math.floor(BOARD_WIDTH / 2) - 1;

export const gameState = {
  shapes: [],
  currentShape: null,
  nextShape: null,
  occupiedBlocks: createEmptyBoard(),
  direction: "",
  score: 0,
  level: 1,
  lines: 0,
  state: 3,
  lastTime: 0,
  dropCounter: 0,
  animationId: null,
  lives: STARTING_LIVES,
  timeElapsed: 0,
  lastTimerUpdate: 0,
  timerRunning: false,
  linesCleared: 0,
  leaderboard: null,
};
