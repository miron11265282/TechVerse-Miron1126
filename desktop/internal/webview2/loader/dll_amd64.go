//go:build windows

package loader

import _ "embed"

//go:embed sdk/WebView2Loader_x64.dll
var loaderDLL []byte
