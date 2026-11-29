using System;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media.Animation;
using SystemGenerator.Launcher.Services;

namespace SystemGenerator.Launcher
{
    public partial class MainWindow : Window
    {
        LauncherSettings _settings = new LauncherSettings();
        string? _game;
        bool _starting;

        public MainWindow()
        {
            InitializeComponent();
            Loaded += (_, _) => Init();
        }

        void Init()
        {
            VersionText.Text = "версия " + GameData.Version + " · C# лаунчер";
            _settings = GameData.LoadSettings();
            Check(QualityPanel, _settings.Quality, "mid");
            Check(LivePanel, _settings.Live, "aurora");
            Check(FxPanel, _settings.Fx, "full");
            FullscreenBox.IsChecked = _settings.Fullscreen;
            KeepOpenBox.IsChecked = _settings.KeepOpen;
            LoadProfile();

            _game = GameData.FindGame();
            if (_game == null)
            {
                PlayButton.IsEnabled = false;
                StatusText.Text = "Игра не найдена";
                GameText.Text = "Положи лаунчер в одну папку с SystemGenerator-…-windows-x64.exe";
            }
            else
            {
                GameText.Text = Path.GetFileName(_game);
            }
        }

        static void Check(Panel panel, string value, string fallback)
        {
            var all = panel.Children.OfType<RadioButton>().ToList();
            var rb = all.FirstOrDefault(r => (string)r.Tag == value) ?? all.FirstOrDefault(r => (string)r.Tag == fallback);
            if (rb != null) rb.IsChecked = true;
        }

        static string Picked(Panel panel, string fallback) =>
            panel.Children.OfType<RadioButton>().FirstOrDefault(r => r.IsChecked == true)?.Tag as string ?? fallback;

        void LoadProfile()
        {
            var p = GameData.LoadProfile();
            var ru = CultureInfo.GetCultureInfo("ru-RU");
            NickText.Text = p.Nick;
            AvatarText.Text = string.IsNullOrEmpty(p.Nick) ? "?" : p.Nick.Substring(0, 1).ToUpper(ru);
            TitleText.Text = $"ур. {p.Level} · {GameData.Title(p.Level)}" + (p.Rebirths > 0 ? $" · ★{p.Rebirths}" : "") + (p.Hard ? " · ☠" : "");
            MoneyText.Text = "$" + p.Money.ToString("N0", ru);
            EarnedText.Text = "$" + p.Earned.ToString("N0", ru);
            CollectionText.Text = $"{p.Seen} / {p.Total}";
            CollectionBar.Maximum = p.Total;
            CollectionBar.Value = Math.Min(p.Total, p.Seen);
            RatingText.Text = $"{p.Rating} / 100";
            SavedText.Text = p.HasSave
                ? $"Сохранение от {p.SavedAt:dd.MM.yyyy HH:mm}"
                : "Сохранения пока нет — оно появится после первого запуска игры.";
        }

        void StoreSettings()
        {
            _settings.Quality = Picked(QualityPanel, "mid");
            _settings.Live = Picked(LivePanel, "aurora");
            _settings.Fx = Picked(FxPanel, "full");
            _settings.Fullscreen = FullscreenBox.IsChecked == true;
            _settings.KeepOpen = KeepOpenBox.IsChecked == true;
            try { GameData.SaveSettings(_settings); }
            catch (Exception ex) { StatusText.Text = "Не удалось сохранить настройки: " + ex.Message; }
        }

        async void Play_Click(object sender, RoutedEventArgs e)
        {
            if (_starting || _game == null) return;
            _starting = true;
            StoreSettings();
            StatusText.Text = "Запуск…";

            // «прыжок»: звёзды разгоняются
            var warp = new DoubleAnimation(1, 7, TimeSpan.FromMilliseconds(700)) { EasingFunction = new QuadraticEase { EasingMode = EasingMode.EaseIn } };
            Stars.BeginAnimation(Controls.Starfield.SpeedProperty, warp);

            try
            {
                var psi = new ProcessStartInfo(_game)
                {
                    UseShellExecute = false,
                    WorkingDirectory = Path.GetDirectoryName(_game) ?? GameData.HomeDir
                };
                psi.ArgumentList.Add("--launcher");
                psi.ArgumentList.Add(_settings.Fullscreen ? "--fullscreen" : "--windowed");
                psi.ArgumentList.Add("--quality=" + _settings.Quality);
                psi.ArgumentList.Add("--live=" + _settings.Live);
                psi.ArgumentList.Add("--fx=" + _settings.Fx);
                Process.Start(psi);
            }
            catch (Exception ex)
            {
                Stars.BeginAnimation(Controls.Starfield.SpeedProperty, null);
                StatusText.Text = "Не удалось запустить";
                GameText.Text = ex.Message;
                _starting = false;
                return;
            }

            await Task.Delay(900);
            if (_settings.KeepOpen)
            {
                Stars.BeginAnimation(Controls.Starfield.SpeedProperty, new DoubleAnimation(1, TimeSpan.FromMilliseconds(900)));
                StatusText.Text = "Игра запущена";
                _starting = false;
                return;
            }
            var fade = new DoubleAnimation(0, TimeSpan.FromMilliseconds(250));
            fade.Completed += (_, _) => Close();
            Root.BeginAnimation(OpacityProperty, fade);
        }

        void OpenSaves_Click(object sender, RoutedEventArgs e)
        {
            try { Directory.CreateDirectory(GameData.DataDir); } catch { }
            GameData.Open(GameData.DataDir);
        }

        void Backup_Click(object sender, RoutedEventArgs e)
        {
            try
            {
                string? path = GameData.Backup();
                if (path == null) MessageBox.Show(this, "Файла сохранения пока нет. Запусти игру хотя бы один раз.", "Резервная копия", MessageBoxButton.OK, MessageBoxImage.Information);
                else MessageBox.Show(this, "Копия сохранена:\n" + path, "Резервная копия", MessageBoxButton.OK, MessageBoxImage.Information);
            }
            catch (Exception ex)
            {
                MessageBox.Show(this, "Не получилось: " + ex.Message, "Резервная копия", MessageBoxButton.OK, MessageBoxImage.Warning);
            }
        }

        void Refresh_Click(object sender, RoutedEventArgs e) => LoadProfile();

        void Min_Click(object sender, RoutedEventArgs e) => WindowState = WindowState.Minimized;

        void Close_Click(object sender, RoutedEventArgs e)
        {
            StoreSettings();
            Close();
        }

        protected override void OnActivated(EventArgs e)
        {
            base.OnActivated(e);
            // вернулись из игры — показать свежий прогресс
            if (IsLoaded && !_starting) LoadProfile();
        }
    }
}
