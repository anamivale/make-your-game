import { drawNextShape } from "./index.js";
import { animationFrameId, update } from "./main.js";
import { shapes } from "./shapes.js";
import { colors, startX, startY, variables } from "./variables.js";

let lives = 3;

document.querySelector(".live-count").textContent = lives;

variables.current = shapes[variables.random].map((block) => [
  block[0] + startX,
  block[1] + startY,
]);
variables.color = colors[variables.random];

export function move(direction) {
  if (!variables.move) return;
  if (direction === "down") {
    if (
      variables.current.some(
        (element) =>
          element[1] + 1 > 19 || isTaken([element[0], element[1] + 1])
      )
    ) {
      freeze();
      return;
    }

    undraw();
    variables.current.forEach((element, index) => {
      variables.current[index] = [element[0], element[1] + 1];
    });
    draw();
  }

  if (direction === "left") {
    if (
      !variables.current.some(
        (element) => element[0] - 1 < 0 || isTaken([element[0] - 1, element[1]])
      )
    ) {
      undraw();
      variables.current.forEach((element, index) => {
        variables.current[index] = [element[0] - 1, element[1]];
      });
      draw();
    }
  }
  if (direction === "right") {
    if (
      !variables.current.some(
        (element) => element[0] + 1 > 9 || isTaken([element[0] + 1, element[1]])
      )
    ) {
      undraw();
      variables.current.forEach((element, index) => {
        variables.current[index] = [element[0] + 1, element[1]];
      });
      draw();
      addScore(0);
    }
  }
}

export function draw() {
  variables.current.forEach((element) => {
    const x = element[0];
    const y = element[1];

    const cel = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
    if (cel) {
      cel.style.backgroundColor = variables.color;
    }
  });
}

export function undraw() {
  variables.current.forEach((element) => {
    const x = element[0];
    const y = element[1];

    const cel = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
    if (cel) {
      cel.style.backgroundColor = "";
    }
  });
}

export function freeze() {
  variables.current.forEach((element) => {
    const x = element[0];
    const y = element[1];

    if (y > 19) return;

    const cel = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
    if (cel) {
      cel.classList.add("taken");
    }
  });
  checkLines();
  spawnNewTetro();
}

function isTaken(element) {
  const x = element[0];
  const y = element[1];

  const cel = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
  return cel && cel.classList.contains("taken");
}

let gameOver = false; // Track if game is over

function spawnNewTetro() {
  if (gameOver) return; // Prevent multiple calls

  variables.random = variables.nextRandomShape;
  variables.current = shapes[variables.random].map((block) => [
    block[0] + startX,
    block[1] + startY,
  ]);
  variables.color = colors[variables.nextRandomShape];

  // Check if the new shape overlaps with existing frozen blocks
  if (variables.current.some((element) => isTaken(element))) {
    if (!gameOver) {
      gameOver = true;
      lives--;

      document.querySelector(".live-count").textContent = lives;

      if (lives == 0) {
        variables.paused = true;
        cancelAnimationFrame(animationFrameId);
        variables.startTime = null;
        variables.elapsedTime = 0;
        alert("Game Over! Press 'R' to restart.");
        return;
      } else {
        restartGame(false);
      }
    }
  }

  variables.nextRandomShape = Math.floor(Math.random() * shapes.length);
  draw();
  drawNextShape();
}

export function restartGame(resetTime = true) {
  // Clear the game board
  document.querySelectorAll(".cell").forEach((cell) => {
    cell.style.backgroundColor = "";
    cell.classList.remove("taken");
  });

  // Reset game state
  gameOver = false;
  variables.paused = false;

  if (resetTime || lives == 0) {
    variables.elapsedTime = 0;
    variables.startTime = performance.now();
    variables.lastTime = performance.now();
    document.querySelector(".time-diff").textContent = "00:00";
  }
  variables.nextRandomShape = Math.floor(Math.random() * shapes.length);

  // Generate a new current shape
  variables.random = Math.floor(Math.random() * shapes.length);
  variables.current = shapes[variables.random].map((block) => [
    block[0] + startX,
    block[1] + startY,
  ]);
  variables.color = colors[variables.random];

  // Draw current shape
  draw();

  // Update the next shape preview
  drawNextShape();

  // Restart animation frame
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
  update();
}

export function rotate() {
  if (!variables.move) return;

  // Save variables.current position in case rotation is invalid
  const originalPosition = variables.current.map((element) => [...element]);

  // Check if it's a square tetromino (2x2 shape)
  const isSquare = isSquareTetromino();

  // No need to rotate if it's a square
  if (isSquare) return;

  // Undraw variables.current piece
  undraw();

  // Calculate the actual center of the tetromino
  let sumX = 0,
    sumY = 0;
  variables.current.forEach((element) => {
    sumX += element[0];
    sumY += element[1];
  });

  // Find the geometric center (average position)
  const centerX = Math.round(sumX / variables.current.length);
  const centerY = Math.round(sumY / variables.current.length);

  // Rotate each block around the center (90 degrees clockwise)
  variables.current.forEach((element, index) => {
    // Translate to origin, rotate, translate back
    const x = element[0] - centerX;
    const y = element[1] - centerY;

    // Rotate 90 degrees clockwise: (x,y) -> (y,-x)
    variables.current[index] = [centerX + y, centerY - x];
  });

  // Check if rotation is valid (not colliding with walls or other pieces)
  if (
    variables.current.some(
      (element) =>
        element[0] < 0 ||
        element[0] > 9 ||
        element[1] > 19 ||
        element[1] < 0 ||
        isTaken(element)
    )
  ) {
    // If invalid, revert to original position
    variables.current = originalPosition;
  }

  // Draw piece in new position
  draw();
}

// Helper function to identify if the variables.current tetromino is a square
function isSquareTetromino() {
  // If we have 4 blocks (which all tetrominos do)
  if (variables.current.length !== 4) return false;

  // Find min and max x and y coordinates
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;

  variables.current.forEach((element) => {
    minX = Math.min(minX, element[0]);
    maxX = Math.max(maxX, element[0]);
    minY = Math.min(minY, element[1]);
    maxY = Math.max(maxY, element[1]);
  });

  // If width and height are both 1 (2x2 grid), it's a square
  return (
    maxX - minX === 1 && maxY - minY === 1 && variables.current.length === 4
  );
}
document.addEventListener("keydown", (e) => {
  if (e.key == "ArrowLeft") {
    move("left");
  } else if (e.key == "ArrowDown") {
    move("down");
  } else if (e.key == "ArrowRight") {
    move("right");
  } else if (e.key == "ArrowUp") {
    rotate();
  } else if (e.key == " ") {
    hardDrop(); // Call hardDrop() when Escape is pressed
  } else if (e.key == "r" || e.key == "R") {
    variables.paused = false;
    variables.startTime = performance.now();
    variables.elapsedTime = 0;
    lives = 3;
    document.querySelector(".live-count").textContent = lives;
    score = 0;
    scoreDisplay.textContent = score;

    restartGame(true);
  } else if (e.key == "p" || e.key == "P") {
    document.getElementById("gamePausedModal").style.display = "flex";
    pause();
  } else if (e.key == "c" || e.key == "C") {
    document.getElementById("gamePausedModal").style.display = "none";
    continueGame();
  }
});

export function pause() {
  if (!variables.paused) {
    variables.paused = true;
    variables.move = false;
    cancelAnimationFrame(animationFrameId);
  }
}

export function continueGame() {
  if (variables.paused) {
    variables.paused = false;
    variables.move = true;
    variables.lastTime = performance.now(); // Reset lastTime to avoid jump in elapsed time
    update();
  }
}
let score = 0;
const scoreDisplay = document.querySelector(".score-count");

export function addScore(linesCleared) {
  const points = [0, 10, 20, 30, 40];
  score += points[linesCleared];
  scoreDisplay.textContent = score;
}
export function checkLines() {
  let linesCleared = 0;
  for (let y = 19; y >= 0; y--) {
    let isLineFull = true;
    for (let x = 0; x < 10; x++) {
      const cel = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
      if (!cel || !cel.classList.contains("taken")) {
        isLineFull = false;
        break;
      }
    }
    if (isLineFull) {
      linesCleared++;
      // Clear the line
      for (let x = 0; x < 10; x++) {
        const cel = document.querySelector(
          `.cell[data-x="${x}"][data-y="${y}"]`
        );
        cel.style.backgroundColor = "";
        cel.classList.remove("taken");
      }
      // Move all lines above down
      for (let yy = y - 1; yy >= 0; yy--) {
        for (let x = 0; x < 10; x++) {
          const celAbove = document.querySelector(
            `.cell[data-x="${x}"][data-y="${yy}"]`
          );
          if (celAbove && celAbove.classList.contains("taken")) {
            const celBelow = document.querySelector(
              `.cell[data-x="${x}"][data-y="${yy + 1}"]`
            );
            celBelow.style.backgroundColor = celAbove.style.backgroundColor;
            celBelow.classList.add("taken");
            celAbove.style.backgroundColor = "";
            celAbove.classList.remove("taken");
          }
        }
      }
      y++;
    }
  }
  if (linesCleared > 0) {
    addScore(linesCleared);
  }
}
//  function to implement the hard drop feature
// export function hardDrop() {
//   if (!variables.move) return;
  
//   // Keep moving down until collision
//   let dropDistance = 0;
//   while (!variables.current.some(
//     (element) => 
//       element[1] + 1 > 19 || isTaken([element[0], element[1] + 1])
//   )) {
//     undraw();
//     variables.current.forEach((element, index) => {
//       variables.current[index] = [element[0], element[1] + 1];
//     });
//     dropDistance++;
//   }
  
//   draw();
//   // Add bonus points for hard drop (optional)
//   addScore(0);
  
//   // Freeze the piece immediately
//   freeze();
// }
export function hardDrop() {
  if (!variables.move) return;

  // Move the tetromino down as far as possible
  while (true) {
    if (
      variables.current.some(
        (element) =>
          element[1] + 1 > 19 || isTaken([element[0], element[1] + 1])
      )
    ) {
      break; // Stop if the tetromino can't move down further
    }

    undraw();
    variables.current.forEach((element, index) => {
      variables.current[index] = [element[0], element[1] + 1];
    });
    draw();
  }

  // Freeze the tetromino in its final position
  freeze();
}