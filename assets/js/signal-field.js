/** WebGL2 signal field. The page supplies a static poster until the first frame. */
const M_STROKES = [
  [0.22, 0.82, 0.22, 0.24], [0.22, 0.24, 0.50, 0.62], [0.50, 0.62, 0.78, 0.24], [0.78, 0.24, 0.78, 0.82],
];

const VERT = `#version 300 es
precision highp float;
in vec2 aPos; in float aSeed;
uniform vec2 uPointer; uniform vec2 uRes; uniform float uTime; uniform float uReveal;
uniform float uScale; uniform vec2 uOffset;
out float vAlpha;
void main(){
  vec3 p = vec3(aPos, 0.0);
  p.xy = p.xy * uScale + uOffset;
  // deriva lenta: la materia respira anche senza cursore
  p.x += sin(uTime * 0.35 + aSeed * 6.2831) * 0.0045;
  p.y += cos(uTime * 0.29 + aSeed * 4.7124) * 0.0045;
  vec2 m = p.xy * uRes;
  float d = distance(m, uPointer);
  float influence = 1.0 - smoothstep(0.0, 300.0, d);
  vec2 dir = normalize(m - uPointer + 0.001);
  p.xy += dir * influence * 0.055;
  p.y += influence * 0.012 * sin(uTime * 1.6 + d * 0.02);
  p.xy = mix(p.xy, (p.xy - 0.5) * 1.035 + 0.5, uReveal);
  vAlpha = mix(0.55, 1.0, influence) * uReveal;
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
  gl_PointSize = mix(2.1, 4.0, influence);
}`;

const FRAG = `#version 300 es
precision highp float;
in float vAlpha; uniform vec3 uColor;
out vec4 outColor;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = (1.0 - smoothstep(0.06, 0.5, d)) * vAlpha;
  outColor = vec4(uColor, a);
}`;

function samplePoints(count) {
  const out = new Float32Array(count * 3);
  const segLens = M_STROKES.map(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1));
  const total = segLens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < count; i++) {
    let t = Math.random() * total;
    let s = 0;
    while (s < segLens.length - 1 && t > segLens[s]) { t -= segLens[s]; s++; }
    const [x1, y1, x2, y2] = M_STROKES[s];
    const k = 1 - t / segLens[s];
    const x = x1 + (x2 - x1) * k;
    const y = y1 + (y2 - y1) * k;
    const spread = 0.011 + Math.random() * 0.016;
    out[i * 3] = x + (Math.random() - 0.5) * spread;
    out[i * 3 + 1] = y + (Math.random() - 0.5) * spread;
    out[i * 3 + 2] = Math.random();
  }
  return out;
}

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export function initSignalField(host) {
  const COUNT = innerWidth > 1200 ? 3600 : 2400;
  if (!('ResizeObserver' in window)) return;
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
  if (/swiftshader|software|llvmpipe|basic render|microsoft basic/i.test(renderer)) return;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return;
  }
  gl.useProgram(prog);

  const data = samplePoints(COUNT);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(prog, "aPos");
  const aSeed = gl.getAttribLocation(prog, "aSeed");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 12, 0);
  gl.enableVertexAttribArray(aSeed);
  gl.vertexAttribPointer(aSeed, 1, gl.FLOAT, false, 12, 8);

  const uPointer = gl.getUniformLocation(prog, "uPointer");
  const uRes = gl.getUniformLocation(prog, "uRes");
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uReveal = gl.getUniformLocation(prog, "uReveal");
  const uColor = gl.getUniformLocation(prog, "uColor");
  const uScale = gl.getUniformLocation(prog, "uScale");
  const uOffset = gl.getUniformLocation(prog, "uOffset");

  gl.uniform3f(uColor, 0.576, 0.702, 0.820); // #93B3D1 — signal-soft, leggibile su void
  gl.uniform1f(uScale, 0.5);
  gl.uniform2f(uOffset, 0.46, 0.04);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const start = performance.now();
  const far = -1500;
  let x = far;
  let y = far;
  let targetX = far;
  let targetY = far;
  let visible = false;
  let live = true;
  let raf = 0;
  let burstUntil = start + 650;

  function draw(now) {
    x += (targetX - x) * 0.19;
    y += (targetY - y) * 0.19;
    gl.uniform2f(uPointer, x, y);
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.uniform1f(uReveal, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, COUNT);
  }

  function tick(now) {
    raf = 0;
    if (!live || !visible || document.hidden) return;
    draw(now);
    if (now < burstUntil || Math.abs(targetX - x) > 0.5 || Math.abs(targetY - y) > 0.5) wake();
  }

  function wake() {
    if (!raf && live && visible && !document.hidden) raf = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function resize() {
    const rect = host.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, rect.width, rect.height);
    if (visible && !document.hidden) draw(performance.now());
  }

  const controller = new AbortController();
  const options = { passive: true, signal: controller.signal };
  const hero = host.closest('.hero');
  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const rect = host.getBoundingClientRect();
    if (targetX === far) {
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
    }
    targetX = event.clientX - rect.left;
    targetY = event.clientY - rect.top;
    burstUntil = performance.now() + 180;
    wake();
  }, options);
  hero.addEventListener('pointerleave', () => {
    targetX = far;
    targetY = far;
    wake();
  }, options);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !document.hidden) {
      resize();
      document.documentElement.dataset.signal = 'webgl';
      wake();
    } else stop();
  }, { threshold: 0.01 });
  io.observe(host);
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else wake();
  }, options);

  function dispose() {
    if (!live) return;
    live = false;
    stop();
    controller.abort();
    io.disconnect();
    sizes.disconnect();
    gl.deleteBuffer(buf);
    gl.deleteProgram(prog);
    canvas.remove();
    document.documentElement.dataset.signal = 'poster';
  }

  canvas.addEventListener('webglcontextlost', dispose, { once: true, signal: controller.signal });
  return { dispose };
}
