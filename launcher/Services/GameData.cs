using System;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace SystemGenerator.Launcher.Services
{
    /// <summary>Настройки запуска. Лаунчер пишет их в launcher.json, игра читает при старте.</summary>
    public sealed class LauncherSettings
    {
        [JsonPropertyName("fullscreen")] public bool Fullscreen { get; set; }
        [JsonPropertyName("quality")] public string Quality { get; set; } = "mid";
        [JsonPropertyName("live")] public string Live { get; set; } = "aurora";
        [JsonPropertyName("fx")] public string Fx { get; set; } = "full";
        [JsonPropertyName("keepOpen")] public bool KeepOpen { get; set; }
    }

    /// <summary>Краткая сводка о прогрессе из save.json.</summary>
    public sealed class Profile
    {
        public string Nick = "miron1126";
        public int Level = 1;
        public long Money;
        public int Seen;
        public int Rebirths;
        public long Earned;
        public int Opened;
        public int Rating = 50;
        public int Total = GameData.DefaultTotal;
        public bool Hard;
        public bool HasSave;
        public DateTime? SavedAt;
    }

    public static class GameData
    {
        public const int DefaultTotal = 515;
        public const string Version = "5.3.0";
        static readonly JsonSerializerOptions JsonOpts = new() { WriteIndented = true };

        /// <summary>Папка рядом с лаунчером — там же лежит игра.</summary>
        public static string HomeDir => AppContext.BaseDirectory;

        /// <summary>Та же логика, что и в игре: портативная папка SystemGeneratorData рядом с exe,
        /// иначе %LOCALAPPDATA%\SystemGenerator.</summary>
        public static string DataDir
        {
            get
            {
                string portable = Path.Combine(HomeDir, "SystemGeneratorData");
                if (Directory.Exists(portable)) return portable;
                string? local = Environment.GetEnvironmentVariable("LOCALAPPDATA");
                if (string.IsNullOrEmpty(local)) local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
                return Path.Combine(local, "SystemGenerator");
            }
        }

        public static string SavePath => Path.Combine(DataDir, "save.json");
        public static string SettingsPath => Path.Combine(DataDir, "launcher.json");

        /// <summary>Ищет exe игры рядом с лаунчером, учитывая архитектуру процессора.</summary>
        public static string? FindGame()
        {
            string self = Path.GetFileName(Environment.ProcessPath ?? "SystemGeneratorLauncher.exe");
            var all = Directory.EnumerateFiles(HomeDir, "SystemGenerator*.exe")
                .Where(f => !string.Equals(Path.GetFileName(f), self, StringComparison.OrdinalIgnoreCase))
                .Where(f => !Path.GetFileName(f).Contains("Launcher", StringComparison.OrdinalIgnoreCase))
                .OrderByDescending(f => File.GetLastWriteTimeUtc(f))
                .ToList();
            if (all.Count == 0) return null;
            bool arm = RuntimeInformation.OSArchitecture == Architecture.Arm64;
            string want = arm ? "arm64" : "x64";
            return all.FirstOrDefault(f => Path.GetFileName(f).Contains(want, StringComparison.OrdinalIgnoreCase))
                ?? all.FirstOrDefault(f => !Path.GetFileName(f).Contains(arm ? "x64" : "arm64", StringComparison.OrdinalIgnoreCase))
                ?? all[0];
        }

        public static LauncherSettings LoadSettings()
        {
            try
            {
                if (File.Exists(SettingsPath))
                    return JsonSerializer.Deserialize<LauncherSettings>(File.ReadAllText(SettingsPath)) ?? new LauncherSettings();
            }
            catch { /* повреждённый файл — берём настройки по умолчанию */ }
            return new LauncherSettings();
        }

        public static void SaveSettings(LauncherSettings s)
        {
            Directory.CreateDirectory(DataDir);
            File.WriteAllText(SettingsPath, JsonSerializer.Serialize(s, JsonOpts));
        }

        public static Profile LoadProfile()
        {
            var p = new Profile();
            string path = File.Exists(SavePath) ? SavePath : Path.Combine(DataDir, "save.backup.json");
            if (!File.Exists(path)) return p;
            try
            {
                using var doc = JsonDocument.Parse(File.ReadAllText(path));
                var r = doc.RootElement;
                p.HasSave = true;
                p.SavedAt = File.GetLastWriteTime(path);
                if (r.TryGetProperty("nick", out var n) && n.ValueKind == JsonValueKind.String) p.Nick = n.GetString() ?? p.Nick;
                p.Level = Int(r, "lvl", 1);
                p.Money = Long(r, "money");
                p.Rebirths = Int(r, "reb", 0);
                p.Total = Int(r, "total", DefaultTotal);
                if (r.TryGetProperty("diff", out var df) && df.ValueKind == JsonValueKind.String) p.Hard = df.GetString() == "hard";
                if (r.TryGetProperty("seen", out var seen) && seen.ValueKind == JsonValueKind.Object) p.Seen = seen.EnumerateObject().Count();
                if (r.TryGetProperty("st", out var st) && st.ValueKind == JsonValueKind.Object) { p.Earned = Long(st, "earned"); p.Opened = Int(st, "opened", 0); }
                if (r.TryGetProperty("bank", out var b) && b.ValueKind == JsonValueKind.Object) p.Rating = Int(b, "rating", 50);
            }
            catch { p.HasSave = false; }
            return p;
        }

        static int Int(JsonElement e, string k, int d) => e.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Number && v.TryGetDouble(out var x) ? (int)x : d;
        static long Long(JsonElement e, string k) => e.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Number && v.TryGetDouble(out var x) ? (long)x : 0;

        /// <summary>Копия сохранения в «Документы\System Generator».</summary>
        public static string? Backup()
        {
            if (!File.Exists(SavePath)) return null;
            string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments), "System Generator");
            Directory.CreateDirectory(dir);
            string dst = Path.Combine(dir, $"save-{DateTime.Now:yyyyMMdd-HHmmss}.json");
            File.Copy(SavePath, dst, false);
            return dst;
        }

        public static void Open(string target)
        {
            try { Process.Start(new ProcessStartInfo(target) { UseShellExecute = true }); } catch { }
        }

        public static string Title(int lvl)
        {
            (int l, string t)[] titles = { (1, "Новичок"), (3, "Юзер"), (5, "Продвинутый"), (8, "Сисадмин"), (12, "Инженер"), (16, "Хакер"), (20, "Архитектор ядра"), (25, "Легенда"), (30, "Создатель систем"), (40, "Гуру прошивок"), (50, "Повелитель ядер"), (60, "Мастер загрузчиков"), (70, "Хранитель архива"), (80, "Архитектор миров"), (90, "Бог битов"), (100, "System Generator") };
            return titles.Last(t => lvl >= t.l).t;
        }
    }
}
