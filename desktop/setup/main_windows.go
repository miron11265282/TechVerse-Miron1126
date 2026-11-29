//go:build windows

// Установщик System Generator для Windows.
//
// Окно мастера — та же WebView2, что и у игры (HTML-страница ui.html). Если WebView2 нет,
// установщик работает через обычные окна-вопросы. Ставит игру для текущего пользователя
// (без прав администратора) в %LOCALAPPDATA%\Programs\System Generator, создаёт ярлыки
// на рабочем столе и в меню «Пуск» и регистрирует удаление в «Приложениях» Windows.
//
// Ключи: /S — тихая установка, /D=папка — куда ставить, /uninstall — удаление.
package main

import (
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"syscall"
	"time"
	"unsafe"

	"golang.org/x/sys/windows"

	"systemgenerator/internal/webview2"
	"systemgenerator/internal/webview2/edge"
	"systemgenerator/internal/webview2/loader"
)

// Version задаётся при сборке: -ldflags "-X main.Version=5.0.0".
var Version = "5.0.0"

//go:embed payload/game.exe
var game []byte

//go:embed ui.html
var uiHTML []byte

const (
	appName   = "miron1126 TechVerse"
	oldName   = "System Generator"
	exeName   = "SystemGenerator.exe"
	uninstKey = `Software\Microsoft\Windows\CurrentVersion\Uninstall\miron1126.SystemGenerator`
	gameMutex = `Local\miron1126.SystemGenerator`
)

var (
	user32   = windows.NewLazySystemDLL("user32.dll")
	advapi32 = windows.NewLazySystemDLL("advapi32.dll")
	ole32    = windows.NewLazySystemDLL("ole32.dll")

	procMessageBoxW      = user32.NewProc("MessageBoxW")
	procRegCreateKeyExW  = advapi32.NewProc("RegCreateKeyExW")
	procRegSetValueExW   = advapi32.NewProc("RegSetValueExW")
	procRegQueryValueExW = advapi32.NewProc("RegQueryValueExW")
	procRegOpenKeyExW    = advapi32.NewProc("RegOpenKeyExW")
	procRegCloseKey      = advapi32.NewProc("RegCloseKey")
	procRegDeleteTreeW   = advapi32.NewProc("RegDeleteTreeW")
	procCoInitializeEx   = ole32.NewProc("CoInitializeEx")
	procCoUninitialize   = ole32.NewProc("CoUninitialize")
	procCoCreateInstance = ole32.NewProc("CoCreateInstance")
)

func u16(s string) *uint16 { p, _ := windows.UTF16PtrFromString(s); return p }

func msg(text string, flags uintptr) int {
	r, _, _ := procMessageBoxW.Call(0, uintptr(unsafe.Pointer(u16(text))), uintptr(unsafe.Pointer(u16("Установка "+appName))), flags|0x10000)
	return int(r)
}

const (
	mbOK       = 0x0
	mbYesNo    = 0x4
	mbIconInfo = 0x40
	mbIconQ    = 0x20
	mbIconErr  = 0x10
	idYes      = 6
)

/* ---------------- пути ---------------- */

func knownFolder(id *windows.KNOWNFOLDERID) string {
	p, err := windows.KnownFolderPath(id, 0)
	if err != nil {
		return ""
	}
	return p
}

func defaultDir() string {
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		base = knownFolder(windows.FOLDERID_LocalAppData)
	}
	return filepath.Join(base, "Programs", appName)
}

func shortcutPaths() (desktop, startMenu string) {
	return filepath.Join(knownFolder(windows.FOLDERID_Desktop), appName+".lnk"),
		filepath.Join(knownFolder(windows.FOLDERID_Programs), appName+".lnk")
}

/* ---------------- реестр (HKCU) ---------------- */

const hkcu = uintptr(0x80000001)

func regSet(key string, values map[string]interface{}) error {
	var h uintptr
	if r, _, _ := procRegCreateKeyExW.Call(hkcu, uintptr(unsafe.Pointer(u16(key))), 0, 0, 0, 0x20006 /*KEY_WRITE*/, 0, uintptr(unsafe.Pointer(&h)), 0); r != 0 {
		return fmt.Errorf("реестр: код %d", r)
	}
	defer procRegCloseKey.Call(h)
	for name, v := range values {
		switch x := v.(type) {
		case string:
			b, _ := windows.UTF16FromString(x)
			procRegSetValueExW.Call(h, uintptr(unsafe.Pointer(u16(name))), 0, 1 /*REG_SZ*/, uintptr(unsafe.Pointer(&b[0])), uintptr(len(b)*2))
		case uint32:
			procRegSetValueExW.Call(h, uintptr(unsafe.Pointer(u16(name))), 0, 4 /*REG_DWORD*/, uintptr(unsafe.Pointer(&x)), 4)
		}
	}
	return nil
}

func regGet(key, name string) string {
	var h uintptr
	if r, _, _ := procRegOpenKeyExW.Call(hkcu, uintptr(unsafe.Pointer(u16(key))), 0, 0x20019 /*KEY_READ*/, uintptr(unsafe.Pointer(&h))); r != 0 {
		return ""
	}
	defer procRegCloseKey.Call(h)
	buf := make([]uint16, 1024)
	n := uint32(len(buf) * 2)
	if r, _, _ := procRegQueryValueExW.Call(h, uintptr(unsafe.Pointer(u16(name))), 0, 0, uintptr(unsafe.Pointer(&buf[0])), uintptr(unsafe.Pointer(&n))); r != 0 {
		return ""
	}
	return windows.UTF16ToString(buf)
}

func regDel(key string) { procRegDeleteTreeW.Call(hkcu, uintptr(unsafe.Pointer(u16(key)))) }

/* ---------------- ярлык (.lnk) через COM IShellLinkW ---------------- */

var (
	clsidShellLink = windows.GUID{Data1: 0x00021401, Data2: 0, Data3: 0, Data4: [8]byte{0xC0, 0, 0, 0, 0, 0, 0, 0x46}}
	iidShellLinkW  = windows.GUID{Data1: 0x000214F9, Data2: 0, Data3: 0, Data4: [8]byte{0xC0, 0, 0, 0, 0, 0, 0, 0x46}}
	iidPersistFile = windows.GUID{Data1: 0x0000010B, Data2: 0, Data3: 0, Data4: [8]byte{0xC0, 0, 0, 0, 0, 0, 0, 0x46}}
)

type comObj struct{ vtbl *[32]uintptr }

func (o *comObj) call(i int, args ...uintptr) uintptr {
	a := append([]uintptr{uintptr(unsafe.Pointer(o))}, args...)
	r, _, _ := syscall.SyscallN(o.vtbl[i], a...)
	return r
}

func makeShortcut(lnk, target, dir, desc string) error {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	procCoInitializeEx.Call(0, 2 /*COINIT_APARTMENTTHREADED*/)
	defer procCoUninitialize.Call()
	var sl *comObj
	if r, _, _ := procCoCreateInstance.Call(uintptr(unsafe.Pointer(&clsidShellLink)), 0, 1 /*CLSCTX_INPROC_SERVER*/, uintptr(unsafe.Pointer(&iidShellLinkW)), uintptr(unsafe.Pointer(&sl))); r != 0 || sl == nil {
		return fmt.Errorf("ярлык: CoCreateInstance %#x", r)
	}
	defer sl.call(2)
	sl.call(20, uintptr(unsafe.Pointer(u16(target))))    // SetPath
	sl.call(9, uintptr(unsafe.Pointer(u16(dir))))        // SetWorkingDirectory
	sl.call(7, uintptr(unsafe.Pointer(u16(desc))))       // SetDescription
	sl.call(17, uintptr(unsafe.Pointer(u16(target))), 0) // SetIconLocation
	var pf *comObj
	if r := sl.call(0, uintptr(unsafe.Pointer(&iidPersistFile)), uintptr(unsafe.Pointer(&pf))); r != 0 || pf == nil {
		return fmt.Errorf("ярлык: IPersistFile %#x", r)
	}
	defer pf.call(2)
	_ = os.MkdirAll(filepath.Dir(lnk), 0o755)
	if r := pf.call(6, uintptr(unsafe.Pointer(u16(lnk))), 1); r != 0 { // Save
		return fmt.Errorf("ярлык: Save %#x", r)
	}
	return nil
}

/* ---------------- установка ---------------- */

type options struct {
	Dir       string `json:"dir"`
	Desktop   bool   `json:"desktop"`
	StartMenu bool   `json:"startMenu"`
	Launch    bool   `json:"launch"`
}

type progress struct {
	P    int    `json:"p"`
	Msg  string `json:"msg"`
	Done bool   `json:"done"`
	Err  string `json:"err"`
}

var (
	pmu  sync.Mutex
	prog progress
)

func setProg(p int, m string) { pmu.Lock(); prog.P, prog.Msg = p, m; pmu.Unlock() }

func gameRunning() bool {
	h, err := windows.OpenMutex(windows.SYNCHRONIZE, false, u16(gameMutex))
	if err == nil {
		windows.CloseHandle(h)
		return true
	}
	return false
}

func install(o options) error {
	// ярлыки старого названия (до 5.3) — убираем, чтобы не было двух
	_ = os.Remove(filepath.Join(knownFolder(windows.FOLDERID_Desktop), oldName+".lnk"))
	_ = os.Remove(filepath.Join(knownFolder(windows.FOLDERID_Programs), oldName+".lnk"))
	if o.Dir == "" {
		o.Dir = defaultDir()
	}
	o.Dir = filepath.Clean(os.ExpandEnv(o.Dir))
	if !filepath.IsAbs(o.Dir) {
		return errors.New("укажи полный путь к папке, например C:\\Games\\System Generator")
	}
	for i := 0; gameRunning(); i++ {
		if i > 20 {
			return errors.New("игра сейчас открыта — закрой её и попробуй снова")
		}
		time.Sleep(250 * time.Millisecond)
	}
	setProg(3, "Создание папки…")
	if err := os.MkdirAll(o.Dir, 0o755); err != nil {
		return fmt.Errorf("не удалось создать папку: %v", err)
	}
	exe := filepath.Join(o.Dir, exeName)
	tmp := exe + ".new"
	f, err := os.Create(tmp)
	if err != nil {
		return fmt.Errorf("нет доступа к папке: %v", err)
	}
	const chunk = 2 << 20
	for off := 0; off < len(game); off += chunk {
		end := off + chunk
		if end > len(game) {
			end = len(game)
		}
		if _, err := f.Write(game[off:end]); err != nil {
			f.Close()
			os.Remove(tmp)
			return fmt.Errorf("ошибка записи (хватает ли места на диске?): %v", err)
		}
		setProg(5+int(float64(end)/float64(len(game))*80), fmt.Sprintf("Копирование игры… %d из %d МБ", end>>20, len(game)>>20))
	}
	f.Close()
	_ = os.Remove(exe)
	if err := os.Rename(tmp, exe); err != nil {
		return fmt.Errorf("не удалось заменить файл игры: %v", err)
	}
	setProg(87, "Программа удаления…")
	if self, err := os.Executable(); err == nil {
		if b, err := os.ReadFile(self); err == nil {
			_ = os.WriteFile(filepath.Join(o.Dir, "uninstall.exe"), b, 0o755)
		}
	}
	setProg(91, "Ярлыки…")
	dLnk, sLnk := shortcutPaths()
	if o.Desktop {
		_ = makeShortcut(dLnk, exe, o.Dir, "Открывай кейсы с операционными системами")
	}
	if o.StartMenu {
		_ = makeShortcut(sLnk, exe, o.Dir, "Открывай кейсы с операционными системами")
	}
	setProg(96, "Регистрация в Windows…")
	un := filepath.Join(o.Dir, "uninstall.exe")
	_ = regSet(uninstKey, map[string]interface{}{
		"DisplayName":          appName,
		"DisplayVersion":       Version,
		"Publisher":            "miron1126",
		"DisplayIcon":          exe + ",0",
		"InstallLocation":      o.Dir,
		"UninstallString":      `"` + un + `" /uninstall`,
		"QuietUninstallString": `"` + un + `" /uninstall /S`,
		"URLInfoAbout":         "https://github.com/",
		"NoModify":             uint32(1),
		"NoRepair":             uint32(1),
		"EstimatedSize":        uint32(len(game)/1024 + 4096),
	})
	setProg(100, "Готово")
	return nil
}

/* ---------------- удаление ---------------- */

func uninstall(silent bool) {
	dir := regGet(uninstKey, "InstallLocation")
	if dir == "" {
		if self, err := os.Executable(); err == nil {
			dir = filepath.Dir(self)
		}
	}
	// uninstall.exe не может удалить сам себя — копируемся во временную папку и запускаемся оттуда
	self, _ := os.Executable()
	if !strings.EqualFold(filepath.Dir(self), os.TempDir()) && strings.EqualFold(filepath.Dir(self), filepath.Clean(dir)) {
		tmp := filepath.Join(os.TempDir(), fmt.Sprintf("sysgen-uninstall-%d.exe", time.Now().UnixNano()))
		if b, err := os.ReadFile(self); err == nil && os.WriteFile(tmp, b, 0o755) == nil {
			args := []string{"/uninstall2", dir}
			if silent {
				args = append(args, "/S")
			}
			_ = exec.Command(tmp, args...).Start()
			return
		}
	}
	if !silent && msg("Удалить "+appName+" с этого компьютера?", mbYesNo|mbIconQ) != idYes {
		return
	}
	for i := 0; gameRunning(); i++ {
		if i == 0 && !silent {
			msg("Закрой игру, чтобы продолжить удаление.", mbOK|mbIconInfo)
		}
		if i > 40 {
			break
		}
		time.Sleep(250 * time.Millisecond)
	}
	d, s := shortcutPaths()
	_ = os.Remove(d)
	_ = os.Remove(s)
	_ = os.Remove(filepath.Join(dir, exeName))
	_ = os.Remove(filepath.Join(dir, "uninstall.exe"))
	_ = os.Remove(dir) // только если пустая
	regDel(uninstKey)
	if !silent {
		data := filepath.Join(os.Getenv("LOCALAPPDATA"), "SystemGenerator")
		if _, err := os.Stat(data); err == nil && msg("Игра удалена.\n\nУдалить и сохранения (прогресс, настройки)?\nЕсли планируешь вернуться — нажми «Нет».", mbYesNo|mbIconQ) == idYes {
			_ = os.RemoveAll(data)
		}
	}
}

/* ---------------- запуск ---------------- */

func launchGame(dir string) {
	exe := filepath.Join(dir, exeName)
	cmd := exec.Command(exe)
	cmd.Dir = dir
	_ = cmd.Start()
}

func main() {
	silent, uninst := false, false
	dir := ""
	args := os.Args[1:]
	for i := 0; i < len(args); i++ {
		a := args[i]
		switch {
		case strings.EqualFold(a, "/S"):
			silent = true
		case strings.EqualFold(a, "/uninstall"):
			uninst = true
		case strings.EqualFold(a, "/uninstall2") && i+1 < len(args):
			uninst = true
			i++
		case strings.HasPrefix(strings.ToUpper(a), "/D="):
			dir = a[3:]
		}
	}
	if uninst {
		uninstall(silent)
		return
	}
	if dir == "" {
		if old := regGet(uninstKey, "InstallLocation"); old != "" {
			dir = old
		} else {
			dir = defaultDir()
		}
	}
	if silent {
		if err := install(options{Dir: dir, Desktop: true, StartMenu: true}); err != nil {
			os.Exit(1)
		}
		return
	}
	if ver, err := loader.GetInstalledVersion(); err != nil || ver == "" {
		fallback(dir, false)
		return
	}
	wizard(dir)
}

// без WebView2: вопросы в обычных окнах
func fallback(dir string, hasRuntime bool) {
	if msg(fmt.Sprintf("Установить %s %s в папку\n%s ?\n\nБудут созданы ярлыки на рабочем столе и в меню «Пуск».", appName, Version, dir), mbYesNo|mbIconQ) != idYes {
		return
	}
	if err := install(options{Dir: dir, Desktop: true, StartMenu: true}); err != nil {
		msg("Не удалось установить: "+err.Error(), mbOK|mbIconErr)
		return
	}
	if hasRuntime {
		if msg("Игра установлена. Ярлыки — на рабочем столе и в меню «Пуск».\n\nЗапустить System Generator?", mbYesNo|mbIconInfo) == idYes {
			launchGame(filepath.Clean(os.ExpandEnv(dir)))
		}
		return
	}
	if msg("Игра установлена.\n\nДля неё нужен Microsoft Edge WebView2 Runtime — сейчас его нет. Открыть страницу загрузки?", mbYesNo|mbIconInfo) == idYes {
		_ = windows.ShellExecute(0, u16("open"), u16("https://go.microsoft.com/fwlink/p/?LinkId=2124703"), nil, nil, windows.SW_SHOWNORMAL)
	}
}

func wizard(dir string) {
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		fallback(dir, true)
		return
	}
	go http.Serve(ln, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		_, _ = w.Write(uiHTML)
	}))
	// папка данных окна мастера — рядом с данными игры (в %TEMP% WebView2 иногда не стартует)
	base, _ := os.UserCacheDir()
	if base == "" {
		base = os.TempDir()
	}
	data := filepath.Join(base, "SystemGeneratorSetup")
	defer os.RemoveAll(data)
	win, err := webview2.New(webview2.Options{
		Title: "Установка " + appName, ClassName: "miron1126.SystemGenerator.Setup", IconID: 1,
		Width: 780, Height: 540, MinWidth: 640, MinHeight: 480, DarkTitleBar: true, AutoFocus: true,
		DataPath: data, Background: &edge.COREWEBVIEW2_COLOR{R: 10, G: 12, B: 20, A: 255},
	})
	if err != nil {
		_ = os.WriteFile(filepath.Join(os.TempDir(), "SystemGeneratorSetup.log"), []byte("webview2.New: "+err.Error()+"\r\n"), 0o644)
		fallback(dir, true)
		return
	}
	installedDir := ""
	_ = win.Bind("setupInfo", func() map[string]interface{} {
		old := regGet(uninstKey, "DisplayVersion")
		return map[string]interface{}{"version": Version, "dir": dir, "installed": old, "sizeMB": len(game) >> 20, "arch": runtime.GOARCH}
	})
	_ = win.Bind("startInstall", func(raw string) bool {
		var o options
		if json.Unmarshal([]byte(raw), &o) != nil {
			return false
		}
		pmu.Lock()
		prog = progress{}
		pmu.Unlock()
		go func() {
			err := install(o)
			pmu.Lock()
			prog.Done = true
			if err != nil {
				prog.Err = err.Error()
			} else {
				installedDir = filepath.Clean(os.ExpandEnv(o.Dir))
			}
			pmu.Unlock()
		}()
		return true
	})
	_ = win.Bind("getProgress", func() progress { pmu.Lock(); defer pmu.Unlock(); return prog })
	_ = win.Bind("finish", func(launch bool) {
		if launch && installedDir != "" {
			launchGame(installedDir)
		}
		win.Close()
	})
	_ = win.Bind("quit", func() { win.Close() })
	win.Navigate(fmt.Sprintf("http://127.0.0.1:%d/", ln.Addr().(*net.TCPAddr).Port))
	win.Focus()
	win.Run()
}
