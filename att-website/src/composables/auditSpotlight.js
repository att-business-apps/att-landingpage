// "Get a free website audit": the audit panel scales up and a three.js spotlight plays around it —
// the page dims, gold sparks converge onto the panel's edge, a shockwave ripples out and a comet circles the border.
import * as THREE from "three";

const DURATION = 3.6; // seconds the overlay stays alive
let running = null;

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;

// signed distance to a rounded box
const SDF = `
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r; }
`;

export function playAuditSpotlight(panel) {
  if (!panel || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  running?.stop();

  const radius = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 25;
  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", zIndex: "60", pointerEvents: "none" });
  document.body.appendChild(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch { canvas.remove(); return; }
  const W = window.innerWidth, H = window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W, H, false);
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, W, 0, -H, -10, 10); // screen pixels, y grows downward

  const uniforms = {
    uCenter: { value: new THREE.Vector2() }, uHalf: { value: new THREE.Vector2(100, 100) }, uR: { value: radius },
    uTime: { value: 0 }, uP: { value: 0 }, uDim: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) },
  };

  // 1. dim everything except the panel
  const dim = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.ShaderMaterial({
    uniforms, vertexShader: VERT, transparent: true, depthTest: false,
    fragmentShader: `${SDF} varying vec2 vUv; uniform vec2 uCenter,uHalf,uRes; uniform float uR,uDim;
      void main(){ vec2 p = vec2(vUv.x*uRes.x, (1.0-vUv.y)*uRes.y) - uCenter; float d = sdBox(p, uHalf, uR);
        float a = uDim * (0.18 + 0.5*smoothstep(0.0, 420.0, d)) * smoothstep(-2.0, 10.0, d);
        gl_FragColor = vec4(0.02,0.03,0.05,a); }`,
  }));
  dim.position.set(W / 2, -H / 2, -1);
  scene.add(dim);

  // 2. edge glow, outward shockwave and a comet circling the border
  const M = 150;
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms, vertexShader: VERT, transparent: true, depthTest: false, blending: THREE.AdditiveBlending,
    fragmentShader: `${SDF} varying vec2 vUv; uniform vec2 uHalf; uniform float uR,uTime,uP;
      void main(){ vec2 p = (vUv-0.5)*(uHalf*2.0+${(M * 2).toFixed(1)}); float d = sdBox(p, uHalf, uR);
        float fade = 1.0 - smoothstep(0.62, 1.0, uP);
        float edge = exp(-abs(d)/5.0) * (0.55 + 0.25*sin(uTime*6.0));
        float halo = exp(-max(d,0.0)/38.0) * 0.5;
        float rr = uP*130.0; float ring = exp(-pow((d-rr)/9.0,2.0)) * (1.0-uP) * 1.3 * step(0.0,d);
        float a = atan(p.y,p.x); float comet = pow(max(0.0,cos(a - uTime*3.4)),30.0) * exp(-abs(d)/9.0) * 2.2;
        vec3 gold = vec3(1.0,0.83,0.30);
        vec3 col = gold*(edge+halo+ring) + vec3(1.0,0.96,0.8)*comet;
        gl_FragColor = vec4(col*fade, (edge+halo+ring+comet)*fade); }`,
  }));
  glow.position.z = 1;
  scene.add(glow);

  // 3. sparks that fly in from the page and settle on the border
  const N = 700;
  const start = new Float32Array(N * 3), target = new Float32Array(N * 3), pos = new Float32Array(N * 3), delay = new Float32Array(N), t0 = new Float32Array(N);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dot = document.createElement("canvas"); dot.width = dot.height = 32;
  const g = dot.getContext("2d"), grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grd.addColorStop(0, "#fff"); grd.addColorStop(0.35, "rgba(255,226,140,.9)"); grd.addColorStop(1, "rgba(255,211,77,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 32, 32);
  const sprite = new THREE.CanvasTexture(dot);
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: sprite, size: 7, color: 0xffd34d, transparent: true, depthTest: false, blending: THREE.AdditiveBlending, sizeAttenuation: false }));
  pts.frustumCulled = false; pts.position.z = 2;
  scene.add(pts);
  for (let i = 0; i < N; i++) { delay[i] = Math.random() * 0.9; t0[i] = Math.random() * 6.28; }

  // point on the rounded-rect outline, s in 0..1 (clockwise from the top-left of the top edge)
  function outline(s, hw, hh, r, out, o) {
    const sx = 2 * (hw - r), sy = 2 * (hh - r), arc = (Math.PI / 2) * r, per = 2 * sx + 2 * sy + 4 * arc;
    let d = s * per, x, y;
    const seg = [sx, arc, sy, arc, sx, arc, sy, arc];
    let k = 0; while (k < 7 && d > seg[k]) { d -= seg[k]; k++; }
    const u = d;
    switch (k) {
      case 0: x = -hw + r + u; y = -hh; break;
      case 1: { const a = -Math.PI / 2 + u / r; x = hw - r + Math.cos(a) * r; y = -hh + r + Math.sin(a) * r; break; }
      case 2: x = hw; y = -hh + r + u; break;
      case 3: { const a = u / r; x = hw - r + Math.cos(a) * r; y = hh - r + Math.sin(a) * r; break; }
      case 4: x = hw - r - u; y = hh; break;
      case 5: { const a = Math.PI / 2 + u / r; x = -hw + r + Math.cos(a) * r; y = hh - r + Math.sin(a) * r; break; }
      case 6: x = -hw; y = hh - r - u; break;
      default: { const a = Math.PI + u / r; x = -hw + r + Math.cos(a) * r; y = -hh + r + Math.sin(a) * r; }
    }
    out[o] = x; out[o + 1] = y;
  }

  const rect = () => panel.getBoundingClientRect();
  let r0 = rect();
  for (let i = 0; i < N; i++) {
    outline(i / N, r0.width / 2, r0.height / 2, radius, target, i * 3); // relative to the centre, rescaled live below
    const a = Math.random() * Math.PI * 2, far = 260 + Math.random() * 520;
    start[i * 3] = Math.cos(a) * far + (Math.random() - 0.5) * r0.width; start[i * 3 + 1] = Math.sin(a) * far;
  }

  const easeOut = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  const clock = new THREE.Clock();
  let frame = 0, dead = false;

  function stop() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(frame);
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    sprite.dispose(); renderer.dispose(); renderer.forceContextLoss();
    canvas.remove();
    panel.classList.remove("is-spot-fx");
    if (running && running.stop === stop) running = null;
  }

  function tick() {
    if (dead) return;
    const t = clock.getElapsedTime();
    if (t > DURATION) return stop();
    const r = rect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, hw = r.width / 2, hh = r.height / 2;
    const sc = hw / (r0.width / 2);
    uniforms.uCenter.value.set(cx, cy); uniforms.uHalf.value.set(hw, hh);
    uniforms.uTime.value = t;
    uniforms.uP.value = Math.min(1, Math.max(0, (t - 0.9) / (DURATION - 0.9)));
    uniforms.uDim.value = easeOut(t / 0.6) * (1 - Math.min(1, Math.max(0, (t - (DURATION - 1.0)) / 1.0)));
    glow.scale.set(hw * 2 + M * 2, hh * 2 + M * 2, 1);
    glow.position.set(cx, -cy, 1);
    for (let i = 0; i < N; i++) {
      const k = easeOut((t - delay[i]) / 1.1);
      const jit = k >= 1 ? Math.sin(t * 5 + t0[i]) * 2.2 : 0;
      pos[i * 3] = cx + start[i * 3] * (1 - k) + target[i * 3] * sc * k + jit;
      pos[i * 3 + 1] = -(cy + start[i * 3 + 1] * (1 - k) + target[i * 3 + 1] * sc * k + jit);
    }
    pts.material.opacity = 1 - Math.min(1, Math.max(0, (t - 2.5) / 1.0));
    geo.attributes.position.needsUpdate = true;
    renderer.render(scene, cam);
    frame = requestAnimationFrame(tick);
  }

  panel.classList.add("is-spot-fx");
  frame = requestAnimationFrame(tick);
  running = { stop };
}
