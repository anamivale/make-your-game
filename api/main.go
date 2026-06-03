package main

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"sort"
	"strconv"
	"strings"
)

// Score represents a player's game score
type Score struct {
	Name  string `json:"name"`
	Rank  int    `json:"rank"`
	Score int    `json:"score"`
	Time  string `json:"time"`
}

// ScoreResponse represents the response structure for score submission
type ScoreResponse struct {
	Position   int    `json:"position"`
	Percentile string `json:"percentile"`
	Message    string `json:"message"`
}

// PaginatedScores represents paginated scoreboard data
type PaginatedScores struct {
	Scores      []Score `json:"scores"`
	CurrentPage int     `json:"currentPage"`
	TotalPages  int     `json:"totalPages"`
	TotalScores int     `json:"totalScores"`
}

const (
	dataFile      = "scores.json"
	scoresPerPage = 5
)

var scores []Score

// loadScores loads scores from JSON file
func loadScores() error {
	file, err := os.Open(dataFile)
	if err != nil {
		if os.IsNotExist(err) {
			scores = []Score{}
			return nil
		}
		return err
	}
	defer file.Close()

	data, err := io.ReadAll(file)
	if err != nil {
		return err
	}

	if len(data) == 0 {
		scores = []Score{}
		return nil
	}

	return json.Unmarshal(data, &scores)
}

// saveScores saves scores to JSON file
func saveScores() error {
	data, err := json.Marshal(scores)
	if err != nil {
		return err
	}

	return os.WriteFile(dataFile, data, 0644)
}

// sortScores sorts scores in descending order and updates ranks
func sortScores() {
	sort.Slice(scores, func(i, j int) bool {
		return scores[i].Score > scores[j].Score
	})

	// Update ranks
	for i := range scores {
		scores[i].Rank = i + 1
	}
}

// calculatePercentile calculates the percentile for a given position
func calculatePercentile(position, total int) string {
	if total <= 1 {
		return "100%"
	}

	percentile := float64(total-position+1) / float64(total) * 100
	return fmt.Sprintf("%.0f%%", percentile)
}

// enableCORS adds CORS headers to allow frontend requests
func enableCORS(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
}

// Handler is the Vercel serverless entry point.
func Handler(w http.ResponseWriter, r *http.Request) {
	handleScores(w, r)
}

// handleScores handles both GET and POST requests for scores
func handleScores(w http.ResponseWriter, r *http.Request) {
	enableCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	switch r.Method {
	case "GET":
		handleGetScores(w, r)
	case "POST":
		handlePostScore(w, r)
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

// handleGetScores handles GET requests to retrieve paginated scores
func handleGetScores(w http.ResponseWriter, r *http.Request) {
	page := 1
	if pageStr := r.URL.Query().Get("page"); pageStr != "" {
		if p, err := strconv.Atoi(pageStr); err == nil && p > 0 {
			page = p
		}
	}

	totalScores := len(scores)
	totalPages := (totalScores + scoresPerPage - 1) / scoresPerPage
	if totalPages == 0 {
		totalPages = 1
	}

	if page > totalPages {
		page = totalPages
	}

	startIdx := (page - 1) * scoresPerPage
	endIdx := startIdx + scoresPerPage
	if endIdx > totalScores {
		endIdx = totalScores
	}

	var pageScores []Score
	if startIdx < totalScores {
		pageScores = scores[startIdx:endIdx]
	} else {
		pageScores = []Score{}
	}

	response := PaginatedScores{
		Scores:      pageScores,
		CurrentPage: page,
		TotalPages:  totalPages,
		TotalScores: totalScores,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

// handlePostScore handles POST requests to submit new scores
func handlePostScore(w http.ResponseWriter, r *http.Request) {
	var newScore Score
	if err := json.NewDecoder(r.Body).Decode(&newScore); err != nil {
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	// Validate required fields
	if strings.TrimSpace(newScore.Name) == "" {
		http.Error(w, "Name is required", http.StatusBadRequest)
		return
	}

	if newScore.Score < 0 {
		http.Error(w, "Score must be non-negative", http.StatusBadRequest)
		return
	}

	if strings.TrimSpace(newScore.Time) == "" {
		http.Error(w, "Time is required", http.StatusBadRequest)
		return
	}

	// Add the new score
	scores = append(scores, newScore)
	sortScores()

	// Find the position of the new score
	position := 1
	for i, score := range scores {
		if score.Name == newScore.Name && score.Score == newScore.Score && score.Time == newScore.Time {
			position = i + 1
			break
		}
	}

	// Save to file
	if err := saveScores(); err != nil {
		log.Printf("Error saving scores: %v", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	// Calculate percentile
	percentile := calculatePercentile(position, len(scores))

	// Create response message
	message := fmt.Sprintf("Congrats %s, you are in the top %s, on the %s position.",
		newScore.Name, percentile, getOrdinal(position))

	response := ScoreResponse{
		Position:   position,
		Percentile: percentile,
		Message:    message,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

// getOrdinal returns the ordinal representation of a number (1st, 2nd, 3rd, etc.)
func getOrdinal(n int) string {
	suffix := "th"
	switch n % 10 {
	case 1:
		if n%100 != 11 {
			suffix = "st"
		}
	case 2:
		if n%100 != 12 {
			suffix = "nd"
		}
	case 3:
		if n%100 != 13 {
			suffix = "rd"
		}
	}
	return fmt.Sprintf("%d%s", n, suffix)
}

func main() {
	// Load existing scores
	if err := loadScores(); err != nil {
		log.Printf("Error loading scores: %v", err)
	} else {
		sortScores() // Ensure scores are sorted on startup
		log.Printf("Loaded %d scores", len(scores))
	}

	// Set up routes
	http.HandleFunc("/api/scores", handleScores)

	// Health check endpoint
	http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		enableCORS(w)
		w.WriteHeader(http.StatusOK)
		fmt.Fprintf(w, "OK")
	})

	port := "8080"
	if envPort := os.Getenv("PORT"); envPort != "" {
		port = envPort
	}

	log.Printf("Server starting on port %s", port)
	log.Printf("Endpoints:")
	log.Printf("  GET  /api/scores?page=1 - Get paginated scores")
	log.Printf("  POST /api/scores        - Submit new score")
	log.Printf("  GET  /health           - Health check")

	if err := http.ListenAndServe(":"+port, nil); err != nil {
		log.Fatal("Server failed to start:", err)
	}
}
