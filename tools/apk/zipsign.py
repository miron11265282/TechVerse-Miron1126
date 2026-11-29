"""ZIP с выравниванием (как zipalign) и подпись APK Signature Scheme v2.

Спецификация: https://source.android.com/docs/security/features/apksigning/v2
Подпись RSA PKCS#1 v1.5 + SHA-256 (алгоритм 0x0103) через пакет cryptography.
"""
import hashlib
import struct
import zlib

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding

DOS_TIME, DOS_DATE = 0, (2026 - 1980) << 9 | 1 << 5 | 1   # 2026-01-01 00:00 — сборка воспроизводима


def build_zip(entries):
    """entries: [(имя, данные, сжимать: bool, выравнивание: int)] → байты zip."""
    out, central = bytearray(), bytearray()
    for name, data, deflate, align in entries:
        nb = name.encode('utf-8')
        crc = zlib.crc32(data) & 0xFFFFFFFF
        if deflate:
            c = zlib.compressobj(9, zlib.DEFLATED, -15)
            body = c.compress(data) + c.flush()
            method = 8
        else:
            body, method = data, 0
        offset = len(out)
        extra = b''
        if not deflate and align > 1:
            pad = (-(offset + 30 + len(nb))) % align
            extra = b'\0' * pad
        flags = 0x0800  # имена в UTF-8
        out += struct.pack('<IHHHHHIIIHH', 0x04034B50, 20, flags, method, DOS_TIME, DOS_DATE,
                           crc, len(body), len(data), len(nb), len(extra)) + nb + extra + body
        central += struct.pack('<IHHHHHHIIIHHHHHII', 0x02014B50, 20, 20, flags, method, DOS_TIME,
                               DOS_DATE, crc, len(body), len(data), len(nb), 0, 0, 0, 0, 0, offset) + nb
    cd_off = len(out)
    out += central
    out += struct.pack('<IHHHHIIH', 0x06054B50, 0, 0, len(entries), len(entries), len(central), cd_off, 0)
    return bytes(out)


def _lp(b):
    return struct.pack('<I', len(b)) + b


def _chunks_digest(sections):
    chunk_digests = []
    for sec in sections:
        for i in range(0, len(sec), 1 << 20):
            part = sec[i:i + (1 << 20)]
            chunk_digests.append(hashlib.sha256(b'\xa5' + struct.pack('<I', len(part)) + part).digest())
    return hashlib.sha256(b'\x5a' + struct.pack('<I', len(chunk_digests)) + b''.join(chunk_digests)).digest()


def sign_v2(apk, private_key, cert_der):
    """Вставляет APK Signing Block с подписью v2 перед центральным каталогом."""
    eocd = apk.rindex(b'PK\x05\x06')
    cd_size, cd_off = struct.unpack_from('<II', apk, eocd + 12)
    before, central, end = apk[:cd_off], apk[cd_off:cd_off + cd_size], apk[eocd:]
    assert cd_off + cd_size == eocd

    digest = _chunks_digest([before, central, end])   # смещение каталога в EOCD — как до подписи
    algo = 0x0103
    digests = _lp(struct.pack('<I', algo) + _lp(digest))
    certs = _lp(cert_der)
    signed_data = _lp(digests) + _lp(certs) + _lp(b'')
    signature = private_key.sign(signed_data, padding.PKCS1v15(), hashes.SHA256())
    pub = private_key.public_key().public_bytes(serialization.Encoding.DER,
                                                serialization.PublicFormat.SubjectPublicKeyInfo)
    signer = _lp(signed_data) + _lp(_lp(struct.pack('<I', algo) + _lp(signature))) + _lp(pub)
    v2_value = _lp(_lp(signer))
    pairs = struct.pack('<Q', 4 + len(v2_value)) + struct.pack('<I', 0x7109871A) + v2_value
    size = len(pairs) + 8 + 16
    block = struct.pack('<Q', size) + pairs + struct.pack('<Q', size) + b'APK Sig Block 42'

    new_end = bytearray(end)
    struct.pack_into('<I', new_end, 16, cd_off + len(block))
    return before + block + central + bytes(new_end)
