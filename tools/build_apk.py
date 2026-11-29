#!/usr/bin/env python3
"""Сборка System Generator.apk без Android SDK.

Делает всё сам: рисует значки, пишет classes.dex (лаунчер с WebView),
бинарный AndroidManifest.xml, resources.arsc, упаковывает игру в assets/www,
выравнивает zip и подписывает APK Signature Scheme v2.

Ключ подписи: keys/release.p12 (+ keys/password.txt). Если ключа нет — создаётся
новый. ХРАНИТЕ КЛЮЧ: обновления приложения ставятся только с той же подписью.
Нужны: Python 3.9+, Pillow, cryptography, rsvg-convert.

Для «официальной» сборки через Gradle см. папку android/ и .github/workflows.
"""
import argparse
import datetime
import io
import os
import re
import secrets
import subprocess
import sys
import tempfile

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from apk import arsc, axml, zipsign  # noqa: E402
from apk.dex import (ACC_CONSTRUCTOR, ACC_FINAL, ACC_PRIVATE, ACC_PROTECTED, ACC_PUBLIC,  # noqa: E402
                     Class, Dex, Method)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PKG = 'com.miron1126.systemgenerator'
MIN_SDK, TARGET_SDK = 24, 34

# --- ресурсы: id = 0x7f TT EEEE ---
MIPMAP_KEYS = ['ic_launcher', 'ic_launcher_background', 'ic_launcher_foreground', 'ic_launcher_monochrome']
R_MIPMAP = {k: 0x7F010000 + i for i, k in enumerate(MIPMAP_KEYS)}
R_APP_NAME = 0x7F020000
R_THEME = 0x7F030000
THEME_MATERIAL_NOACTIONBAR_FULLSCREEN = 0x0103022F
ATTR_WINDOW_BACKGROUND, ATTR_STATUS_BAR_COLOR, ATTR_NAV_BAR_COLOR = 0x01010054, 0x01010451, 0x01010452
DENSITIES = [('mdpi', 1.0), ('hdpi', 1.5), ('xhdpi', 2.0), ('xxhdpi', 3.0), ('xxxhdpi', 4.0)]


def version():
    js = open(os.path.join(ROOT, 'web', 'js', 'data.js'), encoding='utf-8').read()
    return re.search(r"SG\.VERSION = '([^']+)'", js).group(1)


def render(svg, size):
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, 'i.png')
        subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size), svg, '-o', out], check=True)
        im = Image.open(out).convert('RGBA')
        buf = io.BytesIO()
        im.save(buf, 'PNG', optimize=True)
        return buf.getvalue()


# ---------------- classes.dex ----------------
ACT = 'Landroid/app/Activity;'
MAIN = 'L' + PKG.replace('.', '/') + '/MainActivity;'
BACK = 'L' + PKG.replace('.', '/') + '/MainActivity$Back;'
WV, WS, VC = 'Landroid/webkit/WebView;', 'Landroid/webkit/WebSettings;', 'Landroid/webkit/ValueCallback;'
STR, OBJ, SB = 'Ljava/lang/String;', 'Ljava/lang/Object;', 'Ljava/lang/StringBuilder;'
BUNDLE, CTX, VIEW, WIN = 'Landroid/os/Bundle;', 'Landroid/content/Context;', 'Landroid/view/View;', 'Landroid/view/Window;'
WEB = (MAIN, 'web', WV)
EVAL = (WV, 'evaluateJavascript', 'V', (STR, VC))
HIDE = (MAIN, 'hideSystemUi', 'V', ())
JS_BACK = '(function(){try{return!!(window.SG&&SG.back&&SG.back())}catch(e){return false}})()'
# SYSTEM_UI_FLAG: IMMERSIVE_STICKY | LAYOUT_FULLSCREEN | LAYOUT_HIDE_NAVIGATION | LAYOUT_STABLE | FULLSCREEN | HIDE_NAVIGATION
IMMERSIVE = 0x1000 | 0x400 | 0x200 | 0x100 | 0x4 | 0x2


def make_dex(ver):
    """Тот же код, что android/app/src/main/java/.../MainActivity.java, но в байт-коде Dalvik."""
    main = Class(MAIN, ACC_PUBLIC, ACT)
    main.fields.append(('web', WV, ACC_PRIVATE))
    main.methods += [
        Method(MAIN, '<init>', 'V', (), ACC_PUBLIC | ACC_CONSTRUCTOR, 1, [
            ('invoke-direct', [0], (ACT, '<init>', 'V', ())),
            ('return-void',)]),
        # onCreate: p0 = v4, p1 = v5
        Method(MAIN, 'onCreate', 'V', (BUNDLE,), ACC_PROTECTED, 6, [
            ('invoke-super', [4, 5], (ACT, 'onCreate', 'V', (BUNDLE,))),
            ('new-instance', 0, WV),
            ('invoke-direct', [0, 4], (WV, '<init>', 'V', (CTX,))),
            ('iput-object', 0, 4, WEB),
            ('const/high16', 1, 0xFF000000),
            ('invoke-virtual', [0, 1], (WV, 'setBackgroundColor', 'V', ('I',))),
            ('invoke-virtual', [0], (WV, 'getSettings', WS, ())),
            ('move-result-object', 1),
            ('const/4', 2, 1),
            ('invoke-virtual', [1, 2], (WS, 'setJavaScriptEnabled', 'V', ('Z',))),
            ('invoke-virtual', [1, 2], (WS, 'setDomStorageEnabled', 'V', ('Z',))),
            ('const/4', 3, 0),
            ('invoke-virtual', [1, 3], (WS, 'setMediaPlaybackRequiresUserGesture', 'V', ('Z',))),
            ('const/16', 3, 100),
            ('invoke-virtual', [1, 3], (WS, 'setTextZoom', 'V', ('I',))),
            ('invoke-virtual', [1], (WS, 'getUserAgentString', STR, ())),
            ('move-result-object', 2),
            ('new-instance', 3, SB),
            ('invoke-direct', [3], (SB, '<init>', 'V', ())),
            ('invoke-virtual', [3, 2], (SB, 'append', SB, (STR,))),
            ('const-string', 2, ' SystemGenerator-Android/' + ver),
            ('invoke-virtual', [3, 2], (SB, 'append', SB, (STR,))),
            ('invoke-virtual', [3], (SB, 'toString', STR, ())),
            ('move-result-object', 2),
            ('invoke-virtual', [1, 2], (WS, 'setUserAgentString', 'V', (STR,))),
            ('const/4', 2, 2),  # View.OVER_SCROLL_NEVER
            ('invoke-virtual', [0, 2], (WV, 'setOverScrollMode', 'V', ('I',))),
            ('invoke-virtual', [4, 0], (MAIN, 'setContentView', 'V', (VIEW,))),
            ('invoke-direct', [4], HIDE),
            ('const-string', 1, 'file:///android_asset/www/index.html'),
            ('invoke-virtual', [0, 1], (WV, 'loadUrl', 'V', (STR,))),
            ('return-void',)]),
        # hideSystemUi: p0 = v2
        Method(MAIN, 'hideSystemUi', 'V', (), ACC_PRIVATE, 3, [
            ('invoke-virtual', [2], (MAIN, 'getWindow', WIN, ())),
            ('move-result-object', 0),
            ('invoke-virtual', [0], (WIN, 'getDecorView', VIEW, ())),
            ('move-result-object', 0),
            ('const/16', 1, IMMERSIVE),
            ('invoke-virtual', [0, 1], (VIEW, 'setSystemUiVisibility', 'V', ('I',))),
            ('return-void',)]),
        # onResume: p0 = v3
        Method(MAIN, 'onResume', 'V', (), ACC_PROTECTED, 4, [
            ('invoke-super', [3], (ACT, 'onResume', 'V', ())),
            ('iget-object', 0, 3, WEB),
            ('if-eqz', 0, 'end'),
            ('invoke-virtual', [0], (WV, 'onResume', 'V', ())),
            ('const-string', 1, 'window.SG&&SG.resume&&SG.resume()'),
            ('const/4', 2, 0),
            ('invoke-virtual', [0, 1, 2], EVAL),
            ('label', 'end'),
            ('invoke-direct', [3], HIDE),
            ('return-void',)]),
        # onPause: p0 = v3 — сохраняем игру и глушим звук до ухода в фон
        Method(MAIN, 'onPause', 'V', (), ACC_PROTECTED, 4, [
            ('iget-object', 0, 3, WEB),
            ('if-eqz', 0, 'skip'),
            ('const-string', 1, 'window.SG&&SG.pause&&SG.pause()'),
            ('const/4', 2, 0),
            ('invoke-virtual', [0, 1, 2], EVAL),
            ('invoke-virtual', [0], (WV, 'onPause', 'V', ())),
            ('label', 'skip'),
            ('invoke-super', [3], (ACT, 'onPause', 'V', ())),
            ('return-void',)]),
        # onBackPressed: p0 = v3 — «назад» обрабатывает игра; если некуда — в фон
        Method(MAIN, 'onBackPressed', 'V', (), ACC_PUBLIC, 4, [
            ('iget-object', 0, 3, WEB),
            ('if-eqz', 0, 'fallback'),
            ('const-string', 1, JS_BACK),
            ('new-instance', 2, BACK),
            ('invoke-direct', [2, 3], (BACK, '<init>', 'V', (MAIN,))),
            ('invoke-virtual', [0, 1, 2], EVAL),
            ('return-void',),
            ('label', 'fallback'),
            ('invoke-super', [3], (ACT, 'onBackPressed', 'V', ())),
            ('return-void',)]),
        # onWindowFocusChanged: p0 = v0, p1 = v1
        Method(MAIN, 'onWindowFocusChanged', 'V', ('Z',), ACC_PUBLIC, 2, [
            ('invoke-super', [0, 1], (ACT, 'onWindowFocusChanged', 'V', ('Z',))),
            ('if-eqz', 1, 'end'),
            ('invoke-direct', [0], HIDE),
            ('label', 'end'),
            ('return-void',)]),
    ]

    back = Class(BACK, ACC_FINAL, OBJ, [VC])
    back.fields.append(('a', MAIN, ACC_FINAL))
    back.methods += [
        Method(BACK, '<init>', 'V', (MAIN,), ACC_CONSTRUCTOR, 2, [
            ('invoke-direct', [0], (OBJ, '<init>', 'V', ())),
            ('iput-object', 1, 0, (BACK, 'a', MAIN)),
            ('return-void',)]),
        # onReceiveValue(Object): p0 = v2, p1 = v3
        Method(BACK, 'onReceiveValue', 'V', (OBJ,), ACC_PUBLIC, 4, [
            ('const-string', 0, 'true'),
            ('invoke-virtual', [0, 3], (STR, 'equals', 'Z', (OBJ,))),
            ('move-result', 0),
            ('if-nez', 0, 'end'),
            ('iget-object', 0, 2, (BACK, 'a', MAIN)),
            ('const/4', 1, 1),
            ('invoke-virtual', [0, 1], (MAIN, 'moveTaskToBack', 'Z', ('Z',))),
            ('label', 'end'),
            ('return-void',)]),
    ]
    d = Dex()
    d.classes = [main, back]
    return d.build()


# ---------------- манифест и значок ----------------
def make_manifest(ver, code):
    A = lambda n, v: (n, v, True)  # noqa: E731
    return axml.build(('manifest', [
        A('versionCode', ('int', code)), A('versionName', ('str', ver)),
        A('compileSdkVersion', ('int', TARGET_SDK)), A('compileSdkVersionCodename', ('str', '14')),
        ('package', ('str', PKG), False),
        ('platformBuildVersionCode', ('int', TARGET_SDK), False),
        ('platformBuildVersionName', ('str', '14'), False),
    ], [
        ('uses-sdk', [A('minSdkVersion', ('int', MIN_SDK)), A('targetSdkVersion', ('int', TARGET_SDK))], []),
        ('uses-permission', [A('name', ('str', 'android.permission.VIBRATE'))], []),
        ('uses-permission', [A('name', ('str', 'android.permission.INTERNET'))], []),  # облако и проверка обновлений
        ('application', [
            A('theme', ('ref', R_THEME)), A('label', ('ref', R_APP_NAME)),
            A('icon', ('ref', R_MIPMAP['ic_launcher'])), A('allowBackup', ('bool', True)),
            A('hardwareAccelerated', ('bool', True)), A('usesCleartextTraffic', ('bool', False)),
            A('appCategory', ('int', 0)),  # game
        ], [
            ('activity', [
                A('name', ('str', PKG + '.MainActivity')), A('exported', ('bool', True)),
                A('launchMode', ('int', 2)),            # singleTask
                A('configChanges', ('hex', 0x1FF0)),    # keyboard…density: WebView не пересоздаётся при повороте
                A('windowSoftInputMode', ('hex', 0x10)),  # adjustResize
                A('resizeableActivity', ('bool', True)),
            ], [
                ('intent-filter', [], [
                    ('action', [A('name', ('str', 'android.intent.action.MAIN'))], []),
                    ('category', [A('name', ('str', 'android.intent.category.LAUNCHER'))], []),
                ]),
            ]),
        ]),
    ]))


def make_adaptive_icon():
    A = lambda n, v: (n, v, True)  # noqa: E731
    return axml.build(('adaptive-icon', [], [
        ('background', [A('drawable', ('ref', R_MIPMAP['ic_launcher_background']))], []),
        ('foreground', [A('drawable', ('ref', R_MIPMAP['ic_launcher_foreground']))], []),
        ('monochrome', [A('drawable', ('ref', R_MIPMAP['ic_launcher_monochrome']))], []),
    ]))


def make_resources(files):
    configs = []
    for dname, k in DENSITIES:
        vals = []
        for key in MIPMAP_KEYS:
            dp = 48 if key == 'ic_launcher' else 108
            path = f'res/mipmap-{dname}-v4/{key}.png'
            svg = {'ic_launcher': 'logo.svg', 'ic_launcher_background': 'android/ic_background.svg',
                   'ic_launcher_foreground': 'android/ic_foreground.svg',
                   'ic_launcher_monochrome': 'android/ic_monochrome.svg'}[key]
            files[path] = render(os.path.join(ROOT, 'art', svg), round(dp * k))
            vals.append(('str', path))
        configs.append((arsc.config(arsc.DENSITY[dname], 4), vals))
    files['res/mipmap-anydpi-v26/ic_launcher.xml'] = make_adaptive_icon()
    configs.append((arsc.config(arsc.DENSITY['anydpi'], 26), [('str', 'res/mipmap-anydpi-v26/ic_launcher.xml'), None, None, None]))
    black = ('color', 0xFF000000)
    return arsc.build(PKG, [
        ('mipmap', MIPMAP_KEYS, configs, [arsc.CONFIG_DENSITY | arsc.CONFIG_VERSION] + [arsc.CONFIG_DENSITY] * 3),
        ('string', ['app_name'], [(arsc.config(), [('str', 'miron1126 TechVerse')])], [0]),
        ('style', ['AppTheme'], [(arsc.config(), [('style', THEME_MATERIAL_NOACTIONBAR_FULLSCREEN, [
            (ATTR_WINDOW_BACKGROUND, black), (ATTR_STATUS_BAR_COLOR, black), (ATTR_NAV_BAR_COLOR, black)])])], [0]),
    ])


# ---------------- ключ подписи ----------------
def load_or_create_key(keydir):
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import rsa
    from cryptography.hazmat.primitives.serialization import pkcs12
    from cryptography.x509.oid import NameOID

    p12 = os.path.join(keydir, 'release.p12')
    pwf = os.path.join(keydir, 'password.txt')
    if os.path.exists(p12):
        pw = open(pwf, encoding='utf-8').read().strip().encode()
        key, cert, _ = pkcs12.load_key_and_certificates(open(p12, 'rb').read(), pw)
        return key, cert.public_bytes(serialization.Encoding.DER), False
    os.makedirs(keydir, exist_ok=True)
    pw = secrets.token_urlsafe(18)
    key = rsa.generate_private_key(public_exponent=65537, key_size=3072)
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, 'miron1126'),
                      x509.NameAttribute(NameOID.ORGANIZATION_NAME, 'System Generator')])
    now = datetime.datetime(2026, 1, 1, tzinfo=datetime.timezone.utc)
    cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key())
            .serial_number(x509.random_serial_number()).not_valid_before(now)
            .not_valid_after(now + datetime.timedelta(days=365 * 40)).sign(key, hashes.SHA256()))
    # классическое шифрование PKCS#12 (3DES + SHA-1 MAC) — читается любым keytool/Gradle/apksigner
    enc = (serialization.PrivateFormat.PKCS12.encryption_builder()
           .kdf_rounds(50000).key_cert_algorithm(pkcs12.PBES.PBESv1SHA1And3KeyTripleDESCBC)
           .hmac_hash(hashes.SHA1()).build(pw.encode()))
    data = pkcs12.serialize_key_and_certificates(b'systemgenerator', key, cert, None, enc)
    open(p12, 'wb').write(data)
    open(pwf, 'w', encoding='utf-8').write(pw + '\n')
    return key, cert.public_bytes(serialization.Encoding.DER), True


def export_gradle_res(files):
    """Те же значки — в Gradle-проект android/ (для Android Studio и GitHub Actions)."""
    res = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'res')
    for path, data in files.items():
        if path.startswith('res/') and path.endswith('.png'):
            folder, name = path.split('/')[1:]
            dst = os.path.join(res, folder.replace('-v4', ''), name)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            open(dst, 'wb').write(data)
    os.makedirs(os.path.join(res, 'mipmap-anydpi-v26'), exist_ok=True)
    open(os.path.join(res, 'mipmap-anydpi-v26', 'ic_launcher.xml'), 'w', encoding='utf-8').write(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
        '    <background android:drawable="@mipmap/ic_launcher_background" />\n'
        '    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n'
        '    <monochrome android:drawable="@mipmap/ic_launcher_monochrome" />\n'
        '</adaptive-icon>\n')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=None)
    ap.add_argument('--keys', default=os.path.join(ROOT, 'keys'))
    a = ap.parse_args()
    ver = version()
    major, minor, patch = (int(x) for x in (ver.split('.') + ['0', '0'])[:3])
    code = major * 10000 + minor * 100 + patch
    out = a.out or os.path.join(ROOT, 'dist', f'SystemGenerator-{ver}-android.apk')

    files = {}
    files['AndroidManifest.xml'] = make_manifest(ver, code)
    files['classes.dex'] = make_dex(ver)
    files['resources.arsc'] = make_resources(files)
    web = os.path.join(ROOT, 'web')
    for dp, dn, fn in os.walk(web):
        dn.sort()
        for f in sorted(fn):
            full = os.path.join(dp, f)
            rel = os.path.relpath(full, web).replace(os.sep, '/')
            if rel.startswith('assets/wall/4k/'):  # 4K-обои — только в программе для ПК
                continue
            data = open(full, 'rb').read()
            if rel == 'index.html':  # манифест PWA в приложении не нужен (file:// его не загрузит)
                data = re.sub(rb'\s*<link rel="manifest"[^>]*>', b'', data)
            files['assets/www/' + rel] = data

    order = ['AndroidManifest.xml', 'classes.dex', 'resources.arsc'] + sorted(
        k for k in files if k.startswith('res/')) + sorted(k for k in files if k.startswith('assets/'))
    entries = []
    for name in order:
        stored = name == 'resources.arsc' or name.endswith(('.png', '.jpg', '.mp3'))  # уже сжаты; без сжатия WebView быстрее читает и перематывает
        entries.append((name, files[name], not stored, 4))
    export_gradle_res(files)
    unsigned = zipsign.build_zip(entries)
    key, cert, created = load_or_create_key(a.keys)
    apk = zipsign.sign_v2(unsigned, key, cert)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'wb').write(apk)
    print(f'{out}: {len(apk)} bytes, {len(files)} files, versionCode {code}' + (' (создан новый ключ подписи в keys/)' if created else ''))


if __name__ == '__main__':
    main()
