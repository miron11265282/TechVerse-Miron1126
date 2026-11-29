"""Минимальный ассемблер и писатель DEX (формат 035) для System Generator.

Поддерживает ровно то, что нужно лаунчеру: классы с полями и методами,
инструкции const/4, const/16, const/high16, const-string, new-instance,
move-result(-object), iget/iput-object, if-eqz/if-nez, return-void и
invoke-virtual/super/direct/interface с аргументами в регистрах v0–v15.
Индексы, сортировки, map_list, adler32 и SHA-1 считаются по спецификации
https://source.android.com/docs/core/runtime/dex-format
"""
import hashlib
import struct
import zlib

ACC_PUBLIC, ACC_PRIVATE, ACC_PROTECTED, ACC_STATIC, ACC_FINAL = 0x1, 0x2, 0x4, 0x8, 0x10
ACC_CONSTRUCTOR = 0x10000
NO_INDEX = 0xFFFFFFFF


def uleb(n):
    out = bytearray()
    while True:
        b = n & 0x7F
        n >>= 7
        if n:
            out.append(b | 0x80)
        else:
            out.append(b)
            return bytes(out)


def mutf8(s):
    out = bytearray()
    for ch in s:
        c = ord(ch)
        if c == 0:
            out += b'\xc0\x80'
        elif c < 0x80:
            out.append(c)
        elif c < 0x800:
            out += bytes((0xC0 | c >> 6, 0x80 | c & 0x3F))
        elif c < 0x10000:
            out += bytes((0xE0 | c >> 12, 0x80 | (c >> 6) & 0x3F, 0x80 | c & 0x3F))
        else:  # суррогатная пара, каждая половина отдельно
            c -= 0x10000
            for h in (0xD800 | c >> 10, 0xDC00 | c & 0x3FF):
                out += bytes((0xE0 | h >> 12, 0x80 | (h >> 6) & 0x3F, 0x80 | h & 0x3F))
    return bytes(out)


def utf16_units(s):
    return len(s.encode('utf-16-le')) // 2


def shorty_of(t):
    return 'L' if t[0] in 'L[' else t


class Method:
    def __init__(self, cls, name, ret, params, flags, regs=0, code=None):
        self.cls, self.name, self.ret, self.params = cls, name, ret, tuple(params)
        self.flags, self.regs, self.code = flags, regs, code or []

    @property
    def ref(self):
        return (self.cls, self.name, self.ret, self.params)

    @property
    def direct(self):
        return bool(self.flags & (ACC_PRIVATE | ACC_STATIC | ACC_CONSTRUCTOR))


class Class:
    def __init__(self, name, flags, sup, interfaces=()):
        self.name, self.flags, self.sup, self.interfaces = name, flags, sup, tuple(interfaces)
        self.fields = []   # (name, type, flags) — только поля экземпляра
        self.methods = []


# формат, длина в 16-битных словах
OPS = {
    'return-void': (0x0E, '10x', 1),
    'const/4': (0x12, '11n', 1),
    'const/16': (0x13, '21s', 2),
    'const/high16': (0x15, '21h', 2),
    'const-string': (0x1A, '21c', 2),
    'new-instance': (0x22, '21c', 2),
    'move-result': (0x0A, '11x', 1),
    'move-result-object': (0x0C, '11x', 1),
    'iget-object': (0x54, '22c', 2),
    'iput-object': (0x5B, '22c', 2),
    'if-eqz': (0x38, '21t', 2),
    'if-nez': (0x39, '21t', 2),
    'invoke-virtual': (0x6E, '35c', 3),
    'invoke-super': (0x6F, '35c', 3),
    'invoke-direct': (0x70, '35c', 3),
    'invoke-interface': (0x72, '35c', 3),
}


class Dex:
    def __init__(self):
        self.classes = []

    # ---------- сбор всех ссылок ----------
    def _collect(self):
        S, T, P, F, M = set(), set(), set(), set(), set()

        def typ(t):
            S.add(t)
            T.add(t)

        def proto(ret, params):
            typ(ret)
            for p in params:
                typ(p)
            S.add(shorty_of(ret) + ''.join(shorty_of(p) for p in params))
            P.add((ret, tuple(params)))

        def method(ref):
            cls, name, ret, params = ref
            typ(cls)
            S.add(name)
            proto(ret, params)
            M.add(ref)

        def field(ref):
            cls, name, t = ref
            typ(cls)
            typ(t)
            S.add(name)
            F.add(ref)

        for c in self.classes:
            typ(c.name)
            typ(c.sup)
            for i in c.interfaces:
                typ(i)
            for fname, ftype, _ in c.fields:
                field((c.name, fname, ftype))
            for m in c.methods:
                method(m.ref)
                for ins in m.code:
                    op = ins[0]
                    if op in ('label',) or op not in OPS:
                        continue
                    fmt = OPS[op][1]
                    if op == 'const-string':
                        S.add(ins[2])
                    elif op == 'new-instance':
                        typ(ins[2])
                    elif fmt == '22c':
                        field(ins[3])
                    elif fmt == '35c':
                        method(ins[2])
        return S, T, P, F, M

    # ---------- кодирование инструкций ----------
    def _assemble(self, m):
        labels, pc = {}, 0
        for ins in m.code:
            if ins[0] == 'label':
                labels[ins[1]] = pc
            else:
                pc += OPS[ins[0]][2]
        out, pc, outs = [], 0, 0
        for ins in m.code:
            op = ins[0]
            if op == 'label':
                continue
            code, fmt, size = OPS[op]
            if fmt == '10x':
                out.append(code)
            elif fmt == '11n':
                a, lit = ins[1], ins[2]
                assert a < 16 and -8 <= lit < 8
                out.append(((lit & 0xF) << 12) | (a << 8) | code)
            elif fmt == '11x':
                assert ins[1] < 256
                out.append((ins[1] << 8) | code)
            elif fmt == '21s':
                assert -32768 <= ins[2] < 32768
                out += [(ins[1] << 8) | code, ins[2] & 0xFFFF]
            elif fmt == '21h':
                assert ins[2] & 0xFFFF == 0
                out += [(ins[1] << 8) | code, (ins[2] >> 16) & 0xFFFF]
            elif fmt == '21c':
                idx = self.si[ins[2]] if op == 'const-string' else self.ti[ins[2]]
                assert idx < 0x10000
                out += [(ins[1] << 8) | code, idx]
            elif fmt == '22c':
                a, b = ins[1], ins[2]
                assert a < 16 and b < 16
                out += [(b << 12) | (a << 8) | code, self.fi[ins[3]]]
            elif fmt == '21t':
                off = labels[ins[2]] - pc
                assert -32768 <= off < 32768 and off != 0
                out += [(ins[1] << 8) | code, off & 0xFFFF]
            elif fmt == '35c':
                regs, ref = ins[1], ins[2]
                assert len(regs) <= 5 and all(r < 16 for r in regs)
                r = list(regs) + [0] * (5 - len(regs))
                out += [(len(regs) << 12) | (r[4] << 8) | code, self.mi[ref],
                        (r[3] << 12) | (r[2] << 8) | (r[1] << 4) | r[0]]
                outs = max(outs, len(regs))
            pc += size
        return out, outs

    # ---------- сборка файла ----------
    def build(self):
        S, T, P, F, M = self._collect()
        strings = sorted(S, key=lambda s: s.encode('utf-16-be'))
        self.si = {s: i for i, s in enumerate(strings)}
        types = sorted(T, key=lambda t: self.si[t])
        self.ti = {t: i for i, t in enumerate(types)}
        protos = sorted(P, key=lambda p: (self.ti[p[0]], [self.ti[x] for x in p[1]]))
        self.pi = {p: i for i, p in enumerate(protos)}
        fields = sorted(F, key=lambda f: (self.ti[f[0]], self.si[f[1]], self.ti[f[2]]))
        self.fi = {f: i for i, f in enumerate(fields)}
        methods = sorted(M, key=lambda m: (self.ti[m[0]], self.si[m[1]], self.pi[(m[2], m[3])]))
        self.mi = {m: i for i, m in enumerate(methods)}

        n_s, n_t, n_p, n_f, n_m, n_c = len(strings), len(types), len(protos), len(fields), len(methods), len(self.classes)
        off_s = 0x70
        off_t = off_s + 4 * n_s
        off_p = off_t + 4 * n_t
        off_f = off_p + 12 * n_p
        off_m = off_f + 8 * n_f
        off_c = off_m + 8 * n_m
        data_off = off_c + 32 * n_c

        data = bytearray()

        def align4():
            while (data_off + len(data)) % 4:
                data.append(0)

        def here():
            return data_off + len(data)

        # code_item
        code_off, n_code = {}, 0
        align4()
        code_start = here()
        for c in self.classes:
            for m in c.methods:
                if m.flags & 0x400:  # abstract
                    continue
                align4()
                insns, outs = self._assemble(m)
                ins_size = len(m.params) + (0 if m.flags & ACC_STATIC else 1)
                assert m.regs >= ins_size
                code_off[m.ref] = here()
                data.extend(struct.pack('<HHHHII', m.regs, ins_size, outs, 0, 0, len(insns)))
                data.extend(struct.pack('<%dH' % len(insns), *insns))
                n_code += 1
        # type_list (параметры прототипов и интерфейсы)
        lists = sorted({p[1] for p in protos if p[1]} | {c.interfaces for c in self.classes if c.interfaces},
                       key=lambda l: [self.ti[x] for x in l])
        list_off = {}
        align4()
        tl_start = here()
        for l in lists:
            align4()
            list_off[l] = here()
            data.extend(struct.pack('<I', len(l)) + struct.pack('<%dH' % len(l), *[self.ti[x] for x in l]))
        # string_data_item
        str_off = []
        sd_start = here()
        for s in strings:
            str_off.append(here())
            data.extend(uleb(utf16_units(s)) + mutf8(s) + b'\0')
        # class_data_item
        cd_start = here()
        cdata_off = {}
        for c in self.classes:
            cdata_off[c.name] = here()
            fl = sorted(c.fields, key=lambda f: self.fi[(c.name, f[0], f[1])])
            direct = sorted([m for m in c.methods if m.direct], key=lambda m: self.mi[m.ref])
            virtual = sorted([m for m in c.methods if not m.direct], key=lambda m: self.mi[m.ref])
            out = bytearray(uleb(0) + uleb(len(fl)) + uleb(len(direct)) + uleb(len(virtual)))
            prev = 0
            for i, (fname, ftype, fflags) in enumerate(fl):
                idx = self.fi[(c.name, fname, ftype)]
                out += uleb(idx - prev if i else idx) + uleb(fflags)
                prev = idx
            for group in (direct, virtual):
                prev = 0
                for i, m in enumerate(group):
                    idx = self.mi[m.ref]
                    out += uleb(idx - prev if i else idx) + uleb(m.flags) + uleb(code_off.get(m.ref, 0))
                    prev = idx
            data.extend(out)
        # map_list
        align4()
        map_off = here()
        entries = [
            (0x0000, 1, 0), (0x0001, n_s, off_s), (0x0002, n_t, off_t), (0x0003, n_p, off_p),
            (0x0004, n_f, off_f), (0x0005, n_m, off_m), (0x0006, n_c, off_c),
            (0x2001, n_code, code_start), (0x1001, len(lists), tl_start),
            (0x2002, n_s, sd_start), (0x2000, n_c, cd_start), (0x1000, 1, map_off),
        ]
        entries = [e for e in entries if e[1]]
        if not n_f:
            entries = [e for e in entries if e[0] != 0x0004]
        data.extend(struct.pack('<I', len(entries)))
        for t, n, o in entries:
            data.extend(struct.pack('<HHII', t, 0, n, o))
        align4()

        # таблицы индексов
        ids = bytearray()
        ids += b''.join(struct.pack('<I', o) for o in str_off)
        ids += b''.join(struct.pack('<I', self.si[t]) for t in types)
        for ret, params in protos:
            shorty = shorty_of(ret) + ''.join(shorty_of(p) for p in params)
            ids += struct.pack('<III', self.si[shorty], self.ti[ret], list_off[params] if params else 0)
        for cls, name, t in fields:
            ids += struct.pack('<HHI', self.ti[cls], self.ti[t], self.si[name])
        for cls, name, ret, params in methods:
            ids += struct.pack('<HHI', self.ti[cls], self.pi[(ret, params)], self.si[name])
        for c in self.classes:
            ids += struct.pack('<IIIIIIII', self.ti[c.name], c.flags, self.ti[c.sup],
                               list_off[c.interfaces] if c.interfaces else 0, NO_INDEX, 0,
                               cdata_off[c.name], 0)
        assert 0x70 + len(ids) == data_off

        file_size = data_off + len(data)
        header = bytearray(b'dex\n035\0' + b'\0' * 0x68)
        struct.pack_into('<20I', header, 32,
                         file_size, 0x70, 0x12345678, 0, 0, map_off,
                         n_s, off_s, n_t, off_t, n_p, off_p, n_f, off_f if n_f else 0,
                         n_m, off_m, n_c, off_c, len(data), data_off)
        dex = bytearray(header + ids + data)
        dex[12:32] = hashlib.sha1(dex[32:]).digest()
        dex[8:12] = struct.pack('<I', zlib.adler32(bytes(dex[12:])) & 0xFFFFFFFF)
        return bytes(dex)
