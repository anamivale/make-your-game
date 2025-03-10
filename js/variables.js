import { shapes } from "./shapes.js";

export let colors = [
  "red",
  "blue",
  "green",
  "orange",
  "purple",
  "yellow",
  "darkblue",
];
export let board = document.querySelector(".tetris-board");

export const startX = 3;
export const startY = 0;

export const variables = {
  startTime: 0,
  paused: false,
  lastTime: 0,
  elapsedTime: 0,
  move: true,
  current: [],
  nextRandomShape: 0,
  color: "",
  random: 0,
};
