# System Generator — лаунчер на C#

Небольшая программа на C# (WPF, .NET 8), которая запускает игру:

- анимированный экран: звёздный «гиперпрыжок» и северное сияние, при нажатии «Играть» звёзды разгоняются;
- профиль из сохранения: ник, уровень, баланс, коллекция, кредитный рейтинг, звёзды перерождения;
- настройки запуска: качество графики, живой WebGL-фон, эффекты, полноэкранный режим;
- кнопки «Открыть папку сохранений» и «Сделать резервную копию» (в «Документы\System Generator»).

Лаунчер записывает настройки в `launcher.json` в папке сохранений и запускает игру с аргументами
`--launcher --fullscreen|--windowed --quality=… --live=… --fx=…`. Игра (EXE) читает их при старте.

## Как собрать

Нужен [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0).

```
dotnet publish launcher/SystemGenerator.Launcher.csproj -c Release -r win-x64 --self-contained false -o out
```

Получится `out/SystemGeneratorLauncher.exe` (несколько сотен КБ, нужен установленный .NET 8 Desktop Runtime).
Без установленного .NET: добавь `--self-contained true` — файл станет большим (~150 МБ), зато запустится везде.

Положи `SystemGeneratorLauncher.exe` в ту же папку, где лежит `SystemGenerator-…-windows-x64.exe`
(или `-arm64.exe`) — лаунчер найдёт игру сам и выберет версию под процессор.

Через GitHub: файл `tools/github-workflows/launcher.yml` собирает лаунчер на Windows автоматически.
