import { CELL_SIZE, COLORS, COLS, ROWS, SHAPES, gameState } from "./globalVariables.js";
import { nextPieceContainer, gameContainer } from "./main.js";

// Create an empty grid
export function createEmptyGrid() {
    return Array(ROWS)
      .fill()
      .map(() => Array(COLS).fill(0));
  }

  // Create a new random tetromino
  export function createPiece() {
    const typeId = Math.floor(Math.random() * 7) + 1;
    const shape = SHAPES[typeId];
    const piece = {
      typeId,
      shape,
      x: Math.floor((COLS - shape[0].length) / 2),
      y: 0,
    };
    return piece;
  }

  
 export  function render() {
    // Clear previous active cells
    gameState.activeCells.forEach((cell) => {
      cell.remove();
    });
    gameState.activeCells.clear();
  
    // Render grid pieces
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const value = gameState.grid[y][x];
        if (value !== 0) {
          renderCell(x, y, value);
        }
      }
    }
  
    // Render active piece
    if (gameState.piece) {
      const piece = gameState.piece;
      const shape = piece.shape;
  
      for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
          if (shape[y][x] !== 0) {
            const gridX = piece.x + x;
            const gridY = piece.y + y;
  
            if (gridY >= 0) {
              renderCell(gridX, gridY, piece.typeId);
            }
          }
        }
      }
    }
  }
  
  // Render a single cell
    function renderCell(x, y, typeId) {
    const key = `${x},${y}`;
  
    if (!gameState.activeCells.has(key)) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.style.width = `${CELL_SIZE - 2}px`;
      cell.style.height = `${CELL_SIZE - 2}px`;
      cell.style.backgroundColor = COLORS[typeId];
      cell.style.left = `${x * CELL_SIZE}px`;
      cell.style.top = `${y * CELL_SIZE}px`;
  
      gameContainer.appendChild(cell);
      gameState.activeCells.set(key, cell);
    }
  }
  
  // Render next piece preview
  export  function renderNextPiece() {
    // Clear container
    while (nextPieceContainer.firstChild) {
      nextPieceContainer.removeChild(nextPieceContainer.firstChild);
    }
  
    const piece = gameState.nextPiece;
    const shape = piece.shape;
    const cellSize = CELL_SIZE / 1.5; // Smaller cells for the next piece preview
  
    // Calculate the center position for the next piece
    const containerWidth = nextPieceContainer.clientWidth;
    const containerHeight = nextPieceContainer.clientHeight;
    const pieceWidth = shape[0].length * cellSize;
    const pieceHeight = shape.length * cellSize;
    const offsetX = (containerWidth - pieceWidth) / 2; // Center horizontally
    const offsetY = (containerHeight - pieceHeight) / 2; // Center vertically
  
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (shape[y][x] !== 0) {
          const cell = document.createElement("div");
          cell.className = "cell";
          cell.style.width = `${cellSize - 2}px`;
          cell.style.height = `${cellSize - 2}px`;
          cell.style.backgroundColor = COLORS[piece.typeId];
          cell.style.left = `${x * cellSize + offsetX}px`; // Position relative to the container
          cell.style.top = `${y * cellSize + offsetY}px`; // Position relative to the container
          cell.style.position = "absolute"; // Ensure cells are positioned absolutely within the container
  
          nextPieceContainer.appendChild(cell);
        }
      }
    }
  }