#!/usr/bin/env python3
"""Генерирует ресурсы Windows для System Generator.exe без сторонних утилит.

Создаёт COFF-объект (.syso), который Go-линкер сам добавляет в exe:
  * RT_GROUP_ICON 1 + RT_ICON 1..N — значок программы (10 размеров);
  * RT_VERSION 1 — «Сведения» в свойствах файла;
  * RT_MANIFEST 1 — PerMonitorV2 DPI, Common Controls 6, совместимость с Windows 7–11.
Заодно пишет обычный .ico (для README, ярлыков и установщика).

Использование:
  python3 tools/make_rsrc.py --version 2.0.0 --arch amd64 \
      --out desktop/rsrc_windows_amd64.syso --ico dist/SystemGenerator.ico
Требуется Pillow и rsvg-convert (librsvg) для отрисовки SVG.
"""
import argparse
import io
import os
import struct
import subprocess
import sys
import tempfile

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'art')

ICON_SIZES = [16, 20, 24, 32, 40, 48, 64, 96, 128, 256]
SMALL_SVG = os.path.join(ART, 'logo-small.svg')   # упрощённый рисунок для 16–24 px
MAIN_SVG = os.path.join(ART, 'logo.svg')

RT_ICON, RT_GROUP_ICON, RT_VERSION, RT_MANIFEST = 3, 14, 16, 24
LANG_EN_US = 0x0409

MACHINES = {  # COFF machine, relocation IMAGE_REL_*_ADDR32NB
    'amd64': (0x8664, 0x0003),
    'arm64': (0xAA64, 0x0002),
    '386': (0x014C, 0x0007),
}


def render(svg, size):
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, 'i.png')
        subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size), svg, '-o', out], check=True)
        return Image.open(out).convert('RGBA').copy()


def dib(im):
    """32-битный DIB для RT_ICON: BITMAPINFOHEADER + XOR (снизу вверх) + AND-маска."""
    w, h = im.size
    px = im.load()
    hdr = struct.pack('<IiiHHIIiiII', 40, w, h * 2, 1, 32, 0, 0, 0, 0, 0, 0)
    xor = bytearray()
    for y in range(h - 1, -1, -1):
        for x in range(w):
            r, g, b, a = px[x, y]
            xor += bytes((b, g, r, a))
    stride = ((w + 31) // 32) * 4
    mask = bytearray()
    for y in range(h - 1, -1, -1):
        row = bytearray(stride)
        for x in range(w):
            if px[x, y][3] == 0:
                row[x // 8] |= 0x80 >> (x % 8)
        mask += row
    return hdr + bytes(xor) + bytes(mask)


def icon_images():
    imgs = []
    for s in ICON_SIZES:
        im = render(SMALL_SVG if s <= 24 else MAIN_SVG, s)
        if s >= 128:
            buf = io.BytesIO()
            im.save(buf, 'PNG', optimize=True)
            data = buf.getvalue()
        else:
            data = dib(im)
        imgs.append((s, data))
    return imgs


def ico_file(imgs):
    out = struct.pack('<HHH', 0, 1, len(imgs))
    off = 6 + 16 * len(imgs)
    body = b''
    for s, data in imgs:
        d = 0 if s >= 256 else s
        out += struct.pack('<BBBBHHII', d, d, 0, 0, 1, 32, len(data), off + len(body))
        body += data
    return out + body


def group_icon(imgs):
    out = struct.pack('<HHH', 0, 1, len(imgs))
    for i, (s, data) in enumerate(imgs, 1):
        d = 0 if s >= 256 else s
        out += struct.pack('<BBBBHHIH', d, d, 0, 0, 1, 32, len(data), i)
    return out


# ---------- VS_VERSIONINFO ----------
def _pad4(b):
    return b + b'\0' * (-len(b) % 4)


def _block(key, value=b'', wtype=1, value_len=None, children=()):
    k = (key + '\0').encode('utf-16-le')
    body = _pad4(struct.pack('<HHH', 0, 0, 0) + k)
    if value:
        body = _pad4(body + value)
    for c in children:
        body = _pad4(body) + c
    if value_len is None:
        value_len = len(value) // 2 if wtype == 1 else len(value)
    return struct.pack('<HHH', len(body), value_len, wtype) + body[6:]


def _string(key, val):
    v = (val + '\0').encode('utf-16-le')
    return _block(key, v, 1, len(v) // 2)


def version_info(ver, strings):
    parts = [int(x) for x in (ver.split('.') + ['0', '0', '0'])[:4]]
    ms, ls = (parts[0] << 16) | parts[1], (parts[2] << 16) | parts[3]
    fixed = struct.pack('<13I', 0xFEEF04BD, 0x00010000, ms, ls, ms, ls, 0x3F, 0,
                        0x00040004, 1, 0, 0, 0)
    table = _block('040904B0', children=[_string(k, v) for k, v in strings])
    sfi = _block('StringFileInfo', children=[table])
    var = _block('Translation', struct.pack('<HH', 0x0409, 0x04B0), 0, 4)
    vfi = _block('VarFileInfo', children=[var])
    return _block('VS_VERSION_INFO', fixed, 0, len(fixed), [sfi, vfi])


MANIFEST = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0" xmlns:asmv3="urn:schemas-microsoft-com:asm.v3">
  <assemblyIdentity type="win32" name="miron1126.SystemGenerator" version="{ver4}" processorArchitecture="{arch}"/>
  <description>miron1126 TechVerse</description>
  <dependency>
    <dependentAssembly>
      <assemblyIdentity type="win32" name="Microsoft.Windows.Common-Controls" version="6.0.0.0" processorArchitecture="*" publicKeyToken="6595b64144ccf1df" language="*"/>
    </dependentAssembly>
  </dependency>
  <trustInfo xmlns="urn:schemas-microsoft-com:asm.v3">
    <security>
      <requestedPrivileges>
        <requestedExecutionLevel level="asInvoker" uiAccess="false"/>
      </requestedPrivileges>
    </security>
  </trustInfo>
  <compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1">
    <application>
      <supportedOS Id="{{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}}"/>
      <supportedOS Id="{{1f676c76-80e1-4239-95bb-83d0f6d0da78}}"/>
      <supportedOS Id="{{4a2f28e3-53b9-4441-ba9c-d69d4a4a6e38}}"/>
      <supportedOS Id="{{35138b9a-5d96-4fbd-8e2d-a2440225f93a}}"/>
    </application>
  </compatibility>
  <asmv3:application>
    <asmv3:windowsSettings>
      <dpiAware xmlns="http://schemas.microsoft.com/SMI/2005/WindowsSettings">true/pm</dpiAware>
      <dpiAwareness xmlns="http://schemas.microsoft.com/SMI/2016/WindowsSettings">PerMonitorV2, PerMonitor</dpiAwareness>
      <longPathAware xmlns="http://schemas.microsoft.com/SMI/2016/WindowsSettings">true</longPathAware>
      <activeCodePage xmlns="http://schemas.microsoft.com/SMI/2019/WindowsSettings">UTF-8</activeCodePage>
    </asmv3:windowsSettings>
  </asmv3:application>
</assembly>
'''


# ---------- дерево ресурсов + COFF ----------
def build_rsrc(res):
    """res: {type: {id: (lang, bytes)}} → (данные секции, смещения полей для релокаций)."""
    types = sorted(res)
    dirs = []        # (offset, [(id, target_kind, target)])

    def dir_size(n):
        return 16 + 8 * n

    # 1) размеры каталогов: корень, по одному на тип, по одному на (тип, id)
    off = dir_size(len(types))
    type_dir_off, name_dir_off = {}, {}
    for t in types:
        type_dir_off[t] = off
        off += dir_size(len(res[t]))
    for t in types:
        for i in sorted(res[t]):
            name_dir_off[(t, i)] = off
            off += dir_size(1)
    data_entry_off = {}
    for t in types:
        for i in sorted(res[t]):
            data_entry_off[(t, i)] = off
            off += 16
    blob_off = {}
    for t in types:
        for i in sorted(res[t]):
            off += -off % 8
            blob_off[(t, i)] = off
            off += len(res[t][i][1])
    total = off + (-off % 8)

    buf = bytearray(total)

    def put_dir(at, entries):
        struct.pack_into('<IIHHHH', buf, at, 0, 0, 0, 0, 0, len(entries))
        for k, (ident, target) in enumerate(entries):
            struct.pack_into('<II', buf, at + 16 + 8 * k, ident, target)

    put_dir(0, [(t, 0x80000000 | type_dir_off[t]) for t in types])
    relocs = []
    for t in types:
        put_dir(type_dir_off[t], [(i, 0x80000000 | name_dir_off[(t, i)]) for i in sorted(res[t])])
        for i in sorted(res[t]):
            lang, data = res[t][i]
            put_dir(name_dir_off[(t, i)], [(lang, data_entry_off[(t, i)])])
            de = data_entry_off[(t, i)]
            struct.pack_into('<IIII', buf, de, blob_off[(t, i)], len(data), 0, 0)
            relocs.append(de)  # поле OffsetToData — RVA, правит линкер
            buf[blob_off[(t, i)]:blob_off[(t, i)] + len(data)] = data
    return bytes(buf), relocs


def coff(section, relocs, machine, rel_type):
    hdr_size, sec_size = 20, 40
    raw_ptr = hdr_size + sec_size
    rel_ptr = raw_ptr + len(section)
    sym_ptr = rel_ptr + 10 * len(relocs)
    out = struct.pack('<HHIIIHH', machine, 1, 0, sym_ptr, 1, 0, 0)
    out += struct.pack('<8sIIIIIIHHI', b'.rsrc', 0, 0, len(section), raw_ptr, rel_ptr, 0,
                       len(relocs), 0, 0x40000040)
    out += section
    for r in relocs:
        out += struct.pack('<IIH', r, 0, rel_type)
    out += struct.pack('<8sIhHBB', b'.rsrc', 0, 1, 0, 3, 0)   # IMAGE_SYM_CLASS_STATIC
    out += struct.pack('<I', 4)                               # пустая таблица строк
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--version', default='2.0.0')
    ap.add_argument('--arch', default='amd64', choices=sorted(MACHINES))
    ap.add_argument('--out', required=True)
    ap.add_argument('--ico')
    ap.add_argument('--desc', default='miron1126 TechVerse')
    ap.add_argument('--file', default='SystemGenerator.exe')
    a = ap.parse_args()

    imgs = icon_images()
    ver4 = '.'.join((a.version.split('.') + ['0', '0', '0'])[:4])
    strings = [
        ('CompanyName', 'miron1126'),
        ('FileDescription', a.desc),
        ('FileVersion', ver4),
        ('InternalName', a.file.rsplit('.', 1)[0]),
        ('LegalCopyright', '© 2026 miron1126'),
        ('OriginalFilename', a.file),
        ('ProductName', 'miron1126 TechVerse'),
        ('ProductVersion', a.version),
        ('Comments', 'Фан-игра: кейсы с операционными системами'),
    ]
    arch = {'amd64': 'amd64', 'arm64': 'arm64', '386': 'x86'}[a.arch]
    res = {
        RT_ICON: {i: (LANG_EN_US, data) for i, (_, data) in enumerate(imgs, 1)},
        RT_GROUP_ICON: {1: (LANG_EN_US, group_icon(imgs))},
        RT_VERSION: {1: (LANG_EN_US, version_info(a.version, strings))},
        RT_MANIFEST: {1: (LANG_EN_US, MANIFEST.format(ver4=ver4, arch=arch).encode('utf-8'))},
    }
    section, relocs = build_rsrc(res)
    machine, rel = MACHINES[a.arch]
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with open(a.out, 'wb') as f:
        f.write(coff(section, relocs, machine, rel))
    if a.ico:
        os.makedirs(os.path.dirname(os.path.abspath(a.ico)), exist_ok=True)
        with open(a.ico, 'wb') as f:
            f.write(ico_file(imgs))
    print(f'{a.out}: {len(section)} bytes of resources, {len(relocs)} relocations')


if __name__ == '__main__':
    sys.exit(main())
