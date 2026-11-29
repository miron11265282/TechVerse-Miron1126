#!/usr/bin/env python3
"""HD-обои System Generator: 15 стилей × 5 палитр = 75 картинок 1920×1080 (+ превью и 4K для ПК).

Всё рисуется процедурно (numpy + Pillow), без чужих картинок: полярное сияние, холмы,
цветок, волны, туманность, горы, дюны, боке, градиентная сетка, синтвейв, микросхема,
океан, полигоны, материал, жидкость. Результат детерминирован (фиксированные seed).
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

PALETTES = [
    ('синяя', ['#020818', '#0a2a6a', '#1f6ad8', '#3ab4ff', '#d8f2ff']),
    ('фиолетовая', ['#0a0418', '#2a0a5a', '#6a2ad8', '#c45aff', '#ffd8ff']),
    ('изумрудная', ['#020f0c', '#073a2a', '#108a5a', '#3ae0a0', '#e0fff0']),
    ('закат', ['#140408', '#5a0a2a', '#d8304a', '#ff9a3a', '#ffe8a0']),
    ('северная', ['#03060c', '#0a2030', '#1a8a8a', '#7ae0c8', '#f0fff8']),
]


def hx(c):
    c = c.lstrip('#')
    return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


def ramp(cols, t):
    """t (любая форма) ∈ [0,1] → цвет по палитре."""
    cs = np.stack([hx(c) for c in cols])
    t = np.clip(t, 0, 1) * (len(cols) - 1)
    i = np.minimum(t.astype(int), len(cols) - 2)
    f = (t - i)[..., None]
    return cs[i] * (1 - f) + cs[i + 1] * f


def grad(w, h, cols, angle=90, k=1.0):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    a = math.radians(angle)
    t = (x / w * math.cos(a) + y / h * math.sin(a))
    t = (t - t.min()) / (t.max() - t.min())
    return ramp(cols, t ** k)


def noise(w, h, scale, rng, octaves=4):
    out = np.zeros((h, w), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        s = max(2, int(scale / (2 ** o)))
        g = rng.random((h // s + 2, w // s + 2)).astype(np.float32)
        im = Image.fromarray((g * 255).astype(np.uint8)).resize((w + s * 2, h + s * 2), Image.BICUBIC)
        out += np.asarray(im, np.float32)[:h, :w] / 255 * amp
        tot += amp
        amp *= .5
    return out / tot


def to_img(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGB')


def add(base, layer, k=1.0):
    return base + np.asarray(layer, np.float32)[..., :3] * k


def finish(a, rng, grain=4.0, vig=.35):
    h, w = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2)
    a = a * (1 - vig * np.clip(d - .55, 0, 1)[..., None])
    a = a + rng.normal(0, grain, a.shape).astype(np.float32)
    return to_img(a)


def glow_layer(w, h, draw_fn, blur):
    im = Image.new('RGB', (w, h))
    draw_fn(ImageDraw.Draw(im))
    return im.filter(ImageFilter.GaussianBlur(blur)) if blur else im


# ---------------------------------------------------------------- стили
def aurora(w, h, rng, P):
    a = grad(w, h, [P[0], P[1], P[0]], 90) * .9
    for r in range(4):
        col = hx(P[2 + r % 3])
        base = h * (.25 + .12 * r)
        ph, fr, amp = rng.random() * 6, 1.5 + rng.random() * 2, h * (.06 + rng.random() * .08)
        lay = Image.new('RGB', (w, h))
        d = ImageDraw.Draw(lay)
        for x in range(0, w, max(1, w // 960)):
            yy = base + amp * math.sin(x / w * fr * math.pi * 2 + ph) + amp * .4 * math.sin(x / w * 7 + ph * 2)
            ln = h * (.18 + .1 * math.sin(x / w * 9 + ph))
            inten = .5 + .5 * math.sin(x / w * 23 + ph * 3)
            c = tuple(int(v * inten) for v in col)
            d.line([(x, yy), (x, yy + ln)], fill=c, width=max(1, w // 960))
        lay = lay.filter(ImageFilter.GaussianBlur(w / 220))
        a = a + np.asarray(lay, np.float32) * .55
    stars = rng.random((h, w)) > .9993
    a[stars] = 255
    return finish(a, rng, 3)


def hills(w, h, rng, P):
    sky = grad(w, h, ['#1a5ad8', '#5aa8f0', '#cfe8ff'], 90, .8)
    im = to_img(sky)
    cl = Image.new('L', (w, h))
    d = ImageDraw.Draw(cl)
    for _ in range(14):
        cx, cy, rw = rng.random() * w, rng.random() * h * .45, w * (.05 + rng.random() * .12)
        for k in range(6):
            ox, oy, rr = cx + rng.normal(0, rw * .6), cy + rng.normal(0, rw * .12), rw * (.4 + rng.random() * .5)
            d.ellipse([ox - rr, oy - rr * .45, ox + rr, oy + rr * .45], fill=230)
    cl = cl.filter(ImageFilter.GaussianBlur(w / 160))
    im = Image.composite(Image.new('RGB', (w, h), (255, 255, 255)), im, cl)
    greens = [('#2a6a1a', '#4a9a2a'), ('#3a8a20', '#7ac83a'), ('#2f7a18', '#68b82a')]
    for i, (c1, c2) in enumerate(greens):
        base = h * (.62 + i * .1)
        pts = [(0, h)]
        ph, fr = rng.random() * 6, .6 + rng.random() * .8
        for x in range(0, w + 8, 8):
            pts.append((x, base - h * .09 * math.sin(x / w * math.pi * fr + ph) - h * .03 * math.sin(x / w * 7 + ph)))
        pts.append((w, h))
        m = Image.new('L', (w, h))
        ImageDraw.Draw(m).polygon(pts, fill=255)
        m = m.filter(ImageFilter.GaussianBlur(1.5 + (2 - i) * 1.5))
        fill = to_img(grad(w, h, [c2, c1], 90))
        im = Image.composite(fill, im, m)
    return finish(np.asarray(im, np.float32), rng, 3, .25)


def bloom(w, h, rng, P):
    a = grad(w, h, [P[0], P[1]], 120) * 1.0
    cx, cy = w * (.45 + rng.random() * .1), h * (.5 + rng.random() * .1)
    n = 9
    for layer in range(3):
        lay = Image.new('RGB', (w, h))
        for i in range(n):
            ang = i / n * 360 + layer * 20 + rng.random() * 8
            pw, ph = int(h * (.5 - layer * .1)), int(h * (.17 - layer * .03))
            petal = Image.new('L', (pw * 2, pw * 2))
            ImageDraw.Draw(petal).ellipse([pw * .2, pw - ph, pw * 1.95, pw + ph], fill=255)
            petal = petal.rotate(ang, resample=Image.BICUBIC)
            col = tuple(int(v) for v in hx(P[2 + (i + layer) % 3]))
            src = Image.new('RGB', petal.size, col)
            lay.paste(src, (int(cx - pw), int(cy - pw)), petal.point(lambda v: v * .45))
        lay = lay.filter(ImageFilter.GaussianBlur(w / 500 + layer * 2))
        a = a * .78 + np.asarray(lay, np.float32) * .62
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    g = np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * (h * .12) ** 2))[..., None]
    a = a + g * hx(P[4]) * .45
    return finish(a, rng, 3)


def waves(w, h, rng, P):
    a = grad(w, h, [P[1], P[0]], 90)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    for i in range(7):
        ph, fr, amp = rng.random() * 6, .8 + rng.random() * 1.2, h * (.04 + rng.random() * .05)
        edge = h * (.3 + i * .1) + amp * np.sin(x / w * math.pi * 2 * fr + ph) + amp * .5 * np.sin(x / w * 11 + ph)
        inside = 1 / (1 + np.exp(np.clip(-(y - edge) / (h / 400), -60, 60)))
        shade = np.clip(1 - (y - edge) / (h * .5), .4, 1)[..., None]
        col = ramp(P, np.full_like(x, .25 + i * .1)) * shade
        shadow = np.exp(-((y - edge + h * .01) / (h * .02)) ** 2)[..., None] * .25
        a = a * (1 - inside[..., None]) + col * inside[..., None] - a * shadow * (1 - inside[..., None])
    return finish(a, rng, 3)


def nebula(w, h, rng, P):
    n1 = noise(w, h, w // 3, rng, 6)
    n2 = noise(w, h, w // 5, rng, 5)
    t = np.clip((n1 - .35) * 2.2, 0, 1) ** 1.6
    a = ramp([P[0], P[1], P[2], P[3], P[4]], t * .9) * (.35 + .65 * n2[..., None])
    a = a * .9 + ramp([P[0], P[3]], np.clip((n2 - .5) * 3, 0, 1) ** 2) * .3
    st = rng.random((h, w))
    for thr, b in ((.9996, 255), (.9985, 160)):
        a[st > thr] = b
    big = Image.new('RGB', (w, h))
    d = ImageDraw.Draw(big)
    for _ in range(30):
        x, yv, r = rng.random() * w, rng.random() * h, w / 900 * (1 + rng.random() * 2)
        d.ellipse([x - r, yv - r, x + r, yv + r], fill=(255, 255, 255))
    a = add(a, big.filter(ImageFilter.GaussianBlur(w / 400)), 1.4)
    return finish(a, rng, 2.5, .3)


def ridge(w, rng, base, rough, n=10):
    pts = np.array([base, base], np.float32)
    for _ in range(n):
        new = np.empty(len(pts) * 2 - 1, np.float32)
        new[0::2] = pts
        new[1::2] = (pts[:-1] + pts[1:]) / 2 + rng.normal(0, rough, len(pts) - 1)
        pts = new
        rough *= .55
    xs = np.linspace(0, w, len(pts))
    return list(zip(xs, pts))


def mountains(w, h, rng, P):
    sky = grad(w, h, [P[1], P[3], P[4]], 90, 1.2)
    a = sky.copy()
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    sx, sy = w * (.3 + rng.random() * .4), h * .42
    sun = np.exp(-((x - sx) ** 2 + (y - sy) ** 2) / (2 * (h * .05) ** 2))[..., None]
    a = a + sun * 255 * .9 + np.exp(-((x - sx) ** 2 + (y - sy) ** 2) / (2 * (h * .25) ** 2))[..., None] * hx(P[4]) * .35
    im = to_img(a)
    for i in range(6):
        t = i / 5
        col = ramp([P[3], P[2], P[1], P[0]], np.array(.25 + t * .75))
        col = tuple(int(v) for v in col.reshape(-1)[:3])
        pts = ridge(w, rng, h * (.45 + i * .085), h * (.18 - i * .02))
        m = Image.new('L', (w, h))
        ImageDraw.Draw(m).polygon([(0, h)] + pts + [(w, h)], fill=255)
        im = Image.composite(Image.new('RGB', (w, h), col), im, m)
        mist = Image.new('L', (w, h))
        ImageDraw.Draw(mist).rectangle([0, h * (.5 + i * .085), w, h * (.56 + i * .085)], fill=int(70 - i * 8))
        mist = mist.filter(ImageFilter.GaussianBlur(h / 30))
        im = Image.composite(Image.new('RGB', (w, h), tuple(int(v) for v in hx(P[4]))), im, mist)
    return finish(np.asarray(im, np.float32), rng, 3, .3)


def dunes(w, h, rng, P):
    a = grad(w, h, ['#2a1a4a', '#d8784a', '#ffd8a0'], 90, .9)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    for i in range(5):
        ph, fr = rng.random() * 6, .5 + rng.random() * .9
        edge = h * (.5 + i * .1) + h * .06 * np.sin(x / w * math.pi * fr * 2 + ph)
        inside = (y > edge)[..., None]
        light = (np.sin(x / w * math.pi * fr * 2 + ph + 1.2) * .5 + .5)[..., None]
        base = ramp(['#3a1a2a', '#a04a3a', '#e89a5a'], np.full_like(x, .9 - i * .17))
        col = base * (.65 + .45 * light)
        a = np.where(inside, col, a)
    return finish(a, rng, 3.5, .3)


def bokeh(w, h, rng, P):
    a = grad(w, h, [P[0], P[1], P[0]], 135)
    for blur, n, rmax, al in ((w / 120, 25, .12, .25), (w / 400, 50, .06, .35), (w / 900, 70, .025, .5)):
        lay = Image.new('RGB', (w, h))
        d = ImageDraw.Draw(lay)
        for _ in range(n):
            x, yy, r = rng.random() * w, rng.random() * h, h * rmax * (.3 + rng.random() * .7)
            c = hx(P[2 + int(rng.random() * 3)]) * (.5 + rng.random() * .5)
            d.ellipse([x - r, yy - r, x + r, yy + r], fill=tuple(int(v) for v in c))
        a = a + np.asarray(lay.filter(ImageFilter.GaussianBlur(blur)), np.float32) * al
    return finish(a, rng, 3)


def mesh(w, h, rng, P):
    a = np.zeros((h, w, 3), np.float32) + hx(P[1])
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    for i in range(7):
        cx, cy, r = rng.random() * w, rng.random() * h, w * (.13 + rng.random() * .17)
        g = np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * r * r))[..., None]
        a = a * (1 - g * .95) + hx(P[[2, 3, 4, 1, 3, 2, 4][i]]) * g * .95
    return finish(a, rng, 2.5, .15)


def synth(w, h, rng, P):
    a = grad(w, h, ['#0a0420', '#3a0a5a', '#d8306a'], 90, 1.4)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    hz = h * .62
    sx, sy, sr = w / 2, hz - h * .12, h * .2
    sun = ((x - sx) ** 2 + (y - sy) ** 2 < sr ** 2) & (y < hz)
    stripes = ((y - (sy - sr)) / sr * 9) % 1 > np.clip((y - sy) / sr, 0, 1) * .6
    sc = grad(w, h, ['#ffe85a', '#ff5a8a'], 90, 1)
    a = np.where((sun & stripes)[..., None], sc, a)
    a = a + np.exp(-((x - sx) ** 2 + (y - sy) ** 2) / (2 * (sr * 1.6) ** 2))[..., None] * hx('#ff3a8a') * .35
    pts = ridge(w, rng, hz - h * .02, h * .08, 8)
    im = to_img(a)
    m = Image.new('L', (w, h))
    ImageDraw.Draw(m).polygon([(0, hz + 2)] + [(px, min(py, hz)) for px, py in pts] + [(w, hz + 2)], fill=255)
    im = Image.composite(Image.new('RGB', (w, h), (20, 6, 40)), im, m)
    floor = Image.new('RGB', (w, h))
    d = ImageDraw.Draw(floor)
    d.rectangle([0, hz, w, h], fill=(16, 2, 30))
    gl = Image.new('RGB', (w, h))
    gd = ImageDraw.Draw(gl)
    for i in range(-24, 25):
        gd.line([(w / 2 + i * w / 48, hz), (w / 2 + i * w / 3.2, h)], fill=(255, 60, 200), width=max(2, w // 640))
    for j in range(1, 16):
        yy = hz + (h - hz) * (j / 15) ** 2.2
        gd.line([(0, yy), (w, yy)], fill=(255, 60, 200), width=max(2, w // 640))
    fa = np.asarray(im, np.float32)
    fa[int(hz):] = np.asarray(floor, np.float32)[int(hz):]
    g = np.asarray(gl, np.float32)
    fa = fa + g * .85 + np.asarray(gl.filter(ImageFilter.GaussianBlur(w / 300)), np.float32) * 1.2
    return finish(fa, rng, 3, .35)


def circuit(w, h, rng, P):
    a = grad(w, h, [P[0], P[1]], 60) * .8
    lay = Image.new('RGB', (w, h))
    d = ImageDraw.Draw(lay)
    s = w / 64
    col = tuple(int(v) for v in hx(P[3]))
    for _ in range(70):
        x, y = round(rng.random() * 64) * s, round(rng.random() * 36) * s
        pts = [(x, y)]
        for _ in range(int(3 + rng.random() * 6)):
            dx, dy = [(1, 0), (0, 1), (1, 1), (1, -1), (-1, 0), (0, -1)][int(rng.random() * 6)]
            k = int(1 + rng.random() * 5)
            x, y = x + dx * s * k, y + dy * s * k
            pts.append((x, y))
        d.line(pts, fill=col, width=max(2, w // 900))
        for px, py in (pts[0], pts[-1]):
            r = s * .22
            d.ellipse([px - r, py - r, px + r, py + r], outline=col, width=max(2, w // 900))
    a = a + np.asarray(lay, np.float32) * .55 + np.asarray(lay.filter(ImageFilter.GaussianBlur(w / 350)), np.float32) * 1.1
    return finish(a, rng, 3)


def ocean(w, h, rng, P):
    hz = h * .55
    sky = grad(w, h, [P[1], P[3], P[4]], 90, 1.3)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    sx = w * (.35 + rng.random() * .3)
    sun = np.exp(-((x - sx) ** 2 + (y - hz + h * .06) ** 2) / (2 * (h * .04) ** 2))[..., None]
    a = sky + sun * 255 + np.exp(-((x - sx) ** 2 + (y - hz) ** 2) / (2 * (h * .3) ** 2))[..., None] * hx(P[4]) * .3
    sea = grad(w, h, [P[2], P[0]], 90, .7) * .8
    t = (y - hz) / (h - hz)
    ref = np.exp(-((x - sx) / (w * (.02 + .08 * np.clip(t, 0, 1)))) ** 2) * (np.sin(y * 0.9 + noise(w, h, 40, rng, 2) * 20) > .2)
    sea = sea + (ref[..., None] * hx(P[4]) * .8)
    a = np.where((y > hz)[..., None], sea, a)
    return finish(a, rng, 3, .3)


def lowpoly(w, h, rng, P):
    nx, ny = 22, 13
    pts = [[(i / nx * w + (rng.random() - .5) * w / nx * .8 * (0 < i < nx), j / ny * h + (rng.random() - .5) * h / ny * .8 * (0 < j < ny)) for i in range(nx + 1)] for j in range(ny + 1)]
    im = Image.new('RGB', (w, h))
    d = ImageDraw.Draw(im)
    for j in range(ny):
        for i in range(nx):
            a, b, c, e = pts[j][i], pts[j][i + 1], pts[j + 1][i], pts[j + 1][i + 1]
            for tri in ((a, b, e), (a, e, c)):
                cx = sum(p[0] for p in tri) / 3 / w
                cy = sum(p[1] for p in tri) / 3 / h
                t = np.clip(.15 + cx * .45 + cy * .35 + (rng.random() - .5) * .12, 0, 1)
                col = ramp(P, np.array(t)).reshape(-1)
                d.polygon(tri, fill=tuple(int(v) for v in col))
    return finish(np.asarray(im, np.float32), rng, 2.5, .25)


def shapes(w, h, rng, P):
    a = np.zeros((h, w, 3), np.float32) + hx(P[2])
    im = to_img(a)
    for i in range(9):
        sh = Image.new('L', (w * 2, h * 2))
        d = ImageDraw.Draw(sh)
        cx, cy, s = w * rng.random() + w / 2, h * rng.random() + h / 2, h * (.3 + rng.random() * .6)
        if rng.random() < .5:
            d.rectangle([cx - s, cy - s * 3, cx + s, cy + s * 3], fill=255)
        else:
            d.ellipse([cx - s, cy - s, cx + s, cy + s], fill=255)
        sh = sh.rotate(rng.random() * 360, resample=Image.BICUBIC).crop((w // 2, h // 2, w // 2 + w, h // 2 + h))
        shadow = sh.filter(ImageFilter.GaussianBlur(w / 120)).point(lambda v: v * .45)
        im = Image.composite(Image.new('RGB', (w, h), (0, 0, 0)), im, ImageOps_offset(shadow, w // 200))
        im = Image.composite(Image.new('RGB', (w, h), tuple(int(v) for v in hx(P[[1, 3, 4, 2][i % 4]]))), im, sh)
    return finish(np.asarray(im, np.float32), rng, 2, .2)


def ImageOps_offset(m, k):
    out = Image.new('L', m.size)
    out.paste(m, (k, k))
    return out


def liquid(w, h, rng, P):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    n1, n2 = noise(w, h, w // 4, rng, 4), noise(w, h, w // 4, rng, 4)
    u = x / w + (n1 - .5) * .9
    v = y / h + (n2 - .5) * .9
    t = (np.sin(u * 7 + np.sin(v * 5) * 2) * .5 + .5) * .6 + (np.sin(v * 9 + u * 3) * .5 + .5) * .4
    a = ramp(P[1:], t)
    hl = np.clip(np.sin(u * 7 + np.sin(v * 5) * 2) - .92, 0, 1)[..., None] * 255 * 8
    return finish(a + hl * .25, rng, 3)


STYLES = [('aurora', aurora, 'Сияние'), ('hills', hills, 'Холмы'), ('bloom', bloom, 'Цветок'), ('waves', waves, 'Волны'),
          ('nebula', nebula, 'Туманность'), ('mountains', mountains, 'Горы'), ('dunes', dunes, 'Дюны'), ('bokeh', bokeh, 'Огни'),
          ('mesh', mesh, 'Градиент'), ('synth', synth, 'Синтвейв'), ('circuit', circuit, 'Схема'), ('ocean', ocean, 'Океан'),
          ('lowpoly', lowpoly, 'Полигоны'), ('shapes', shapes, 'Материал'), ('liquid', liquid, 'Жидкость')]


def main(out, k4=True):
    os.makedirs(os.path.join(out, 'hd'), exist_ok=True)
    os.makedirs(os.path.join(out, 'thumb'), exist_ok=True)
    os.makedirs(os.path.join(out, '4k'), exist_ok=True)
    meta = []
    n = 0
    for si, (sid, fn, sname) in enumerate(STYLES):
        for pi, (pname, pal) in enumerate(PALETTES):
            name = f'{sid}-{pi + 1}'
            seed = 1126 + si * 100 + pi
            hd = os.path.join(out, 'hd', name + '.jpg')
            if not os.path.exists(hd):
                img = fn(1920, 1080, np.random.default_rng(seed), pal)
                img.save(hd, 'JPEG', quality=93, subsampling=0, optimize=True)
                img.resize((384, 216), Image.LANCZOS).save(os.path.join(out, 'thumb', name + '.jpg'), 'JPEG', quality=82)
            if k4 and pi < 2:  # 4K-версии — только в программе для ПК
                f4 = os.path.join(out, '4k', name + '.jpg')
                if not os.path.exists(f4):
                    fn(3840, 2160, np.random.default_rng(seed), pal).save(f4, 'JPEG', quality=93, subsampling=0, optimize=True)
            meta.append({'id': name, 'style': sid, 'n': f'{sname} · {pname}', 'k4': pi < 2})
            n += 1
            print(name, flush=True)
    json.dump(meta, open(os.path.join(out, 'wallpapers.json'), 'w', encoding='utf-8'), ensure_ascii=False)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'web/assets/wall')
