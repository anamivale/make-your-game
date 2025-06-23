# Tetris Game with Scoreboard

This project implements a Tetris game with a complete scoreboard system using a Go API backend.

## Features

- **Complete Tetris Game**: Fully functional Tetris game with scoring, levels, and lives
- **Scoreboard System**: Save and display high scores with player names
- **Go API Service**: RESTful API for score management using only standard Go packages
- **Pagination**: Scoreboard displays 5 scores per page with navigation
- **Percentile Calculation**: Shows player's position and percentile ranking
- **Real-time Updates**: Scores are saved and retrieved in real-time

## Architecture

### Frontend (JavaScript/HTML/CSS)
- `index.html` - Main game interface with modals for name input and scoreboard
- `js/main.js` - Core game logic and mechanics
- `js/scoreboard.js` - Scoreboard UI and API integration
- `js/globalVariables.js` - Game state and configuration
- `js/createElements.js` - Game rendering functions
- `js/updateUi.js` - UI update functions
- `js/storyboard.js` - Game narrative elements
- `style.css` - Complete styling including modal designs

### Backend (Go API)
- `api/main.go` - HTTP server with POST/GET endpoints for scores
- `api/go.mod` - Go module definition (uses only standard packages)
- `api/scores.json` - JSON file for persistent score storage

## API Endpoints

### GET /api/scores?page=1
Retrieves paginated scores in descending order.

**Response:**
```json
{
  "scores": [
    {
      "name": "Player1",
      "rank": 1,
      "score": 15000,
      "time": "05:30"
    }
  ],
  "currentPage": 1,
  "totalPages": 3,
  "totalScores": 12
}
```

### POST /api/scores
Submits a new score.

**Request:**
```json
{
  "name": "PlayerName",
  "score": 1500,
  "time": "03:45"
}
```

**Response:**
```json
{
  "position": 3,
  "percentile": "75%",
  "message": "Congrats PlayerName, you are in the top 75%, on the 3rd position."
}
```

### GET /health
Health check endpoint.

## How to Run

### 1. Start the Go API Server
```bash
cd api
go run main.go
```
The server will start on port 8080 and display available endpoints.

### 2. Start the Frontend Server
```bash
# From the project root directory
python3 -m http.server 3000
```

### 3. Open the Game
Navigate to `http://localhost:3000` in your web browser.

## Game Flow

1. **Play the Game**: Use arrow keys to control pieces, space for hard drop, P to pause
2. **Game Over**: When the game ends, a modal appears requesting your name
3. **Submit Score**: Enter your name and submit your score to the leaderboard
4. **View Scoreboard**: See your position, percentile, and the top scores
5. **Pagination**: Navigate through multiple pages of scores
6. **New Game**: Start a new game directly from the scoreboard

## Scoreboard Features

- **Top 5 Display**: Shows 5 highest scores per page
- **Ranking**: Displays position (1st, 2nd, 3rd, etc.)
- **Player Highlighting**: Current player's score is highlighted in green
- **Percentile Calculation**: Shows what percentage of players you outperformed
- **Time Tracking**: Displays game duration in MM:SS format
- **Pagination**: Navigate through all scores with previous/next buttons

## Technical Details

- **Performance**: Optimized rendering and efficient game loop
- **CORS Support**: API includes CORS headers for cross-origin requests
- **Data Persistence**: Scores are saved to JSON file and persist between server restarts
- **Error Handling**: Comprehensive error handling for API failures
- **Validation**: Input validation for player names and scores
- **Responsive Design**: Clean, responsive UI that works on different screen sizes

## Testing the API

You can test the API endpoints directly:

```bash
# Get scores
curl -X GET http://localhost:8080/api/scores

# Submit a score
curl -X POST http://localhost:8080/api/scores \
  -H "Content-Type: application/json" \
  -d '{"name":"TestPlayer","score":1500,"time":"05:30"}'

# Get specific page
curl -X GET "http://localhost:8080/api/scores?page=2"
```

## Dependencies

- **Go**: Uses only standard Go packages (no external dependencies)
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Server**: Any HTTP server for serving static files (Python's http.server used in example)

The implementation follows the project requirements by using only standard Go packages and providing a complete scoreboard system with pagination, percentile calculation, and persistent storage.
