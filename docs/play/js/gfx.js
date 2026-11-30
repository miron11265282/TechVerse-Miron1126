/* miron1126 TechVerse — графика: живой WebGL-фон (северное сияние, туманность, волны, ретро-сетка)
 * и световые лучи с частицами при выпадении редких систем. Качество настраивается. */
'use strict';
(function (SG) {
const S = () => SG.S;
const Q = { low: { res: .35, fps: 24 }, mid: { res: .55, fps: 30 }, high: { res: .85, fps: 60 } };
SG.LIVE = [['off', 'выкл'], ['aurora', 'сияние'], ['nebula', 'туманность'], ['waves', 'волны'], ['grid', 'ретро'], ['plasma', 'плазма']];
const MODE = { aurora: 0, nebula: 1, waves: 2, grid: 3, plasma: 4 };

const FS = `precision mediump float;
uniform vec2 R; uniform float T, M, L; uniform vec3 A, B;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * n(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return v; }
vec3 stars(vec2 p){ vec2 g = floor(p * 60.); float s = h(g); float tw = .5 + .5 * sin(T * 2. + s * 40.); float d = length(fract(p * 60.) - .5); return vec3(step(.993, s) * tw * smoothstep(.32, .0, d)); }
void main(){
  vec2 uv = gl_FragCoord.xy / R, p = (gl_FragCoord.xy - .5 * R) / R.y; vec3 c = vec3(0.);
  if (M < .5) {
    c = mix(vec3(.0, .01, .03), vec3(.02, .03, .08), uv.y) + stars(p) * .7;
    for (int i = 0; i < 3; i++) { float fi = float(i);
      float y = .05 + fi * .1 + .14 * sin(p.x * 1.3 + T * (.12 + fi * .03) + fi * 1.9) + .1 * (fbm(vec2(p.x * 1.8 + T * .04, fi * 4.)) - .5);
      float d = p.y - y, curtain = exp(-max(d, 0.) * 9.) * smoothstep(-.02, .03, d) * (.35 + .65 * fbm(vec2(p.x * 9. + T * .3, fi * 7. + T * .05)));
      c += mix(A, B, fi * .5) * curtain * (.75 - fi * .15); }
  } else if (M < 1.5) {
    vec2 q = p * 1.6 + vec2(T * .015, T * .01); float w = fbm(q + fbm(q + T * .03) * 1.6);
    c = mix(vec3(.01, .0, .03), A * .9, smoothstep(.35, .9, w)); c = mix(c, B, smoothstep(.62, 1., fbm(q * 1.7 - T * .02)) * .7);
    c += stars(p) * (1. - w * .6); c *= .9;
  } else if (M < 2.5) {
    c = mix(vec3(.0), A * .12, uv.y);
    for (int i = 0; i < 6; i++) { float fi = float(i); float y = .22 * sin(p.x * (1.2 + fi * .25) + T * (.25 + fi * .05) + fi * 1.3) * (.6 + .4 * sin(T * .1 + fi)) - .05 + fi * .02;
      float d = abs(p.y - y); c += mix(A, B, fi / 5.) * (.0035 / (d + .004)) * .45; c += mix(A, B, fi / 5.) * exp(-d * d * 300.) * .06; }
  } else if (M < 3.5) {
    float hz = -.05;
    if (p.y > hz) { float sky = p.y - hz; c = mix(B * .35, vec3(.02, 0., .06), smoothstep(0., .5, sky)) + stars(p) * .6;
      vec2 sp = p - vec2(0., .14); float r = length(sp); float sun = smoothstep(.2, .19, r) * step(.0, sin((sp.y + T * .02) * 120.) + (sp.y + .05) * 14.);
      c = mix(c, mix(A, vec3(1., .85, .3), smoothstep(-.2, .2, sp.y)), sun); c += A * .25 * exp(-r * 6.);
    } else { float z = .12 / (hz - p.y + .001); vec2 g = vec2(p.x * z * 2., z + T * .6); vec2 f = abs(fract(g) - .5);
      float ln = smoothstep(.03 * z, 0., min(f.x, f.y)) ; c = mix(vec3(.01, 0., .03), A, ln * clamp(1.2 - z * .08, 0., 1.)) + B * .15 * exp(-(hz - p.y) * 8.); }
  } else {
    float v = sin(p.x * 6. + T * .7) + sin(p.y * 5. - T * .5) + sin((p.x + p.y) * 4. + T * .4) + sin(length(p * 7.) - T * .9);
    c = .5 + .5 * cos(v * 1.4 + vec3(0., 2., 4.)); c = mix(A, B, c.r) * (.35 + .4 * c.g); c *= .55;
  }
  c *= 1. - .35 * length(uv - .5);
  if (L > .5) c = mix(vec3(1.), c * .6 + vec3(.55), .45);
  gl_FragColor = vec4(c, 1.);
}`;
const VS = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';

const G = SG.gfx = { on: false };
let cv, gl, prog, U = {}, raf = 0, last = 0, t0 = performance.now(), paused = false;
function init() {
  if (gl) return true;
  cv = document.createElement('canvas'); cv.id = 'glbg';
  try { gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false }); } catch (e) { gl = null; }
  if (!gl) return false;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null; } return o; };
  const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS); if (!v || !f) { gl = null; return false; }
  prog = gl.createProgram(); gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false; }
  gl.useProgram(prog); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  ['R', 'T', 'M', 'L', 'A', 'B'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); gl = null; cv.remove(); });
  document.body.prepend(cv); return true;
}
const rgb = c => SG.rgb(c).map(v => v / 255);
function frame(t) {
  raf = requestAnimationFrame(frame);
  const s = S(), q = Q[s.set.gfx] || Q.mid; if (paused || t - last < 1000 / q.fps - 2) return; last = t;
  const d = Math.min(2, window.devicePixelRatio || 1) * q.res, w = Math.max(64, Math.round(innerWidth * d)), h = Math.max(64, Math.round(innerHeight * d));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
  const acc = s.set.accent || '#1ba1e2';
  gl.uniform2f(U.R, w, h); gl.uniform1f(U.T, (t - t0) / 1000); gl.uniform1f(U.M, MODE[s.set.live] || 0); gl.uniform1f(U.L, s.set.theme === 'light' ? 1 : 0);
  gl.uniform3fv(U.A, rgb(acc)); gl.uniform3fv(U.B, rgb(SG.hueShift(acc, 70)));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
G.apply = () => {
  const s = S(); if (!s) return; const want = s.set.live && s.set.live !== 'off' && s.set.fx !== 'off';
  document.body.classList.toggle('livebg', !!(want && (gl || init())));
  if (want && gl) { if (!G.on) { G.on = true; cv.style.display = ''; last = 0; raf = requestAnimationFrame(frame); } }
  else if (G.on) { G.on = false; cancelAnimationFrame(raf); if (cv) cv.style.display = 'none'; }
};
// пауза, пока открыта система, лента кейса или вкладка скрыта — экономим батарею
setInterval(() => { paused = document.hidden || !!document.querySelector('.os-ov, .reveal, .arc-ov'); }, 400);
document.addEventListener('visibilitychange', () => { paused = document.hidden; });

/* ---------- лучи и частицы при выпадении ---------- */
function burst(ov) {
  if (!ov.querySelector('.rays') || S().set.fx === 'off' || ov.querySelector('.rvfx')) return;
  const col = getComputedStyle(ov).getPropertyValue('--rc').trim() || '#ffd24a', c = document.createElement('canvas'); c.className = 'rvfx'; ov.prepend(c);
  const x = c.getContext('2d'), q = Q[S().set.gfx] || Q.mid, dpr = Math.min(2, window.devicePixelRatio || 1) * Math.max(.6, q.res);
  const P = [...Array(q.fps > 30 ? 140 : 80)].map(() => ({ a: Math.random() * Math.PI * 2, r: Math.random() * 40, v: 40 + Math.random() * 160, s: .6 + Math.random() * 2.4, life: Math.random() }));
  const t0 = performance.now(); let lt = t0;
  const f = t => {
    if (!c.isConnected) return; requestAnimationFrame(f); const dt = Math.min(.05, (t - lt) / 1000); lt = t;
    const W = innerWidth, H = innerHeight; if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H * .42, k = Math.max(0, Math.min(1, (t - t0) / 700)), T = Math.max(0, t - t0) / 1000, Rr = Math.hypot(W, H);
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) { const a = T * .25 + i * Math.PI * 2 / 16, w = .07 + .05 * Math.sin(T * 1.3 + i * 2.1), g = x.createRadialGradient(cx, cy, 0, cx, cy, Rr * .6);
      g.addColorStop(0, SG.rgba(col, .38 * k)); g.addColorStop(.5, SG.rgba(col, .08 * k)); g.addColorStop(1, SG.rgba(col, 0));
      x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, Rr, a - w, a + w); x.closePath(); x.fill(); }
    const core = x.createRadialGradient(cx, cy, 0, cx, cy, 220); core.addColorStop(0, SG.rgba('#ffffff', .35 * k)); core.addColorStop(.3, SG.rgba(col, .25 * k)); core.addColorStop(1, SG.rgba(col, 0));
    x.fillStyle = core; x.fillRect(0, 0, W, H);
    P.forEach(p => { p.life += dt * .35; if (p.life > 1) { p.life = 0; p.r = Math.random() * 30; p.a = Math.random() * Math.PI * 2; }
      const rr = p.r + p.v * p.life * 2.2, px = cx + Math.cos(p.a) * rr, py = cy + Math.sin(p.a) * rr - p.life * 60, al = Math.sin(p.life * Math.PI) * .9 * k;
      x.fillStyle = SG.rgba(p.life < .3 ? '#ffffff' : col, al); x.beginPath(); x.arc(px, py, p.s, 0, Math.PI * 2); x.fill(); });
    x.globalCompositeOperation = 'source-over';
  };
  requestAnimationFrame(f);
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(nd => { if (nd.nodeType === 1 && nd.classList.contains('reveal')) burst(nd); }))).observe(document.body, { childList: true });
})(window.SG);
