#!/usr/bin/env python3
"""Создаёт тяжёлые ресурсы игры в web/assets и файл web/assets/manifest.js:
HD-обои (wallpapers.py) и саундтрек (music.py). Нужны numpy, scipy, Pillow и ffmpeg.
Готовые файлы не пересоздаются. Флаг --lite пишет пустой манифест (сборка без ресурсов)."""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'web', 'assets')
sys.path.insert(0, HERE)


def main():
    os.makedirs(OUT, exist_ok=True)
    if '--lite' in sys.argv:
        data = {'wall': [], 'music': [], 'k4': False}
    else:
        import music
        import wallpapers
        wallpapers.main(os.path.join(OUT, 'wall'))
        music.main(os.path.join(OUT, 'music'))
        data = {'wall': json.load(open(os.path.join(OUT, 'wall', 'wallpapers.json'), encoding='utf-8')),
                'music': json.load(open(os.path.join(OUT, 'music', 'music.json'), encoding='utf-8')),
                'k4': os.path.isdir(os.path.join(OUT, 'wall', '4k'))}
    with open(os.path.join(OUT, 'manifest.js'), 'w', encoding='utf-8') as f:
        f.write('/* создано tools/assets/make_assets.py */\nSG.ASSETS = ' + json.dumps(data, ensure_ascii=False) + ';\n')
    print('manifest:', len(data['wall']), 'обоев,', len(data['music']), 'треков')


if __name__ == '__main__':
    main()
