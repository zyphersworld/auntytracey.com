// Draws the room and TV cabinet behind the page's real HTML screen.
// The camera is a "window" camera: every pixel's ray passes through the
// matching point of the screen plane, so the HTML screen never moves or
// blurs while the room shifts in depth behind and around it.
// Nothing is drawn while nothing changes, so an idle page costs no GPU.

import { VERT, HEAD, LIB, MAIN } from './lib.js';
import { ERA_IDS } from './common.js';

const ERAS = {};
const loading = {};
export function loadEra(id) {
  if (!ERA_IDS.includes(id)) return Promise.resolve(null);
  if (ERAS[id]) return Promise.resolve(ERAS[id]);
  return loading[id] || (loading[id] = import(`./eras/${id}.js`).then(m => (ERAS[id] = m.default)).catch(() => null));
}

const EYE_Z = 2.6, EYE_Y = 0.34;

export function start({ stage, canvas, tv, face, dial, reducedMotion, force = 0 }) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'default', preserveDrawingBuffer: false });
  if (!gl) return null;
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const programs = new Map();
  let era = null, prog = null, meta = null;
  let lay = null;
  let eye = [0, EYE_Y, EYE_Z], eyeTo = [0, EYE_Y, EYE_Z];
  let knob = 0, knobTo = 0;
  let pending = false, quality = 'high', slow = false, motionScale = 0.5, lost = false;
  let onReady = null, gated = true;

  function shader(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s;
  }
  function build(id) {
    if (programs.has(id)) return programs.get(id);
    const fs = shader(gl.FRAGMENT_SHADER, HEAD + LIB + ERAS[id].glsl + MAIN);
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, fs);
    gl.bindAttribLocation(p, 0, 'aPos');
    gl.linkProgram(p);
    const entry = { p, fs, ready: false, failed: false, u: {} };
    programs.set(id, entry);
    return entry;
  }
  function check(entry) {
    if (entry.ready || entry.failed) return entry.ready;
    if (parallel && !gl.getProgramParameter(entry.p, parallel.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(entry.p, gl.LINK_STATUS)) {
      console.warn('TV room shader failed', gl.getShaderInfoLog(entry.fs), gl.getProgramInfoLog(entry.p));
      entry.failed = true; return false;
    }
    for (const n of ['uRes', 'uPx', 'uScreenC', 'uPpm', 'uEye', 'uSH', 'uSR', 'uFloor', 'uWall', 'uKnobPos', 'uKnob', 'uGlow', 'uAA', 'uTime'])
      entry.u[n] = gl.getUniformLocation(entry.p, n);
    entry.ready = true;
    return true;
  }

  let active = false;
  function clearLayout() {
    active = false;
    const st = tv.style; for (const k of ['--sw', '--sh-min', 'padding-top', 'padding-bottom', 'padding-left', 'padding-right', 'margin-left']) st.removeProperty(k);
    face.style.removeProperty('border-radius'); stage.style.removeProperty('padding-top'); stage.style.removeProperty('padding-bottom');
    if (dial) { dial.classList.remove('on-set'); for (const k of ['left', 'top', 'width', 'height']) dial.style.removeProperty(k); }
  }

  // Size the HTML TV so its screen lands where this era's set has its screen.
  function layout() {
    meta = ERAS[era];
    const vw = stage.clientWidth;
    const { l, r, t, b } = meta.cab;
    // the screen gets most of the width; the cabinet may run off a small screen
    const minScreen = Math.min(vw - 28, 560);
    let sw = Math.max(minScreen, Math.min(vw * (vw >= 760 ? 0.44 : 0.92), 720));
    let ppm = sw / meta.W;
    const room = vw - 24;
    if ((meta.W + l + r) * ppm > room) ppm = Math.max(minScreen / meta.W, room / (meta.W + l + r));
    sw = meta.W * ppm;
    const cabW = (meta.W + l + r) * ppm;
    const fits = cabW <= vw - 16;
    const left = fits ? (vw - cabW) / 2 : (vw - sw) / 2 - l * ppm;
    const st = tv.style;
    st.setProperty('--sw', sw + 'px');
    st.setProperty('--sh-min', sw * meta.aspect + 'px');
    st.paddingTop = t * ppm + 'px'; st.paddingBottom = b * ppm + 'px';
    st.paddingLeft = l * ppm + 'px'; st.paddingRight = r * ppm + 'px';
    st.marginLeft = left + 'px';
    const hScreen = face.offsetHeight;
    const sx = meta.W / 2, sy = hScreen / ppm / 2;
    const [tl, tr, br, bl] = meta.radii(sx, sy);
    face.style.borderRadius = [tl, tr, br, bl].map(v => v * ppm + 'px').join(' ');
    // room above and below the set
    const above = Math.max(110, Math.min(0.45 * ppm, window.innerHeight * 0.26));
    const below = (meta.stand) * ppm + Math.max(70, Math.min(0.3 * ppm, window.innerHeight * 0.16));
    stage.style.paddingTop = above + 'px';
    stage.style.paddingBottom = below + 'px';
    const sr = stage.getBoundingClientRect(), fr = face.getBoundingClientRect();
    lay = {
      ppm, sx, sy, radii: [tr, br, tl, bl],
      cx: fr.left - sr.left + fr.width / 2, cy: fr.top - sr.top + fr.height / 2,
      w: sr.width, h: sr.height,
      floor: -(sy + b + meta.stand), wall: -meta.depth,
      knob: meta.knob ? meta.knob(sx, sy) : null,
    };
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    lay.dpr = dpr;
    placeDial();
  }

  function placeDial() {
    if (!dial) return;
    if (!lay.knob) { dial.style.removeProperty('left'); dial.classList.remove('on-set'); return; }
    const [kx, ky, kz] = lay.knob;
    const s = eye[2] / (eye[2] - kz);
    const x = eye[0] + (kx - eye[0]) * s, y = eye[1] + (ky - eye[1]) * s;
    const px = lay.cx + x * lay.ppm, py = lay.cy - y * lay.ppm;
    const inside = px > 20 && px < lay.w - 20;
    dial.classList.toggle('on-set', inside);
    dial.style.left = px + 'px'; dial.style.top = py + 'px';
    dial.style.width = dial.style.height = Math.max(44, 0.1 * lay.ppm) + 'px';
  }

  function draw(scale, aa) {
    const entry = programs.get(era);
    if (!entry || !check(entry)) return false;
    const w = Math.max(1, Math.round(lay.w * lay.dpr * scale)), h = Math.max(1, Math.round(lay.h * lay.dpr * scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.useProgram(entry.p);
    const u = entry.u;
    gl.uniform2f(u.uRes, w, h);
    gl.uniform1f(u.uPx, lay.w / w);
    gl.uniform2f(u.uScreenC, lay.cx, lay.cy);
    gl.uniform1f(u.uPpm, lay.ppm);
    gl.uniform3fv(u.uEye, eye);
    gl.uniform2f(u.uSH, lay.sx, lay.sy);
    gl.uniform4fv(u.uSR, lay.radii);
    gl.uniform1f(u.uFloor, lay.floor);
    gl.uniform1f(u.uWall, lay.wall);
    gl.uniform3fv(u.uKnobPos, lay.knob || [0, 0, -9]);
    gl.uniform1f(u.uKnob, knob);
    gl.uniform3fv(u.uGlow, meta.glow);
    gl.uniform1f(u.uAA, aa);
    gl.uniform1f(u.uTime, (performance.now() / 1000) % 100);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }

  // Time a frame on the GPU with a fence, polled once a frame.
  function timed(scale, aa) {
    const t0 = performance.now();
    if (!draw(scale, aa)) return Promise.resolve(-1);
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    return new Promise(res => {
      const poll = () => {
        const s = gl.clientWaitSync(sync, 0, 0);
        if (s === gl.TIMEOUT_EXPIRED) return requestAnimationFrame(poll);
        gl.deleteSync(sync);
        res(performance.now() - t0);
      };
      requestAnimationFrame(poll);
    });
  }

  let raf = 0, settleTimer = 0, busy = false;
  function frame() {
    raf = 0;
    if (lost || !lay || !active) return;
    const entry = programs.get(era);
    if (!entry || !check(entry)) { if (entry && !entry.failed) raf = requestAnimationFrame(frame); return; }
    const k = 0.12;
    let moving = false;
    for (let i = 0; i < 3; i++) { eye[i] += (eyeTo[i] - eye[i]) * k; if (Math.abs(eyeTo[i] - eye[i]) > 1e-4) moving = true; else eye[i] = eyeTo[i]; }
    knob += (knobTo - knob) * 0.18; if (Math.abs(knobTo - knob) > 1e-3) moving = true; else knob = knobTo;
    if (moving) {
      placeDial();
      if (!busy) {
        busy = true;
        timed(motionScale, 1).then(ms => {
          busy = false;
          if (ms > 30 && motionScale > 0.26) motionScale *= 0.8;
          else if (ms < 12 && motionScale < 0.7) motionScale *= 1.1;
        });
      }
      raf = requestAnimationFrame(frame);
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 140);
    } else if (pending) {
      pending = false;
      settle();
    }
  }
  function settle() {
    if (raf || lost || !lay || gated || !active) return;
    const fine = !slow && quality === 'high';
    const entry = programs.get(era);
    if (!entry || !check(entry)) { request(); return; }
    timed(force || (slow ? 0.6 : 1), fine ? 2 : 1).then(ms => {
      if (ms < 0) return;
      if (location.search.includes('debug')) console.log('settle ms', ms.toFixed(1), slow ? 'slow' : 'fast');
      canvas.classList.add('ready');
      if (onReady) { const f = onReady; onReady = null; f(ms); }
    });
  }
  function request() { pending = true; if (!raf) raf = requestAnimationFrame(frame); }

  let wantEra = null;
  async function setEra(id) {
    wantEra = id;
    if (!await loadEra(id)) return false;
    if (lost || wantEra !== id) return false;
    era = id; active = true;
    build(id);
    layout();
    request();
    return true;
  }

  // pointer parallax, fine pointers only
  const onMove = e => {
      if (e.pointerType !== 'mouse' || slow) return;
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width * 2 - 1, ny = (e.clientY - r.top) / r.height * 2 - 1;
      eyeTo = [nx * 0.28, EYE_Y - ny * 0.14, EYE_Z];
      request();
  };
  const onLeave = () => { eyeTo = [0, EYE_Y, EYE_Z]; request(); };
  if (!reducedMotion) {
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
  }

  const ro = new ResizeObserver(() => { if (era && active) { layout(); request(); } });
  ro.observe(stage); ro.observe(face);

  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; document.documentElement.classList.remove('tv3d'); });

  // Probe: compile, draw one small frame, and decide how hard to work.
  function probe() {
    return new Promise(resolve => {
      const tick = () => {
        const entry = programs.get(era);
        if (!entry) return resolve(false);
        if (entry.failed) return resolve(false);
        if (!check(entry)) return requestAnimationFrame(tick);
        timed(0.25, 1).then(ms => {
          if (location.search.includes('debug')) console.log('probe ms', ms.toFixed(1));
          if (force) { slow = true; return resolve(true); }
          if (ms < 0 || ms > 400) return resolve(false);
          if (ms > 60) slow = true;
          resolve(true);
        });
      };
      tick();
    });
  }

  return {
    async init(id) {
      if (!await setEra(id)) return false;
      const ok = await probe();
      if (!ok) return false;
      gated = false;
      return new Promise(res => { onReady = () => res(true); pending = false; settle(); });
    },
    setEra(id) { return setEra(id); },
    prepare(id) { loadEra(id).then(m => { if (m && !lost) build(id); }); },
    turnKnob(i) { knobTo = i * 1.2566; request(); },
    relayout() { if (era && active) { layout(); request(); } },
    clear() { wantEra = null; clearLayout(); },
    get slow() { return slow; },
    // give everything back: no more frames, no listeners, no GPU context
    stop() {
      lost = true; cancelAnimationFrame(raf); clearTimeout(settleTimer); ro.disconnect();
      stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave);
      clearLayout();
      const lc = gl.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext();
    },
  };
}
