#!/usr/bin/env python3
"""Независимая проверка APK (без Android SDK).

Код намеренно написан отдельно от сборщика: читает zip, проверяет выравнивание
и CRC, проверяет подпись APK Signature Scheme v2 (пересчитывает дайджест,
сверяет подпись RSA), декодирует бинарный манифест и resources.arsc, разбирает
classes.dex (контрольные суммы, сортировки, индексы) и дизассемблирует код с
упрощённой проверкой типов регистров в духе верификатора ART.
"""
import hashlib
import struct
import sys
import zlib

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding

ERR = []


def check(cond, msg):
    if not cond:
        ERR.append(msg)
        print('  !!', msg)


# ---------------- zip ----------------
def read_zip(b):
    eocd = b.rindex(b'PK\x05\x06')
    _, _, _, n, cd_size, cd_off, _ = struct.unpack_from('<HHHHIIH', b, eocd + 4)
    files, p = {}, cd_off
    for _ in range(n):
        sig, _, _, flags, method, _, _, crc, csize, usize, nlen, xlen, clen, _, _, _, lho = \
            struct.unpack_from('<IHHHHHHIIIHHHHHII', b, p)
        check(sig == 0x02014B50, 'central directory signature')
        name = b[p + 46:p + 46 + nlen].decode('utf-8')
        p += 46 + nlen + xlen + clen
        lsig, _, _, lmethod, _, _, lcrc, lcs, lus, lnl, lxl = struct.unpack_from('<IHHHHHIIIHH', b, lho)
        check(lsig == 0x04034B50 and lmethod == method and lcs == csize, f'local header {name}')
        start = lho + 30 + lnl + lxl
        raw = b[start:start + csize]
        data = raw if method == 0 else zlib.decompress(raw, -15)
        check(len(data) == usize and zlib.crc32(data) & 0xFFFFFFFF == crc, f'CRC {name}')
        files[name] = (data, method, start)
    return files, cd_off, cd_size, eocd


def verify_v2(b, cd_off, cd_size, eocd):
    check(b[cd_off - 16:cd_off] == b'APK Sig Block 42', 'APK Signing Block magic')
    size2 = struct.unpack_from('<Q', b, cd_off - 24)[0]
    blk = cd_off - size2 - 8
    size1 = struct.unpack_from('<Q', b, blk)[0]
    check(size1 == size2, 'signing block sizes')
    p, end, v2 = blk + 8, cd_off - 24, None
    while p < end:
        ln, pid = struct.unpack_from('<QI', b, p)
        if pid == 0x7109871A:
            v2 = b[p + 12:p + 8 + ln]
        p += 8 + ln
    check(v2 is not None, 'v2 block present')

    def seq(buf):
        out, q = [], 0
        while q < len(buf):
            n = struct.unpack_from('<I', buf, q)[0]
            out.append(buf[q + 4:q + 4 + n])
            q += 4 + n
        return out

    signer = seq(seq(v2)[0])[0]
    signed_data, sigs, pub = seq(signer)
    digests, certs, attrs = seq(signed_data)
    algo, dig = struct.unpack_from('<I', seq(digests)[0])[0], seq(seq(digests)[0][4:])[0]
    cert = x509.load_der_x509_certificate(seq(certs)[0])
    salgo = struct.unpack_from('<I', seq(sigs)[0])[0]
    sig = seq(seq(sigs)[0][4:])[0]
    check(algo == salgo == 0x0103, 'algorithm RSA PKCS1 SHA-256')
    pk = serialization.load_der_public_key(pub)
    check(cert.public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo) == pub,
          'certificate key == signer public key')
    try:
        pk.verify(sig, signed_data, padding.PKCS1v15(), hashes.SHA256())
    except Exception as e:  # noqa: BLE001
        check(False, f'signature: {e}')
    # дайджест: секции 1, 3, 4; смещение каталога в EOCD подменяется на начало блока подписи
    e = bytearray(b[eocd:])
    struct.pack_into('<I', e, 16, blk)
    chunks = []
    for sec in (b[:blk], b[cd_off:cd_off + cd_size], bytes(e)):
        for i in range(0, len(sec), 1048576):
            c = sec[i:i + 1048576]
            chunks.append(hashlib.sha256(b'\xa5' + struct.pack('<I', len(c)) + c).digest())
    top = hashlib.sha256(b'\x5a' + struct.pack('<I', len(chunks)) + b''.join(chunks)).digest()
    check(top == dig, 'content digest matches')
    print(f'  v2 signature OK: {cert.subject.rfc4514_string()}, SHA-256 cert '
          f'{hashlib.sha256(cert.public_bytes(serialization.Encoding.DER)).hexdigest()[:16]}…')


# ---------------- string pool / AXML / ARSC ----------------
def pool(b, off):
    typ, hs, size, count, scount, flags, sstart, _ = struct.unpack_from('<HHIIIIII', b, off)
    check(typ == 1, 'string pool chunk')
    utf8 = bool(flags & 0x100)
    out = []
    for i in range(count):
        o = off + sstart + struct.unpack_from('<I', b, off + hs + 4 * i)[0]
        if utf8:
            n = b[o]
            o += 2 if n & 0x80 else 1
            n = b[o]
            if n & 0x80:
                n = (n & 0x7F) << 8 | b[o + 1]
                o += 2
            else:
                o += 1
            out.append(b[o:o + n].decode('utf-8'))
            check(b[o + n] == 0, 'utf8 terminator')
        else:
            n = struct.unpack_from('<H', b, o)[0]
            out.append(b[o + 2:o + 2 + 2 * n].decode('utf-16-le'))
    return out, size


def axml_dump(b, attr_names):
    typ, hs, size = struct.unpack_from('<HHI', b, 0)
    check(typ == 3 and size == len(b), 'AXML header')
    p = hs
    strings, n = pool(b, p)
    p += n
    rmap = []
    lines, depth, ns_uri = [], 0, {}
    while p < len(b):
        typ, hs, size = struct.unpack_from('<HHI', b, p)
        if typ == 0x0180:
            rmap = list(struct.unpack_from('<%dI' % ((size - 8) // 4), b, p + 8))
        elif typ == 0x0100:
            pre, uri = struct.unpack_from('<II', b, p + 16)
            ns_uri[uri] = strings[pre]
        elif typ == 0x0102:
            ns, name, ast, asz, cnt = struct.unpack_from('<IIHHH', b, p + 16)
            attrs, prev = [], -1
            for i in range(cnt):
                ans, aname, raw, vs, _, dt, data = struct.unpack_from('<IIIHBBI', b, p + 16 + ast + i * asz)
                rid = rmap[aname] if aname < len(rmap) else None
                if rid is not None:
                    check(rid > prev, f'attributes sorted by id in <{strings[name]}>')
                    prev = rid
                    check(attr_names.get(rid) == strings[aname], f'resource map {strings[aname]} -> {hex(rid)}')
                pref = (ns_uri.get(ans, '?') + ':') if ans != 0xFFFFFFFF else ''
                val = strings[data] if dt == 3 else ('@0x%08x' % data if dt == 1 else
                                                     ('true' if data else 'false') if dt == 0x12 else
                                                     hex(data) if dt == 0x11 else str(data))
                attrs.append(f'{pref}{strings[aname]}="{val}"')
            lines.append('  ' * depth + f'<{strings[name]} ' + ' '.join(attrs) + '>')
            depth += 1
        elif typ == 0x0103:
            depth -= 1
        p += size
    check(depth == 0, 'balanced XML')
    return '\n'.join(lines)


def arsc_dump(b):
    typ, hs, size, npk = struct.unpack_from('<HHII', b, 0)
    check(typ == 2 and size == len(b) and npk == 1, 'table header')
    gs, n = pool(b, hs)
    p = hs + n
    typ, phs, psize, pid = struct.unpack_from('<HHII', b, p)
    check(typ == 0x0200 and phs == 288 and pid == 0x7F, 'package chunk')
    tso, _, kso, _ = struct.unpack_from('<IIII', b, p + 268)
    tnames, _ = pool(b, p + tso)
    keys, _ = pool(b, p + kso)
    q, out = p + phs, []
    q += struct.unpack_from('<I', b, p + tso + 4)[0] + struct.unpack_from('<I', b, p + kso + 4)[0]
    while q < p + psize:
        typ, chs, csize = struct.unpack_from('<HHI', b, q)
        if typ == 0x0201:
            tid, flags, _, cnt, start = struct.unpack_from('<BBHII', b, q + 8)
            density, sdk = struct.unpack_from('<H', b, q + 20 + 14)[0], struct.unpack_from('<H', b, q + 20 + 24)[0]
            for i in range(cnt):
                off = struct.unpack_from('<I', b, q + chs + 4 * i)[0]
                if off == 0xFFFFFFFF:
                    continue
                e = q + start + off
                esz, eflags, key = struct.unpack_from('<HHI', b, e)
                rid = 0x7F000000 | tid << 16 | i
                cfg = (f'density={density}' if density else '') + (f' v{sdk}' if sdk else '')
                if eflags & 1:
                    parent, count = struct.unpack_from('<II', b, e + 8)
                    items = [struct.unpack_from('<IHBBI', b, e + 16 + 12 * k) for k in range(count)]
                    out.append(f'  {hex(rid)} {tnames[tid - 1]}/{keys[key]} [{cfg}] style parent={hex(parent)} ' +
                               ', '.join(f'{hex(a)}=#{d:08x}' for a, _, _, _, d in items))
                else:
                    _, _, dt, data = struct.unpack_from('<HBBI', b, e + 8)
                    v = gs[data] if dt == 3 else hex(data)
                    out.append(f'  {hex(rid)} {tnames[tid - 1]}/{keys[key]} [{cfg}] = {v}')
        q += csize
    return '\n'.join(out), gs


# ---------------- DEX ----------------
FMT = {0x0E: ('return-void', '10x'), 0x12: ('const/4', '11n'), 0x13: ('const/16', '21s'),
       0x15: ('const/high16', '21h'), 0x1A: ('const-string', '21c'), 0x22: ('new-instance', '21c'),
       0x0A: ('move-result', '11x'), 0x0C: ('move-result-object', '11x'), 0x54: ('iget-object', '22c'),
       0x5B: ('iput-object', '22c'), 0x38: ('if-eqz', '21t'), 0x39: ('if-nez', '21t'),
       0x6E: ('invoke-virtual', '35c'), 0x6F: ('invoke-super', '35c'), 0x70: ('invoke-direct', '35c'),
       0x72: ('invoke-interface', '35c')}
SIZE = {'10x': 1, '11n': 1, '11x': 1, '21s': 2, '21h': 2, '21c': 2, '22c': 2, '21t': 2, '35c': 3}

# иерархия известных классов для проверки присваиваемости
SUPER = {'Lcom/miron1126/systemgenerator/MainActivity;': 'Landroid/app/Activity;',
         'Landroid/app/Activity;': 'Landroid/view/ContextThemeWrapper;',
         'Landroid/view/ContextThemeWrapper;': 'Landroid/content/ContextWrapper;',
         'Landroid/content/ContextWrapper;': 'Landroid/content/Context;',
         'Landroid/content/Context;': 'Ljava/lang/Object;',
         'Landroid/webkit/WebView;': 'Landroid/widget/AbsoluteLayout;',
         'Landroid/widget/AbsoluteLayout;': 'Landroid/view/ViewGroup;',
         'Landroid/view/ViewGroup;': 'Landroid/view/View;', 'Landroid/view/View;': 'Ljava/lang/Object;'}
IFACES = {'Lcom/miron1126/systemgenerator/MainActivity$Back;': {'Landroid/webkit/ValueCallback;'}}


def assignable(src, dst):
    if dst == 'Ljava/lang/Object;' or src == dst:
        return True
    if dst in IFACES.get(src, ()):
        return True
    while src in SUPER:
        src = SUPER[src]
        if src == dst:
            return True
    return False


def uleb(b, p):
    r = s = 0
    while True:
        x = b[p]
        p += 1
        r |= (x & 0x7F) << s
        s += 7
        if not x & 0x80:
            return r, p


def dex_check(b):
    check(b[:8] in (b'dex\n035\0', b'dex\n037\0', b'dex\n038\0'), 'dex magic')
    check(struct.unpack_from('<I', b, 8)[0] == zlib.adler32(b[12:]) & 0xFFFFFFFF, 'adler32')
    check(b[12:32] == hashlib.sha1(b[32:]).digest(), 'sha1 signature')
    h = struct.unpack_from('<20I', b, 32)
    file_size, hsize, endian, _, _, map_off, ns, so, nt, to, np_, po, nf, fo, nm, mo, nc, co, dsize, doff = h
    check(file_size == len(b) and hsize == 0x70 and endian == 0x12345678, 'header sizes')
    check(dsize % 4 == 0 and doff + dsize == len(b), 'data section bounds')

    def mutf8(o):
        _, o = uleb(b, o)
        e = b.index(b'\0', o)
        return b[o:e].decode('utf-8')  # только ASCII/BMP без NUL — нам достаточно

    S = [mutf8(struct.unpack_from('<I', b, so + 4 * i)[0]) for i in range(ns)]
    check(S == sorted(S, key=lambda s: s.encode('utf-16-be')) and len(set(S)) == ns, 'strings sorted/unique')
    T = [S[struct.unpack_from('<I', b, to + 4 * i)[0]] for i in range(nt)]
    check([S.index(t) for t in T] == sorted(S.index(t) for t in T), 'types sorted')

    def tlist(off):
        if not off:
            return ()
        check(off % 4 == 0, 'type_list aligned')
        n = struct.unpack_from('<I', b, off)[0]
        return tuple(T[x] for x in struct.unpack_from('<%dH' % n, b, off + 4))

    P = []
    for i in range(np_):
        sh, rt, pa = struct.unpack_from('<III', b, po + 12 * i)
        params = tlist(pa)
        short = ''.join('L' if t[0] in 'L[' else t for t in (T[rt],) + params)
        check(S[sh] == short, f'shorty {S[sh]} vs {short}')
        P.append((T[rt], params, rt, [T.index(x) for x in params]))
    check([(p[2], p[3]) for p in P] == sorted((p[2], p[3]) for p in P), 'protos sorted')
    F = [struct.unpack_from('<HHI', b, fo + 8 * i) for i in range(nf)]
    check(F == sorted(F, key=lambda f: (f[0], f[2], f[1])), 'fields sorted')
    F = [(T[c], S[n], T[t]) for c, t, n in F]
    M = [struct.unpack_from('<HHI', b, mo + 8 * i) for i in range(nm)]
    check(M == sorted(M, key=lambda m: (m[0], m[2], m[1])) and len(set(M)) == nm, 'methods sorted/unique')
    M = [(T[c], S[n], P[p][0], P[p][1]) for c, p, n in M]

    # map_list
    cnt = struct.unpack_from('<I', b, map_off)[0]
    prev = -1
    for i in range(cnt):
        t, _, n, o = struct.unpack_from('<HHII', b, map_off + 4 + 12 * i)
        check(o > prev, 'map sorted by offset')
        prev = o
    lines = []
    for ci in range(nc):
        cls, acc, sup, ifo, src, ann, cdo, sv = struct.unpack_from('<8I', b, co + 32 * ci)
        lines.append(f'.class {hex(acc)} {T[cls]} extends {T[sup]} implements {list(tlist(ifo))}')
        p = cdo
        sf, ifc, dm, vm = [], [], [], []
        nsf, p = uleb(b, p)
        nif, p = uleb(b, p)
        ndm, p = uleb(b, p)
        nvm, p = uleb(b, p)
        idx = 0
        for k in range(nsf + nif):
            d, p = uleb(b, p)
            fl, p = uleb(b, p)
            idx = d if k in (0, nsf) else idx + d
            lines.append(f'  .field {hex(fl)} {F[idx][1]}:{F[idx][2]}')
            check(F[idx][0] == T[cls], 'field belongs to class')
        for group, nmeth, virtual in ((dm, ndm, False), (vm, nvm, True)):
            idx = 0
            for k in range(nmeth):
                d, p = uleb(b, p)
                fl, p = uleb(b, p)
                code, p = uleb(b, p)
                idx = d if k == 0 else idx + d
                m = M[idx]
                check(m[0] == T[cls], f'method {m[1]} belongs to class')
                if virtual:
                    check(not fl & (0x2 | 0x8 | 0x10000), f'virtual method flags {m[1]}')
                else:
                    check(fl & (0x2 | 0x8 | 0x10000), f'direct method flags {m[1]}')
                check((m[1] == '<init>') == bool(fl & 0x10000), f'constructor flag {m[1]}')
                lines.append(f'  .method {hex(fl)} {m[1]}{m[3]}{m[2]}')
                lines += disasm(b, code, m, fl, S, T, F, M)
    return '\n'.join(lines)


def disasm(b, off, m, flags, S, T, F, M):
    check(off % 4 == 0, 'code_item aligned')
    regs, ins, outs, tries, dbg, n = struct.unpack_from('<HHHHII', b, off)
    params = list(m[3])
    static = bool(flags & 0x8)
    check(ins == len(params) + (0 if static else 1), f'{m[1]} ins_size')
    check(regs >= ins, f'{m[1]} registers >= ins')
    code = struct.unpack_from('<%dH' % n, b, off + 16)
    # декодирование
    pcs, p = {}, 0
    while p < n:
        op = code[p] & 0xFF
        check(op in FMT, f'{m[1]}: unknown opcode {hex(op)} at {p}')
        if op not in FMT:
            return []
        pcs[p] = FMT[op]
        p += SIZE[FMT[op][1]]
    check(p == n, f'{m[1]}: instruction stream length')
    out = [f'    .registers {regs} (ins {ins}, outs {outs})']
    max_out = 0

    # проверка типов: состояние регистров на входе каждой инструкции
    init = ['?'] * regs
    first = regs - ins
    if not static:
        init[first] = ('uninit-this' if m[1] == '<init>' else 'ref', m[0])
        first += 1
    for i, t in enumerate(params):
        init[first + i] = ('ref', t) if t[0] in 'L[' else ('prim', t)
    states = {0: init}
    work = [0]
    seen_text = {}
    while work:
        pc = work.pop()
        st = list(states[pc])
        name, fmt = pcs[pc]
        u = code[pc]
        A8 = u >> 8
        txt = name
        nxt = [pc + SIZE[fmt]]
        last_result = None

        def reg(r):
            check(r < regs, f'{m[1]}@{pc}: v{r} >= registers {regs}')
            return st[r] if r < regs else '?'

        def want_ref(r, desc):
            t = reg(r)
            if t == ('const', 0):
                return
            check(isinstance(t, tuple) and t[0] == 'ref' and (assignable(t[1], desc) or desc.endswith('ValueCallback;')),
                  f'{m[1]}@{pc}: v{r} is {t}, need {desc}')

        def want_prim(r, desc):
            t = reg(r)
            ok = isinstance(t, tuple) and (t[0] == 'prim' or t[0] == 'const')
            if desc == 'Z' and isinstance(t, tuple) and t[0] == 'const':
                ok = t[1] in (0, 1)
            check(ok, f'{m[1]}@{pc}: v{r} is {t}, need {desc}')

        if fmt == '10x':
            nxt = []
        elif fmt == '11n':
            a, lit = A8 & 0xF, (u >> 12) - 16 if u >> 15 else u >> 12
            st[a] = ('const', lit)
            txt += f' v{a}, {lit}'
        elif fmt == '11x':
            prev_pc = max(k for k in pcs if k < pc) if pc else None
            check(prev_pc is not None and pcs[prev_pc][1] == '35c', f'{m[1]}@{pc}: move-result must follow invoke')
            ret = states.get('ret', {}).get(prev_pc)
            if name == 'move-result-object':
                check(ret is not None and ret[0] in 'L[', f'{m[1]}@{pc}: move-result-object after {ret}')
                st[A8] = ('ref', ret)
            else:
                check(ret in ('Z', 'I', 'B', 'S', 'C', 'F'), f'{m[1]}@{pc}: move-result after {ret}')
                st[A8] = ('prim', ret)
            txt += f' v{A8}'
        elif fmt == '21s':
            v = code[pc + 1] - 65536 if code[pc + 1] & 0x8000 else code[pc + 1]
            st[A8] = ('const', v)
            txt += f' v{A8}, {v}'
        elif fmt == '21h':
            st[A8] = ('const', code[pc + 1] << 16)
            txt += f' v{A8}, {hex(code[pc + 1] << 16)}'
        elif fmt == '21c':
            i = code[pc + 1]
            if name == 'const-string':
                st[A8] = ('ref', 'Ljava/lang/String;')
                txt += f' v{A8}, "{S[i]}"'
            else:
                st[A8] = ('uninit', T[i], pc)
                txt += f' v{A8}, {T[i]}'
        elif fmt == '22c':
            a, bb = A8 & 0xF, u >> 12
            f = F[code[pc + 1]]
            want_ref(bb, f[0]) if reg(bb)[0] != 'uninit-this' else None
            if name == 'iget-object':
                st[a] = ('ref', f[2])
            else:
                want_ref(a, f[2])
            txt += f' v{a}, v{bb}, {f[0]}->{f[1]}:{f[2]}'
        elif fmt == '21t':
            off = code[pc + 1] - 65536 if code[pc + 1] & 0x8000 else code[pc + 1]
            t = reg(A8)
            check(t != '?', f'{m[1]}@{pc}: branch on undefined v{A8}')
            check(pc + off in pcs, f'{m[1]}@{pc}: branch target {pc + off}')
            nxt.append(pc + off)
            txt += f' v{A8}, :{pc + off}'
        elif fmt == '35c':
            cnt = u >> 12
            r = [code[pc + 2] & 0xF, code[pc + 2] >> 4 & 0xF, code[pc + 2] >> 8 & 0xF, code[pc + 2] >> 12, A8 & 0xF][:cnt]
            meth = M[code[pc + 1]]
            cls, mname, ret, mparams = meth
            exp = ([] if False else [cls]) + list(mparams)
            check(len(r) == len(exp), f'{m[1]}@{pc}: arg count for {mname}')
            max_out = max(max_out, cnt)
            recv = reg(r[0])
            if mname == '<init>':
                check(name == 'invoke-direct', f'{m[1]}@{pc}: <init> via invoke-direct')
                if recv[0] == 'uninit':
                    check(recv[1] == cls, f'{m[1]}@{pc}: <init> of {recv[1]} calls {cls}')
                    for k in range(regs):  # все копии становятся инициализированными
                        if st[k] == recv:
                            st[k] = ('ref', recv[1])
                elif recv[0] == 'uninit-this':
                    check(cls in (m[0], SUPER.get(m[0]), 'Ljava/lang/Object;'), f'{m[1]}@{pc}: super <init>')
                    for k in range(regs):
                        if st[k] == recv:
                            st[k] = ('ref', recv[1])
                else:
                    check(False, f'{m[1]}@{pc}: <init> on initialised object')
            else:
                check(recv != '?' and recv[0] == 'ref', f'{m[1]}@{pc}: receiver v{r[0]} is {recv}')
                if recv[0] == 'ref':
                    check(assignable(recv[1], cls) or assignable(cls, recv[1]), f'{m[1]}@{pc}: receiver {recv[1]} vs {cls}')
            if name == 'invoke-super':
                check(cls == SUPER.get(m[0]), f'{m[1]}@{pc}: invoke-super to non-superclass {cls}')
            for reg_i, t in zip(r[1:], mparams):
                (want_ref if t[0] in 'L[' else want_prim)(reg_i, t)
            states.setdefault('ret', {})[pc] = ret if ret != 'V' else None
            txt += ' {' + ', '.join(f'v{x}' for x in r) + f'}}, {cls}->{mname}{mparams}{ret}'
        seen_text[pc] = txt
        for t in nxt:
            check(t < len(code) or t in pcs, f'{m[1]}@{pc}: falls off the end')
            if t not in pcs:
                continue
            if t in states:
                merged = [a if a == b2 else '?' for a, b2 in zip(states[t], st)]
                if merged != states[t]:
                    states[t] = merged
                    work.append(t)
            else:
                states[t] = st
                work.append(t)
    check(max_out <= outs, f'{m[1]}: outs_size {outs} < {max_out}')
    for pc in sorted(seen_text):
        out.append(f'    {pc:04x}: {seen_text[pc]}')
    check(set(seen_text) == set(pcs), f'{m[1]}: unreachable code')
    return out


def main(path):
    b = open(path, 'rb').read()
    print(path, len(b), 'bytes')
    files, cd_off, cd_size, eocd = read_zip(b)
    for name, (data, method, start) in files.items():
        if name == 'resources.arsc' or name.endswith('.png'):
            check(method == 0 and start % 4 == 0, f'{name} stored and 4-byte aligned')
    for need in ('AndroidManifest.xml', 'classes.dex', 'resources.arsc', 'assets/www/index.html'):
        check(need in files, f'{need} present')
    verify_v2(b, cd_off, cd_size, eocd)

    names = {0x01010000: 'theme', 0x01010001: 'label', 0x01010002: 'icon', 0x01010003: 'name',
             0x01010010: 'exported', 0x0101001d: 'launchMode', 0x0101001f: 'configChanges',
             0x01010199: 'drawable', 0x0101020c: 'minSdkVersion', 0x0101021b: 'versionCode',
             0x0101021c: 'versionName', 0x0101022b: 'windowSoftInputMode', 0x01010270: 'targetSdkVersion',
             0x01010280: 'allowBackup', 0x010102d3: 'hardwareAccelerated', 0x010104ec: 'usesCleartextTraffic',
             0x010104f6: 'resizeableActivity', 0x01010545: 'appCategory', 0x01010572: 'compileSdkVersion',
             0x01010573: 'compileSdkVersionCodename'}
    print('AndroidManifest.xml:')
    print(axml_dump(files['AndroidManifest.xml'][0], names))
    print('res/mipmap-anydpi-v26/ic_launcher.xml:')
    print(axml_dump(files['res/mipmap-anydpi-v26/ic_launcher.xml'][0], names))
    table, gstrings = arsc_dump(files['resources.arsc'][0])
    print('resources.arsc:')
    print(table)
    for s in gstrings:
        if s.startswith('res/'):
            check(s in files, f'resource file {s} in zip')
    print('classes.dex:')
    print(dex_check(files['classes.dex'][0]))
    print('\nRESULT:', 'OK' if not ERR else f'{len(ERR)} problem(s)')
    return 1 if ERR else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))
