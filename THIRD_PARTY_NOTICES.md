# Сторонние компоненты

Игра (`web/`) не использует сторонних библиотек, шрифтов или картинок: весь код, звуки, эмблемы и обои созданы для System Generator.

Программа для Windows (`desktop/`) включает:

| Компонент | Где | Лицензия |
|---|---|---|
| [go-webview2](https://github.com/jchv/go-webview2) — изменённая копия (окно, загрузчик, исправления) | `desktop/internal/webview2/` | MIT, © 2020 John Chadwick, © 2017 Serge Zaitsev — [LICENSE](desktop/internal/webview2/LICENSE) |
| WebView2Loader.dll из Microsoft Edge WebView2 SDK (подписан Microsoft) | `desktop/internal/webview2/loader/sdk/` | BSD 3-Clause, © Microsoft Corporation — [LICENSE.txt](desktop/internal/webview2/loader/sdk/LICENSE.txt) |
| [golang.org/x/sys](https://pkg.go.dev/golang.org/x/sys) v0.40.0 | `desktop/vendor/golang.org/x/sys/` | BSD 3-Clause, © The Go Authors — [LICENSE](desktop/vendor/golang.org/x/sys/LICENSE) |
| Среда выполнения и стандартная библиотека Go (входят в exe) | — | BSD 3-Clause, © The Go Authors |

Приложение для Android использует только системный WebView и не содержит сторонних библиотек.
