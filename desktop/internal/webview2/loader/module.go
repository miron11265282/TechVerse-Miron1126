//go:build windows

// Package loader finds the installed Microsoft Edge WebView2 Runtime and
// creates WebView2 environments.
//
// Fork of github.com/jchv/go-webview2/webviewloader (MIT). The original loads
// the embedded WebView2Loader.dll straight from memory with a custom PE loader;
// antivirus heuristics dislike that technique, so this version writes the
// Microsoft-signed DLL into the application data folder once and loads it with
// a regular LoadLibraryEx call using the full path.
package loader

import (
	"bytes"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sync"
	"unsafe"

	"golang.org/x/sys/windows"
)

var (
	// Dir is the folder WebView2Loader.dll is extracted to. Set it before the
	// first call; when empty, %LOCALAPPDATA%\<exe name> is used.
	Dir string

	once        sync.Once
	errLoad     error
	procCreate  *windows.Proc
	procCompare *windows.Proc
	procVersion *windows.Proc
)

func load() error {
	once.Do(func() {
		dir := Dir
		if dir == "" {
			base, err := os.UserCacheDir()
			if err != nil {
				errLoad = err
				return
			}
			exe, _ := os.Executable()
			dir = filepath.Join(base, filepath.Base(exe))
		}
		if err := os.MkdirAll(dir, 0o755); err != nil {
			errLoad = err
			return
		}
		path := filepath.Join(dir, "WebView2Loader.dll")
		if cur, err := os.ReadFile(path); err != nil || !bytes.Equal(cur, loaderDLL) {
			tmp := path + ".tmp"
			if err := os.WriteFile(tmp, loaderDLL, 0o644); err != nil {
				errLoad = err
				return
			}
			if err := os.Rename(tmp, path); err != nil {
				_ = os.Remove(tmp)
				// The DLL may be in use by another running copy; it is identical
				// in that case, so loading the existing file is fine.
				if _, statErr := os.Stat(path); statErr != nil {
					errLoad = err
					return
				}
			}
		}
		h, err := windows.LoadLibraryEx(path, 0, windows.LOAD_LIBRARY_SEARCH_DLL_LOAD_DIR|windows.LOAD_LIBRARY_SEARCH_SYSTEM32)
		if err != nil {
			// LOAD_LIBRARY_SEARCH_* flags need KB2533623 on Windows 7.
			h, err = windows.LoadLibraryEx(path, 0, windows.LOAD_WITH_ALTERED_SEARCH_PATH)
		}
		if err != nil {
			errLoad = fmt.Errorf("LoadLibrary %s: %w", path, err)
			return
		}
		dll := &windows.DLL{Name: path, Handle: h}
		if procCreate, err = dll.FindProc("CreateCoreWebView2EnvironmentWithOptions"); err != nil {
			errLoad = err
			return
		}
		procCompare, _ = dll.FindProc("CompareBrowserVersions")
		procVersion, _ = dll.FindProc("GetAvailableCoreWebView2BrowserVersionString")
	})
	return errLoad
}

// CompareBrowserVersions compares two runtime versions: -1 if v1 < v2, 0 if
// equal, 1 if v1 > v2.
func CompareBrowserVersions(v1, v2 string) (int, error) {
	if err := load(); err != nil {
		return 0, err
	}
	if procCompare == nil {
		return 0, errors.New("CompareBrowserVersions is not available")
	}
	p1, err := windows.UTF16PtrFromString(v1)
	if err != nil {
		return 0, err
	}
	p2, err := windows.UTF16PtrFromString(v2)
	if err != nil {
		return 0, err
	}
	var result int32
	hr, _, _ := procCompare.Call(uintptr(unsafe.Pointer(p1)), uintptr(unsafe.Pointer(p2)), uintptr(unsafe.Pointer(&result)))
	if int32(hr) < 0 {
		return 0, fmt.Errorf("CompareBrowserVersions: HRESULT 0x%08X", uint32(hr))
	}
	return int(result), nil
}

// GetInstalledVersion returns the version of the installed WebView2 Runtime,
// or an empty string when no runtime is installed.
func GetInstalledVersion() (string, error) {
	if err := load(); err != nil {
		return "", err
	}
	if procVersion == nil {
		return "", errors.New("GetAvailableCoreWebView2BrowserVersionString is not available")
	}
	var result *uint16
	hr, _, _ := procVersion.Call(0, uintptr(unsafe.Pointer(&result)))
	defer windows.CoTaskMemFree(unsafe.Pointer(result))
	if int32(hr) < 0 {
		if hr&0xFFFF == uintptr(windows.ERROR_FILE_NOT_FOUND) {
			return "", nil
		}
		return "", fmt.Errorf("GetAvailableCoreWebView2BrowserVersionString: HRESULT 0x%08X", uint32(hr))
	}
	return windows.UTF16PtrToString(result), nil
}

// CreateCoreWebView2EnvironmentWithOptions calls the routine of the same name
// in WebView2Loader.dll.
func CreateCoreWebView2EnvironmentWithOptions(browserExecutableFolder, userDataFolder *uint16, environmentOptions uintptr, environmentCompletedHandle uintptr) (uintptr, error) {
	if err := load(); err != nil {
		return 0, err
	}
	res, _, _ := procCreate.Call(
		uintptr(unsafe.Pointer(browserExecutableFolder)),
		uintptr(unsafe.Pointer(userDataFolder)),
		environmentOptions,
		environmentCompletedHandle,
	)
	return res, nil
}
