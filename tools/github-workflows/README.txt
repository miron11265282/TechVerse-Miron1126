Файлы автосборки GitHub Actions. Чтобы они заработали, скопируйте их в папку
.github\workflows в корне проекта (создайте её), затем сделайте commit и push.

pages.yml           — публикует веб-версию игры на GitHub Pages
release.yml         — по тегу v* собирает exe (x64, ARM64) и apk и создаёт релиз
android-gradle.yml  — ручная сборка apk официальными инструментами (Gradle)
launcher.yml        — сборка C#-лаунчера (WPF, .NET 8) на Windows
