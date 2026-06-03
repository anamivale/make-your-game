package handler

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"sort"
	"strconv"
	"strings"
)

type Score struct {
	Name  string `json:"name"`
	Rank  int    `json:"rank"`
	Score int    `json:"score"`
	Time  string `json:"time"`
}

type ScoreResponse struct {
	Position   int    `json:"position"`
	Percentile string `json:"percentile"`
	Message    string `json:"message"`
}

type PaginatedScores struct {
	Scores      []Score `json:"scores"`
	CurrentPage int     `json:"currentPage"`
	TotalPages  int     `json:"totalPages"`
	TotalScores int     `json:"totalScores"`
}

const (
	dataFile      = "/tmp/scores.json"
	scoresPerPage = 5
)

func loadScores() ([]Score, error) {
	file, err := os.Open(dataFile)
	if err != nil {
		if os.IsNotExist(err) {
			return []Score{}, nil
		}
		return nil, err
	}
	defer file.Close()
	data, err := io.ReadAll(file)
	if err != nil {
		return nil, err
	}
	if len(data) == 0 {
		return []Score{}, nil
	}
	var scores []Score
	return scores, json.Unmarshal(data, &scores)
}

func saveScores(scores []Score) error {
	data, err := json.Marshal(scores)
	if err != nil {
		return err
	}
	return os.WriteFile(dataFile, data, 0644)
}

func sortScores(scores []Score) []Score {
	sort.Slice(scores, func(i, j int) bool {
		return scores[i].Score > scores[j].Score
	})
	for i := range scores {
		scores[i].Rank = i + 1
	}
	return scores
}

func calculatePercentile(position, total int) string {
	if total <= 1 {
		return "100%"
	}
	percentile := float64(total-position+1) / float64(total) * 100
	return fmt.Sprintf("%.0f%%", percentile)
}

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

func enableCORS(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
}

// Handler is the Vercel serverless entry point.
func Handler(w http.ResponseWriter, r *http.Request) {
	enableCORS(w)

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	scores, err := loadScores()
	if err != nil {
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}
	scores = sortScores(scores)

	switch r.Method {
	case "GET":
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

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(PaginatedScores{
			Scores:      pageScores,
			CurrentPage: page,
			TotalPages:  totalPages,
			TotalScores: totalScores,
		})

	case "POST":
		var newScore Score
		if err := json.NewDecoder(r.Body).Decode(&newScore); err != nil {
			http.Error(w, "Invalid JSON", http.StatusBadRequest)
			return
		}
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

		scores = append(scores, newScore)
		scores = sortScores(scores)

		position := 1
		for i, s := range scores {
			if s.Name == newScore.Name && s.Score == newScore.Score && s.Time == newScore.Time {
				position = i + 1
				break
			}
		}

		if err := saveScores(scores); err != nil {
			http.Error(w, "Internal server error", http.StatusInternalServerError)
			return
		}

		percentile := calculatePercentile(position, len(scores))
		message := fmt.Sprintf("Congrats %s, you are in the top %s, on the %s position.",
			newScore.Name, percentile, getOrdinal(position))

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(ScoreResponse{
			Position:   position,
			Percentile: percentile,
			Message:    message,
		})

	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}
