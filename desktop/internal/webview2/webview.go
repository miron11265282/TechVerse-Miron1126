//go:build windows

// Package webview2 hosts Microsoft Edge WebView2 in a native Win32 window.
//
// Fork of github.com/jchv/go-webview2 (MIT, see LICENSE) adapted for System
// Generator: the window is created hidden and positioned before it is shown,
// uses a black background, dark title bar and its own window class, handles
// WM_DPICHANGED, runs a plain message loop and reports fatal errors through a
// callback instead of exiting silently.
package webview2

import (
	"encoding/json"
	"errors"
	"reflect"
	"strconv"
	"sync"
	"unsafe"

	"systemgenerator/internal/webview2/edge"
	"systemgenerator/internal/webview2/w32"

	"golang.org/x/sys/windows"
)

var (
	windowContext     = map[uintptr]*Window{}
	windowContextSync sync.RWMutex

	user32               = windows.NewLazySystemDLL("user32.dll")
	gdi32                = windows.NewLazySystemDLL("gdi32.dll")
	dwmapi               = windows.NewLazySystemDLL("dwmapi.dll")
	procLoadCursorW      = user32.NewProc("LoadCursorW")
	procSetWindowPos     = user32.NewProc("SetWindowPos")
	procGetStockObject   = gdi32.NewProc("GetStockObject")
	procDwmSetWindowAttr = dwmapi.NewProc("DwmSetWindowAttribute")
	procSystemParamsInfo = user32.NewProc("SystemParametersInfoW")
)

func getWindowContext(wnd uintptr) *Window {
	windowContextSync.RLock()
	defer windowContextSync.RUnlock()
	return windowContext[wnd]
}

func setWindowContext(wnd uintptr, data *Window) {
	windowContextSync.Lock()
	defer windowContextSync.Unlock()
	windowContext[wnd] = data
}

// Options describe the window and the WebView inside it.
type Options struct {
	Title     string
	ClassName string // unique window class, lets a second copy find the first
	IconID    uint   // RT_GROUP_ICON resource id; 0 = default application icon

	Width, Height       int // outer size in physical pixels
	MinWidth, MinHeight int
	X, Y                int
	HasPos              bool // use X/Y; otherwise the window is centred on the work area
	Maximized           bool
	DarkTitleBar        bool

	DataPath   string // WebView2 user data folder
	Debug      bool   // dev tools + default context menus
	AutoFocus  bool
	Background *edge.COREWEBVIEW2_COLOR

	// OnAccelerator receives virtual-key codes of accelerator keys. Return true
	// to mark the key as handled.
	OnAccelerator func(vk uint) bool
	// OnClose runs on WM_CLOSE while the window still exists.
	OnClose func()
	// BeforeShow runs after the window is created and before it is shown,
	// e.g. to restore a saved WINDOWPLACEMENT.
	BeforeShow func(hwnd uintptr)
}

// ErrClosed is returned by New when the user closed the window before the
// WebView2 control finished starting.
var ErrClosed = errors.New("window closed during start-up")

// Window is a top-level window that hosts a WebView2 control.
type Window struct {
	closed     bool
	hwnd       uintptr
	mainthread uintptr
	browser    *edge.Chromium
	opts       Options
	m          sync.Mutex
	bindings   map[string]interface{}
	dispatchq  []func()
}

// New creates the window and the WebView2 control. It blocks until the
// control is ready.
func New(opts Options) (*Window, error) {
	w := &Window{opts: opts, bindings: map[string]interface{}{}}
	chromium := edge.NewChromium()
	chromium.MessageCallback = w.msgcb
	chromium.DataPath = opts.DataPath
	chromium.Background = opts.Background
	chromium.AcceleratorKeyCallback = opts.OnAccelerator
	chromium.SetPermission(edge.CoreWebView2PermissionKindClipboardRead, edge.CoreWebView2PermissionStateAllow)
	w.browser = chromium
	w.mainthread, _, _ = w32.Kernel32GetCurrentThreadID.Call()
	if err := w.create(); err != nil {
		return nil, err
	}
	return w, nil
}

type rpcMessage struct {
	ID     int               `json:"id"`
	Method string            `json:"method"`
	Params []json.RawMessage `json:"params"`
}

func jsString(v interface{}) string { b, _ := json.Marshal(v); return string(b) }

func (w *Window) msgcb(msg string) {
	d := rpcMessage{}
	if err := json.Unmarshal([]byte(msg), &d); err != nil {
		return
	}
	id := strconv.Itoa(d.ID)
	if res, err := w.callbinding(d); err != nil {
		w.Dispatch(func() {
			w.Eval("window._rpc[" + id + "].reject(" + jsString(err.Error()) + "); window._rpc[" + id + "] = undefined")
		})
	} else if b, err := json.Marshal(res); err != nil {
		w.Dispatch(func() {
			w.Eval("window._rpc[" + id + "].reject(" + jsString(err.Error()) + "); window._rpc[" + id + "] = undefined")
		})
	} else {
		w.Dispatch(func() {
			w.Eval("window._rpc[" + id + "].resolve(" + string(b) + "); window._rpc[" + id + "] = undefined")
		})
	}
}

func (w *Window) callbinding(d rpcMessage) (interface{}, error) {
	w.m.Lock()
	f, ok := w.bindings[d.Method]
	w.m.Unlock()
	if !ok {
		return nil, nil
	}

	v := reflect.ValueOf(f)
	isVariadic := v.Type().IsVariadic()
	numIn := v.Type().NumIn()
	if (isVariadic && len(d.Params) < numIn-1) || (!isVariadic && len(d.Params) != numIn) {
		return nil, errors.New("function arguments mismatch")
	}
	args := []reflect.Value{}
	for i := range d.Params {
		var arg reflect.Value
		if isVariadic && i >= numIn-1 {
			arg = reflect.New(v.Type().In(numIn - 1).Elem())
		} else {
			arg = reflect.New(v.Type().In(i))
		}
		if err := json.Unmarshal(d.Params[i], arg.Interface()); err != nil {
			return nil, err
		}
		args = append(args, arg.Elem())
	}

	errorType := reflect.TypeOf((*error)(nil)).Elem()
	res := v.Call(args)
	switch len(res) {
	case 0:
		return nil, nil
	case 1:
		if res[0].Type().Implements(errorType) {
			if res[0].Interface() != nil {
				return nil, res[0].Interface().(error)
			}
			return nil, nil
		}
		return res[0].Interface(), nil
	case 2:
		if !res[1].Type().Implements(errorType) {
			return nil, errors.New("second return value must be an error")
		}
		if res[1].Interface() == nil {
			return res[0].Interface(), nil
		}
		return res[0].Interface(), res[1].Interface().(error)
	default:
		return nil, errors.New("unexpected number of return values")
	}
}

const (
	wmDpiChanged = 0x02E0
	swShowNormal = 1
	swShowMax    = 3
)

func wndproc(hwnd, msg, wp, lp uintptr) uintptr {
	if w := getWindowContext(hwnd); w != nil {
		switch msg {
		case w32.WMMove, w32.WMMoving:
			_ = w.browser.NotifyParentWindowPositionChanged()
		case w32.WMNCLButtonDown:
			_, _, _ = w32.User32SetFocus.Call(w.hwnd)
			r, _, _ := w32.User32DefWindowProcW.Call(hwnd, msg, wp, lp)
			return r
		case w32.WMSize:
			w.browser.Resize()
		case w32.WMActivate:
			if wp == w32.WAInactive {
				break
			}
			if w.opts.AutoFocus {
				w.browser.Focus()
			}
		case wmDpiChanged:
			r := (*w32.Rect)(unsafe.Pointer(lp))
			_, _, _ = procSetWindowPos.Call(hwnd, 0, uintptr(r.Left), uintptr(r.Top),
				uintptr(r.Right-r.Left), uintptr(r.Bottom-r.Top), w32.SWPNoZOrder|w32.SWPNoActivate)
		case w32.WMApp:
			w.drain()
		case w32.WMClose:
			w.closed = true
			if w.opts.OnClose != nil {
				w.opts.OnClose()
			}
			_, _, _ = w32.User32DestroyWindow.Call(hwnd)
		case w32.WMDestroy:
			w.Terminate()
		case w32.WMGetMinMaxInfo:
			lpmmi := (*w32.MinMaxInfo)(unsafe.Pointer(lp))
			if w.opts.MinWidth > 0 && w.opts.MinHeight > 0 {
				lpmmi.PtMinTrackSize = w32.Point{X: int32(w.opts.MinWidth), Y: int32(w.opts.MinHeight)}
			}
		default:
			r, _, _ := w32.User32DefWindowProcW.Call(hwnd, msg, wp, lp)
			return r
		}
		return 0
	}
	r, _, _ := w32.User32DefWindowProcW.Call(hwnd, msg, wp, lp)
	return r
}

// WorkArea returns the work area of the primary monitor.
func WorkArea() w32.Rect {
	var r w32.Rect
	ok, _, _ := procSystemParamsInfo.Call(0x0030 /* SPI_GETWORKAREA */, 0, uintptr(unsafe.Pointer(&r)), 0)
	if ok == 0 || r.Right <= r.Left {
		sw, _, _ := w32.User32GetSystemMetrics.Call(w32.SM_CXSCREEN)
		sh, _, _ := w32.User32GetSystemMetrics.Call(w32.SM_CYSCREEN)
		r = w32.Rect{Right: int32(sw), Bottom: int32(sh)}
	}
	return r
}

func (w *Window) create() error {
	o := &w.opts
	var hinstance windows.Handle
	_ = windows.GetModuleHandleEx(0, nil, &hinstance)

	var icon, iconSm uintptr
	if o.IconID != 0 {
		cx, _, _ := w32.User32GetSystemMetrics.Call(w32.SystemMetricsCxIcon)
		cy, _, _ := w32.User32GetSystemMetrics.Call(w32.SystemMetricsCyIcon)
		sx, _, _ := w32.User32GetSystemMetrics.Call(49) // SM_CXSMICON
		sy, _, _ := w32.User32GetSystemMetrics.Call(50) // SM_CYSMICON
		icon, _, _ = w32.User32LoadImageW.Call(uintptr(hinstance), uintptr(o.IconID), 1, cx, cy, w32.LR_SHARED)
		iconSm, _, _ = w32.User32LoadImageW.Call(uintptr(hinstance), uintptr(o.IconID), 1, sx, sy, w32.LR_SHARED)
	}
	if icon == 0 {
		icow, _, _ := w32.User32GetSystemMetrics.Call(w32.SystemMetricsCxIcon)
		icoh, _, _ := w32.User32GetSystemMetrics.Call(w32.SystemMetricsCyIcon)
		icon, _, _ = w32.User32LoadImageW.Call(0, 32512, 1, icow, icoh, w32.LR_SHARED)
	}
	if iconSm == 0 {
		iconSm = icon
	}
	cursor, _, _ := procLoadCursorW.Call(0, 32512) // IDC_ARROW
	brush, _, _ := procGetStockObject.Call(4)      // BLACK_BRUSH

	cls := o.ClassName
	if cls == "" {
		cls = "webview2"
	}
	className, _ := windows.UTF16PtrFromString(cls)
	wc := w32.WndClassExW{
		CbSize:        uint32(unsafe.Sizeof(w32.WndClassExW{})),
		Style:         0x0001 | 0x0002, // CS_VREDRAW | CS_HREDRAW
		HInstance:     hinstance,
		LpszClassName: className,
		HIcon:         windows.Handle(icon),
		HIconSm:       windows.Handle(iconSm),
		HCursor:       windows.Handle(cursor),
		HbrBackground: windows.Handle(brush),
		LpfnWndProc:   windows.NewCallback(wndproc),
	}
	_, _, _ = w32.User32RegisterClassExW.Call(uintptr(unsafe.Pointer(&wc)))

	windowName, _ := windows.UTF16PtrFromString(o.Title)
	width, height := o.Width, o.Height
	if width <= 0 {
		width = 1024
	}
	if height <= 0 {
		height = 720
	}
	x, y := o.X, o.Y
	if !o.HasPos {
		wa := WorkArea()
		x = int(wa.Left) + (int(wa.Right-wa.Left)-width)/2
		y = int(wa.Top) + (int(wa.Bottom-wa.Top)-height)/2
		if x < int(wa.Left) {
			x = int(wa.Left)
		}
		if y < int(wa.Top) {
			y = int(wa.Top)
		}
	}

	w.hwnd, _, _ = w32.User32CreateWindowExW.Call(
		0,
		uintptr(unsafe.Pointer(className)),
		uintptr(unsafe.Pointer(windowName)),
		w32.WSOverlappedWindow,
		uintptr(x), uintptr(y), uintptr(width), uintptr(height),
		0, 0, uintptr(hinstance), 0,
	)
	if w.hwnd == 0 {
		return errors.New("CreateWindowEx failed")
	}
	setWindowContext(w.hwnd, w)

	if o.DarkTitleBar {
		on := int32(1)
		// DWMWA_USE_IMMERSIVE_DARK_MODE is 20 since Windows 10 20H1 and 19 before.
		if hr, _, _ := procDwmSetWindowAttr.Call(w.hwnd, 20, uintptr(unsafe.Pointer(&on)), 4); int32(hr) < 0 {
			_, _, _ = procDwmSetWindowAttr.Call(w.hwnd, 19, uintptr(unsafe.Pointer(&on)), 4)
		}
	}

	if o.BeforeShow != nil {
		o.BeforeShow(w.hwnd)
	}

	show := uintptr(swShowNormal)
	if o.Maximized {
		show = swShowMax
	}
	_, _, _ = w32.User32ShowWindow.Call(w.hwnd, show)
	_, _, _ = w32.User32UpdateWindow.Call(w.hwnd)
	_, _, _ = w32.User32SetFocus.Call(w.hwnd)

	if !w.browser.Embed(w.hwnd) {
		if w.closed {
			return ErrClosed
		}
		// Без контекста WM_DESTROY не вызовет PostQuitMessage: иначе WM_QUIT
		// в очереди сразу закрыл бы следующее окно сообщения (MessageBox).
		windowContextSync.Lock()
		delete(windowContext, w.hwnd)
		windowContextSync.Unlock()
		_, _, _ = w32.User32DestroyWindow.Call(w.hwnd)
		return errors.New("WebView2 could not be created")
	}
	w.browser.Resize()

	settings, err := w.browser.GetSettings()
	if err != nil {
		return err
	}
	_ = settings.PutAreDefaultContextMenusEnabled(o.Debug)
	_ = settings.PutAreDevToolsEnabled(o.Debug)
	_ = settings.PutIsStatusBarEnabled(false)
	_ = settings.PutIsZoomControlEnabled(false)
	return nil
}

// Settings gives access to the WebView2 settings object.
func (w *Window) Settings() (*edge.ICoreWebViewSettings, error) { return w.browser.GetSettings() }

// HWND returns the native window handle.
func (w *Window) HWND() uintptr { return w.hwnd }

// Run runs the message loop until the window is closed.
func (w *Window) Run() {
	var msg w32.Msg
	for {
		r, _, _ := w32.User32GetMessageW.Call(uintptr(unsafe.Pointer(&msg)), 0, 0, 0)
		if int32(r) <= 0 {
			return
		}
		if msg.Message == w32.WMApp && msg.Hwnd == 0 {
			w.drain()
			continue
		}
		_, _, _ = w32.User32TranslateMessage.Call(uintptr(unsafe.Pointer(&msg)))
		_, _, _ = w32.User32DispatchMessageW.Call(uintptr(unsafe.Pointer(&msg)))
	}
}

// Terminate stops the message loop.
func (w *Window) Terminate() { _, _, _ = w32.User32PostQuitMessage.Call(0) }

// Close asks the window to close (same as clicking the close button).
func (w *Window) Close() { _, _, _ = w32.User32PostMessageW.Call(w.hwnd, w32.WMClose, 0, 0) }

// Navigate loads a URL.
func (w *Window) Navigate(url string) { w.browser.Navigate(url) }

// Init adds a script that runs before page scripts on every navigation.
func (w *Window) Init(js string) { w.browser.Init(js) }

// Eval runs a script in the current page.
func (w *Window) Eval(js string) { w.browser.Eval(js) }

// Focus moves keyboard focus into the WebView.
func (w *Window) Focus() { w.browser.Focus() }

// Dispatch runs f on the UI thread. The wake-up message is posted to the
// window (not the thread), so it is not lost while a modal loop runs — e.g.
// when the user drags the window or a message box is open.
func (w *Window) Dispatch(f func()) {
	w.m.Lock()
	w.dispatchq = append(w.dispatchq, f)
	w.m.Unlock()
	if w.hwnd != 0 {
		_, _, _ = w32.User32PostMessageW.Call(w.hwnd, w32.WMApp, 0, 0)
	} else {
		_, _, _ = w32.User32PostThreadMessageW.Call(w.mainthread, w32.WMApp, 0, 0)
	}
}

func (w *Window) drain() {
	w.m.Lock()
	q := w.dispatchq
	w.dispatchq = nil
	w.m.Unlock()
	for _, f := range q {
		f()
	}
}

// Bind exposes a Go function to JavaScript as window[name]; calls return a
// Promise. Bound functions run on the UI thread.
func (w *Window) Bind(name string, f interface{}) error {
	v := reflect.ValueOf(f)
	if v.Kind() != reflect.Func {
		return errors.New("only functions can be bound")
	}
	if n := v.Type().NumOut(); n > 2 {
		return errors.New("function may only return a value or a value+error")
	}
	w.m.Lock()
	w.bindings[name] = f
	w.m.Unlock()

	w.Init("(function() { var name = " + jsString(name) + ";" + `
		var RPC = window._rpc = (window._rpc || {nextSeq: 1});
		window[name] = function() {
		  var seq = RPC.nextSeq++;
		  var promise = new Promise(function(resolve, reject) {
			RPC[seq] = { resolve: resolve, reject: reject };
		  });
		  window.external.invoke(JSON.stringify({
			id: seq,
			method: name,
			params: Array.prototype.slice.call(arguments),
		  }));
		  return promise;
		}
	})()`)
	return nil
}
