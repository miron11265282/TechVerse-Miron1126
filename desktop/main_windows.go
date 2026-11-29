//go:build windows

package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"golang.org/x/sys/windows"

	"systemgenerator/internal/webview2"
	"systemgenerator/internal/webview2/edge"
	"systemgenerator/internal/webview2/loader"
)

const runtimeURL = "https://go.microsoft.com/fwlink/p/?LinkId=2124703"

type app struct {
	win     *webview2.Window
	dir     string
	debug   bool
	fsOn    bool
	fsStyle uintptr
	fsPlace windowPlacement
}

var instanceMutex windows.Handle

func main() {
	debug := false
	for _, a := range os.Args[1:] {
		if a == "--debug" || a == "-debug" {
			debug = true
		}
	}
	ensureDPIAware()
	setAppUserModelID(appID)

	// Вторая копия просто показывает уже открытое окно.
	m, err := windows.CreateMutex(nil, false, utf16(`Local\`+appID))
	if err == windows.ERROR_ALREADY_EXISTS {
		if h := findWindow(className); h != 0 {
			bringToFront(h)
		} else {
			_ = openURL(fmt.Sprintf("http://127.0.0.1:%d/", fixedPort))
		}
		return
	}
	instanceMutex = m

	dir := dataDir()
	if err := os.MkdirAll(dir, 0o755); err != nil {
		messageBox("Не удалось создать папку для сохранений:\n"+dir+"\n\n"+err.Error(), mbIconError)
		return
	}
	store := &saveStore{path: filepath.Join(dir, "save.json")}
	srv, err := startServer(store)
	if err != nil {
		messageBox("Не удалось запустить игру: "+err.Error(), mbIconError)
		return
	}
	lo := readLaunchOpts(dir, os.Args[1:])
	srv.launch = &lo

	loader.Dir = filepath.Join(dir, "runtime")
	ver, verr := loader.GetInstalledVersion()
	if verr != nil || ver == "" {
		askNoRuntime(srv)
		return
	}
	srv.runtime = ver

	edge.OnFatal = func(msg string) {
		messageBox("Не удалось запустить WebView2.\n\n"+msg+"\n\nПопробуйте переустановить Microsoft Edge WebView2 Runtime.", mbIconError)
		os.Exit(1)
	}

	a := &app{dir: dir, debug: debug}
	dpi := systemDPI()
	sc := func(v int) int { return v * dpi / 96 }
	wa := workArea()
	w, h := sc(1280), sc(800)
	if mw := int(wa.Right-wa.Left) * 92 / 100; w > mw {
		w = mw
	}
	if mh := int(wa.Bottom-wa.Top) * 92 / 100; h > mh {
		h = mh
	}
	opts := webview2.Options{
		Title:         appTitle,
		ClassName:     className,
		IconID:        iconID,
		Width:         w,
		Height:        h,
		MinWidth:      sc(400),
		MinHeight:     sc(480),
		DarkTitleBar:  true,
		AutoFocus:     true,
		Debug:         debug,
		DataPath:      filepath.Join(dir, "WebView2"),
		Background:    &edge.COREWEBVIEW2_COLOR{A: 255},
		OnAccelerator: a.onAccelerator,
		OnClose:       a.onClose,
	}
	if saved, ok := loadPlacement(dir); ok {
		opts.Maximized = saved.ShowCmd == 3
		opts.BeforeShow = func(hwnd uintptr) {
			p := saved
			p.ShowCmd = swHide
			setPlacement(hwnd, p)
		}
	}
	win, err := webview2.New(opts)
	if errors.Is(err, webview2.ErrClosed) {
		return
	}
	if err != nil {
		if messageBox("Не удалось открыть окно WebView2 ("+err.Error()+").\n\nОткрыть игру в браузере?", 0x4|mbIconError) == idYes {
			serveBrowser(srv)
		}
		return
	}
	a.win = win
	a.applySettings(ver)

	_ = win.Bind("sgSave", func(data string) error { return store.write(data) })
	_ = win.Bind("sgFullscreen", func(mode int) bool {
		switch mode {
		case 0:
			a.setFullscreen(false)
		case 1:
			a.setFullscreen(true)
		default:
			a.setFullscreen(!a.fsOn)
		}
		return a.fsOn
	})
	_ = win.Bind("sgOpenURL", func(u string) error {
		if !strings.HasPrefix(u, "https://") && !strings.HasPrefix(u, "http://") {
			return errors.New("only http(s) links are allowed")
		}
		return openURL(u)
	})
	_ = win.Bind("sgQuit", func() { win.Close() })

	win.Navigate(srv.url())
	if lo.Fullscreen {
		a.setFullscreen(true)
	}
	win.Focus()
	win.Run()
}

// applySettings выключает «браузерное» поведение: горячие клавиши браузера,
// масштаб жестами, навигацию свайпом и автозаполнение.
func (a *app) applySettings(ver string) {
	s, err := a.win.Settings()
	if err != nil {
		return
	}
	// Эти настройки есть только в относительно свежих версиях WebView2.
	if major, _ := strconv.Atoi(strings.SplitN(ver, ".", 2)[0]); major >= 102 {
		_ = s.PutAreBrowserAcceleratorKeysEnabled(a.debug)
		_ = s.PutIsPasswordAutosaveEnabled(false)
		_ = s.PutIsGeneralAutofillEnabled(false)
		_ = s.PutIsPinchZoomEnabled(false)
		_ = s.PutIsSwipeNavigationEnabled(false)
	}
}

func (a *app) onAccelerator(vk uint) bool {
	if vk == vkF11 || (vk == vkReturn && keyDown(vkMenu)) {
		a.setFullscreen(!a.fsOn)
		return true
	}
	return false
}

// setFullscreen — полноэкранный режим без рамки поверх панели задач.
func (a *app) setFullscreen(on bool) {
	if a.win == nil || on == a.fsOn {
		return
	}
	h := a.win.HWND()
	if on {
		p, ok := getPlacement(h)
		if !ok {
			return
		}
		a.fsPlace = p
		a.fsStyle = getStyle(h)
		m := monitorRect(h)
		setStyle(h, a.fsStyle&^wsOverlapped)
		setWindowPos(h, m.Left, m.Top, m.Right-m.Left, m.Bottom-m.Top, swpNoOwnerZOrder|swpFrameChanged)
	} else {
		setStyle(h, a.fsStyle)
		setPlacement(h, a.fsPlace)
		setWindowPos(h, 0, 0, 0, 0, swpNoMove|swpNoSize|swpNoZOrder|swpNoOwnerZOrder|swpFrameChanged)
	}
	a.fsOn = on
	a.win.Eval("window.SG&&SG.emit&&SG.emit('fullscreen'," + strconv.FormatBool(on) + ")")
}

func (a *app) onClose() {
	if a.win == nil { // закрыли во время запуска
		return
	}
	p, ok := a.fsPlace, a.fsOn
	if !a.fsOn {
		p, ok = getPlacement(a.win.HWND())
	}
	if ok {
		savePlacement(a.dir, p)
	}
}

type savedWindow struct {
	X, Y, W, H int32
	Max        bool
}

func loadPlacement(dir string) (windowPlacement, bool) {
	b, err := os.ReadFile(filepath.Join(dir, "window.json"))
	if err != nil {
		return windowPlacement{}, false
	}
	var s savedWindow
	if json.Unmarshal(b, &s) != nil || s.W < 200 || s.H < 200 {
		return windowPlacement{}, false
	}
	r := rect{s.X, s.Y, s.X + s.W, s.Y + s.H}
	if !onSomeMonitor(r) {
		return windowPlacement{}, false
	}
	wp := windowPlacement{ShowCmd: 1, RcNormalPosition: r}
	if s.Max {
		wp.ShowCmd = 3
	}
	return wp, true
}

func savePlacement(dir string, wp windowPlacement) {
	r := wp.RcNormalPosition
	max := wp.ShowCmd == 3 || (wp.ShowCmd == 2 && wp.Flags&2 != 0) // SW_SHOWMAXIMIZED / свёрнуто из развёрнутого
	b, _ := json.Marshal(savedWindow{r.Left, r.Top, r.Right - r.Left, r.Bottom - r.Top, max})
	_ = os.WriteFile(filepath.Join(dir, "window.json"), b, 0o644)
}

// askNoRuntime — WebView2 не установлен (бывает на старых Windows 10).
func askNoRuntime(srv *server) {
	switch messageBox("Для окна игры нужен компонент Microsoft Edge WebView2 Runtime — в Windows 10 и 11 он обычно уже установлен.\n\n"+
		"Да — открыть страницу загрузки WebView2 (после установки запустите игру снова).\n"+
		"Нет — запустить игру в браузере.\n"+
		"Отмена — выйти.", mbYesNoCancel|mbIconInfo) {
	case idYes:
		_ = openURL(runtimeURL)
	case idNo:
		serveBrowser(srv)
	}
}

// serveBrowser открывает игру в браузере по умолчанию и работает, пока вкладка
// открыта (страница раз в 5 секунд обращается к серверу).
func serveBrowser(srv *server) {
	srv.mode = "browser"
	srv.lastPing.Store(time.Now().UnixNano())
	if err := openURL(srv.url()); err != nil {
		messageBox("Не удалось открыть браузер: "+err.Error()+"\n\nАдрес игры: "+srv.url(), mbIconError)
		return
	}
	for {
		time.Sleep(3 * time.Second)
		if time.Since(time.Unix(0, srv.lastPing.Load())) > 150*time.Second {
			return
		}
	}
}
