//go:build windows

package main

import (
	"unsafe"

	"golang.org/x/sys/windows"
)

var (
	user32  = windows.NewLazySystemDLL("user32.dll")
	shell32 = windows.NewLazySystemDLL("shell32.dll")

	procFindWindowW             = user32.NewProc("FindWindowW")
	procShowWindow              = user32.NewProc("ShowWindow")
	procIsIconic                = user32.NewProc("IsIconic")
	procSetForegroundWindow     = user32.NewProc("SetForegroundWindow")
	procGetWindowPlacement      = user32.NewProc("GetWindowPlacement")
	procSetWindowPlacement      = user32.NewProc("SetWindowPlacement")
	procGetWindowLongPtrW       = user32.NewProc("GetWindowLongPtrW")
	procSetWindowLongPtrW       = user32.NewProc("SetWindowLongPtrW")
	procSetWindowPos            = user32.NewProc("SetWindowPos")
	procMonitorFromWindow       = user32.NewProc("MonitorFromWindow")
	procMonitorFromRect         = user32.NewProc("MonitorFromRect")
	procGetMonitorInfoW         = user32.NewProc("GetMonitorInfoW")
	procGetDpiForSystem         = user32.NewProc("GetDpiForSystem")
	procGetKeyState             = user32.NewProc("GetKeyState")
	procMessageBeep             = user32.NewProc("MessageBeep")
	procSetAppUserModelID       = shell32.NewProc("SetCurrentProcessExplicitAppUserModelID")
	procSystemParametersInfoW   = user32.NewProc("SystemParametersInfoW")
	procSetProcessDpiAwarenessC = user32.NewProc("SetProcessDpiAwarenessContext")
)

const (
	gwlStyle = ^uintptr(15) // -16

	wsCaption     = 0x00C00000
	wsThickFrame  = 0x00040000
	wsSysMenu     = 0x00080000
	wsMinimizeBox = 0x00020000
	wsMaximizeBox = 0x00010000
	wsOverlapped  = wsCaption | wsSysMenu | wsThickFrame | wsMinimizeBox | wsMaximizeBox

	swpNoSize        = 0x0001
	swpNoMove        = 0x0002
	swpNoZOrder      = 0x0004
	swpFrameChanged  = 0x0020
	swpNoOwnerZOrder = 0x0200

	swHide    = 0
	swRestore = 9

	vkReturn = 0x0D
	vkMenu   = 0x12
	vkF11    = 0x7A

	mbOK            = 0x00000000
	mbYesNoCancel   = 0x00000003
	mbIconError     = 0x00000010
	mbIconInfo      = 0x00000040
	mbSetForeground = 0x00010000
	idYes           = 6
	idNo            = 7
)

type point struct{ X, Y int32 }

type rect struct{ Left, Top, Right, Bottom int32 }

type windowPlacement struct {
	Length           uint32
	Flags            uint32
	ShowCmd          uint32
	PtMinPosition    point
	PtMaxPosition    point
	RcNormalPosition rect
}

type monitorInfo struct {
	CbSize    uint32
	RcMonitor rect
	RcWork    rect
	DwFlags   uint32
}

func utf16(s string) *uint16 { p, _ := windows.UTF16PtrFromString(s); return p }

func messageBox(text string, flags uint32) int {
	r, _ := windows.MessageBox(0, utf16(text), utf16(appTitle), flags|mbSetForeground)
	return int(r)
}

func findWindow(class string) uintptr {
	h, _, _ := procFindWindowW.Call(uintptr(unsafe.Pointer(utf16(class))), 0)
	return h
}

func bringToFront(h uintptr) {
	if r, _, _ := procIsIconic.Call(h); r != 0 {
		_, _, _ = procShowWindow.Call(h, swRestore)
	}
	_, _, _ = procSetForegroundWindow.Call(h)
}

func getPlacement(h uintptr) (windowPlacement, bool) {
	wp := windowPlacement{Length: uint32(unsafe.Sizeof(windowPlacement{}))}
	r, _, _ := procGetWindowPlacement.Call(h, uintptr(unsafe.Pointer(&wp)))
	return wp, r != 0
}

func setPlacement(h uintptr, wp windowPlacement) {
	wp.Length = uint32(unsafe.Sizeof(windowPlacement{}))
	_, _, _ = procSetWindowPlacement.Call(h, uintptr(unsafe.Pointer(&wp)))
}

func getStyle(h uintptr) uintptr {
	r, _, _ := procGetWindowLongPtrW.Call(h, gwlStyle)
	return r
}

func setStyle(h, style uintptr) {
	_, _, _ = procSetWindowLongPtrW.Call(h, gwlStyle, style)
}

func setWindowPos(h uintptr, x, y, w, ht int32, flags uintptr) {
	_, _, _ = procSetWindowPos.Call(h, 0, uintptr(x), uintptr(y), uintptr(w), uintptr(ht), flags)
}

func monitorRect(h uintptr) rect {
	mon, _, _ := procMonitorFromWindow.Call(h, 2) // MONITOR_DEFAULTTONEAREST
	mi := monitorInfo{CbSize: uint32(unsafe.Sizeof(monitorInfo{}))}
	_, _, _ = procGetMonitorInfoW.Call(mon, uintptr(unsafe.Pointer(&mi)))
	return mi.RcMonitor
}

// onSomeMonitor reports whether a rectangle is at least partly visible.
func onSomeMonitor(r rect) bool {
	mon, _, _ := procMonitorFromRect.Call(uintptr(unsafe.Pointer(&r)), 0) // MONITOR_DEFAULTTONULL
	return mon != 0
}

func workArea() rect {
	var r rect
	ok, _, _ := procSystemParametersInfoW.Call(0x0030, 0, uintptr(unsafe.Pointer(&r)), 0) // SPI_GETWORKAREA
	if ok == 0 || r.Right <= r.Left {
		return rect{0, 0, 1280, 800}
	}
	return r
}

func systemDPI() int {
	if procGetDpiForSystem.Find() == nil {
		if d, _, _ := procGetDpiForSystem.Call(); d >= 72 {
			return int(d)
		}
	}
	return 96
}

func keyDown(vk uintptr) bool {
	r, _, _ := procGetKeyState.Call(vk)
	return int16(r) < 0
}

func setAppUserModelID(id string) {
	if procSetAppUserModelID.Find() == nil {
		_, _, _ = procSetAppUserModelID.Call(uintptr(unsafe.Pointer(utf16(id))))
	}
}

// ensureDPIAware is a fallback for the manifest setting (e.g. when the binary
// was built without the resource file).
func ensureDPIAware() {
	if procSetProcessDpiAwarenessC.Find() == nil {
		_, _, _ = procSetProcessDpiAwarenessC.Call(^uintptr(3)) // DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2 (-4)
	}
}

func openURL(u string) error {
	return windows.ShellExecute(0, utf16("open"), utf16(u), nil, nil, windows.SW_SHOWNORMAL)
}
