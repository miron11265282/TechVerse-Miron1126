//go:build !windows

package main

import (
	"fmt"
	"os"
	"os/signal"
	"path/filepath"
)

// На Linux/macOS программа работает как локальный сервер для отладки:
// go run . → открыть показанный адрес в браузере.
func main() {
	dir := dataDir()
	if len(os.Args) > 1 {
		dir = os.Args[1]
	}
	store := &saveStore{path: filepath.Join(dir, "save.json")}
	srv, err := startServer(store)
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	srv.mode = "browser"
	fmt.Println(srv.url())
	c := make(chan os.Signal, 1)
	signal.Notify(c, os.Interrupt)
	<-c
}
