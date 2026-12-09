// Liquid-glass portfolio carousel: a flat strip rendered to a padded target,
// then refracted by a tilted elliptical lens in a fullscreen pass.

// Editable list: one name per card.
export const NAMES = [
  'Eva Ramírez',
  'Manuel Jiménez',
  'Fabiola Ramírez',
  'Ale Carrillo',
  'Álvaro Pedroza',
  'Camila Hernández',
  'Carlos Sierra',
  'Damián Cachu',
  'Daniel González',
  'Denisse Gallo',
  'Edgar Hernández',
  'Familia Jiménez',
  'Familia López Nieto',
  'Familia Vargas Hernández',
  'Gabriel Vizcarra',
  'Heriberto Pérez',
  'Humberto Ruiz',
  'Jared Martínez',
  'Julio Ramos',
  'Liliana Pardo',
  'Lizeth Pardo',
  'Lyda Cárdenas',
  'Martha Miquirray',
  'Monzerrath Banda',
  'Ometeotl Vásquez',
  'Pablo Oropeza',
  'Paola Calderón',
  'Rafael Cárdenas',
  'René',
  'Saida López',
  'Santiago Torres',
  'Silvia Espinoza',
  'Sofía Rodríguez',
  'Vannesa Nieto',
];

// Shared look for every card.
const CARD = {
  w: 1509,          // layout units (drawn scaled down to texW)
  h: 1000,
  texW: 960,        // texture resolution, kept modest: 34 cards share GPU memory
  paper: '#f6eedd',
  paperEdge: '#e2d3b4',
  ink: '#2a1f17',
  sepia: '#8a6a45',
  wax: '#8b1e2b',
  waxDark: '#5c0f1a',
  serif: '"Cormorant Garamond", Georgia, "Times New Roman", serif',
};

// Deterministic noise so every letter shares the same paper.
function seeded(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}

// Split a name into at most two balanced lines.
function splitName(g, name, maxW) {
  if (g.measureText(name).width <= maxW) return [name];
  const words = name.split(/\s+/);
  if (words.length < 2) return [name];
  let best = [name], bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
    const diff = Math.abs(g.measureText(a).width - g.measureText(b).width);
    if (diff < bestDiff) { bestDiff = diff; best = [a, b]; }
  }
  return best;
}

function drawNameCard(name) {
  const { w, h } = CARD;
  const s = CARD.texW / w;
  const c = document.createElement('canvas');
  c.width = CARD.texW; c.height = Math.round(h * s);
  const g = c.getContext('2d');
  g.scale(s, s);

  // Paper: warm ivory with a soft aged edge and faint fibres.
  g.fillStyle = CARD.paper; g.fillRect(0, 0, w, h);
  const vig = g.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.62);
  vig.addColorStop(0, 'rgba(226,211,180,0)'); vig.addColorStop(1, CARD.paperEdge);
  g.fillStyle = vig; g.fillRect(0, 0, w, h);
  const rnd = seeded(1234);
  g.lineWidth = 1.5;
  for (let i = 0; i < 260; i++) {
    const x = rnd() * w, y = rnd() * h, len = 10 + rnd() * 30, a = rnd() * Math.PI;
    g.strokeStyle = `rgba(120,90,50,${0.04 + rnd() * 0.05})`;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
  }

  // Fine sepia border with small corner marks.
  g.strokeStyle = CARD.sepia; g.lineWidth = 3;
  g.strokeRect(62, 62, w - 124, h - 124);
  g.lineWidth = 2;
  for (const [x, y, dx, dy] of [[86, 86, 1, 1], [w - 86, 86, -1, 1], [86, h - 86, 1, -1], [w - 86, h - 86, -1, -1]]) {
    g.beginPath(); g.moveTo(x, y + dy * 46); g.lineTo(x, y); g.lineTo(x + dx * 46, y); g.stroke();
  }

  g.textAlign = 'center';
  g.textBaseline = 'middle';

  // Name: one line if it stays large enough, otherwise two balanced lines.
  const maxW = w * 0.84;
  const fit = (twoLines, minSize) => {
    for (let sz = 250; sz >= minSize; sz -= 4) {
      g.font = `600 ${sz}px ${CARD.serif}`;
      const ls = twoLines ? splitName(g, name, 0) : [name];
      if (ls.every((l) => g.measureText(l).width <= maxW) && ls.length * sz * 1.02 <= 420) return [sz, ls];
    }
    return null;
  };
  let [size, lines] = fit(false, 165) || fit(true, 90) || [90, [name]];
  g.font = `600 ${size}px ${CARD.serif}`;
  g.fillStyle = CARD.ink;
  const lh = size * 1.02;
  const cy = 450; // centred in the space above the seal
  lines.forEach((l, i) => g.fillText(l, w / 2, cy + (i - (lines.length - 1) / 2) * lh));

  // Rules either side of a wax seal.
  const sy = 832, sr = 64;
  g.strokeStyle = CARD.sepia; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(w / 2 - 330, sy); g.lineTo(w / 2 - sr - 30, sy);
  g.moveTo(w / 2 + sr + 30, sy); g.lineTo(w / 2 + 330, sy); g.stroke();

  // Wax seal: wobbly edge, darker rim, embossed star.
  g.save();
  g.translate(w / 2, sy);
  g.shadowColor = 'rgba(60,20,10,0.35)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const r = sr * (1 + 0.06 * Math.sin(a * 7) + 0.03 * Math.sin(a * 13));
    i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const wax = g.createRadialGradient(-18, -20, 6, 0, 0, sr * 1.1);
  wax.addColorStop(0, '#b23a45'); wax.addColorStop(0.7, CARD.wax); wax.addColorStop(1, CARD.waxDark);
  g.fillStyle = wax; g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(40,5,10,0.45)'; g.lineWidth = 3;
  g.beginPath(); g.arc(0, 0, sr * 0.68, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(255,220,210,0.55)';
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 9 : 28;
    i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath(); g.fill();
  g.restore();
  return c;
}

async function fontsReady() {
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load(`600 120px ${CARD.serif}`),
      ]),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch (_) {}
}

const CFG = {
  aspect: 1.509,
  padFrac: 0.44,
  copies: 3,
  ease: 0.09,
  friction: 0.865,
  snapIdleMs: 120,
  driftIdleMs: 700,
  driftPx: 4,
  shrinkMax: 0.07,
  shrinkSpeed: 60,
  shrinkAttack: 0.25,
  shrinkRelease: 0.06,
  maxDpr: 1.5,
  maxTargetPixels: 4e6,
  phoneBreak: 700,
  // Lens look, tuned stronger to match the reference.
  // Original spec values: amp 0.6, cap 0.7825, dispersion 11*0.004.
  lensAmp: 1.2,
  lensCap: 0.7825,
  dispersion: 0.18,
};

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const FRAG = /* glsl */ `
uniform sampler2D tScene;
uniform vec2 uRes;   // viewport, CSS px
uniform vec2 uPad;   // padding, CSS px
uniform float uLens; // 0..1 lens presence
uniform float uAmp;  // displacement amplitude
uniform float uCap;  // radius cap
uniform float uDisp; // dispersion spread factor
varying vec2 vUv;

vec2 toTex(vec2 uv) { return (uv * uRes + uPad) / (uRes + 2.0 * uPad); }

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = vUv - 0.5;
  p.x *= aspect;

  // Rotate lens coordinates 65deg clockwise.
  const float A = -1.1344640138;
  mat2 R = mat2(cos(A), sin(A), -sin(A), cos(A));
  vec2 q = R * p;

  float wide = max(1.0, aspect / (1440.0 / 1028.0));
  vec2 n = q / (vec2(0.565, 1.0) * wide);
  float d = length(n);

  float influence = 1.0 - smoothstep(0.93, 1.0, d);
  float rim = smoothstep(0.578, 1.0, d);

  float r = length(p);
  vec2 dir = r > 1e-5 ? p / r : vec2(1.0, 0.0);
  vec2 tang = vec2(-dir.y, dir.x);
  float az = atan(n.y, n.x);
  float w = 0.55 * sin(2.0 * az) + 0.25 * sin(az);

  vec2 off = tang * (w * rim * uAmp * min(r, uCap) * influence * uLens);
  off.x /= aspect;
  vec2 uv = vUv + off;

  // Spectral dispersion along the displacement, only toward the rims.
  vec2 spread = off * uDisp * smoothstep(0.55, 1.0, d);
  vec3 acc = vec3(0.0);
  vec3 wsum = vec3(0.0);
  const float S2 = 2.0 * 0.38 * 0.38;
  for (int i = 0; i < 12; i++) {
    float t = float(i) / 11.0;
    vec3 wt = exp(-vec3((t - 0.0) * (t - 0.0), (t - 0.5) * (t - 0.5), (t - 1.0) * (t - 1.0)) / S2);
    vec3 c = texture2D(tScene, toTex(uv + spread * (t - 0.5))).rgb;
    acc += c * wt;
    wsum += wt;
  }
  gl_FragColor = vec4(acc / wsum, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const frameLerp = (k, f) => 1 - Math.pow(1 - k, f);

async function showFallback(root, names) {
  const fb = root.querySelector('.coil-fallback');
  const stage = root.querySelector('.coil-stage');
  if (stage) stage.hidden = true;
  if (!fb || fb.childElementCount) { if (fb) fb.hidden = false; return; }
  await fontsReady();
  for (const name of names) {
    const img = document.createElement('img');
    img.src = drawNameCard(name).toDataURL('image/png'); img.alt = name; img.draggable = false;
    fb.appendChild(img);
  }
  fb.tabIndex = 0;
  fb.setAttribute('aria-label', 'Agradecimientos');
  fb.hidden = false;
}

export async function createCoil(root, names = NAMES) {
  let THREE;
  try { THREE = await import('three'); } catch (e) { showFallback(root, names); return null; }

  const stage = root.querySelector('.coil-stage');
  const live = root.querySelector('.coil-live');
  const N = names.length;
  // Enough repeats to keep the padded field filled even with few names.
  const copies = Math.max(CFG.copies, Math.ceil(12 / N));
  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reducedMQ.matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { showFallback(root, names); return null; }
  renderer.setClearColor(0x121212, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'region');
  canvas.setAttribute('aria-roledescription', 'carrusel');
  canvas.setAttribute('aria-label', `Agradecimientos: ${names.join(', ')}. Usa las flechas izquierda y derecha para recorrer, Inicio para volver al principio.`);
  stage.appendChild(canvas);

  // ---- Scenes -------------------------------------------------------------
  const stripScene = new THREE.Scene();
  const stripCam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const cardGeo = new THREE.PlaneGeometry(1, 1);

  await fontsReady();
  const textures = names.map((name) => {
    const t = new THREE.CanvasTexture(drawNameCard(name));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    t.generateMipmaps = false; // saves ~25% GPU memory across many cards
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.userData.aspect = t.image.width / t.image.height;
    return t;
  });

  const materials = [];
  const cards = [];
  for (let k = 0; k < N * copies; k++) {
    const i = k % N;
    // One material per card so texture crop (cover-fit) can be set per card size.
    const tex = textures[i];
    const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    materials.push(mat);
    const mesh = new THREE.Mesh(cardGeo, mat);
    mesh.userData.k = k;
    stripScene.add(mesh);
    cards.push(mesh);
  }

  const target = new THREE.WebGLRenderTarget(2, 2, {
    colorSpace: THREE.SRGBColorSpace,
    depthBuffer: false,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });

  const lensScene = new THREE.Scene();
  const lensCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const lensMat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      tScene: { value: target.texture },
      uRes: { value: new THREE.Vector2(1, 1) },
      uPad: { value: new THREE.Vector2(0, 0) },
      uLens: { value: 1 },
      uAmp: { value: CFG.lensAmp },
      uCap: { value: CFG.lensCap },
      uDisp: { value: CFG.dispersion },
    },
    depthTest: false,
    depthWrite: false,
  });
  lensScene.add(new THREE.Mesh(quadGeo, lensMat));

  // ---- Layout -------------------------------------------------------------
  let W = 1, H = 1, padX = 0, padY = 0, cardW = 1, cardH = 1, gap = 14, step = 1, total = 1;

  function cropFor(tex) {
    // Cover-fit: preserve image aspect, crop overflow instead of stretching.
    const imgA = tex.userData.aspect, cardA = cardW / cardH;
    if (imgA > cardA) { tex.repeat.set(cardA / imgA, 1); tex.offset.set((1 - cardA / imgA) / 2, 0); }
    else { tex.repeat.set(1, imgA / cardA); tex.offset.set(0, (1 - imgA / cardA) / 2); }
  }

  function resize() {
    const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
    const idxCur = state.current / step, idxTgt = state.target / step;
    W = w; H = h;
    const phone = W <= CFG.phoneBreak;
    cardW = phone ? 0.64 * W : Math.min(0.205 * W, 470);
    gap = phone ? 10 : 14;
    cardH = cardW / CFG.aspect;
    step = cardW + gap;
    total = step * N * copies;
    if (Number.isFinite(idxCur)) { state.current = idxCur * step; state.target = idxTgt * step; }

    padX = CFG.padFrac * W; padY = CFG.padFrac * H;
    const dpr = Math.min(window.devicePixelRatio || 1, CFG.maxDpr);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);

    const fw = W + 2 * padX, fh = H + 2 * padY;
    const tdpr = Math.min(dpr, Math.sqrt(CFG.maxTargetPixels / (fw * fh)));
    target.setSize(Math.max(2, Math.round(fw * tdpr)), Math.max(2, Math.round(fh * tdpr)));

    stripCam.left = -fw / 2; stripCam.right = fw / 2;
    stripCam.top = fh / 2; stripCam.bottom = -fh / 2;
    stripCam.updateProjectionMatrix();

    lensMat.uniforms.uRes.value.set(W, H);
    lensMat.uniforms.uPad.value.set(padX, padY);
    textures.forEach(cropFor);
    if (!running) renderFrame(0);
  }

  // ---- State --------------------------------------------------------------
  const state = { current: 0, target: 0, prev: 0, vel: 0, shrink: 1 };
  let dragging = false, pointerId = null, lastX = 0, lastMoveT = 0;
  // Start "idle" so the strip is already drifting on arrival.
  let lastInput = performance.now() - CFG.driftIdleMs - 1, snapped = true;
  let hovered = false, focused = false;
  let clock = 0, entryDone = true; // no entrance animation
  const ENTRY = { stagger: 0.5, rise: 0.8, growStart: 1.15, grow: 0.6, lensStart: 1.55, lens: 0.8 };
  const entryEnd = ENTRY.lensStart + ENTRY.lens;

  const wrap = (v) => ((((v + total / 2) % total) + total) % total) - total / 2;
  const nearestIndex = () => (((Math.round(state.target / step) % N) + N) % N);
  function announce() {
    if (!focused || !live) return;
    const i = nearestIndex();
    live.textContent = `${names[i]}, ${i + 1} de ${N}`;
  }
  function markInput() { lastInput = performance.now(); }

  // ---- Frame --------------------------------------------------------------
  function update(dt) {
    const f = dt * 60;
    const now = performance.now();
    const idle = now - lastInput;

    if (!reduced && !dragging && state.vel !== 0) {
      state.target += state.vel * f;
      state.vel *= Math.pow(CFG.friction, f);
      if (Math.abs(state.vel) < 0.05) state.vel = 0;
    }
    if (!dragging && state.vel === 0 && !snapped && idle > CFG.snapIdleMs) {
      state.target = Math.round(state.target / step) * step;
      snapped = true;
      announce();
    }
    // The canvas fills the page, so hover/focus would pause drift almost always:
    // only an active drag (plus the idle delay after input) pauses it.
    if (!reduced && entryDone && !dragging && idle > CFG.driftIdleMs) {
      state.target += CFG.driftPx * f;
    }

    state.prev = state.current;
    if (reduced) state.current = state.target;
    else state.current += (state.target - state.current) * frameLerp(CFG.ease, f);

    // Speed-based shrink.
    if (reduced) state.shrink = 1;
    else {
      const speed = f > 0 ? Math.abs(state.current - state.prev) / f : 0;
      const goal = 1 - CFG.shrinkMax * Math.min(speed / CFG.shrinkSpeed, 1);
      const k = goal < state.shrink ? CFG.shrinkAttack : CFG.shrinkRelease;
      state.shrink += (goal - state.shrink) * frameLerp(k, f);
    }

    if (!entryDone) {
      clock += dt;
      lensMat.uniforms.uLens.value = easeInOutCubic(clamp((clock - ENTRY.lensStart) / ENTRY.lens, 0, 1));
      if (clock >= entryEnd) { entryDone = true; lensMat.uniforms.uLens.value = 1; markInput(); }
    }
  }

  function layoutCards() {
    const fw = W + 2 * padX;
    const grow = entryDone ? 1 : easeInOutCubic(clamp((clock - ENTRY.growStart) / ENTRY.grow, 0, 1));
    const restScaleY = 0.42 + 0.58 * grow;
    for (const m of cards) {
      const x = wrap(m.userData.k * step - state.current);
      let y = 0;
      if (!entryDone) {
        const delay = clamp((x + fw / 2) / fw, 0, 1) * ENTRY.stagger;
        const t = easeOutCubic(clamp((clock - delay) / ENTRY.rise, 0, 1));
        y = (1 - t) * -(H / 2 + padY * 0.5 + cardH);
      }
      const visible = Math.abs(x) < fw / 2 + cardW;
      m.visible = visible;
      if (!visible) continue;
      m.position.set(x, y, 0);
      m.scale.set(cardW * state.shrink, cardH * state.shrink * restScaleY, 1);
    }
  }

  function renderFrame(dt) {
    if (dt > 0) update(dt);
    layoutCards();
    renderer.setRenderTarget(target);
    renderer.render(stripScene, stripCam);
    renderer.setRenderTarget(null);
    renderer.render(lensScene, lensCam);
  }

  let raf = 0, lastT = 0, running = false;
  function tick(now) {
    raf = requestAnimationFrame(tick);
    // Hasta 0.25 s por cuadro: en computadoras lentas la tira sigue a su velocidad real en vez de frenarse.
    const dt = clamp((now - lastT) / 1000, 0, 0.25);
    lastT = now;
    renderFrame(dt);
  }

  // ---- Lifecycle gating ---------------------------------------------------
  let pageVisible = document.visibilityState !== 'hidden';
  let onScreen = true;
  let parentActive = true;
  function updateRunning() {
    const should = pageVisible && onScreen && parentActive && !destroyed;
    if (should && !running) { running = true; lastT = performance.now(); raf = requestAnimationFrame(tick); }
    else if (!should && running) { running = false; cancelAnimationFrame(raf); raf = 0; }
  }

  const onVisibility = () => { pageVisible = document.visibilityState !== 'hidden'; updateRunning(); };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) onScreen = e.isIntersecting;
    updateRunning();
  });
  io.observe(root);
  const ro = new ResizeObserver(() => resize());
  ro.observe(stage);

  const onMessage = (e) => {
    if (window.parent === window || e.source !== window.parent) return;
    if (e.origin !== window.location.origin) return;
    if (e.data && typeof e.data.active === 'boolean') { parentActive = e.data.active; updateRunning(); }
  };

  const onReduced = () => {
    reduced = reducedMQ.matches;
    if (reduced) {
      entryDone = true; lensMat.uniforms.uLens.value = 1;
      state.vel = 0; state.current = state.target = Math.round(state.target / step) * step;
    }
    if (!running) renderFrame(0);
  };

  // ---- Input --------------------------------------------------------------
  function endDrag(e, cancelled) {
    if (!dragging || (e && e.pointerId !== pointerId)) return;
    dragging = false;
    canvas.classList.remove('is-dragging');
    try { if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId); } catch (_) {}
    pointerId = null;
    if (cancelled || reduced || performance.now() - lastMoveT > 100) state.vel = 0;
    state.vel = clamp(state.vel, -150, 150);
    snapped = false;
    markInput();
  }
  const onDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (dragging) return;
    dragging = true; pointerId = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    canvas.classList.add('is-dragging');
    lastX = e.clientX; lastMoveT = performance.now();
    state.vel = 0; snapped = false;
    markInput();
  };
  const onMove = (e) => {
    if (!dragging || e.pointerId !== pointerId) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    const frames = Math.max(now - lastMoveT, 1) / (1000 / 60);
    const inst = -dx / frames;
    state.vel = state.vel * 0.6 + inst * 0.4;
    state.target -= dx;
    lastX = e.clientX; lastMoveT = now;
    markInput();
  };
  const onUp = (e) => endDrag(e, false);
  const onCancel = (e) => endDrag(e, true);
  const onLostCapture = (e) => endDrag(e, true);

  const onWheel = (e) => {
    let d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (e.deltaMode === 1) d *= 16; else if (e.deltaMode === 2) d *= H;
    if (!d) return;
    e.preventDefault();
    state.target += d;
    state.vel = 0; snapped = false;
    markInput();
  };

  const onKey = (e) => {
    let handled = true;
    const base = Math.round(state.target / step) * step;
    if (e.key === 'ArrowRight') state.target = base + step;
    else if (e.key === 'ArrowLeft') state.target = base - step;
    else if (e.key === 'Home') {
      const period = step * N;
      state.target = Math.round(state.current / period) * period;
    } else handled = false;
    if (!handled) return;
    e.preventDefault();
    state.vel = 0; snapped = true;
    if (reduced) state.current = state.target;
    markInput();
    announce();
  };

  const onEnter = () => { hovered = true; };
  const onLeave = () => { hovered = false; };
  const onFocus = () => { focused = true; };
  const onBlur = () => { focused = false; };

  const onContextLost = (e) => { e.preventDefault(); destroy(); showFallback(root, names); };

  const listeners = [
    [canvas, 'pointerdown', onDown], [canvas, 'pointermove', onMove], [canvas, 'pointerup', onUp],
    [canvas, 'pointercancel', onCancel], [canvas, 'lostpointercapture', onLostCapture],
    [canvas, 'wheel', onWheel, { passive: false }], [canvas, 'keydown', onKey],
    [canvas, 'pointerenter', onEnter], [canvas, 'pointerleave', onLeave],
    [canvas, 'focus', onFocus], [canvas, 'blur', onBlur],
    [canvas, 'webglcontextlost', onContextLost],
    [document, 'visibilitychange', onVisibility], [window, 'message', onMessage],
    [reducedMQ, 'change', onReduced],
  ];
  for (const [t, ev, fn, opt] of listeners) t.addEventListener(ev, fn, opt);

  // ---- Teardown -----------------------------------------------------------
  let destroyed = false;
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    updateRunning();
    cancelAnimationFrame(raf);
    for (const [t, ev, fn, opt] of listeners) t.removeEventListener(ev, fn, opt);
    io.disconnect(); ro.disconnect();
    for (const m of cards) stripScene.remove(m);
    cardGeo.dispose(); quadGeo.dispose();
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
    lensMat.dispose();
    target.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }

  // Compile shaders before first visible frame.
  resize();
  try { renderer.compile(lensScene, lensCam); } catch (_) {}
  updateRunning();

  return {
    destroy,
    uniforms: lensMat.uniforms,
    get state() { return { ...state, step, entryDone, running, reduced, cardW, gap }; },
  };
}

// ---- Boot -----------------------------------------------------------------
const root = document.querySelector('.coil');
if (root) {
  createCoil(root).then((api) => {
    if (!api) return;
    window.__coil = api; // exposed for inspection/teardown
    window.addEventListener('pagehide', (e) => { if (!e.persisted) api.destroy(); }, { once: true });
  }).catch(() => showFallback(root, NAMES));
}
