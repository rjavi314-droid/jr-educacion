/* Motor de animación 3D: maniquí masculino (Mannequin.js, GPL-3.0, P. Boytchev) + three.js */
import * as THREE from 'three';
import { Male } from './mannequin/bodies/Male.js';

const D2R = Math.PI / 180, V3 = () => new THREE.Vector3();
const COL = { clay: '#dcd8cf', joint: '#b8914f', hl: '#e0483a', floor: '#1d2025', bg: '#121418', box: '#5b4a3a', wall: '#7d848c', mat: '#2f5d4f', band: '#e0a93b', stick: '#c9a26b', iron: '#2b2f34', tape: '#e8c23a', arrow: '#ff5a3c' };

/* ---------- renderer compartido (un solo contexto WebGL para toda la app) ---------- */
let R = null;
function renderer() {
  if (R) return R;
  R = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
  return R;
}
export function supported() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

/* ---------- materiales ---------- */
const M = {};
const mat = (k, o = {}) => M[k] || (M[k] = new THREE.MeshStandardMaterial({ color: COL[k] || k, roughness: .6, metalness: 0, ...o }));

/* ---------- figura ---------- */
const PART = { thighR: 'r_leg', thighL: 'l_leg', shinR: 'r_knee', shinL: 'l_knee', footR: 'r_ankle', footL: 'l_ankle', uarmR: 'r_arm', uarmL: 'l_arm', farmR: 'r_elbow', farmL: 'l_elbow', torso: 'torso', pelvis: 'pelvis', head: 'head', neck: 'neck' };
function makeFigure() {
  const f = new Male(1.8);
  f.traverse(o => { if (o.isMesh) { const c = o.material && o.material.color ? '#' + o.material.color.getHexString() : ''; o.material = c === '#deb887' ? mat('joint', { roughness: .35, metalness: .55 }) : mat('clay', { roughness: .55 }); o.userData.base = o.material; o.castShadow = true; o.receiveShadow = true; } });
  // cabeza lisa, sin cara
  const hi = f.head.image;
  if (hi.isMesh) { hi.geometry.computeBoundingBox(); const bb = hi.geometry.boundingBox, sz = bb.getSize(V3()), ce = bb.getCenter(V3());
    const g = new THREE.SphereGeometry(.5, 40, 28); g.scale(sz.x * .9, sz.y * .97, sz.z * .95); g.translate(ce.x, ce.y, ce.z); hi.geometry = g; }
  f.userData.hl = '';
  setPose(f, {}); f.updateMatrixWorld(true); const b0 = new THREE.Box3().setFromObject(f); f.userData.ankleH = f.r_ankle.getWorldPosition(V3()).y - b0.min.y;
  return f;
}
const REST = {};
const E = (o, x, y, z, order) => o.rotation.set(x * D2R, y * D2R, z * D2R, order);
function setPose(f, p) {
  E(f.body, -(p.BT || 0), -90 + (p.BR || 0), -(p.B || 0), 'YZX');
  E(f.torso, -(p.TT || 0), p.TR || 0, -(2 + (p.T || 0)), 'YZX');
  const n = -10 + (p.N || 0); E(f.head, -(p.NT || 0) / 2, (p.NR || 0) / 2, -n / 2, 'YZX'); E(f.neck, -(p.NT || 0) / 2, (p.NR || 0) / 2, -n / 2, 'YZX');
  for (const [s, l] of [['R', 'r'], ['L', 'l']]) {
    const lr = f[l + '_leg'].leftOrRight;
    E(f[l + '_leg'], -lr * (6 + (p['a' + s] || 0)), -lr * (p['r' + s] || 0), p['h' + s] || 0, 'XZY');
    E(f[l + '_knee'], 0, 0, p['k' + s] || 0, 'XYZ');
    E(f[l + '_ankle'], lr * (6 + (p['fi' + s] || 0)), lr * 6, -(p['f' + s] || 0), 'YZX');
    E(f[l + '_arm'], -lr * (7 + (p['b' + s] || 0)), -lr * (p['t' + s] || 0), p['s' + s] ?? -5, 'XZY');
    E(f[l + '_elbow'], 0, 0, p['e' + s] ?? 15, 'XYZ');
    E(f[l + '_wrist'], -lr * (p['w' + s] ?? 5), 0, 0, 'XYZ');
  }
  const hl = (p.hl || []).join(',');
  if (hl !== f.userData.hl) {
    f.traverse(o => { if (o.isMesh && o.userData.base) o.material = o.userData.base; });
    (p.hl || []).forEach(n => { const part = f[PART[n] || n]; if (part && part.image) part.image.traverse(o => { if (o.isMesh) o.material = mat('hl'); }); });
    f.userData.hl = hl;
  }
}
const _v = V3(), _w = V3();
function joint(f, n) {
  const w = (o) => o.getWorldPosition(V3());
  switch (n) {
    case 'rA': return w(f.r_ankle); case 'lA': return w(f.l_ankle);
    case 'rK': return w(f.r_knee); case 'lK': return w(f.l_knee);
    case 'rHip': return w(f.r_leg); case 'lHip': return w(f.l_leg);
    case 'rS': return w(f.r_arm); case 'lS': return w(f.l_arm);
    case 'rE': return w(f.r_elbow); case 'lE': return w(f.l_elbow);
    case 'rW': return w(f.r_wrist); case 'lW': return w(f.l_wrist);
    case 'rH': case 'lH': { const s = n[0]; const wr = w(f[s + '_wrist']), el = w(f[s + '_elbow']); return wr.add(wr.clone().sub(el).multiplyScalar(.28)); }
    case 'pelvis': return w(f.pelvis); case 'chest': return f.torso.localToWorld(new THREE.Vector3(0, 3.2, 0));
    case 'neck': return w(f.neck); case 'head': return f.head.localToWorld(new THREE.Vector3(0, 1.6, 0));
    case 'back': return joint(f, 'neck').lerp(w(f.torso), .25).addScaledVector(backDir(f), .13);
    case 'sacrum': return w(f.pelvis).addScaledVector(backDir(f, true), .13);
    case 'occiput': return joint(f, 'head').addScaledVector(backDir(f), .1).add(new THREE.Vector3(0, -.03, 0));
    case 'rScap': case 'lScap': { const sh = joint(f, n[0] + 'S'); return sh.lerp(w(f.torso), .35).addScaledVector(backDir(f), .1); }
    case 'feet': return w(f.r_ankle).add(w(f.l_ankle)).multiplyScalar(.5);
    case 'hands': return joint(f, 'rH').add(joint(f, 'lH')).multiplyScalar(.5);
    case 'knees': return w(f.r_knee).add(w(f.l_knee)).multiplyScalar(.5);
    default: return w(f.body);
  }
}
function backDir(f, pelvis) {
  const lat = f.r_arm.getWorldPosition(V3()).sub(f.l_arm.getWorldPosition(V3()));
  const up = pelvis ? f.torso.getWorldPosition(V3()).sub(f.pelvis.getWorldPosition(V3())) : f.neck.getWorldPosition(V3()).sub(f.torso.getWorldPosition(V3()));
  return new THREE.Vector3().crossVectors(lat, up).normalize();
}
const _box = new THREE.Box3();
function place(f, p, target, axName, low) {
  f.position.set(0, 0, 0); f.updateMatrixWorld(true);
  let a = V3();
  if (axName && axName !== 'none') { a = joint(f, axName); }
  let gy = 0;
  if (!p.float) { if (low) gy = -Math.min(...low.map(n => joint(f, n).y)) + (f.userData.ankleH || .1); else { _box.setFromObject(f); gy = -_box.min.y; } }
  f.position.set(target.x - a.x + (p.px || 0), gy + (p.y || 0), target.z - a.z + (p.pz || 0));
  f.updateMatrixWorld(true);
}

/* ---------- utilidades de animación ---------- */
const ease = u => u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
function mixP(a, b, u) { const o = {}; for (const k in b) { const x = a[k], y = b[k]; o[k] = (typeof y === 'number' && typeof x === 'number') ? x + (y - x) * u : y; } for (const k in a) if (!(k in o)) o[k] = a[k]; o.hl = u < .5 ? a.hl : b.hl; return o; }

/* ---------- props ---------- */
function cyl(a, b, r, m) { const d = b.clone().sub(a), L = d.length(); const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 16), m); g.scale.set(1, L || .001, 1); g.position.copy(a).add(b).multiplyScalar(.5); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.castShadow = true; return g; }
function setCyl(g, a, b) { const d = b.clone().sub(a), L = d.length(); g.scale.set(1, L || .001, 1); g.position.copy(a).add(b).multiplyScalar(.5); if (L > 1e-6) g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
function boxMesh(w, h, d, m) { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.castShadow = g.receiveShadow = true; return g; }
function kettlebell() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 24, 16), mat('iron', { roughness: .4, metalness: .5 })); b.position.y = -.12; const h = new THREE.Mesh(new THREE.TorusGeometry(.055, .012, 8, 24, Math.PI * 1.25), b.material); h.rotation.z = -Math.PI * .125; h.position.y = -.03; g.add(b, h); g.traverse(o => o.castShadow = true); return g; }
function dumbbell() { const g = new THREE.Group(), m = mat('iron', { roughness: .4, metalness: .5 }); const bar = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .16, 10), m); bar.rotation.z = Math.PI / 2; const a = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .04, 16), m); a.rotation.z = Math.PI / 2; a.position.x = -.07; const b = a.clone(); b.position.x = .07; g.add(bar, a, b); g.traverse(o => o.castShadow = true); return g; }
function arrowMesh() { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: COL.arrow }); const s = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .12, 10), m); s.position.y = .06; const c = new THREE.Mesh(new THREE.ConeGeometry(.035, .07, 16), m); c.position.y = -.015; c.rotation.x = Math.PI; g.add(s, c); return g; }

function buildProps(S, defs) {
  const live = [];
  for (const d of defs || []) {
    let o = null;
    switch (d.k) {
      case 'box': o = boxMesh(d.w, d.h, d.d || .5, mat(d.c || 'box', { roughness: .8 })); o.position.set(d.x || 0, d.h / 2 + (d.y || 0), d.z || 0); break;
      case 'wall': o = boxMesh(d.w || 2.6, d.h || 2.2, d.d || .08, mat('wall', { roughness: .9 })); o.position.set(d.x || 0, (d.h || 2.2) / 2, d.z || 0); if (d.ry) o.rotation.y = d.ry * D2R; break;
      case 'mat': o = boxMesh(d.w || 1.9, .015, d.d || .65, mat('mat', { roughness: .95 })); o.position.set(d.x || 0, .0075, d.z || 0); o.castShadow = false; break;
      case 'bench': { o = new THREE.Group(); const W = d.w || .45, Dd = d.d || 1.6, H = d.h || .45; const top = boxMesh(W, .06, Dd, mat('box', { roughness: .7 })); top.position.y = H - .03; o.add(top); for (const sz of [-1, 1]) { const l = boxMesh(W * .8, H - .06, .06, mat('iron')); l.position.set(0, (H - .06) / 2, sz * (Dd / 2 - .1)); o.add(l); } o.position.set(d.x || 0, 0, d.z || 0); break; }
      case 'stool': { o = new THREE.Group(); const top = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .05, 28), mat('box')); top.position.y = (d.h || .47) - .025; top.castShadow = top.receiveShadow = true; o.add(top); for (let i = 0; i < 3; i++) { const a = i * 2.094; const l = cyl(new THREE.Vector3(Math.cos(a) * .12, 0, Math.sin(a) * .12), new THREE.Vector3(Math.cos(a) * .1, (d.h || .47) - .05, Math.sin(a) * .1), .015, mat('iron')); o.add(l); } o.position.set(d.x || 0, 0, d.z || 0); break; }
      case 'tape': { o = new THREE.Group(); for (const [a, b] of d.segs) { const s = new THREE.Vector3(a[0], .003, a[1]), e = new THREE.Vector3(b[0], .003, b[1]); const L = s.distanceTo(e); const t = new THREE.Mesh(new THREE.PlaneGeometry(L, .045), new THREE.MeshStandardMaterial({ color: COL.tape, roughness: .7 })); t.rotation.x = -Math.PI / 2; t.rotation.z = -Math.atan2(e.z - s.z, e.x - s.x); t.position.copy(s).add(e).multiplyScalar(.5); t.receiveShadow = true; o.add(t); } break; }
      case 'stick': case 'band': case 'line': { o = cyl(V3(), new THREE.Vector3(0, 1, 0), d.k === 'band' ? .012 : d.k === 'line' ? .006 : .014, d.k === 'band' ? mat('band', { roughness: .5 }) : mat(d.k === 'line' ? 'iron' : 'stick', { roughness: .5 })); live.push({ d, o }); break; }
      case 'kb': o = kettlebell(); live.push({ d, o }); break;
      case 'db': o = dumbbell(); live.push({ d, o }); break;
      case 'ball': o = new THREE.Mesh(new THREE.SphereGeometry(d.r || .12, 28, 18), d.c === 'hl' ? mat('hl') : mat(d.c || '#7a4b33', { roughness: .7 })); o.castShadow = true; live.push({ d, o }); break;
      case 'hand': { o = new THREE.Group(); const m = mat('#a9927a', { roughness: .7 }); const palm = boxMesh(.09, .03, .1, m); o.add(palm); const arm = cyl(new THREE.Vector3(0, 0, 0), new THREE.Vector3(d.armX ?? .3, .25, 0), .035, m); o.add(arm); live.push({ d, o }); break; }
      case 'arrow': o = arrowMesh(); live.push({ d, o }); break;
      case 'plate': o = new THREE.Mesh(new THREE.CylinderGeometry(d.r || .22, d.r || .22, .04, 32), mat('iron')); o.castShadow = true; live.push({ d, o }); break;
    }
    if (o) S.add(o);
  }
  return live;
}
const pt = (figs, spec) => {
  if (Array.isArray(spec)) return new THREE.Vector3(spec[0], spec[1], spec[2]);
  const [n, fi] = spec.split('@'); const f = figs[+(fi || 0)]; return joint(f, n);
};
function updateProps(live, figs, kfi) {
  for (const { d, o } of live) {
    o.visible = !d.when || d.when.includes(kfi);
    if (!o.visible) continue;
    switch (d.k) {
      case 'stick': case 'band': case 'line': {
        let a = pt(figs, d.a), b = d.b ? pt(figs, d.b) : a.clone();
        if (d.lat) { a.x -= d.lat; b.x += d.lat; }
        if (d.ext) { const dir = b.clone().sub(a).normalize(); a = a.addScaledVector(dir, -d.ext); b = b.addScaledVector(dir, d.ext); }
        if (d.off) { const off = new THREE.Vector3(...d.off); a.add(off); b.add(off); }
        setCyl(o, a, b);
        if (d.plates) { if (!o.userData.pl) { o.userData.pl = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .035, 28), mat('iron')); m.castShadow = true; o.parent.add(m); return m; }); } const dir = b.clone().sub(a).normalize(); o.userData.pl.forEach((m, j) => { m.position.copy(j ? b : a).addScaledVector(dir, j ? -.08 : .08); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); }); }
        break;
      }
      case 'kb': case 'db': case 'hand': case 'plate': { const p = pt(figs, d.a); o.position.copy(p).add(new THREE.Vector3(...(d.off || [0, 0, 0]))); if (d.rot) o.rotation.set(d.rot[0] * D2R, d.rot[1] * D2R, d.rot[2] * D2R); break; }
      case 'ball': { const a = pt(figs, d.a), b = d.b ? pt(figs, d.b) : a; o.position.copy(a).add(b).multiplyScalar(.5).add(new THREE.Vector3(...(d.off || [0, 0, 0]))); break; }
      case 'arrow': { const p = pt(figs, d.a).add(new THREE.Vector3(...(d.off || [0, 0, 0]))); const dir = new THREE.Vector3(...d.dir).normalize(); o.position.copy(p); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); o.position.addScaledVector(dir, -.08); break; }
    }
  }
}

/* ---------- escena ---------- */
function buildScene(def) {
  const S = new THREE.Scene(); S.background = new THREE.Color(COL.bg);
  S.add(new THREE.HemisphereLight('#e6ecf2', '#24282c', .65));
  const key = new THREE.DirectionalLight('#ffffff', 2.4); key.position.set(-2.2, 5, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: .5, far: 15 }); key.shadow.radius = 4; key.shadow.bias = -.0006; S.add(key);
  const rim = new THREE.DirectionalLight('#bcd2ff', 1.3); rim.position.set(3, 3, -3); S.add(rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(5, 64), new THREE.MeshStandardMaterial({ color: COL.floor, roughness: .95 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(1.7, 64), new THREE.MeshBasicMaterial({ color: '#d8b874', transparent: true, opacity: .05 })); glow.rotation.x = -Math.PI / 2; glow.position.y = .002; S.add(glow);
  for (const [r, o] of [[1.72, .35], [2.6, .14]]) { const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + .012, 96), new THREE.MeshBasicMaterial({ color: '#d8b874', transparent: true, opacity: o })); ring.rotation.x = -Math.PI / 2; ring.position.y = .003; S.add(ring); }
  S.fog = new THREE.Fog(COL.bg, 6, 11);
  const figs = (def.figs || []).map(fd => {
    const f = makeFigure(); S.add(f);
    const DEF = { px: 0, pz: 0, B: 0, BT: 0, BR: 0, T: 0, TT: 0, TR: 0, N: 0, NT: 0, NR: 0, y: 0, hR: 0, hL: 0, aR: 0, aL: 0, rR: 0, rL: 0, kR: 0, kL: 0, fR: 0, fL: 0, fiR: 0, fiL: 0, sR: -5, sL: -5, bR: 0, bL: 0, tR: 0, tL: 0, eR: 15, eL: 15, wR: 5, wL: 5 };
    let cur = { ...DEF, ...(fd.base || {}) };
    const kfs = fd.kfs.map(k => (cur = { ...cur, ...k }));
    // anclajes con continuidad
    const base = new THREE.Vector3(fd.x || 0, 0, fd.z || 0); const tg = [];
    let prevAx = null, prevT = null;
    kfs.forEach((k, i) => {
      const ax = k.ax || fd.ax || 'feet';
      let t;
      if (i === 0) t = base.clone().add(new THREE.Vector3(k.dx || 0, 0, k.dz || 0));
      else if (ax === prevAx && !('dx' in fd.kfs[i]) && !('dz' in fd.kfs[i])) t = prevT.clone();
      else { setPose(f, kfs[i - 1]); place(f, kfs[i - 1], prevT, prevAx, fd.low); t = joint(f, ax); t.y = 0; if ('dx' in fd.kfs[i] || 'dz' in fd.kfs[i]) t.add(new THREE.Vector3(fd.kfs[i].dx || 0, 0, fd.kfs[i].dz || 0)); }
      tg.push(t); prevAx = ax; prevT = t;
    });
    return { f, fd, kfs, tg, axs: kfs.map(k => k.ax || fd.ax || 'feet') };
  });
  const live = buildProps(S, def.props);
  // duración total
  const k0 = figs[0] ? figs[0].kfs : (def.kfs || []);
  const times = []; let T = 0; for (const k of k0) { times.push(T); T += (k.d || 800) + (k.h || 300); }
  return { S, figs, live, times, total: T, key };
}

function poseAt(sc, ms) {
  const t = ms % sc.total; let i = sc.times.length - 1; while (i > 0 && sc.times[i] > t) i--;
  const fig0 = sc.figs[0]; const k = fig0.kfs[i]; const local = t - sc.times[i]; const d = k.d || 800;
  const u = local < d ? ease(local / d) : 1;
  for (const F of sc.figs) {
    const prev = F.kfs[(i - 1 + F.kfs.length) % F.kfs.length], cur = F.kfs[i];
    const p = i === 0 && sc.figs[0].fd.noLoopBlend ? cur : mixP(prev, cur, u);
    const tgt = F.tg[i]; const tPrev = F.tg[(i - 1 + F.tg.length) % F.tg.length];
    const target = (F.axs[i] === F.axs[(i - 1 + F.axs.length) % F.axs.length] || i === 0) ? tPrev.clone().lerp(tgt, u) : tgt;
    setPose(F.f, p); place(F.f, p, target, F.axs[i], F.fd.low);
  }
  updateProps(sc.live, sc.figs.map(F => F.f), i);
  // pie de texto: el último texto definido hasta este kf
  let cap = ''; for (let j = 0; j <= i; j++) if (fig0.fd.kfs[j].c) cap = fig0.fd.kfs[j].c;
  return { i, cap };
}

  // ritmo de lectura: si un texto dura poco en pantalla, la animación va más lenta mientras se muestra
  const READ = c => c ? 1800 + 70 * c.length : 0;
  function paceFor(capAt, t0, cap) { if (!cap) return 1; let L = 0; while (L < 30000 && capAt(t0 + L) === cap) L += 100; const need = READ(cap); return L >= need ? 1 : Math.max(.15, L / need); }

/* ---------- cámara ---------- */
const VIEWS = { side: [-90, 6], front: [0, 6], back: [180, 8], top: [-90, 84], q: [-45, 14], qb: [-135, 14], low: [-90, 2] };
function frameScene(sc, def) {
  const bb = new THREE.Box3();
  const step = sc.total / 12;
  for (let t = 0; t < sc.total; t += step) { poseAt(sc, t); for (const F of sc.figs) bb.expandByObject(F.f); }
  for (const { o } of sc.live) if (o.visible) bb.expandByObject(o);
  if (sc.figs.some(F => F.fd.label)) bb.max.y += .38;
  (def.props || []).forEach(() => { });
  return bb;
}

/* ---------- reproductor ---------- */
const players = new Set(); let raf = 0;
const loop = now => {
  raf = 0; let any = false;
  for (const p of players) if (p.playing && p.visible) { p.time += (now - (p.last || now)) * p.speed * (p.pace || 1); p.last = now; p.render(); any = true; } else p.last = now;
  if (any || [...players].some(p => p.playing)) raf = requestAnimationFrame(loop);
};
const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

export class Player {
  constructor(canvas, capEl, def) {
    this.cv = canvas; this.ctx = canvas.getContext('2d'); this.cap = capEl; this.time = 0; this.speed = 1; this.playing = true; this.visible = true; this.az = 0; this.el = 0;
    this.io = new IntersectionObserver(es => { this.visible = es[0].isIntersecting; if (this.visible) kick(); }); this.io.observe(canvas);
    this.cam = new THREE.PerspectiveCamera(28, 1.6, .05, 60);
    this._drag = null;
    canvas.addEventListener('pointerdown', this._pd = e => { this._drag = { x: e.clientX, y: e.clientY, az: this.az, el: this.el, moved: false }; });
    canvas.addEventListener('pointermove', this._pm = e => { const d = this._drag; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true; if (d.moved) { this.az = d.az + dx * .45; this.el = Math.max(-8, Math.min(70, d.el + dy * .3)); if (!this.playing) this.render(); } });
    const up = () => { if (this._drag) this.wasDrag = this._drag.moved; this._drag = null; };
    canvas.addEventListener('pointerup', this._pu = up); canvas.addEventListener('pointercancel', up);
    canvas.style.touchAction = 'pan-y';
    this.setScene(def); players.add(this); kick();
  }
  setScene(def) {
    this.dispose(); this.def = def; this.sc = buildScene(def); this.time = 0; this.lastCap = null; this.pace = 1; this.az = 0; this.el = 0;
    this.bb = frameScene(this.sc, def); this.render();
  }
  dispose() { if (!this.sc) return; this.sc.S.traverse(o => { if (o.geometry) o.geometry.dispose(); }); this.sc = null; }
  toggle() { if (this.wasDrag) { this.wasDrag = false; return this.playing; } this.playing = !this.playing; if (this.playing) kick(); return this.playing; }
  resetView() { this.az = 0; this.el = 0; this.render(); }
  render() {
    if (!this.sc) return;
    const cv = this.cv, dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(200, Math.round(cv.clientWidth * dpr)), h = Math.max(120, Math.round(cv.clientHeight * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const { i, cap } = poseAt(this.sc, this.time);
    if (cap !== this.lastCap) { if (this.cap) this.cap.textContent = cap; this.lastCap = cap; this.pace = paceFor(t => poseAt(this.sc, t).cap, this.time, cap); }
    // cámara
    const [vaz, vel] = VIEWS[this.def.cam || 'side'] || VIEWS.side;
    const az = (vaz + (this.def.az || 0) + this.az) * D2R, el = Math.max(-8, Math.min(88, vel + (this.def.el || 0) + this.el)) * D2R;
    const c = this.bb.getCenter(V3()), s = this.bb.getSize(V3());
    const asp = w / h; this.cam.aspect = asp; this.cam.fov = 28; this.cam.updateProjectionMatrix();
    const th = Math.tan(this.cam.fov * D2R / 2), rad = Math.max(s.x, s.z) * .5, hgt = s.y * .5;
    const dist = Math.max((hgt + .12) / th, (rad + .18) / (th * asp)) * (this.def.zoom || 1) + rad * .5;
    this.cam.position.set(c.x + Math.sin(az) * Math.cos(el) * dist, c.y + Math.sin(el) * dist, c.z + Math.cos(az) * Math.cos(el) * dist);
    this.cam.lookAt(c.x, c.y, c.z);
    this.sc.key.target.position.copy(c); this.sc.key.position.set(c.x - 2.2, 5, c.z + 3); this.sc.key.target.updateMatrixWorld();
    const r = renderer(); r.setPixelRatio(1); r.setSize(w, h, false); r.render(this.sc.S, this.cam);
    const x = this.ctx; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(r.domElement, 0, 0, w, h);
    // etiquetas Bien / Mal
    this.sc.figs.forEach(F => { if (!F.fd.label) return; const p = joint(F.f, 'head').add(new THREE.Vector3(0, .32, 0)).project(this.cam); const px = (p.x + 1) / 2 * w, py = (1 - p.y) / 2 * h; const good = F.fd.good !== false; const k = w / 640;
      x.font = `700 ${Math.round(17 * k * 1.2)}px Barlow, system-ui, sans-serif`; const tw = x.measureText(F.fd.label).width + 22 * k; x.fillStyle = good ? '#1f8a4c' : '#c8321e'; x.beginPath(); x.roundRect(px - tw / 2, py - 18 * k * 1.2, tw, 30 * k * 1.2, 15 * k); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(F.fd.label, px, py + 3 * k); x.textAlign = 'start'; });
  }
  destroy() { players.delete(this); this.io.disconnect(); this.dispose(); }
}
window.AVATAR3D = { Player, supported };
export const __joint = (f, n) => joint(f, n);
window.dispatchEvent(new Event('avatar3d-ready'));
