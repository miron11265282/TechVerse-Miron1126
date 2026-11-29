#!/usr/bin/env bash
# Сборка System Generator для Windows (x64 и ARM64).
# Работает на Linux, macOS и Windows (Git Bash). Нужен Go 1.24+;
# для пересоздания значка/версии (make_rsrc.py) — Python 3 + Pillow + rsvg-convert.
# Без них используются готовые desktop/rsrc_windows_*.syso из репозитория.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
VER=$(sed -n "s/^SG.VERSION = '\(.*\)';.*/\1/p" "$ROOT/web/js/data.js")
OUT="$ROOT/dist"
mkdir -p "$OUT"

# игра встраивается в exe (go:embed не видит файлы выше папки модуля)
rm -rf "$ROOT/desktop/web"
cp -r "$ROOT/web" "$ROOT/desktop/web"

if python3 -c 'import PIL' 2>/dev/null && command -v rsvg-convert >/dev/null; then
  for ARCH in amd64 arm64; do
    python3 "$ROOT/tools/make_rsrc.py" --version "$VER" --arch "$ARCH" \
      --out "$ROOT/desktop/rsrc_windows_$ARCH.syso" --ico "$OUT/SystemGenerator.ico"
  done
else
  echo "make_rsrc.py пропущен (нет Pillow или rsvg-convert) — беру готовые .syso"
fi

cd "$ROOT/desktop"
for ARCH in amd64 arm64; do
  SUF=x64; [ "$ARCH" = arm64 ] && SUF=arm64
  GOOS=windows GOARCH=$ARCH CGO_ENABLED=0 go build -mod=vendor -trimpath -buildvcs=false \
    -ldflags "-s -w -H windowsgui -X main.Version=$VER" \
    -o "$OUT/SystemGenerator-$VER-windows-$SUF.exe" .
  echo "→ dist/SystemGenerator-$VER-windows-$SUF.exe"
done

# установщик: внутрь кладётся exe игры нужной архитектуры
for ARCH in amd64 arm64; do
  SUF=x64; [ "$ARCH" = arm64 ] && SUF=arm64
  mkdir -p "$ROOT/desktop/setup/payload"
  cp "$OUT/SystemGenerator-$VER-windows-$SUF.exe" "$ROOT/desktop/setup/payload/game.exe"
  if python3 -c 'import PIL' 2>/dev/null && command -v rsvg-convert >/dev/null; then
    python3 "$ROOT/tools/make_rsrc.py" --version "$VER" --arch "$ARCH" --desc "Установка System Generator" --file "SystemGenerator-Setup.exe" \
      --out "$ROOT/desktop/setup/rsrc_windows_$ARCH.syso"
  else
    cp "$ROOT/desktop/rsrc_windows_$ARCH.syso" "$ROOT/desktop/setup/rsrc_windows_$ARCH.syso"
  fi
  GOOS=windows GOARCH=$ARCH CGO_ENABLED=0 go build -mod=vendor -trimpath -buildvcs=false \
    -ldflags "-s -w -H windowsgui -X main.Version=$VER" \
    -o "$OUT/SystemGenerator-$VER-setup-$SUF.exe" ./setup
  echo "→ dist/SystemGenerator-$VER-setup-$SUF.exe"
done
rm -f "$ROOT/desktop/setup/payload/game.exe"
