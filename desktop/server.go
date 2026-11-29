package main

import (
	"bytes"
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"net"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

// web/ is a copy of the game made by the build script (tools/build_exe.sh).
//
//go:embed all:web
var webFS embed.FS

var mimeTypes = map[string]string{
	".html":        "text/html; charset=utf-8",
	".js":          "text/javascript; charset=utf-8",
	".css":         "text/css; charset=utf-8",
	".svg":         "image/svg+xml",
	".png":         "image/png",
	".ico":         "image/x-icon",
	".json":        "application/json",
	".webmanifest": "application/manifest+json",
	".txt":         "text/plain; charset=utf-8",
	".woff2":       "font/woff2",
	".jpg":         "image/jpeg",
	".jpeg":        "image/jpeg",
	".mp3":         "audio/mpeg",
}

// saveStore keeps a file copy of the game save next to the WebView2 profile,
// so progress survives even if the browser storage is lost.
type saveStore struct {
	mu         sync.Mutex
	path       string
	lastBackup time.Time
}

func (s *saveStore) read() string {
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, p := range []string{s.path, s.backupPath()} {
		if b, err := os.ReadFile(p); err == nil && json.Valid(b) {
			return string(b)
		}
	}
	return ""
}

func (s *saveStore) backupPath() string { return strings.TrimSuffix(s.path, ".json") + ".backup.json" }

func (s *saveStore) write(data string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if data == "" { // сброс прогресса
		_ = os.Remove(s.path)
		_ = os.Remove(s.backupPath())
		return nil
	}
	if !json.Valid([]byte(data)) {
		return errors.New("invalid save data")
	}
	if err := os.MkdirAll(filepath.Dir(s.path), 0o755); err != nil {
		return err
	}
	if time.Since(s.lastBackup) > 10*time.Minute {
		if b, err := os.ReadFile(s.path); err == nil && json.Valid(b) {
			_ = os.WriteFile(s.backupPath(), b, 0o644)
		}
		s.lastBackup = time.Now()
	}
	tmp := s.path + ".tmp"
	if err := os.WriteFile(tmp, []byte(data), 0o644); err != nil {
		return err
	}
	return os.Rename(tmp, s.path)
}

type server struct {
	ln       net.Listener
	port     int
	mode     string // "webview" or "browser"
	runtime  string
	store    *saveStore
	files    fs.FS
	lastPing atomic.Int64
	launch   *launchOpts
}

func startServer(store *saveStore) (*server, error) {
	sub, err := fs.Sub(webFS, "web")
	if err != nil {
		return nil, err
	}
	ln, err := net.Listen("tcp", fmt.Sprintf("127.0.0.1:%d", fixedPort))
	if err != nil {
		// Порт занят другой программой: берём любой свободный. Сохранение всё
		// равно восстановится из файла-копии.
		if ln, err = net.Listen("tcp", "127.0.0.1:0"); err != nil {
			return nil, err
		}
	}
	s := &server{ln: ln, port: ln.Addr().(*net.TCPAddr).Port, mode: "webview", store: store, files: sub}
	hs := &http.Server{Handler: s, ReadHeaderTimeout: 10 * time.Second}
	go func() { _ = hs.Serve(ln) }()
	return s, nil
}

func (s *server) url() string { return fmt.Sprintf("http://127.0.0.1:%d/", s.port) }

func (s *server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	// Защита от DNS rebinding: отвечаем только на запросы к самому себе.
	host := r.Host
	if host != fmt.Sprintf("127.0.0.1:%d", s.port) && host != fmt.Sprintf("localhost:%d", s.port) {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	h := w.Header()
	h.Set("Cache-Control", "no-store")
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Referrer-Policy", "no-referrer")

	p := path.Clean("/" + r.URL.Path)
	switch p {
	case "/__sg/ping":
		s.lastPing.Store(time.Now().UnixNano())
		h.Set("Content-Type", "text/plain; charset=utf-8")
		_, _ = w.Write([]byte("system-generator"))
		return
	case "/", "/index.html":
		s.serveIndex(w)
		return
	}
	name := strings.TrimPrefix(p, "/")
	data, err := fs.ReadFile(s.files, name)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	ct, ok := mimeTypes[strings.ToLower(path.Ext(name))]
	if !ok {
		ct = "application/octet-stream"
	}
	h.Set("Content-Type", ct)
	if strings.HasPrefix(name, "assets/") {
		// обои и музыка не меняются внутри версии — пусть WebView2 их кэширует
		h.Set("Cache-Control", "max-age=604800")
	}
	// ServeContent поддерживает Range-запросы: перемотка музыки в радио
	http.ServeContent(w, r, name, time.Time{}, bytes.NewReader(data))
}

// serveIndex отдаёт index.html, добавляя перед </head> сведения о платформе и
// актуальную копию сохранения (каждый раз свежую — в том числе после reload).
func (s *server) serveIndex(w http.ResponseWriter) {
	page, err := fs.ReadFile(s.files, "index.html")
	if err != nil {
		http.Error(w, "index.html missing", http.StatusInternalServerError)
		return
	}
	info, _ := json.Marshal(struct {
		Platform string      `json:"platform"`
		Version  string      `json:"version"`
		Mode     string      `json:"mode"`
		Runtime  string      `json:"runtime,omitempty"`
		Save     string      `json:"save"`
		Launch   *launchOpts `json:"launch,omitempty"`
	}{"windows", Version, s.mode, s.runtime, s.store.read(), s.launch})
	script := "<script>window.SG_NATIVE=" + string(info) + ";"
	if s.mode == "browser" {
		// Без WebView2 игра открыта в обычном браузере: пока вкладка жива,
		// она «пингует» сервер, иначе программа через пару минут завершится.
		script += "setInterval(function(){fetch('/__sg/ping',{cache:'no-store'}).catch(function(){})},5000);"
	}
	script += "</script>\n"
	if i := bytes.Index(page, []byte("</head>")); i >= 0 {
		page = append(page[:i:i], append([]byte(script), page[i:]...)...)
	} else {
		page = append([]byte(script), page...)
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	_, _ = w.Write(page)
}
