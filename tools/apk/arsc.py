"""resources.arsc — таблица ресурсов одного пакета (0x7f).

types: список (имя_типа, [имена_записей], [(конфиг, [значение|None для каждой записи])], spec_flags)
Значение: ('str', s) | ('color', argb) | ('ref', id) | ('style', parent_id, [(attr_id, значение)])
Конфиг: dict(density=..., sdk=...) — остальные поля нулевые.
"""
import struct

from .axml import string_pool

TYPE_REFERENCE, TYPE_STRING, TYPE_INT_COLOR_ARGB8 = 0x01, 0x03, 0x1C
DENSITY = {'mdpi': 160, 'hdpi': 240, 'xhdpi': 320, 'xxhdpi': 480, 'xxxhdpi': 640, 'anydpi': 0xFFFE}
CONFIG_DENSITY, CONFIG_VERSION = 0x0100, 0x0400


def config(density=0, sdk=0):
    c = bytearray(64)
    struct.pack_into('<I', c, 0, 64)
    struct.pack_into('<H', c, 14, density)
    struct.pack_into('<H', c, 24, sdk)
    return bytes(c)


def build(package_name, types, package_id=0x7F):
    gstrings = []

    def gs(s):
        if s not in gstrings:
            gstrings.append(s)
        return gstrings.index(s)

    def res_value(v):
        kind = v[0]
        if kind == 'str':
            return struct.pack('<HBBI', 8, 0, TYPE_STRING, gs(v[1]))
        if kind == 'color':
            return struct.pack('<HBBI', 8, 0, TYPE_INT_COLOR_ARGB8, v[1])
        if kind == 'ref':
            return struct.pack('<HBBI', 8, 0, TYPE_REFERENCE, v[1])
        raise ValueError(kind)

    type_names = [t[0] for t in types]
    key_names = []
    for t in types:
        for k in t[1]:
            if k not in key_names:
                key_names.append(k)

    body = bytearray()
    for tid, (tname, keys, configs, flags) in enumerate(types, 1):
        n = len(keys)
        spec = struct.pack('<HHIBBHI', 0x0202, 16, 16 + 4 * n, tid, 0, len(configs), n)
        body += spec + b''.join(struct.pack('<I', flags[i]) for i in range(n))
        for cfg, values in configs:
            assert len(values) == n
            offs, data = [], bytearray()
            for i, v in enumerate(values):
                if v is None:
                    offs.append(0xFFFFFFFF)
                    continue
                offs.append(len(data))
                key = key_names.index(keys[i])
                if v[0] == 'style':
                    _, parent, items = v
                    items = sorted(items, key=lambda it: it[0])
                    data += struct.pack('<HHIII', 16, 0x0001, key, parent, len(items))
                    for attr, val in items:
                        data += struct.pack('<I', attr) + res_value(val)
                else:
                    data += struct.pack('<HHI', 8, 0, key) + res_value(v)
            hsize = 20 + len(cfg)
            start = hsize + 4 * n
            body += struct.pack('<HHIBBHII', 0x0201, hsize, start + len(data), tid, 0, 0, n, start)
            body += cfg + b''.join(struct.pack('<I', o) for o in offs) + bytes(data)

    tpool = string_pool(type_names, utf8=True)
    kpool = string_pool(key_names, utf8=True)
    name = package_name.encode('utf-16-le')[:254]
    name += b'\0' * (256 - len(name))
    pkg_hdr = 288
    pkg_size = pkg_hdr + len(tpool) + len(kpool) + len(body)
    pkg = struct.pack('<HHII', 0x0200, pkg_hdr, pkg_size, package_id) + name + struct.pack(
        '<IIIII', pkg_hdr, len(type_names), pkg_hdr + len(tpool), len(key_names), 0)
    pkg += tpool + kpool + body

    gpool = string_pool(gstrings, utf8=True)
    total = 12 + len(gpool) + len(pkg)
    return struct.pack('<HHII', 0x0002, 12, total, 1) + gpool + pkg
