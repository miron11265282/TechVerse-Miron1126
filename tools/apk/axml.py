"""Бинарный XML Android (AXML) — как его выдаёт aapt2.

Элемент: (тег, [атрибуты], [дети]); атрибут: (имя, значение, android=True|False).
Значение: ('str', s) | ('int', n) | ('hex', n) | ('bool', b) | ('ref', id).
"""
import struct

ANDROID_NS = 'http://schemas.android.com/apk/res/android'

# идентификаторы атрибутов из frameworks/base/core/res/res/values/public-final.xml
ATTR_IDS = {
    'theme': 0x01010000, 'label': 0x01010001, 'icon': 0x01010002, 'name': 0x01010003,
    'exported': 0x01010010, 'launchMode': 0x0101001d, 'screenOrientation': 0x0101001e,
    'configChanges': 0x0101001f, 'drawable': 0x01010199, 'minSdkVersion': 0x0101020c,
    'versionCode': 0x0101021b, 'versionName': 0x0101021c, 'windowSoftInputMode': 0x0101022b,
    'targetSdkVersion': 0x01010270, 'allowBackup': 0x01010280, 'hardwareAccelerated': 0x010102d3,
    'supportsRtl': 0x010103af, 'usesCleartextTraffic': 0x010104ec, 'resizeableActivity': 0x010104f6,
    'roundIcon': 0x0101052c, 'appCategory': 0x01010545, 'compileSdkVersion': 0x01010572,
    'compileSdkVersionCodename': 0x01010573,
}

TYPE_REFERENCE, TYPE_STRING, TYPE_INT_DEC, TYPE_INT_HEX, TYPE_INT_BOOLEAN = 0x01, 0x03, 0x10, 0x11, 0x12


def string_pool(strings, utf8):
    data, offs = bytearray(), []
    for s in strings:
        offs.append(len(data))
        if utf8:
            b = s.encode('utf-8')
            n16 = len(s.encode('utf-16-le')) // 2
            for n in (n16, len(b)):
                assert n < 0x8000
                data += bytes([0x80 | n >> 8, n & 0xFF]) if n > 0x7F else bytes([n])
            data += b + b'\0'
        else:
            u = s.encode('utf-16-le')
            n = len(u) // 2
            assert n < 0x8000
            data += struct.pack('<H', n) + u + b'\0\0'
    while len(data) % 4:
        data.append(0)
    start = 28 + 4 * len(strings)
    hdr = struct.pack('<HHIIIIII', 0x0001, 28, start + len(data), len(strings), 0,
                      0x100 if utf8 else 0, start, 0)
    return hdr + b''.join(struct.pack('<I', o) for o in offs) + bytes(data)


def build(root):
    # 1) строки: имена android-атрибутов с id — первыми и по возрастанию id (карта ресурсов)
    attr_names, others = set(), []

    def walk(el):
        tag, attrs, kids = el
        others.append(tag)
        for name, val, is_android in attrs:
            if is_android:
                attr_names.add(name)
            else:
                others.append(name)
            if val[0] == 'str':
                others.append(val[1])
        for k in kids:
            walk(k)

    walk(root)
    mapped = sorted(attr_names, key=lambda n: ATTR_IDS[n])
    pool = list(mapped)
    for s in ['android', ANDROID_NS] + others:
        if s not in pool:
            pool.append(s)
    idx = {s: i for i, s in enumerate(pool)}

    chunks = bytearray()
    chunks += string_pool(pool, utf8=False)
    rmap = b''.join(struct.pack('<I', ATTR_IDS[n]) for n in mapped)
    chunks += struct.pack('<HHI', 0x0180, 8, 8 + len(rmap)) + rmap

    line = [1]

    def node(typ, body):
        n = struct.pack('<HHIII', typ, 16, 16 + len(body), line[0], 0xFFFFFFFF) + body
        line[0] += 1
        return n

    ns_body = struct.pack('<II', idx['android'], idx[ANDROID_NS])
    chunks += node(0x0100, ns_body)

    def typed(val):
        kind, v = val
        if kind == 'str':
            return idx[v], TYPE_STRING, idx[v]
        if kind == 'int':
            return 0xFFFFFFFF, TYPE_INT_DEC, v & 0xFFFFFFFF
        if kind == 'hex':
            return 0xFFFFFFFF, TYPE_INT_HEX, v & 0xFFFFFFFF
        if kind == 'bool':
            return 0xFFFFFFFF, TYPE_INT_BOOLEAN, 0xFFFFFFFF if v else 0
        if kind == 'ref':
            return 0xFFFFFFFF, TYPE_REFERENCE, v
        raise ValueError(kind)

    def emit(el):
        tag, attrs, kids = el
        # порядок атрибутов как у aapt2: сначала с id (по id), затем без id (по ns, имени)
        def key(a):
            name, _, is_android = a
            return (0, ATTR_IDS[name], '', '') if is_android else (1, 0, '', name)
        out = b''
        for name, val, is_android in sorted(attrs, key=key):
            raw, dtype, data = typed(val)
            out += struct.pack('<IIIHBBI', idx[ANDROID_NS] if is_android else 0xFFFFFFFF,
                               idx[name], raw, 8, 0, dtype, data)
        ext = struct.pack('<IIHHHHHH', 0xFFFFFFFF, idx[tag], 0x14, 0x14, len(attrs), 0, 0, 0)
        chunks.extend(node(0x0102, ext + out))
        for k in kids:
            emit(k)
        chunks.extend(node(0x0103, struct.pack('<II', 0xFFFFFFFF, idx[tag])))

    emit(root)
    chunks += node(0x0101, ns_body)
    return struct.pack('<HHI', 0x0003, 8, 8 + len(chunks)) + bytes(chunks)
