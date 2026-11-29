//go:build !windows

// Установщик работает только в Windows.
package main

import "fmt"

func main() {
	fmt.Println("Установщик miron1126 TechVerse работает только в Windows.")
}
