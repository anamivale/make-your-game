import { BOARD_HEIGHT, BOARD_WIDTH } from "./variables.js"

export let  shapes = []

export function createShapes() {
let l = [
    [0,0],
    [0,1],
    [0,2],
    [1,2]
]

let j = [
    [1,0],
    [1,1],
    [1,2],
    [0,2]
]

let z = [
    [0,0],
    [1,0],
    [1,1],
    [2,1]
]

let s = [
    [1,0],
    [2,0],
    [0,1],
    [1,1]
]

let square = [
    [0,0],
    [1,0],
    [0,1],
    [1,1]
]

let T = [
    [0,0],
    [1,0],
    [1,1],
    [2,0]
]

let I = [
    [0,0],
    [0,1],
    [0,2],
    [0,3]
]


shapes = [
    l,j,s,z,T,square,I
]

}


export function createBoard() {
    let board = document.getElementById("tetris-board");
    let nextPieceGrid = document.getElementById("tetris-next");
    nextPieceGrid.innerHTML = "";
    board.innerHTML = "";
  
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.x = x;
        cell.dataset.y = y;
        board.appendChild(cell);
      }
    }
  
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const cell = document.createElement("div");
        cell.className = "preview-cell";
        nextPieceGrid.appendChild(cell);
      }
    }
  }
  
  export function createEmptyBoard() {
    return Array(BOARD_HEIGHT)
      .fill()
      .map(() => Array(BOARD_WIDTH).fill(0));
  }
  
