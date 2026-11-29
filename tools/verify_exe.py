#!/usr/bin/env python3
"""Проверка собранного exe без Windows: заголовки PE, подсистема, импорты,
дерево ресурсов (значки, версия, манифест) и встроенная игра."""
import io
import struct
import sys
import xml.dom.minidom

from PIL import Image

RT = {3: 'ICON', 14: 'GROUP_ICON', 16: 'VERSION', 24: 'MANIFEST'}


def main(path):
    b = open(path, 'rb').read()
    assert b[:2] == b'MZ', 'нет MZ'
    pe = struct.unpack_from('<I', b, 0x3C)[0]
    assert b[pe:pe + 4] == b'PE\0\0', 'нет PE'
    machine, nsec, _, _, _, optsz, chars = struct.unpack_from('<HHIIIHH', b, pe + 4)
    opt = pe + 24
    magic = struct.unpack_from('<H', b, opt)[0]
    assert magic == 0x20B, 'ожидался PE32+'
    subsystem = struct.unpack_from('<H', b, opt + 68)[0]
    dllchar = struct.unpack_from('<H', b, opt + 70)[0]
    ndd = struct.unpack_from('<I', b, opt + 108)[0]
    dd = [struct.unpack_from('<II', b, opt + 112 + 8 * i) for i in range(ndd)]
    secs = []
    for i in range(nsec):
        o = opt + optsz + 40 * i
        name = b[o:o + 8].rstrip(b'\0').decode()
        vsize, va, rawsz, rawptr = struct.unpack_from('<IIII', b, o + 8)
        secs.append((name, va, vsize, rawptr, rawsz))

    def rva2off(rva):
        for n, va, vs, rp, rs in secs:
            if va <= rva < va + max(vs, rs):
                return rp + rva - va
        raise ValueError(hex(rva))

    print(f'{path}\n  machine={hex(machine)} subsystem={subsystem} (2=GUI) dllchar={hex(dllchar)}')
    print('  sections:', ', '.join(s[0] for s in secs))
    assert subsystem == 2, 'должно быть GUI-приложение (без консоли)'
    assert dllchar & 0x40 and dllchar & 0x100, 'нужны DYNAMIC_BASE и NX_COMPAT'

    # импорты
    imp_rva = dd[1][0]
    dlls = []
    o = rva2off(imp_rva)
    while True:
        ilt, _, _, name_rva, iat = struct.unpack_from('<IIIII', b, o)
        if not name_rva:
            break
        n = rva2off(name_rva)
        dlls.append(b[n:b.index(b'\0', n)].decode())
        o += 20
    print('  imports:', ', '.join(dlls))

    # ресурсы
    rs_rva, rs_size = dd[2]
    assert rs_rva and rs_size, 'нет каталога ресурсов'
    base = rva2off(rs_rva)
    found = {}

    def walk(off, level, path):
        _, _, _, _, nn, ni = struct.unpack_from('<IIHHHH', b, base + off)
        for k in range(nn + ni):
            ident, target = struct.unpack_from('<II', b, base + off + 16 + 8 * k)
            if target & 0x80000000:
                walk(target & 0x7FFFFFFF, level + 1, path + [ident])
            else:
                drva, size, cp, _ = struct.unpack_from('<IIII', b, base + target)
                data = b[rva2off(drva):rva2off(drva) + size]
                found[tuple(path + [ident])] = data

    walk(0, 0, [])
    icons = {}
    for (t, i, lang), data in sorted(found.items()):
        print(f'  RT_{RT.get(t, t)} #{i} lang={hex(lang)} {len(data)} bytes')
        if t == 3:
            icons[i] = data
    grp = found[next(k for k in found if k[0] == 14)]
    _, typ, cnt = struct.unpack_from('<HHH', grp, 0)
    sizes = []
    for k in range(cnt):
        w, h, _, _, planes, bpp, nbytes, nid = struct.unpack_from('<BBBBHHIH', grp, 6 + 14 * k)
        data = icons[nid]
        assert len(data) == nbytes
        w = w or 256
        if data[:8] == b'\x89PNG\r\n\x1a\n':
            im = Image.open(io.BytesIO(data))
            assert im.size == (w, w)
        else:
            hs, iw, ih, _, bc = struct.unpack_from('<IiiHH', data, 0)
            assert hs == 40 and iw == w and ih == 2 * w and bc == 32
        sizes.append(w)
    print('  icon sizes:', sizes)
    man = found[next(k for k in found if k[0] == 24)].decode('utf-8')
    xml.dom.minidom.parseString(man)
    assert 'PerMonitorV2' in man and 'asInvoker' in man
    ver = found[next(k for k in found if k[0] == 16)]
    wlen, vlen, wt = struct.unpack_from('<HHH', ver, 0)
    assert wlen == len(ver) and vlen == 52
    key = ver[6:6 + 32].decode('utf-16-le')
    assert key == 'VS_VERSION_INFO\0', key
    sig, _, ms, ls = struct.unpack_from('<IIII', ver, 40)
    assert sig == 0xFEEF04BD
    txt = ver.decode('utf-16-le', 'ignore')
    for s in ('System Generator', 'miron1126', 'SystemGenerator.exe'):
        assert s in txt, s
    print(f'  version {ms >> 16}.{ms & 0xFFFF}.{ls >> 16}.{ls & 0xFFFF}; manifest ok')
    for marker in (b'SG.VERSION', b'window.SG_NATIVE', b'WebView2Loader'):
        assert marker in b, marker
    print('  embedded game + WebView2 loader: ok')


if __name__ == '__main__':
    for p in sys.argv[1:]:
        main(p)
