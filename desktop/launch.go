package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
)

// launchOpts — настройки запуска из C#-лаунчера (launcher.json в папке
// сохранений) и аргументов командной строки. Аргументы важнее файла.
type launchOpts struct {
	Fullscreen bool   `json:"fullscreen,omitempty"`
	Quality    string `json:"quality,omitempty"` // low | mid | high
	Live       string `json:"live,omitempty"`    // off | aurora | nebula | waves | grid | plasma
	FX         string `json:"fx,omitempty"`      // full | low | off
	Launcher   bool   `json:"launcher,omitempty"`
}

var allowed = map[string][]string{
	"quality": {"low", "mid", "high"},
	"live":    {"off", "aurora", "nebula", "waves", "grid", "plasma"},
	"fx":      {"full", "low", "off"},
}

func pick(kind, v string) string {
	v = strings.ToLower(strings.TrimSpace(v))
	for _, a := range allowed[kind] {
		if a == v {
			return v
		}
	}
	return ""
}

func readLaunchOpts(dir string, args []string) launchOpts {
	var o launchOpts
	if b, err := os.ReadFile(filepath.Join(dir, "launcher.json")); err == nil {
		_ = json.Unmarshal(b, &o)
	}
	o.Quality, o.Live, o.FX = pick("quality", o.Quality), pick("live", o.Live), pick("fx", o.FX)
	for _, a := range args {
		k, v, _ := strings.Cut(strings.TrimLeft(a, "-"), "=")
		switch strings.ToLower(k) {
		case "fullscreen":
			o.Fullscreen = v == "" || v == "1" || v == "true"
		case "windowed":
			o.Fullscreen = false
		case "quality", "live", "fx":
			if p := pick(k, v); p != "" {
				switch k {
				case "quality":
					o.Quality = p
				case "live":
					o.Live = p
				default:
					o.FX = p
				}
			}
		case "launcher":
			o.Launcher = true
		}
	}
	return o
}
