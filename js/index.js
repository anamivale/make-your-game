import { draw } from "./move.js";
import { shapes } from "./shapes.js";
import { board, colors, variables } from "./variables.js";

export function creatBoard() {
  let width = 10;
  let height = 20;

  for (let i = 0; i < height; i++) {
    for (let j = 0; j < width; j++) {
      let cel = document.createElement("div");
      cel.dataset.x = j;
      cel.dataset.y = i;
      cel.classList.add("cell");
      board.appendChild(cel);
    }
  }
}

export function initGame() {
  variables.nextRandomShape = Math.floor(Math.random() * shapes.length);
  // Start with an initial current shape
  variables.random = Math.floor(Math.random() * shapes.length);
  variables.current = shapes[variables.random].map((block) => [
    block[0] + 4,
    block[1] + 0,
  ]);
  variables.color = colors[variables.random];
  draw();
  drawNextShape();
}

export function drawNextShape() {
  // Clear the previous next shape preview
  const previewContainer = document.querySelector(".nextshape");
  if (!previewContainer) {
    console.error("Next piece preview container not found!");
    return;
  }

  previewContainer.innerHTML = "";

  // Create a small grid for the preview
  const previewSize = 4;
  for (let y = 0; y < previewSize; y++) {
    for (let x = 0; x < previewSize; x++) {
      const cell = document.createElement("div");
      cell.classList.add("preview-cell");
      cell.dataset.previewX = x;
      cell.dataset.previewY = y;
      previewContainer.appendChild(cell);
    }
  }

  // Get the next shape
  const nextShape = shapes[variables.nextRandomShape];
  const nextColor = colors[variables.nextRandomShape];

  // Calculate offsets to center the shape in the preview
  let minX = Math.min(...nextShape.map((block) => block[0]));
  let maxX = Math.max(...nextShape.map((block) => block[0]));
  let minY = Math.min(...nextShape.map((block) => block[1]));
  let maxY = Math.max(...nextShape.map((block) => block[1]));

  // Center the shape in the preview area
  const offsetX = Math.floor((previewSize - (maxX - minX + 1)) / 2) - minX;
  const offsetY = Math.floor((previewSize - (maxY - minY + 1)) / 2) - minY;

  // Draw each block of the next shape
  nextShape.forEach((block) => {
    const x = block[0] + offsetX;
    const y = block[1] + offsetY;
    const cell = document.querySelector(
      `.preview-cell[data-preview-x="${x}"][data-preview-y="${y}"]`
    );
    if (cell) {
      cell.style.backgroundColor = nextColor;
    }
  });
}
