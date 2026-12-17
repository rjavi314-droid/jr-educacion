/* PoseKit: carga de MediaPipe Pose (todo local), geometría clínica y dibujo del esqueleto.
   Índices MediaPipe: 11/12 hombros · 13/14 codos · 15/16 muñecas · 23/24 caderas · 25/26 rodillas · 27/28 tobillos · 29/30 talones · 31/32 punta del pie.
   «R» = lado derecho DEL SUJETO (MediaPipe ya etiqueta así: 12, 24, 26, 28…). */
(() => {
  const PK = {};
  const ID = { R: { s: 12, e: 14, w: 16, h: 24, k: 26, a: 28, he: 30, t: 32 }, L: { s: 11, e: 13, w: 15, h: 23, k: 25, a: 27, he: 29, t: 31 } };
  PK.ID = ID;

  /* ---------- carga ---------- */
  let poseP = null, pose = null, curCx = -1, busyChain = Promise.resolve();
  const loadScript = () => new Promise((ok, ko) => {
    if (window.Pose) return ok();
    const s = document.createElement('script'); s.src = 'pose/pose.js'; s.onload = ok; s.onerror = () => ko(new Error('No se pudo cargar el modelo de esqueleto')); document.head.appendChild(s);
  });
  PK.get = async (complexity = 1) => {
    if (!poseP) poseP = (async () => {
      await loadScript();
      const p = new Pose({ locateFile: f => 'pose/' + (/\.(data|tflite|binarypb)$/.test(f) ? f + '.wasm' : f) });
      p.setOptions({ modelComplexity: complexity, smoothLandmarks: true, minDetectionConfidence: .5, minTrackingConfidence: .5 });
      curCx = complexity;
      p.onResults(r => { if (PK._cb) PK._cb(r); });
      await p.initialize(); pose = p; return p;
    })();
    const p = await poseP;
    if (curCx !== complexity) { p.setOptions({ modelComplexity: complexity }); curCx = complexity; }
    return p;
  };
  PK.ready = () => !!pose;
  // Ejecuta una detección y devuelve los puntos (o null). Serializado: una sola detección a la vez.
  PK.detect = (img, opts = {}) => {
    const run = async () => {
      const p = await PK.get(opts.complexity ?? 1);
      if (opts.reset) { try { p.reset(); } catch (e) { } }
      if (opts.smooth != null) p.setOptions({ smoothLandmarks: opts.smooth });
      let out = null; PK._cb = r => { out = r.poseLandmarks ? r.poseLandmarks.map(l => ({ x: l.x, y: l.y, z: l.z, v: l.visibility ?? 1 })) : null; };
      await p.send({ image: img });
      PK._cb = null; return out;
    };
    const r = busyChain.then(run, run); busyChain = r.catch(() => { }); return r;
  };


  /* Recorre un vídeo y detecta el esqueleto en los fotogramas muestreados, en dos fases:
     1) captura: el vídeo se reproduce una vez y se guardan fotogramas pequeños comprimidos (rápido, sin saltos);
     2) análisis: la IA procesa esos fotogramas uno a uno.
     En iPhone los saltos (seek) son lentísimos y, si la IA trabaja mientras el vídeo avanza, se pierden fotogramas. */
  // captura mientras el vídeo se reproduce; cada fotograma va a onShot. Si onShot devuelve true (la IA va atrasada),
  // el vídeo se pausa hasta que se llame a ctl.resume(): así no se pierden fotogramas aunque el móvil sea lento.
  const capture = (vid, step, cw, chh, rate, onP, onShot, ctl = {}) => new Promise(async res => {
    const shots = [], c = Object.assign(document.createElement('canvas'), { width: cw, height: chh }), g = c.getContext('2d');
    let last = -1e9, done = false, pend = 0, held = false, lastFrame = performance.now();
    const finish = () => { if (done) return; done = true; vid.pause(); const w = () => pend ? setTimeout(w, 30) : res(shots); w(); };
    const cb = (now, md) => { if (done) return; const t = md.mediaTime; lastFrame = performance.now();
      if (t - last >= step * .9) { last = t; g.drawImage(vid, 0, 0, cw, chh); pend++; const s = { t, b: null }; shots.push(s);
        c.toBlob(b => { pend--; s.b = b; }, 'image/jpeg', .8); onP(t / vid.duration);
        if (onShot && onShot(s) && !(vid.ended || t >= vid.duration - .03)) { held = true; vid.pause(); } }
      if (vid.ended || t >= vid.duration - .03) finish(); else vid.requestVideoFrameCallback(cb); };
    ctl.resume = () => { if (held && !done) { held = false; lastFrame = performance.now(); vid.play().catch(() => { }); } };
    vid.addEventListener('ended', finish, { once: true });
    vid.pause(); vid.currentTime = 0; await new Promise(r => { vid.addEventListener('seeked', r, { once: true }); setTimeout(r, 800); });
    vid.playbackRate = rate; vid.requestVideoFrameCallback(cb);
    vid.play().catch(() => { done = true; res(null); });
    setTimeout(() => { if (!shots.length && !pend) { done = true; vid.pause(); res(null); } }, 3500); // no llegan fotogramas: plan B
    const wd = setInterval(() => { if (done) { clearInterval(wd); return; } if (!held && performance.now() - lastFrame > 6000) { clearInterval(wd); finish(); } }, 1000);
  });
  /* Abre un vídeo de forma fiable en iPhone: el vídeo debe estar VISIBLE y, en iOS, no carga datos hasta que se reproduce.
     Resuelve cuando ya hay imagen; lanza un error claro si el formato no se puede abrir. */
  PK.loadVideo = (vid, url) => new Promise((res, rej) => {
    let ok = false; const done = () => { if (ok) return; ok = true; clearTimeout(to); try { vid.pause(); } catch (e) { } vid.currentTime = 0; res(); };
    const fail = m => { if (ok) return; ok = true; clearTimeout(to); rej(new Error(m)); };
    vid.muted = true; vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.setAttribute('webkit-playsinline', ''); vid.preload = 'auto';
    vid.addEventListener('error', () => fail('No se pudo abrir el vídeo. Si lo grabaste en 4K o HDR, prueba en Ajustes › Cámara › Formatos › «Más compatible».'), { once: true });
    vid.addEventListener('loadedmetadata', () => { const p = vid.play(); if (p && p.catch) p.catch(() => { }); }, { once: true });
    ['loadeddata', 'canplay', 'playing', 'timeupdate'].forEach(ev => vid.addEventListener(ev, () => { if (vid.readyState >= 2 && vid.videoWidth) done(); }, { once: true }));
    if (vid.requestVideoFrameCallback) vid.requestVideoFrameCallback(() => { if (vid.videoWidth) done(); });
    const to = setTimeout(() => { if (vid.videoWidth && vid.duration) done(); else fail('El vídeo no termina de cargar. Ciérralo y vuelve a elegirlo, o grábalo más corto (10–15 s).'); }, 12000);
    vid.src = url; vid.load();
  });

  PK.shotImg = (() => { const cache = new Map(); return async (scan, i) => { const k = scan.shots[i]; if (!k) return null; if (cache.has(k)) return cache.get(k); const p = createImageBitmap(k.b); cache.set(k, p); if (cache.size > 40) { const f = cache.keys().next().value; const old = cache.get(f); cache.delete(f); old.then(b => b.close && b.close()); } return p; }; })();
  PK.detectShot = async (scan, i) => { const s = scan.shots && scan.shots[i]; if (!s) return null; const c = Object.assign(document.createElement('canvas'), { width: scan.cw, height: scan.ch }); const bm = await createImageBitmap(s.b); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); return PK.detect(c, { reset: true, smooth: false }); };
  /* Lee un vídeo y detecta el esqueleto. La IA trabaja A LA VEZ que se reproduce el vídeo (una sola pasada):
     el tiempo total es poco más que lo que dura el vídeo. Devuelve [{t, L, i}] + .shots (fotos JPEG) + .stats */
  PK.scanVideo = async (vid, o = {}) => {
    const fps = o.fps || 10, maxDim = o.maxDim || 480, step = 1 / fps, onP = o.onProgress || (() => { }), onF = o.onFrame || (() => { });
    const dur = vid.duration, W = vid.videoWidth, H = vid.videoHeight, sc = Math.min(1, maxDim / Math.max(W, H));
    const cw = Math.round(W * sc), chh = Math.round(H * sc), cpx = o.complexity ?? 1;
    const t0 = performance.now(), stats = { dur, cap: 0, ia: 0, n: 0, ms: 0 };
    await PK.get(cpx);
    const c = Object.assign(document.createElement('canvas'), { width: cw, height: chh }), g = c.getContext('2d');
    const out = [];
    if (vid.requestVideoFrameCallback && !o.forceSeek) {
      // 1) captura rápida (el vídeo se reproduce acelerado, sin IA)  2) la IA analiza las fotos capturadas
      const all = await capture(vid, step, cw, chh, o.rate || (fps <= 12 ? 2 : 1), p => onP(p * .35, 0, (performance.now() - t0) / 1000));
      stats.cap = (performance.now() - t0) / 1000;
      if (all && all.length >= Math.min(8, dur * fps * .3)) {
        all.forEach((s, j) => s.i = j); let ev = o.every || 1, j = 0, n0 = 0; const t1 = performance.now();
        // si el móvil va lento con la IA, analiza 1 de cada 2 o 3 fotos para no hacer esperar (la precisión apenas cambia)
        for (let x = 0; x < all.length; x += ev) { const s = all[x]; const bm = await createImageBitmap(s.b); g.drawImage(bm, 0, 0, cw, chh); bm.close && bm.close();
          const a = performance.now(); const L = await PK.detect(c, j === 0 ? { reset: true, smooth: true, complexity: cpx } : {}); const dt = performance.now() - a; if (j > 0) { stats.ms += dt; n0++; } stats.n++; j++;
          out.push({ t: s.t, L, i: s.i }); onF(c, L, s.t);
          if (n0 === 6) { const avg = stats.ms / n0; ev = (o.every || 1) * (avg > 700 ? 3 : avg > 400 ? 2 : 1); stats.ev = ev; }
          const per = (performance.now() - t1) / j, left = Math.ceil((all.length - 1 - x) / ev); onP(.35 + .65 * (1 - left / Math.max(1, all.length / ev)), out.length, (performance.now() - t0) / 1000, Math.round(per * left / 1000)); }
        stats.ms = n0 ? stats.ms / n0 : 0;
        out.shots = all; out.cw = cw; out.ch = chh; stats.ia = (performance.now() - t0) / 1000; out.stats = stats; return out;
      }
    }
    // plan B (sin requestVideoFrameCallback): saltos, con pocos fotogramas
    const n = Math.max(2, Math.min(o.maxFrames || 90, Math.floor(dur * fps)));
    const seek = t => new Promise(r => { let d = false; const f = () => { if (d) return; d = true; vid.removeEventListener('seeked', f); r(); }; vid.addEventListener('seeked', f); vid.currentTime = t; setTimeout(f, 600); });
    out.shots = []; out.cw = cw; out.ch = chh;
    for (let i = 0; i < n; i++) { const t = Math.min(dur - .03, i * dur / n); await seek(t); g.drawImage(vid, 0, 0, cw, chh);
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .8)); out.shots.push({ t, b, i });
      const L = await PK.detect(c, i === 0 ? { reset: true, smooth: true, complexity: cpx } : {}); out.push({ t, L, i }); onF(c, L, t); onP((i + 1) / n, out.length, (performance.now() - t0) / 1000); }
    stats.ia = (performance.now() - t0) / 1000; out.stats = stats; return out;
  };

  /* ---------- geometría ---------- */
  const ang3 = (a, b, c) => { const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]], d = Math.hypot(...v1) * Math.hypot(...v2); return d ? Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / d))) * 180 / Math.PI : null; };
  const fromVert = (lo, hi) => Math.atan2(Math.abs(hi[0] - lo[0]), lo[1] - hi[1]) * 180 / Math.PI; // 0° = vertical
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  PK.ang3 = ang3; PK.fromVert = fromVert; PK.mid = mid; PK.dist = dist;

  // Accesos en píxeles (ar = ancho/alto de la imagen para no deformar ángulos)
  PK.pt = (L, i, W, H) => L && L[i] ? [L[i].x * W, L[i].y * H] : null;
  PK.vis = (L, ids) => L ? Math.min(...ids.map(i => L[i] ? (L[i].v ?? 1) : 0)) : 0;

  /* ¿De frente o de lado? anchura de hombros y caderas frente a la altura del tronco */
  PK.viewOf = (L, W, H) => {
    const P = i => PK.pt(L, i, W, H);
    const sw = Math.abs(P(11)[0] - P(12)[0]), hw = Math.abs(P(23)[0] - P(24)[0]);
    const tor = dist(mid(P(11), P(12)), mid(P(23), P(24))) || 1;
    return (sw + hw) / 2 / tor; // >0.32 frente · <0.22 lado
  };

  /* Métricas por fotograma.
     view: 'front' | 'side'. stance: 'R' | 'L' | null (pierna de apoyo en tareas a una pierna).
     Devuelve valores en grados; null si los puntos no son fiables. */
  const VMIN = .5;
  PK.metrics = (L, W, H, view, o = {}) => {
    if (!L) return null;
    const P = i => PK.pt(L, i, W, H), ok = ids => PK.vis(L, ids) >= (o.vmin ?? VMIN);
    const m = { q: 0 };
    const S = mid(P(11), P(12)), Hp = mid(P(23), P(24)), A = mid(P(27), P(28));
    m.leg = (dist(P(24), P(28)) + dist(P(23), P(27))) / 2 || 1; // longitud de pierna (px)
    m.hipY = Hp[1]; m.y = (S[1] + Hp[1]) / 2;
    m.footY = Math.max(...[27, 28, 29, 30, 31, 32].map(i => P(i)[1]));
    m.footYR = Math.max(P(28)[1], P(30)[1], P(32)[1]); m.footYL = Math.max(P(27)[1], P(29)[1], P(31)[1]);
    if (view === 'front') {
      const medial = (side) => { const I = ID[side]; const h = P(I.h), k = P(I.k), a = P(I.a);
        if (!ok([I.h, I.k, I.a])) return null;
        const an = ang3(h, k, a); if (an == null) return null;
        const xl = h[0] + (a[0] - h[0]) * (k[1] - h[1]) / ((a[1] - h[1]) || 1e-6); // x de la línea cadera-tobillo a la altura de la rodilla
        const towardMid = Math.sign(Hp[0] - h[0]) || 1;
        const v = (Math.sign(k[0] - xl) === towardMid ? 1 : -1) * (180 - an); return Math.abs(v) > 45 ? null : v; };
      m.vR = medial('R'); m.vL = medial('L');
      // pelvis: + = cae (baja) el lado izquierdo del sujeto · trunk: + = se inclina hacia la derecha del sujeto
      if (ok([23, 24])) { const r = P(24), l = P(23); m.pel = Math.atan2(l[1] - r[1], Math.abs(l[0] - r[0])) * 180 / Math.PI; } else m.pel = null;
      if (ok([11, 12, 23, 24])) { const dx = S[0] - Hp[0]; const rightIsImgDir = Math.sign(P(24)[0] - P(23)[0]) || -1; m.trunk = fromVert(Hp, S) * (Math.sign(dx) === rightIsImgDir ? 1 : -1); } else m.trunk = null;
      // separación rodillas / tobillos (<1: rodillas más juntas que los tobillos)
      if (ok([25, 26, 27, 28])) { const kd = Math.abs(P(25)[0] - P(26)[0]), ad = Math.abs(P(27)[0] - P(28)[0]); m.kasr = ad > m.leg * .05 ? kd / ad : null; } else m.kasr = null;
      m.q = PK.vis(L, [23, 24, 25, 26, 27, 28]);
    } else {
      const side = o.side || PK.nearSide(L);
      const I = ID[side]; m.side = side; m.I = I;
      const s = P(I.s), h = P(I.h), k = P(I.k), a = P(I.a), he = P(I.he), t = P(I.t);
      const okLeg = ok([I.h, I.k, I.a]), okTr = ok([I.s, I.h]);
      m.knee = okLeg ? 180 - ang3(h, k, a) : null;
      m.hip = okLeg && okTr ? 180 - ang3(s, h, k) : null;
      m.trunk = okTr ? fromVert(h, s) : null;
      m.tib = ok([I.k, I.a]) ? fromVert(a, k) : null;
      m.diff = m.trunk != null && m.tib != null ? m.trunk - m.tib : null;
      const foot = dist(t, he) || 1; m.heel = ok([I.he, I.t]) ? (t[1] - he[1]) / foot : null; // >0 talón por encima de la punta
      m.q = PK.vis(L, [I.s, I.h, I.k, I.a]);
    }
    return m;
  };

  /* Lado más cercano a la cámara (vista lateral): z menor = más cerca */
  PK.nearSide = L => { const z = ids => ids.reduce((s, i) => s + (L[i].z || 0), 0) / ids.length; return z([23, 25, 27]) <= z([24, 26, 28]) ? 'L' : 'R'; };

  /* Pierna de apoyo en tarea a una pierna: la que tiene el pie más bajo (y mayor) la mayor parte del tiempo */
  PK.stanceOf = (frames, W, H) => {
    // La pierna libre suele tener el pie más alto, la pierna (tibia) más acortada en la imagen y el pie tapado (poca visibilidad).
    let r = 0, l = 0;
    const leg = (L, I) => { const h = [L[I.h].x * W, L[I.h].y * H], k = [L[I.k].x * W, L[I.k].y * H], a = [L[I.a].x * W, L[I.a].y * H];
      const foot = Math.max(L[I.a].y, L[I.he].y, L[I.t].y), ratio = dist(k, a) / (dist(h, k) || 1), v = Math.min(L[I.a].v ?? 1, L[I.he].v ?? 1);
      return foot * 6 + Math.min(1.3, ratio) * .8 + v * .6; };
    frames.forEach(f => { if (!f.L) return; const sr = leg(f.L, ID.R), sl = leg(f.L, ID.L); if (sr > sl + .05) r++; else if (sl > sr + .05) l++; });
    return r === l ? null : r > l ? 'R' : 'L';
  };

  /* Corrige los cambios de etiqueta izquierda/derecha entre fotogramas (pasa con poca luz, ropa holgada o figuras sin cara):
     1) orientación mayoritaria de las caderas en todo el vídeo; 2) continuidad de rodillas y pies respecto al fotograma anterior. */
  const PAIRS = [[11, 12], [13, 14], [15, 16], [17, 18], [19, 20], [21, 22], [23, 24], [25, 26], [27, 28], [29, 30], [31, 32], [1, 4], [2, 5], [3, 6], [7, 8], [9, 10]];
  const LEGP = [[25, 26], [27, 28], [29, 30], [31, 32]];
  const swap = (L, pairs) => { for (const [a, b] of pairs) { const t = L[a]; L[a] = L[b]; L[b] = t; } };
  PK.swapLR = L => { swap(L, PAIRS); return L; };
  PK.fixSwaps = (frames, front) => {
    const Ls = frames.map(f => f.L).filter(Boolean); if (!Ls.length) return 0; let n = 0;
    if (front) { let s = 0; Ls.forEach(L => s += Math.sign(L[24].x - L[23].x)); const o = Math.sign(s) || 1;
      Ls.forEach(L => { const d = L[24].x - L[23].x; if (Math.sign(d) !== o && Math.abs(d) > .008) { swap(L, PAIRS); n++; } }); }
    let prev = null;
    for (const L of Ls) { if (prev) { const c = (a, b) => Math.hypot(L[a].x - prev[b].x, L[a].y - prev[b].y);
        let same = 0, cross = 0; for (const [a, b] of LEGP) { same += c(a, a) + c(b, b); cross += c(a, b) + c(b, a); }
        if (cross < same * .55) { swap(L, LEGP); n++; } }
      prev = L; }
    return n;
  };

  /* ---------- suavizado ---------- */
  PK.median3 = a => a.map((v, i) => { const w = [a[i - 1], v, a[i + 1]].filter(x => x != null); if (v == null) return null; w.sort((p, q) => p - q); return w[(w.length - 1) >> 1]; });
  PK.movavg = (a, k = 1) => a.map((v, i) => { if (v == null) return null; let s = 0, c = 0; for (let j = i - k; j <= i + k; j++) if (a[j] != null) { s += a[j]; c++; } return s / c; });
  PK.smooth = a => PK.movavg(PK.median3(a), 1);
  PK.fill = a => { let last = a.find(v => v != null) ?? 0; return a.map(v => v == null ? last : (last = v)); };
  // Filtro One Euro para puntos en directo
  PK.OneEuro = class { constructor(minCut = 1.2, beta = .02, dCut = 1) { this.mc = minCut; this.b = beta; this.dc = dCut; this.x = null; this.dx = 0; this.t = 0; }
    a(cut, dt) { const r = 2 * Math.PI * cut * dt; return r / (r + 1); }
    f(x, t) { if (this.x == null) { this.x = x; this.t = t; return x; } const dt = Math.max(1e-3, (t - this.t) / 1000); this.t = t; const dx = (x - this.x) / dt; this.dx += this.a(this.dc, dt) * (dx - this.dx); const cut = this.mc + this.b * Math.abs(this.dx); this.x += this.a(cut, dt) * (x - this.x); return this.x; } };
  PK.smoother = () => { const fs = []; return (L, t) => { if (!L) return null; return L.map((p, i) => { const f = fs[i] || (fs[i] = [new PK.OneEuro(), new PK.OneEuro()]); return { x: f[0].f(p.x, t), y: f[1].f(p.y, t), z: p.z, v: p.v }; }); }; };

  /* ---------- dibujo ---------- */
  PK.C = { ok: '#3ecf8e', warn: '#f5b84a', bad: '#ff5a5a', gold: '#d8b874', line: 'rgba(255,255,255,.78)', dim: 'rgba(255,255,255,.35)', blue: '#5cc8ff' };
  PK.colV = v => v == null ? PK.C.line : v > 15 ? PK.C.bad : v > 10 ? PK.C.warn : PK.C.ok;
  PK.label = (cx, x, y, txt, col, k, align) => {
    cx.save(); cx.font = `700 ${Math.round(13 * k)}px Inter, system-ui, sans-serif`;
    const w = cx.measureText(txt).width + 12 * k, h = 22 * k;
    if (align === 'r') x -= w;
    x = Math.max(4, Math.min(cx.canvas.width - w - 4, x)); y = Math.max(h + 4, Math.min(cx.canvas.height - 4, y));
    cx.fillStyle = 'rgba(10,11,14,.78)'; cx.beginPath(); (cx.roundRect ? cx.roundRect(x, y - h, w, h, 6 * k) : cx.rect(x, y - h, w, h)); cx.fill();
    cx.fillStyle = col; cx.fillText(txt, x + 6 * k, y - 6.5 * k); cx.restore();
  };
  // Esqueleto completo, con colores por segmento: segCol(a,b) => color | null
  PK.skeleton = (cx, L, W, H, segCol, k = 1) => {
    if (!L) return;
    const p = i => [L[i].x * W, L[i].y * H];
    const SEG = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 29], [29, 31], [27, 31], [28, 30], [30, 32], [28, 32]];
    cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (const [a, b] of SEG) { if ((L[a].v ?? 1) < .3 || (L[b].v ?? 1) < .3) continue; const c = (segCol && segCol(a, b)) || PK.C.line; const w = (a >= 23 && b <= 28 && b !== 24) ? 5 : 3.5;
      cx.strokeStyle = 'rgba(0,0,0,.45)'; cx.lineWidth = (w + 3) * k; cx.beginPath(); cx.moveTo(...p(a)); cx.lineTo(...p(b)); cx.stroke();
      cx.strokeStyle = c; cx.lineWidth = w * k; cx.beginPath(); cx.moveTo(...p(a)); cx.lineTo(...p(b)); cx.stroke(); }
    for (const j of [11, 12, 13, 14, 23, 24, 25, 26, 27, 28]) { if ((L[j].v ?? 1) < .3) continue; cx.fillStyle = '#fff'; cx.strokeStyle = '#0b0c0f'; cx.lineWidth = 2 * k; cx.beginPath(); cx.arc(...p(j), 4.6 * k, 0, 7); cx.fill(); cx.stroke(); }
    cx.restore();
  };
  // Arco de ángulo en una articulación
  PK.arc = (cx, a, b, c, col, k = 1) => {
    const r = 26 * k, a1 = Math.atan2(a[1] - b[1], a[0] - b[0]), a2 = Math.atan2(c[1] - b[1], c[0] - b[0]);
    let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    cx.save(); cx.fillStyle = col + '33'; cx.strokeStyle = col; cx.lineWidth = 2.5 * k; cx.beginPath(); cx.moveTo(b[0], b[1]); cx.arc(b[0], b[1], r, a1, a1 + d, d < 0); cx.closePath(); cx.fill(); cx.stroke(); cx.restore();
  };

  /* Comprobación de encuadre: mensajes útiles cuando la grabación no sirve */
  PK.framing = (L) => {
    if (!L) return 'No veo a nadie: aléjate un poco y que se vea el cuerpo entero.';
    const lowV = [23, 24, 25, 26, 27, 28].filter(i => (L[i].v ?? 1) < .5).length;
    const ys = [0, 11, 12, 27, 28, 31, 32].map(i => L[i].y);
    if (Math.max(L[27].y, L[28].y, L[31].y, L[32].y) > .985) return 'Los pies se salen por abajo: aleja el móvil o bájalo un poco.';
    if (L[0].y < .01) return 'La cabeza se sale por arriba: aleja el móvil.';
    const hgt = Math.max(...ys) - Math.min(...ys);
    if (hgt < .38) return 'La persona sale muy pequeña: acércate (que ocupe más de media pantalla).';
    if (lowV >= 3) return 'No distingo bien las piernas: más luz, ropa ajustada y fondo despejado.';
    return '';
  };

  window.PoseKit = PK;
})();
