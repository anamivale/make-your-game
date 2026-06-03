package main

import (
	"fmt"
	"log"
	"net/http"
	"os"

	handler "tetris-scoreboard"
)

func main() {
	http.HandleFunc("/api/scores", handler.Handler)
	http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprint(w, "OK")
	})

	port := "8080"
	if p := os.Getenv("PORT"); p != "" {
		port = p
	}
	log.Printf("Local server on http://localhost:%s", port)
	log.Fatal(http.ListenAndServe(":"+port, nil))
}
