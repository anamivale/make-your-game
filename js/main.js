



import { creatBoard } from "./index.js";
import { draw, move, restartGame, rotate } from "./move.js";
export let animationFrameId;
export let lastTime = 0;
let startTime = Date.now()
let dropInterval = 1000;
export let dropCounter = 0;
let timeDisplay = document.querySelector('.time-diff')


export function getDropCounter() {
  return lastTime;
}

export function setDropCounter(value) {
  lastTime = value;
}
creatBoard();

document.addEventListener("DOMContentLoaded", () => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  } else {
    draw();
    lastTime = performance.now();
    update();
  }
});



export function update(time = 0) {
  const deltaTime = time - lastTime;
  let timed= (Date.now() - startTime) /1000
  timeDisplay.textContent = timed
  lastTime = time;
  dropCounter += deltaTime;
  if (dropCounter > dropInterval) {
    move("down");
    dropCounter = 0;
    addScore(0);
  }
  animationFrameId = requestAnimationFrame(update);
}
