// Scoreboard and API integration functionality
import { gameState } from "./globalVariables.js";

const API_BASE_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:8080/api'
    : '/api';

// DOM Elements
const nameInputModal = document.getElementById('name-input-modal');
const scoreboardModal = document.getElementById('scoreboard-modal');
const nameForm = document.getElementById('name-form');
const playerNameInput = document.getElementById('player-name');
const skipScoreButton = document.getElementById('skip-score');
const scoreMessage = document.getElementById('score-message');
const scoresList = document.getElementById('scores-list');
const pageInfo = document.getElementById('page-info');
const prevPageButton = document.getElementById('prev-page');
const nextPageButton = document.getElementById('next-page');
const closeScoreboardButton = document.getElementById('close-scoreboard');
const newGameFromScoreboardButton = document.getElementById('new-game-from-scoreboard');

// State
let currentPage = 1;
let totalPages = 1;
let currentPlayerScore = null;

// API Functions
async function submitScore(name, score, time) {
    try {
        const response = await fetch(`${API_BASE_URL}/scores`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: name.trim(),
                score: score,
                time: time
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error submitting score:', error);
        throw error;
    }
}

async function getScores(page = 1) {
    try {
        const response = await fetch(`${API_BASE_URL}/scores?page=${page}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching scores:', error);
        throw error;
    }
}

// UI Functions
function showNameInput() {
    nameInputModal.style.visibility = 'visible';
    playerNameInput.focus();
}

function hideNameInput() {
    nameInputModal.style.visibility = 'hidden';
    playerNameInput.value = '';
}

function showScoreboard() {
    scoreboardModal.style.visibility = 'visible';
    loadScoreboard(currentPage);
}

function hideScoreboard() {
    scoreboardModal.style.visibility = 'hidden';
    currentPage = 1;
    currentPlayerScore = null;
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function getOrdinal(n) {
    const suffix = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (suffix[(v - 20) % 10] || suffix[v] || suffix[0]);
}

async function loadScoreboard(page = 1) {
    try {
        const data = await getScores(page);
        
        currentPage = data.currentPage;
        totalPages = data.totalPages;
        
        // Update page info
        pageInfo.textContent = `Page ${currentPage}/${totalPages}`;
        
        // Update pagination buttons
        prevPageButton.disabled = currentPage <= 1;
        nextPageButton.disabled = currentPage >= totalPages;
        
        // Clear existing scores
        scoresList.innerHTML = '';
        
        // Populate scores
        data.scores.forEach(score => {
            const scoreRow = document.createElement('div');
            scoreRow.className = 'score-row';
            
            // Highlight current player's score if it exists
            if (currentPlayerScore && 
                score.name === currentPlayerScore.name && 
                score.score === currentPlayerScore.score && 
                score.time === currentPlayerScore.time) {
                scoreRow.classList.add('current-player');
            }
            
            scoreRow.innerHTML = `
                <span>${getOrdinal(score.rank)}</span>
                <span>${score.name}</span>
                <span>${score.score.toLocaleString()}</span>
                <span>${score.time}</span>
            `;
            
            scoresList.appendChild(scoreRow);
        });
        
        // If no scores, show empty message
        if (data.scores.length === 0) {
            scoresList.innerHTML = '<div class="score-row"><span colspan="4">No scores yet. Be the first!</span></div>';
        }
        
    } catch (error) {
        console.error('Error loading scoreboard:', error);
        scoresList.innerHTML = '<div class="score-row"><span colspan="4">Error loading scores. Please try again.</span></div>';
    }
}

// Event Handlers
nameForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = playerNameInput.value.trim();
    if (!name) {
        alert('Please enter your name');
        return;
    }
    
    if (name.length > 20) {
        alert('Name must be 20 characters or less');
        return;
    }
    
    try {
        // Get current game data
        const score = gameState.score;
        const time = formatTime(gameState.currentTime);
        
        // Submit score
        const result = await submitScore(name, score, time);
        
        // Store current player score for highlighting
        currentPlayerScore = {
            name: name,
            score: score,
            time: time
        };
        
        // Show success message
        scoreMessage.textContent = result.message;
        scoreMessage.style.display = 'block';
        
        hideNameInput();
        showScoreboard();
        
    } catch (error) {
        alert('Failed to submit score. Please try again.');
        console.error('Score submission error:', error);
    }
});

skipScoreButton.addEventListener('click', () => {
    hideNameInput();
    showScoreboard();
});

prevPageButton.addEventListener('click', () => {
    if (currentPage > 1) {
        loadScoreboard(currentPage - 1);
    }
});

nextPageButton.addEventListener('click', () => {
    if (currentPage < totalPages) {
        loadScoreboard(currentPage + 1);
    }
});

closeScoreboardButton.addEventListener('click', hideScoreboard);

newGameFromScoreboardButton.addEventListener('click', () => {
    hideScoreboard();
    // Trigger a custom event that main.js can listen to
    window.dispatchEvent(new CustomEvent('newGameRequested'));
});

// Export functions for use in other modules
export {
    showNameInput,
    hideNameInput,
    showScoreboard,
    hideScoreboard,
    loadScoreboard,
    formatTime
};
