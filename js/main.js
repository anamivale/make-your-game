import { creatBoard, createNextShape } from "./index.js";
import { addScore, draw, move, restartGame, rotate } from "./move.js";
import { variables } from "./variables.js";
export let animationFrameId;
let dropInterval = 500;
export let dropCounter = 0;
let timeDisplay = document.querySelector(".time-diff");
;
console.log(createNextShape());
creatBoard();

document.querySelector(".start").addEventListener("click", () => {
  document.querySelector(".start").style.display = "none";

  if (!animationFrameId) {
    draw();
    variables.lastTime = performance.now();
    update();
  }
});

export function update(time = 0) {
  if (variables.paused) return;
  const deltaTime = time - variables.lastTime;
  variables.lastTime = time;
  dropCounter += deltaTime;
  variables.elapsedTime += deltaTime; // Track elapsed time only when running
  if (dropCounter > dropInterval) {
    move("down");
    dropCounter = 0;
    addScore(0);
  }

  UpdateTime(variables.elapsedTime);
  animationFrameId = requestAnimationFrame(update);
}

export function UpdateTime(elapsedTime) {
  let totalSeconds = Math.floor(elapsedTime / 1000);
  let minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  let seconds = (totalSeconds % 60).toString().padStart(2, "0");

  timeDisplay.textContent = `${minutes}:${seconds}`;
}
