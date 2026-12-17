/* Avatar animation engine: articulated 2D mannequin (side, front, back views), props, captions. */
window.AVATAR = (() => {
  const L = { torso: 52, neck: 7, head: 11, uarm: 29, farm: 26, hand: 7, thigh: 44, shin: 42, foot: 15 };
  const R = Math.PI / 180, sn = a => Math.sin(a * R), cs = a => Math.cos(a * R);
  const COL = { bg: '#F4F5F7', ground: '#C9CED4', near: '#2F3B45', far: '#97A1AB', torso: '#3A4651', hl: '#C8321E', prop: '#8C96A0', propD: '#5B6570', band: '#E0A93B', text: '#1E2328', muted: '#5B6570' };
  const SIDE = { t: 0, sp: 0, n: 0, hR: 0, kR: 0, fR: 90, hL: 0, kL: 0, fL: 90, sR: 6, eR: 12, sL: -4, eL: 12, uR: 1, uL: 1, up: 0, ox: 0 };
  const FRONT = { tl: 0, pd: 0, rot: 0, aR: 3, sR: 2, aL: 3, sL: 2, fl: 0, flR: -1, flL: -1, bR: 12, cR: 10, bL: 12, cL: 10, uR: 1, uL: 1, shR: 1, shL: 1, fR: 1, fL: 1, wR: 0, wL: 0, tf: 1, hn: 0, up: 0, ox: 0 };
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
  const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];

  function sideJoints(p) {
    const J = { P: [0, 0] };
    const up = [sn(p.t), -cs(p.t)], fr = [cs(p.t), sn(p.t)];
    J.S = add(J.P, up, L.torso);
    const b = p.sp * 0.3;
    J.C = [J.S[0] / 2 - fr[0] * b, J.S[1] / 2 - fr[1] * b];
    const na = p.t + p.n;
    J.N = add(J.S, [sn(na), -cs(na)], L.neck);
    J.H = add(J.N, [sn(na), -cs(na)], L.head);
    J.F = [cs(na), sn(na)];
    for (const s of ['R', 'L']) {
      const a = p['h' + s], k = p['k' + s], fa = p['f' + s];
      const K = add(J.P, [sn(a), cs(a)], L.thigh), sa = a - k;
      const A = add(K, [sn(sa), cs(sa)], L.shin);
      const dn = [sn(fa - 90), cs(fa - 90)], fd = [sn(fa), cs(fa)];
      J['K' + s] = K; J['A' + s] = A;
      J['He' + s] = add(add(A, dn, 6), fd, -4);
      J['T' + s] = add(add(A, dn, 6), fd, L.foot);
      const al = -p.t + p['s' + s], be = al + p['e' + s];
      const E = add(J.S, [sn(al), cs(al)], L.uarm * p['u' + s]);
      const W = add(E, [sn(be), cs(be)], L.farm);
      J['E' + s] = E; J['W' + s] = W; J['Ha' + s] = add(W, [sn(be), cs(be)], L.hand);
    }
    return J;
  }

  function frontJoints(p) {
    const J = { P: [0, 0] };
    const hd = [cs(p.pd), sn(p.pd)];
    J.HL = add(J.P, hd, -9); J.HR = add(J.P, hd, 9);
    const up = [sn(p.tl), -cs(p.tl)], rt = [cs(p.tl), sn(p.tl)];
    J.S = add(J.P, up, L.torso * p.tf);
    J.SL = add(J.S, rt, -16); J.SR = add(J.S, rt, 16);
    const nh = p.tl + p.hn;
    J.N = add(J.S, [sn(nh), -cs(nh)], L.neck);
    J.H = add(J.N, [sn(nh), -cs(nh)], L.head);
    for (const [s, g] of [['L', -1], ['R', 1]]) {
      const fl = p['fl' + s] >= 0 ? p['fl' + s] : p.fl;
      const a = p['a' + s], sh = p['s' + s];
      const K = add(J['H' + s], [g * sn(a), cs(a)], L.thigh * (1 - 0.62 * fl));
      const A = add(K, [g * sn(sh), cs(sh)], L.shin * (1 - 0.12 * fl) * p['sh' + s]);
      J['K' + s] = K; J['A' + s] = A;
      J['He' + s] = add(A, [0, 1], 6); J['T' + s] = add(A, [g * 7, 6], 1);
      const b = p['b' + s], c = p['c' + s];
      const E = add(J['S' + s], [g * sn(b), cs(b)], L.uarm * p['u' + s]);
      const W = add(E, [g * sn(c), cs(c)], L.farm * p['f' + s]);
      J['E' + s] = E; J['W' + s] = W; J['Ha' + s] = add(W, [g * sn(c), cs(c)], L.hand * Math.max(.4, p['f' + s]));
    }
    if (p.rot) {
      const c = cs(p.rot), s = sn(p.rot);
      for (const k in J) { const [x, y] = J[k]; J[k] = [x * c - y * s, x * s + y * c]; }
    }
    return J;
  }

  const RAD = { P: 10, C: 10, S: 9, H: 11, N: 5, KR: 6, KL: 6, AR: 4, AL: 4, HeR: 2, HeL: 2, TR: 2, TL: 2, ER: 5, EL: 5, WR: 4, WL: 4, HaR: 3, HaL: 3, SR: 6, SL: 6, HR: 8, HL: 8 };

  function resolve(fig) {
    const view = fig.view || 'side';
    const base = view === 'side' ? SIDE : FRONT;
    const fn = view === 'side' ? sideJoints : frontJoints;
    let cur = { ...base, ...(fig.base || {}) };
    const kfs = fig.kfs.map(k => { cur = { ...cur, ...k }; return cur; });
    const low = fig.low;
    const place = (pp, axj, ax) => {
      const J = fn(pp);
      let m = -1e9;
      for (const k of (low || Object.keys(J))) { if (!J[k] || k === 'C' || k === 'F') continue; m = Math.max(m, J[k][1] + (RAD[k] || 3)); }
      const tx = ax - J[axj][0], ty = -(pp.up || 0) - m;
      return { J, tx, ty };
    };
    const tgt = [];
    kfs.forEach((k, i) => {
      const axj = k.ax || fig.ax || 'P';
      if (i === 0) { tgt.push((fig.x || 0) + (k.ox || 0)); return; }
      const prev = kfs[i - 1], pj = prev.ax || fig.ax || 'P';
      const pl = place(prev, pj, tgt[i - 1]);
      const start = pl.J[axj][0] + pl.tx;
      tgt.push(start + ((k.ox || 0) - (prev.ox || 0)));
    });
    const dur = kfs.reduce((s, k) => s + (k.d ?? 900) + (k.h ?? 400), 0);
    return { fig, view, kfs, tgt, dur, place, fn };
  }


  // ritmo de lectura: si un texto dura poco en pantalla, la animación va más lenta mientras se muestra
  const READ = c => c ? 1800 + 70 * c.length : 0;
  function paceFor(capAt, t0, cap) { if (!cap) return 1; let L = 0; while (L < 30000 && capAt(t0 + L) === cap) L += 100; const need = READ(cap); return L >= need ? 1 : Math.max(.15, L / need); }
  function poseAt(R0, ms) {
    const { kfs, tgt, dur, fig } = R0;
    let t = ms % dur;
    for (let i = 0; i < kfs.length; i++) {
      const k = kfs[i], d = k.d ?? 900, h = k.h ?? 400;
      if (t < d + h) {
        const prev = i === 0 ? kfs[0] : kfs[i - 1];
        const u = t < d ? ease(t / d) : 1;
        const pp = {};
        for (const key in k) { const a = prev[key], b = k[key]; pp[key] = (typeof a === 'number' && typeof b === 'number') ? lerp(a, b, u) : b; }
        const axj = k.ax || fig.ax || 'P';
        let startX = tgt[i];
        if (i > 0) { const pj = prev.ax || fig.ax || 'P'; const pl = R0.place(prev, pj, tgt[i - 1]); startX = pl.J[axj][0] + pl.tx; }
        const ax = lerp(startX, tgt[i], u);
        const pl = R0.place(pp, axj, ax);
        const J = {}; const face = fig.face || 1, ox = ax;
        for (const key in pl.J) {
          const x = pl.J[key][0] + pl.tx;
          J[key] = [face === 1 ? x : 2 * ox - x, pl.J[key][1] + pl.ty];
        }
        if (J.F) J.F = [J.F[0] * face, J.F[1]];
        return { J, p: pp, i, cap: k.c, view: R0.view, face };
      }
      t -= d + h;
    }
  }

  /* drawing */
  function seg(ctx, a, b, w, col) { if (!a || !b) return; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  function dot(ctx, p, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); }
  function arrow(ctx, p, dx, dy, col) {
    const len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    const s = [p[0] - dx, p[1] - dy];
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(p[0] - ux * 7, p[1] - uy * 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] - ux * 9 - uy * 5, p[1] - uy * 9 + ux * 5); ctx.lineTo(p[0] - ux * 9 + uy * 5, p[1] - uy * 9 - ux * 5); ctx.closePath(); ctx.fill();
  }

  function drawFig(ctx, st, fig) {
    const J = st.J, hl = new Set(st.p.hl || fig.hl || []), col = (name, c) => hl.has(name) ? COL.hl : c;
    const W = { thigh: 13, shin: 10.5, foot: 6, uarm: 9.5, farm: 8, hand: 6.5 };
    const leg = (s, c) => { seg(ctx, J.P && st.view === 'side' ? J.P : J['H' + s], J['K' + s], W.thigh, col('thigh' + s, c)); seg(ctx, J['K' + s], J['A' + s], W.shin, col('shin' + s, c)); seg(ctx, J['He' + s], J['T' + s], W.foot, col('foot' + s, c)); };
    const arm = (s, c, sh) => { seg(ctx, sh, J['E' + s], W.uarm, col('uarm' + s, c)); seg(ctx, J['E' + s], J['W' + s], W.farm, col('farm' + s, c)); seg(ctx, J['W' + s], J['Ha' + s], W.hand, col('farm' + s, c)); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const hide = new Set(fig.hide || []);
    if (st.view === 'side') {
      const nearS = st.face === 1 ? 'R' : 'R', farS = 'L';
      if (!hide.has('armL')) arm(farS, COL.far, J.S);
      if (!hide.has('legL')) leg(farS, COL.far);
      ctx.strokeStyle = col('torso', COL.torso); ctx.lineWidth = 21; ctx.beginPath(); ctx.moveTo(J.P[0], J.P[1]);
      const cx = 2 * J.C[0] - (J.P[0] + J.S[0]) / 2, cy = 2 * J.C[1] - (J.P[1] + J.S[1]) / 2;
      ctx.quadraticCurveTo(cx, cy, J.S[0], J.S[1]); ctx.stroke();
      dot(ctx, J.P, 10.5, col('torso', COL.torso));
      seg(ctx, J.S, J.N, 7, COL.near);
      dot(ctx, J.H, 11, col('head', COL.near));
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(J.H[0] + J.F[0] * 6, J.H[1] + J.F[1] * 6 - 2, 2.2, 0, 7); ctx.fill();
      if (!hide.has('legR')) leg(nearS, COL.near);
      if (!hide.has('armR')) arm(nearS, COL.near, J.S);
    } else {
      const back = st.view === 'back';
      for (const s of ['L', 'R']) if (!hide.has('leg' + s)) leg(s, COL.near);
      if (!hide.has('torso')) {
        ctx.fillStyle = col('torso', COL.torso); ctx.strokeStyle = col('torso', COL.torso); ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(J.SL[0], J.SL[1]); ctx.lineTo(J.SR[0], J.SR[1]); ctx.lineTo(J.HR[0], J.HR[1]); ctx.lineTo(J.HL[0], J.HL[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      if (back && fig.scap) {
        for (const [s, g] of [['L', -1], ['R', 1]]) {
          const b = st.p['b' + s] || 0, rotA = Math.min(60, b / 3) * g, wing = st.p['w' + s] || 0;
          const base = J['S' + s], cx = base[0] - g * 8, cy = base[1] + 6;
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(rotA * R);
          ctx.fillStyle = wing > 0.2 ? COL.hl : '#55636F'; ctx.globalAlpha = .9;
          ctx.beginPath(); ctx.moveTo(-g * 1, 0); ctx.lineTo(g * 9 + g * wing * 4, 1); ctx.lineTo(-g * 1 - g * wing * 3, 20 + wing * 2); ctx.closePath(); ctx.fill();
          ctx.restore(); ctx.globalAlpha = 1;
        }
      }
      seg(ctx, J.S, J.N, 7, COL.near);
      dot(ctx, J.H, 11, col('head', COL.near));
      for (const s of ['L', 'R']) if (!hide.has('arm' + s)) arm(s, COL.near, J['S' + s]);
    }
  }

  function drawProps(ctx, props, sts, layer) {
    for (const pr of props || []) {
      if ((pr.layer || 'back') !== layer) continue;
      const st = sts[pr.f || 0]; const J = st ? st.J : {};
      const pt = v => typeof v === 'string' ? J[v] : v;
      if (pr.when && st && !pr.when.includes(st.i)) continue;
      ctx.lineCap = 'round';
      switch (pr.k) {
        case 'wall': ctx.fillStyle = '#DDE1E5'; ctx.fillRect(pr.x, -(pr.h || 190), pr.w || 10, pr.h || 190); ctx.fillStyle = COL.prop; ctx.fillRect(pr.side === 'r' ? pr.x + (pr.w || 10) - 2 : pr.x, -(pr.h || 190), 2, pr.h || 190); break;
        case 'box': ctx.fillStyle = pr.c || '#B9C0C7'; ctx.fillRect(pr.x, (pr.y || 0) - pr.h, pr.w, pr.h); ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(pr.x, (pr.y || 0) - pr.h, pr.w, 3); break;
        case 'bench': ctx.fillStyle = '#B9C0C7'; ctx.fillRect(pr.x, -pr.h, pr.w, 7); ctx.fillStyle = COL.prop; ctx.fillRect(pr.x + 6, -pr.h + 7, 5, pr.h - 7); ctx.fillRect(pr.x + pr.w - 11, -pr.h + 7, 5, pr.h - 7); break;
        case 'mat': ctx.fillStyle = pr.c || '#D3D8DD'; ctx.fillRect(pr.x, -3, pr.w, 3); break;
        case 'tape': ctx.fillStyle = COL.band; ctx.fillRect(pr.x1, -1.5, pr.x2 - pr.x1, 3); for (let x = pr.x1; x <= pr.x2; x += 6) { ctx.fillStyle = '#7a5a12'; ctx.fillRect(x, -1.5, 0.8, 3); } break;
        case 'stick': { const a = pt(pr.a), b = pt(pr.b); if (!a || !b) break; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 3) { dot(ctx, a, 4.5, COL.propD); break; } const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, e = pr.ext ?? 14; seg(ctx, [a[0] - ux * e, a[1] - uy * e], [b[0] + ux * e, b[1] + uy * e], 4, COL.propD); break; }
        case 'endon': { const a = pt(pr.a); if (a) { dot(ctx, a, pr.r || 5, COL.propD); if (pr.plates) { ctx.fillStyle = COL.propD; ctx.fillRect(a[0] - 2.5, a[1] - 16, 5, 32); } } break; }
        case 'backstick': { const P = J.P, S = J.S, H = J.H; const dx = S[0] - P[0], dy = S[1] - P[1], d = Math.hypot(dx, dy); const ux = dx / d, uy = dy / d, bx = uy * (pr.f || 1), by = -ux * (pr.f || 1); const off = 12; seg(ctx, [P[0] - ux * 18 - bx * off, P[1] - uy * 18 - by * off], [H[0] + ux * 16 - bx * off, H[1] + uy * 16 - by * off], 4, COL.propD); break; }
        case 'band': { const a = pt(pr.a), b = pt(pr.b); if (!a || !b) break; ctx.setLineDash(pr.dash ? [5, 4] : []); seg(ctx, a, b, pr.w || 4, COL.band); ctx.setLineDash([]); break; }
        case 'kb': { const a = pt(pr.a); if (!a) break; const y = a[1] + (pr.dy ?? 9); ctx.strokeStyle = COL.propD; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(a[0], y - 2, 5, Math.PI, 0); ctx.stroke(); dot(ctx, [a[0], y + 6], 8, COL.propD); break; }
        case 'db': { const a = pt(pr.a); if (!a) break; seg(ctx, [a[0] - 6, a[1]], [a[0] + 6, a[1]], 3, COL.propD); dot(ctx, [a[0] - 7, a[1]], 4, COL.propD); dot(ctx, [a[0] + 7, a[1]], 4, COL.propD); break; }
        case 'ball': { const a = pt(pr.a), b = pr.b ? pt(pr.b) : null; const c = b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (pr.dy || 0)] : [a[0], a[1] + (pr.dy || 0)]; dot(ctx, c, pr.r || 10, '#A44A3F'); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(c[0], c[1], (pr.r || 10) * .6, 3.6, 5.2); ctx.stroke(); break; }
        case 'roller': dot(ctx, [pr.x, -(pr.r || 8)], pr.r || 8, '#8FA7B5'); break;
        case 'stool': ctx.fillStyle = '#B9C0C7'; ctx.fillRect(pr.x, -pr.h, pr.w, 6); ctx.fillStyle = COL.prop; ctx.fillRect(pr.x + 3, -pr.h + 6, 4, pr.h - 6); ctx.fillRect(pr.x + pr.w - 7, -pr.h + 6, 4, pr.h - 6); break;
        case 'arrow': { const a = pt(pr.a); if (a) arrow(ctx, [a[0] + (pr.ox || 0), a[1] + (pr.oy || 0)], pr.dx, pr.dy, pr.c || COL.hl); break; }
        case 'ring': { const a = pt(pr.a); if (a) { ctx.strokeStyle = COL.hl; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(a[0], a[1], pr.r || 12, 0, 7); ctx.stroke(); } break; }
        case 'hand': { const a = pt(pr.a); if (a) { ctx.fillStyle = '#E8B48F'; ctx.strokeStyle = '#9C6B4A'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(a[0] + (pr.ox || 0), a[1] + (pr.oy || 0), 8, 5, (pr.rot || 0) * R, 0, 7); ctx.fill(); ctx.stroke(); } break; }
        case 'text': { ctx.fillStyle = pr.c || COL.muted; ctx.font = `700 ${pr.s || 13}px Barlow, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(pr.t, pr.x, pr.y); break; }
        case 'line': seg(ctx, pr.a, pr.b, pr.w || 2, pr.c || COL.prop); break;
      }
    }
  }

  /* player */
  const players = new Set(); let rafId = 0, last = 0;
  function tick(now) {
    const dt = last ? Math.min(100, now - last) : 16; last = now;
    let any = false;
    for (const p of players) if (p.playing && p.visible) { p.time += dt * p.speed * (p.pace || 1); p.render(); any = true; }
    rafId = any ? requestAnimationFrame(tick) : 0; if (!any) last = 0;
  }
  const wake = () => { if (!rafId) { last = 0; rafId = requestAnimationFrame(tick); } };

  class Player {
    constructor(canvas, capEl, scene) {
      this.cv = canvas; this.cx = canvas.getContext('2d'); this.cap = capEl; this.time = 0; this.speed = 1; this.playing = true; this.visible = true;
      this.setScene(scene); players.add(this);
      if ('IntersectionObserver' in window) { this.io = new IntersectionObserver(es => { this.visible = es[0].isIntersecting; if (this.visible) wake(); }); this.io.observe(canvas); }
      wake();
    }
    setScene(sc) {
      this.sc = sc; this.time = 0;
      this.figs = sc.custom ? null : sc.figs.map(resolve);
      if (sc.custom) { let cur = {}; this.ck = sc.kfs.map(k => (cur = { ...cur, ...k })); this.cdur = this.ck.reduce((s, k) => s + (k.d ?? 900) + (k.h ?? 400), 0); }
      this.lastCap = null; this.render(); wake();
    }
    customAt(ms) {
      let t = ms % this.cdur;
      for (let i = 0; i < this.ck.length; i++) { const k = this.ck[i], d = k.d ?? 900, h = k.h ?? 400; if (t < d + h) { const prev = i === 0 ? this.ck[0] : this.ck[i - 1]; const u = t < d ? ease(t / d) : 1; const v = {}; for (const key in k) v[key] = typeof k[key] === 'number' && typeof prev[key] === 'number' ? lerp(prev[key], k[key], u) : k[key]; return { v, i, cap: k.c }; } t -= d + h; }
    }
    render() {
      const cv = this.cv, ctx = this.cx, dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = cv.clientWidth || 320, h = cv.clientHeight || 200;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = COL.bg; ctx.fillRect(0, 0, cv.width, cv.height);
      const vb = this.sc.vb || [-150, -205, 300, 225];
      const k = Math.min(cv.width / vb[2], cv.height / vb[3]);
      const ox = (cv.width - vb[2] * k) / 2 - vb[0] * k, oy = (cv.height - vb[3] * k) / 2 - vb[1] * k;
      ctx.setTransform(k, 0, 0, k, ox, oy);
      ctx.fillStyle = '#E4E7EA'; ctx.fillRect(vb[0] - 400, 0, vb[2] + 800, 400);
      seg(ctx, [vb[0] - 400, 0], [vb[0] + vb[2] + 400, 0], 1.5, COL.ground);
      let cap;
      if (this.sc.custom) {
        const r = this.customAt(this.time); cap = r.cap; this.sc.draw(ctx, r.v, { seg, dot, arrow, COL, i: r.i });
      } else {
        const sts = this.figs.map(f => poseAt(f, this.time));
        cap = sts[0].cap;
        drawProps(ctx, this.sc.props, sts, 'back');
        sts.forEach((st, i) => { const f = this.figs[i].fig; ctx.fillStyle = 'rgba(30,35,40,.10)'; ctx.beginPath(); ctx.ellipse(st.J.P[0], 0, 34, 4, 0, 0, 7); ctx.fill(); drawFig(ctx, st, f); });
        drawProps(ctx, this.sc.props, sts, 'front');
        (this.sc.figs || []).forEach((f, i) => { if (f.label) { const good = f.good !== false; ctx.font = '700 15px Barlow, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = good ? '#1F7A4D' : COL.hl; ctx.fillText(f.label, f.lx ?? f.x ?? 0, vb[1] + 18); } });
      }
      if (cap !== this.lastCap) { if (this.cap) this.cap.textContent = cap || ''; this.lastCap = cap; this.pace = paceFor(t => this.sc.custom ? this.customAt(t).cap : poseAt(this.figs[0], t).cap, this.time, cap); }
    }
    toggle() { this.playing = !this.playing; if (this.playing) wake(); return this.playing; }
    destroy() { players.delete(this); if (this.io) this.io.disconnect(); }
  }
  return { Player, COL };
})();
