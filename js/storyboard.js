import { gameState } from "./globalVariables.js";
import { gameOver } from "./main.js";

export function story() {
    gameState.paused = !gameState.paused;
    if (gameState.paused) {
        gameState.pauseStart = Date.now();
    }


    if (gameState.level == 2) {
        alert("You clear your first full lines. It feels good. Like sweeping dust from an old floor. You start to move faster. Blocks bump where they don’t belong. Mistakes pile up like noise.");
    } else if (gameState.level == 4) {
        alert("You feel the pattern. Drops, slides, turns — it’s like drumming on a clean table. One gap too high becomes a mountain. Can you dig your way out?");
    } else if (gameState.level == 6) {
        alert("You start to think ahead. You leave space for that long piece. You build to clear 4 lines. A wrong move. A rushed rotate. And now it’s uphill again.");
    } else if (gameState.level == 8) {
        alert("You don’t see the blocks. You feel them. Drop, slide, spin, land, clear.Blocks come fast. Too fast. Every clear is a win, but the top creeps closer. ");
    } else if (gameState.level == 10) {
        alert("You reset. A new game. Same rules. Different outcome. This is the way of the grid.");
        gameOver()

    }



    gameState.paused = !gameState.paused;
    if (gameState.pauseStart) {
        gameState.totalPausedTime += Date.now() - gameState.pauseStart;
        gameState.pauseStart = null
    }


}

export function showFailureStory() {
    const level = gameState.level;

    let message = "";

    switch (level) {
        case 2:
            message = `The stack reached the top. The pattern broke.`;
            break;
        case 4:
            message = `No room left. Time to rebuild.`;
            break;
        case 6:
            message = `A single gap ended the run. Happens to the best.`;
            break;
        case 8:
            message = `You played well. Try again — one block at a time.`;
            break;
        default:
            message = `⚠️ You lost control of the construct. But failure is data. Use it. Try again.`;
            break;
    }

    alert(message);
}
