// System Generator — настольная версия (Windows).
//
// Игра (папка web/) встроена в exe и раздаётся встроенным сервером только для
// 127.0.0.1, а показывается в окне Microsoft Edge WebView2. Если WebView2 не
// установлен, программа предлагает скачать его или открыть игру в браузере.
package main

import (
	"os"
	"path/filepath"
)

// Version задаётся при сборке: -ldflags "-X main.Version=2.0.0".
var Version = "2.0.0"

const (
	appTitle  = "miron1126 TechVerse"
	appID     = "miron1126.SystemGenerator"
	className = "miron1126.SystemGenerator.Window"
	fixedPort = 41126 // постоянный порт = постоянное хранилище браузера
	iconID    = 1
)

// dataDir — папка с сохранением и профилем WebView2. Портативный режим: если
// рядом с exe есть папка «SystemGeneratorData», всё хранится в ней.
func dataDir() string {
	if exe, err := os.Executable(); err == nil {
		p := filepath.Join(filepath.Dir(exe), "SystemGeneratorData")
		if st, err := os.Stat(p); err == nil && st.IsDir() {
			return p
		}
	}
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		if d, err := os.UserConfigDir(); err == nil {
			base = d
		} else {
			base = os.TempDir()
		}
	}
	return filepath.Join(base, "SystemGenerator")
}
