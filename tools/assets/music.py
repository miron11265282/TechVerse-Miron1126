#!/usr/bin/env python3
"""Саундтрек System Generator: 10 треков, синтезированных с нуля (numpy + scipy), MP3 через ffmpeg.

Каждый трек: аккордовая сетка, пэд из расстроенных пил, бас, арпеджио, мелодия с мотивом,
барабаны, реверберация и эхо. Всё детерминировано (seed), авторские права — наши.
"""
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
SCALES = {'minor': [0, 2, 3, 5, 7, 8, 10], 'major': [0, 2, 4, 5, 7, 9, 11], 'dorian': [0, 2, 3, 5, 7, 9, 10], 'lydian': [0, 2, 4, 6, 7, 9, 11]}

TRACKS = [
    # id, название, bpm, тоника, лад, прогрессия (ступени), стиль барабанов, тембр
    ('boot', 'Загрузка', 96, 50, 'major', [0, 4, 5, 3], 'soft', 'warm'),
    ('blue-dawn', 'Синий рассвет', 84, 47, 'lydian', [0, 1, 4, 5], 'none', 'glass'),
    ('pixel-rain', 'Пиксельный дождь', 118, 52, 'minor', [0, 5, 2, 6], 'four', 'chip'),
    ('kernel', 'Ядро', 124, 45, 'minor', [0, 0, 5, 6], 'four', 'saw'),
    ('night-render', 'Ночной рендер', 92, 49, 'dorian', [0, 3, 0, 4], 'break', 'warm'),
    ('defrag', 'Дефрагментация', 110, 48, 'minor', [0, 6, 5, 4], 'break', 'pluck'),
    ('cloud', 'Облачный сервер', 100, 53, 'major', [0, 5, 3, 4], 'soft', 'glass'),
    ('synth95', 'Синтвейв 95', 108, 46, 'minor', [0, 5, 3, 4], 'four', 'saw'),
    ('silent', 'Тихий режим', 72, 51, 'major', [0, 3, 5, 4], 'none', 'warm'),
    ('theme', 'System Generator', 116, 50, 'dorian', [0, 6, 5, 6], 'four', 'pluck'),
]

hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def env(n, a, r, sustain=1.0):
    e = np.ones(n) * sustain
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na) * sustain if na < n else np.linspace(0, 1, n) * sustain
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def additive(f, n, kind, rng, detune=0.0, phase=None):
    t = np.arange(n) / SR
    out = np.zeros(n)
    nyq = SR / 2 - 2000
    if kind == 'sine':
        return np.sin(2 * np.pi * f * t + (phase or 0))
    kmax = int(min(40, nyq / f))
    for k in range(1, kmax + 1):
        if kind == 'tri' and k % 2 == 0:
            continue
        if kind == 'square' and k % 2 == 0:
            continue
        amp = (1 / k) if kind in ('saw', 'square') else (1 / (k * k)) * (-1) ** ((k - 1) // 2)
        out += amp * np.sin(2 * np.pi * f * (1 + detune) * k * t + (rng.random() * 6 if phase is None else phase))
    return out


def lowpass(x, fc, order=2):
    sos = butter(order, min(fc, SR / 2 - 100) / (SR / 2), 'low', output='sos')
    return sosfilt(sos, x)


def highpass(x, fc):
    sos = butter(2, fc / (SR / 2), 'high', output='sos')
    return sosfilt(sos, x)


def place(buf, start, sig):
    s = int(start * SR)
    if s >= len(buf):
        return
    e = min(len(buf), s + len(sig))
    buf[s:e] += sig[:e - s]


def chord_notes(root, scale, deg, octave):
    sc = SCALES[scale]
    notes = []
    for k in (0, 2, 4, 6):
        d = deg + k
        notes.append(root + octave * 12 + sc[d % 7] + 12 * (d // 7))
    return notes


def render(spec, seed):
    tid, name, bpm, root, scale, prog, drums, timbre = spec
    rng = np.random.default_rng(seed)
    beat = 60 / bpm
    bar = beat * 4
    sections = [('intro', 4, 'p'), ('a', 16, 'pbad'), ('b', 16, 'pbadl'), ('br', 4, 'pa'), ('c', 12, 'pbadl'), ('out', 4, 'p')]
    nbars = sum(s[1] for s in sections)
    total = nbars * bar + 4
    N = int(total * SR)
    pad, bass, arp, lead, kick, snare, hat = (np.zeros(N) for _ in range(7))
    sc = SCALES[scale]
    # мотив мелодии: 2 такта по восьмым, ступени относительно аккорда
    motif = []
    t = 0.0
    while t < 8:
        dur = rng.choice([.5, .5, 1, 1, 1.5, 2])
        motif.append((t, min(dur, 8 - t), int(rng.choice([0, 2, 4, 4, 6, 7, 9])) if rng.random() > .12 else None))
        t += dur
    pad_kind = {'warm': 'saw', 'glass': 'tri', 'chip': 'square', 'saw': 'saw', 'pluck': 'tri'}[timbre]
    b0 = 0
    for sname, sbars, parts in sections:
        for bi in range(sbars):
            gb = b0 + bi
            st = gb * bar
            deg = prog[gb % len(prog)]
            ch = chord_notes(root, scale, deg, 1)
            # пэд
            if 'p' in parts:
                n = int((bar + .6) * SR)
                e = env(n, .35 if sname != 'out' else 1, .7)
                if sname == 'out':
                    e *= np.linspace(1, 0, n) ** .5 * (1 - bi / sbars)
                sig = np.zeros(n)
                for m in ch:
                    for dt in (-.004, .004):
                        sig += additive(hz(m), n, pad_kind, rng, dt) * (.5 if pad_kind == 'square' else 1)
                place(pad, st, sig * e * .05)
            # бас
            if 'b' in parts:
                bn = root - 12 + sc[deg % 7]
                pat = [0, 1.5, 2, 3.5] if drums in ('four', 'break') else [0, 2]
                for p in pat:
                    n = int(beat * (1.4 if drums == 'none' else .9) * SR)
                    s = additive(hz(bn), n, 'saw', rng, phase=0) * .5 + additive(hz(bn), n, 'sine', rng, phase=0)
                    place(bass, st + p * beat, s * env(n, .005, .12) * .22)
            # арпеджио
            if 'a' in parts:
                tones = ch + [ch[0] + 12, ch[2] + 12]
                order = [0, 1, 2, 3, 4, 3, 2, 1] if gb % 2 else [0, 2, 4, 5, 3, 1, 2, 4]
                for i in range(16 if bpm < 115 else 8):
                    step = beat / 4 if bpm < 115 else beat / 2
                    m = tones[order[i % 8] % len(tones)] + 12
                    n = int(step * 2.2 * SR)
                    k = {'chip': 'square', 'pluck': 'saw', 'saw': 'saw', 'glass': 'tri', 'warm': 'tri'}[timbre]
                    s = additive(hz(m), n, k, rng, phase=0) * np.exp(-np.arange(n) / SR * (9 if timbre == 'pluck' else 5))
                    place(arp, st + i * step, s * .045 * (1 if i % 4 == 0 else .7))
            # мелодия
            if 'l' in parts and gb % 2 == 0:
                for (mt, md, step) in motif:
                    if step is None:
                        continue
                    var = 2 if (gb // 4) % 2 and rng.random() < .3 else 0
                    d = deg + step + var
                    m = root + 24 + sc[d % 7] + 12 * (d // 7)
                    n = int(md * beat * SR)
                    tt = np.arange(n) / SR
                    vib = 1 + .004 * np.sin(2 * np.pi * 5.5 * tt) * np.clip(tt * 3, 0, 1)
                    ph = 2 * np.pi * np.cumsum(hz(m) * vib) / SR
                    s = sum(np.sin(ph * k) / k for k in range(1, 7)) if timbre != 'glass' else np.sin(ph) + .3 * np.sin(ph * 2)
                    place(lead, st + mt * beat, s * env(n, .02, .15) * .07)
            # барабаны
            if 'd' in parts and drums != 'none':
                for b in range(4):
                    bt = st + b * beat
                    if drums == 'four' or b in (0, 2) or (drums == 'break' and b == 3 and gb % 2):
                        n = int(.35 * SR)
                        tt = np.arange(n) / SR
                        f = 45 + 90 * np.exp(-tt * 30)
                        place(kick, bt + (beat * .5 if drums == 'break' and b == 3 else 0), np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * .9)
                    if b in (1, 3) and drums != 'soft' or (drums == 'soft' and b == 3):
                        n = int(.25 * SR)
                        tt = np.arange(n) / SR
                        nz = highpass(rng.normal(0, 1, n), 1500) * np.exp(-tt * 18)
                        place(snare, bt, (nz * .22 + np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 25) * .3))
                    for h8 in (0, .5):
                        n = int(.06 * SR)
                        nz = highpass(rng.normal(0, 1, n), 7000) * np.exp(-np.arange(n) / SR * 60)
                        place(hat, bt + h8 * beat, lowpass(nz, 11000) * (.05 if h8 else .035))
        b0 += sbars
    # обработка стемов
    pad = lowpass(pad, {'warm': 1400, 'glass': 3000, 'chip': 2200, 'saw': 1800, 'pluck': 2000}[timbre])
    arp = lowpass(arp, 4200)
    lead = lowpass(lead, 3800)
    bass = lowpass(bass, 700)
    ir_n = int(2.8 * SR)
    tt = np.arange(ir_n) / SR
    irL = rng.normal(0, 1, ir_n) * np.exp(-tt * 2.4)
    irR = rng.normal(0, 1, ir_n) * np.exp(-tt * 2.4)
    irL, irR = lowpass(irL, 5000) / 40, lowpass(irR, 5000) / 40
    send = pad * .8 + arp * .6 + lead * .7 + snare * .2
    revL = fftconvolve(send, irL)[:N]
    revR = fftconvolve(send, irR)[:N]
    d = int(beat * .75 * SR)
    echo = np.zeros(N)
    echo[d:] += lead[:-d] * .35
    echo[2 * d:] += lead[:-2 * d] * .15
    sh = int(.012 * SR)
    padR = np.zeros(N)
    padR[sh:] = pad[:-sh]
    arpL = arp * np.where((np.arange(N) // int(beat / 2 * SR)) % 2, .6, 1)
    arpR = arp * np.where((np.arange(N) // int(beat / 2 * SR)) % 2, 1, .6)
    drumsum = kick + snare + hat
    L = pad + bass + arpL + lead + echo * .8 + drumsum + revL
    R = padR + bass + arpR + lead + np.roll(echo, sh) + drumsum + revR
    st = np.stack([L, R], 1)
    st = highpass(st.T, 30).T if False else st
    st = st / (np.abs(st).max() + 1e-9) * 1.25
    st = np.tanh(st) * .93
    fade = int(3 * SR)
    st[-fade:] *= np.linspace(1, 0, fade)[:, None]
    st[:int(.05 * SR)] *= np.linspace(0, 1, int(.05 * SR))[:, None]
    return st, name, total


def save_mp3(st, path, title, n):
    with tempfile.TemporaryDirectory() as d:
        wavp = os.path.join(d, 'x.wav')
        with wave.open(wavp, 'wb') as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((st * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wavp, '-codec:a', 'libmp3lame', '-b:a', '320k',
                        '-metadata', f'title={title}', '-metadata', 'artist=System Generator', '-metadata', 'album=System Generator OST',
                        '-metadata', f'track={n}', path], check=True)


def main(out):
    import json
    os.makedirs(out, exist_ok=True)
    meta = []
    for i, spec in enumerate(TRACKS):
        path = os.path.join(out, spec[0] + '.mp3')
        total = 56 * 240 / spec[2] + 4  # 56 тактов по 4 доли
        name = spec[1]
        if not os.path.exists(path):
            st, name, total = render(spec, 1126 + i)
            save_mp3(st, path, name, i + 1)
        meta.append({'id': spec[0], 'n': name, 'bpm': spec[2], 'dur': round(total)})
        print(spec[0], round(total), 's', flush=True)
    json.dump(meta, open(os.path.join(out, 'music.json'), 'w', encoding='utf-8'), ensure_ascii=False)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'web/assets/music')
