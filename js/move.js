import {
  animationFrameId,
  dropCounter,
  setDropCounter,
  update,
} from "./main.js";
import { shapes } from "./shapes.js";
import { colors } from "./variables.js";

let lives = 3;

const startX = 3;
const startY = 0;
document.querySelector(".live-count").textContent = lives;

let random = Math.floor(Math.random() * shapes.length);
let current = shapes[random].map((block) => [
  block[0] + startX,
  block[1] + startY,
]);
let color = colors[random];

export function move(direction) {
  if (direction === "down") {
    if (
      current.some(
        (element) =>
          element[1] + 1 > 19 || isTaken([element[0], element[1] + 1])
      )
    ) {
      freeze();
      return;
    }

    undraw();
    current.forEach((element, index) => {
      current[index] = [element[0], element[1] + 1];
    });
    draw();
  }

  if (direction === "left") {
    if (
      !current.some(
        (element) => element[0] - 1 < 0 || isTaken([element[0] - 1, element[1]])
      )
    ) {
      undraw();
      current.forEach((element, index) => {
        current[index] = [element[0] - 1, element[1]];
      });
      draw();
    }
  }
  if (direction === "right") {
    if (
      !current.some(
        (element) => element[0] + 1 > 9 || isTaken([element[0] + 1, element[1]])
      )
    ) {
      undraw();
      current.forEach((element, index) => {
        current[index] = [element[0] + 1, element[1]];
      });
      draw();
    }
  }
}

export function draw() {
  current.forEach((element) => {
    const x = element[0];
    const y = element[1];

    const cel = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
    if (cel) {
      cel.style.backgroundColor = color;
    }
  });
}

export function undraw() {
  current.forEach((element) => {
    const x = element[0];
    const y = element[1];

    const cel = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
    if (cel) {
      cel.style.backgroundColor = "";
    }
  });
}

export function freeze() {
  current.forEach((element) => {
    const x = element[0];
    const y = element[1];

    if (y > 19) return;

    const cel = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
    if (cel) {
      cel.classList.add("taken");
    }
  });

  spawnNewTetro();
}

// ✅ **Fix `isTaken` to check only frozen (taken) blocks**
function isTaken(element) {
  const x = element[0];
  const y = element[1];

  const cel = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
  return cel && cel.classList.contains("taken");
}

let gameOver = false; // Track if game is over

function spawnNewTetro() {
  if (gameOver) return; // Prevent multiple calls

  let random = Math.floor(Math.random() * shapes.length);
  let newShape = shapes[random].map((block) => [
    block[0] + startX,
    block[1] + startY,
  ]);
  let newColor = colors[random];

  // Check if the new shape overlaps with existing frozen blocks
  if (newShape.some((element) => isTaken(element))) {
    if (!gameOver) {
      gameOver = true;
      lives--;

      document.querySelector(".live-count").textContent = lives;

      if (lives == 0) {
        console.log("Game Over");
        cancelAnimationFrame(animationFrameId);
        return;
      } else {
        restartGame();
      }
    }
  }

  current = newShape;
  color = newColor;
  draw();
}

export function restartGame() {
  // Clear the game board
  document.querySelectorAll(".cell").forEach((cell) => {
    cell.style.backgroundColor = "";
    cell.classList.remove("taken");
  });

  // Reset game state
  gameOver = false;
  setDropCounter(0);

  // Spawn a new tetromino
  spawnNewTetro();

  // Restart animation frame
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
  setDropCounter(performance.now());
  update();
}

let currentRotation = 0;

export function rotate() {}
document.addEventListener("keydown", (e) => {
  if (e.key == "ArrowLeft") {
    move("left");
  } else if (e.key == "ArrowDown") {
    move("down");
  } else if (e.key == "ArrowRight") {
    move("right");
  } else if (e.key == "ArrowUp") {
    rotate();
  } else if (e.key == "r") {
    lives = 3;
    document.querySelector(".live-count").textContent = lives;

    restartGame();
  } else if (e.key == "p") {
    pause();
  } else if (e.key == "c") {
    continueGame();
  }
});

export function pause() {
  cancelAnimationFrame(animationFrameId);
}

export function continueGame() {
  update()
}
