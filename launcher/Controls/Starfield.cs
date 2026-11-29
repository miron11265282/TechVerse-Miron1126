using System;
using System.Windows;
using System.Windows.Media;

namespace SystemGenerator.Launcher.Controls
{
    /// <summary>Звёздный «гиперпрыжок»: точки летят из центра к краям.
    /// Рисуется через OnRender каждый кадр (CompositionTarget.Rendering).</summary>
    public sealed class Starfield : FrameworkElement
    {
        struct Star { public double X, Y, Z, Speed; public int Color; }

        public static readonly DependencyProperty SpeedProperty =
            DependencyProperty.Register(nameof(Speed), typeof(double), typeof(Starfield), new PropertyMetadata(1.0));

        /// <summary>Множитель скорости (при нажатии «Играть» звёзды ускоряются).</summary>
        public double Speed { get => (double)GetValue(SpeedProperty); set => SetValue(SpeedProperty, value); }

        const int Count = 220;
        readonly Star[] _stars = new Star[Count];
        readonly Random _rnd = new Random(1126);
        readonly Brush[,] _brushes = new Brush[3, 16];
        readonly Pen[,] _pens = new Pen[3, 16];
        TimeSpan _last = TimeSpan.Zero;

        public Starfield()
        {
            IsHitTestVisible = false;
            Color[] palette = { Colors.White, Color.FromRgb(0x7F, 0xD8, 0xFF), Color.FromRgb(0xC4, 0x8B, 0xFF) };
            for (int c = 0; c < 3; c++)
                for (int a = 0; a < 16; a++)
                {
                    var col = palette[c]; col.A = (byte)(a * 17);
                    var b = new SolidColorBrush(col); b.Freeze(); _brushes[c, a] = b;
                    var p = new Pen(b, 1.2); p.Freeze(); _pens[c, a] = p;
                }
            for (int i = 0; i < Count; i++) _stars[i] = NewStar(true);
            Loaded += (_, _) => CompositionTarget.Rendering += OnFrame;
            Unloaded += (_, _) => CompositionTarget.Rendering -= OnFrame;
        }

        Star NewStar(bool anywhere) => new Star
        {
            X = _rnd.NextDouble() * 2 - 1,
            Y = _rnd.NextDouble() * 2 - 1,
            Z = anywhere ? 0.05 + _rnd.NextDouble() * 0.95 : 1.0,
            Speed = 0.6 + _rnd.NextDouble() * 0.8,
            Color = _rnd.Next(10) < 7 ? 0 : _rnd.Next(1, 3)
        };

        void OnFrame(object? sender, EventArgs e)
        {
            if (e is not RenderingEventArgs re) return;
            double dt = _last == TimeSpan.Zero ? 0.016 : (re.RenderingTime - _last).TotalSeconds;
            if (dt <= 0) return;
            _last = re.RenderingTime;
            dt = Math.Min(dt, 0.05);
            double sp = Speed;
            for (int i = 0; i < Count; i++)
            {
                _stars[i].Z -= dt * 0.16 * _stars[i].Speed * sp;
                if (_stars[i].Z <= 0.02) _stars[i] = NewStar(false);
            }
            InvalidateVisual();
        }

        protected override void OnRender(DrawingContext dc)
        {
            double w = ActualWidth, h = ActualHeight;
            if (w <= 0 || h <= 0) return;
            double cx = w / 2, cy = h * 0.42, scale = Math.Max(w, h) * 0.5, sp = Speed;
            for (int i = 0; i < Count; i++)
            {
                var s = _stars[i];
                double k = 1 / s.Z, x = cx + s.X * k * scale * 0.35, y = cy + s.Y * k * scale * 0.35;
                if (x < -10 || y < -10 || x > w + 10 || y > h + 10) { _stars[i] = NewStar(false); continue; }
                double near = 1 - s.Z;
                int a = Math.Clamp((int)(near * 15) + 2, 1, 15);
                double r = 0.5 + near * near * 2.4;
                if (sp > 1.5)
                {
                    // на скорости — следы-штрихи
                    double k2 = 1 / Math.Min(1, s.Z + 0.05 * sp), x2 = cx + s.X * k2 * scale * 0.35, y2 = cy + s.Y * k2 * scale * 0.35;
                    dc.DrawLine(_pens[s.Color, a], new Point(x2, y2), new Point(x, y));
                }
                dc.DrawEllipse(_brushes[s.Color, a], null, new Point(x, y), r, r);
            }
        }
    }
}
