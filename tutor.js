/* Vídeos tutoriales de las mediciones: animación en canvas + subtítulos + voz (sin archivos de vídeo, funciona sin conexión) */
(() => {
  const GOLD = '#b8914f', CLAY = '#dcd8cf', BG = '#121418', INK = '#f3efe6', MUT = '#8d8a83', OK = '#3fbf7f', AMB = '#e5a937', BAD = '#e0564f', AI = '#5fd3c6';
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const seg = (p, a, b) => ease((p - a) / (b - a)); // 0→1 entre a y b
  const wave = (t, per) => (1 - Math.cos(2 * Math.PI * t / per)) / 2; // 0→1→0
  const lerp = (a, b, k) => a + (b - a) * k;

  /* ---------- dibujo básico ---------- */
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const txt = (g, s, x, y, o = {}) => { g.save(); g.font = `${o.w || 600} ${o.s || 14}px ${o.f || 'Inter, system-ui, sans-serif'}`; g.fillStyle = o.c || INK; g.textAlign = o.a || 'center'; g.textBaseline = 'middle'; g.globalAlpha *= o.al ?? 1; g.fillText(s, x, y); g.restore(); };
  const line = (g, a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const dot = (g, p, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); };
  const arrow = (g, a, b, c = GOLD, w = 2.5, dash) => { g.save(); if (dash) g.setLineDash(dash); line(g, a, b, c, w); g.setLineDash([]); const an = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 10; g.fillStyle = c; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - L * Math.cos(an - .45), b[1] - L * Math.sin(an - .45)); g.lineTo(b[0] - L * Math.cos(an + .45), b[1] - L * Math.sin(an + .45)); g.fill(); g.restore(); };
  const ground = (g, y, x0 = 20, x1 = 340) => { g.save(); g.strokeStyle = 'rgba(184,145,79,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.restore(); };
  const angArc = (g, c, a1, a2, r, col, label) => { g.save(); g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); let s = a1, e = a2; if (e < s) [s, e] = [e, s]; if (e - s > Math.PI) [s, e] = [e, s + 2 * Math.PI]; g.arc(c[0], c[1], r, s, e); g.stroke(); g.restore(); if (label) { const m = (s + e) / 2; txt(g, label, c[0] + Math.cos(m) * (r + 22), c[1] + Math.sin(m) * (r + 22), { s: 16, w: 700, c: col }); } };
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const deg3 = (a, b, c) => { const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]]; return Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2))))) * 180 / Math.PI; };

  /* ---------- muñeco (estilo del maniquí de la app) ---------- */
  const P = (cx, gy, H) => ([x, y]) => [cx + x * H, gy - y * H];
  // de frente: d = profundidad 0–1, v = valgo 0–1, one = 'R' apoyo a una pierna, arms: 'down'|'front'|'hips'|'up'
  function frontPose(d = 0, v = 0, o = {}) {
    const hy = .52 - .2 * d, ky = .27 - .025 * d, kx = .085 + .045 * d - v * .07 * d, lift = o.lift || 0;
    const J = { aR: [-.08, 0], aL: [.08, 0], kR: [-kx, ky], kL: [kx, ky], hR: [-.075, hy], hL: [.075, hy], sR: [-.12, hy + .29], sL: [.12, hy + .29], head: [0, hy + .4] };
    if (o.one) { J.aL = [.1, .2 + .05 * d]; J.kL = [.13, .33 + .02 * d - .1 * d]; J.kR = [-.085 - .04 * d + v * .1 * d, ky]; J.hL[1] -= v * .03 * d; J.sL[1] -= v * .03 * d; }
    const arm = o.arms || 'down';
    for (const s of ['R', 'L']) { const sg = s === 'R' ? -1 : 1, sh = J['s' + s];
      if (arm === 'down') { J['e' + s] = [sh[0] + sg * .02, sh[1] - .15]; J['w' + s] = [sh[0] + sg * .03, sh[1] - .3]; }
      if (arm === 'front') { J['e' + s] = [sh[0] - sg * .01, sh[1] - .04]; J['w' + s] = [sh[0] - sg * .02, sh[1] - .08]; }
      if (arm === 'hips') { J['e' + s] = [sh[0] + sg * .09, sh[1] - .13]; J['w' + s] = [J['h' + s][0] + sg * .02, J['h' + s][1] + .02]; }
      if (arm === 'up') { J['e' + s] = [sh[0] + sg * .03, sh[1] + .15]; J['w' + s] = [sh[0] + sg * .05, sh[1] + .3]; } }
    if (lift) for (const k in J) J[k] = [J[k][0], J[k][1] + lift];
    return J;
  }
  // de lado (mira a la derecha): d = profundidad, lean = tronco extra
  function sidePose(d = 0, o = {}) {
    const a = (o.shank ?? 32) * d * Math.PI / 180, b = 100 * d * Math.PI / 180, c = ((o.trunk ?? 38) * d + (o.lean || 0)) * Math.PI / 180;
    const A = [0, 0], K = [A[0] + .25 * Math.sin(a), A[1] + .25 * Math.cos(a)], Hh = [K[0] - .26 * Math.sin(b), K[1] + .26 * Math.cos(b)];
    const S = [Hh[0] + .3 * Math.sin(c), Hh[1] + .3 * Math.cos(c)], head = [S[0] + .09 * Math.sin(c) + .01, S[1] + .1 * Math.cos(c)];
    const arm = o.arms || 'front'; let E, W;
    if (arm === 'front') { E = [S[0] + .14, S[1] - .02]; W = [S[0] + .28, S[1] - .03]; } else if (arm === 'up') { E = [S[0] + .04, S[1] + .15]; W = [S[0] + .07, S[1] + .3]; } else { E = [S[0] + .01, S[1] - .15]; W = [S[0] + .04, S[1] - .29]; }
    const lift = o.lift || 0, J = { aR: A, kR: K, hR: Hh, sR: S, eR: E, wR: W, head, toe: [.09, 0], heel: [-.03, 0] };
    if (o.heel) { J.heel = [-.03, .04 * o.heel]; }
    if (lift) for (const k in J) J[k] = [J[k][0], J[k][1] + lift];
    return J;
  }
  function figure(g, J, cx, gy, H, o = {}) {
    const p = P(cx, gy, H), w = H * .05, col = o.c || CLAY, jc = o.jc || GOLD;
    g.save(); g.globalAlpha *= o.al ?? 1;
    const L = (a, b, c2 = col) => J[a] && J[b] && line(g, p(J[a]), p(J[b]), c2, w);
    const back = o.side ? [] : ['L'];
    // tronco (relleno)
    if (!o.side) { g.fillStyle = col; g.beginPath(); [J.sR, J.sL, J.hL, J.hR].map(p).forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); line(g, p(J.sR), p(J.sL), col, w); line(g, p(J.hR), p(J.hL), col, w); }
    else line(g, p(J.hR), p(J.sR), col, w * 1.5);
    for (const s of o.side ? ['R'] : ['R', 'L']) { L('h' + s, 'k' + s); L('k' + s, 'a' + s); L('s' + s, 'e' + s); L('e' + s, 'w' + s); }
    if (o.side) { line(g, p(J.heel), p(J.toe), col, w * .9); } else { for (const s of ['R', 'L']) { const a = p(J['a' + s]); line(g, a, [a[0] + (s === 'R' ? -1 : 1) * H * .03, a[1] + H * .005], col, w * .9); } }
    const hd = p(J.head); g.fillStyle = col; g.beginPath(); g.arc(hd[0], hd[1], H * .065, 0, 7); g.fill();
    if (!o.nojoints) for (const k of ['k', 'h', 'a', 'e']) for (const s of o.side ? ['R'] : ['R', 'L']) J[k + s] && dot(g, p(J[k + s]), w * .45, jc);
    g.restore(); return p;
  }
  // esqueleto de la IA (líneas finas)
  function skel(g, J, cx, gy, H, col = AI, side) {
    const p = P(cx, gy, H), pairs = side ? [['sR', 'hR'], ['hR', 'kR'], ['kR', 'aR'], ['sR', 'eR'], ['eR', 'wR'], ['heel', 'toe']] : [['sR', 'sL'], ['hR', 'hL'], ['sR', 'hR'], ['sL', 'hL'], ['hR', 'kR'], ['kR', 'aR'], ['hL', 'kL'], ['kL', 'aL'], ['sR', 'eR'], ['eR', 'wR'], ['sL', 'eL'], ['eL', 'wL']];
    for (const [a, b] of pairs) J[a] && J[b] && line(g, p(J[a]), p(J[b]), col, 2.2);
    for (const k in J) if (k !== 'head') dot(g, p(J[k]), 3.2, '#fff');
    return p;
  }
  /* ---------- móvil, trípode, dedo y botones ---------- */
  function phone(g, x, y, w, h, scr, o = {}) {
    g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 18; rr(g, x, y, w, h, w * .14); g.fillStyle = '#05060a'; g.fill(); g.shadowBlur = 0;
    g.strokeStyle = '#3a3d45'; g.lineWidth = 2; g.stroke();
    const m = w * .045; rr(g, x + m, y + m, w - 2 * m, h - 2 * m, w * .1); g.fillStyle = o.bg || '#191c22'; g.fill(); g.save(); g.clip();
    scr && scr(x + m, y + m, w - 2 * m, h - 2 * m); g.restore();
    rr(g, x + w * .36, y + m + 3, w * .28, w * .055, w * .03); g.fillStyle = '#05060a'; g.fill(); g.restore();
  }
  function tripod(g, x, gy, h, ph = 1) { // ph: tamaño del móvil
    g.save(); g.strokeStyle = '#6d6a64'; g.lineWidth = 3; g.lineCap = 'round';
    const top = gy - h; [[-22, 0], [22, 0], [0, 8]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(x, top + 4); g.lineTo(x + dx, gy + dy - 4); g.stroke(); });
    g.restore(); phone(g, x - 12 * ph, top - 44 * ph, 24 * ph, 46 * ph, (sx, sy, sw, sh) => { g.fillStyle = '#2a2e36'; g.fillRect(sx, sy, sw, sh); dot(g, [sx + sw / 2, sy + sh / 2], 3 * ph, '#e0564f'); });
  }
  function finger(g, x, y, press = 0, al = 1) {
    if (al <= 0) return; g.save(); g.globalAlpha = al;
    if (press > 0) { g.strokeStyle = `rgba(184,145,79,${.8 * (1 - press)})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 8 + 26 * press, 0, 7); g.stroke(); }
    const s = 1 - .12 * Math.sin(Math.PI * Math.min(1, press * 2));
    g.translate(x, y); g.scale(s, s); g.fillStyle = '#f0d9b5'; g.strokeStyle = '#7a6142'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-7, 2); g.lineTo(-7, 34); g.quadraticCurveTo(-8, 52, 4, 58); g.lineTo(22, 58); g.quadraticCurveTo(30, 44, 26, 26); g.lineTo(24, 18); g.quadraticCurveTo(20, 14, 16, 18); g.lineTo(16, 14); g.quadraticCurveTo(12, 9, 7, 14); g.lineTo(7, 2); g.quadraticCurveTo(0, -8, -7, 2); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  function btn(g, x, y, w, h, s, o = {}) {
    rr(g, x, y, w, h, Math.min(12, h / 2)); g.fillStyle = o.gold ? GOLD : o.on ? 'rgba(184,145,79,.22)' : '#262a32'; g.fill();
    if (o.on || o.gold) { g.strokeStyle = GOLD; g.lineWidth = 1.5; g.stroke(); }
    txt(g, s, x + w / 2, y + h / 2 - (o.sub ? 6 : 0), { s: o.fs || 12, w: 700, c: o.gold ? '#121418' : INK });
    if (o.sub) txt(g, o.sub, x + w / 2, y + h / 2 + 9, { s: 9.5, w: 500, c: o.gold ? '#121418' : MUT });
  }
  const bar = (g, x, y, w, k, c = GOLD) => { rr(g, x, y, w, 6, 3); g.fillStyle = '#2b2f37'; g.fill(); rr(g, x, y, Math.max(6, w * k), 6, 3); g.fillStyle = c; g.fill(); };
  const title = (g, s, y = 40) => txt(g, s, 180, y, { s: 19, w: 800, f: 'Montserrat, sans-serif', c: INK });
  const chip = (g, s, x, y, c = GOLD) => { g.save(); g.font = '700 12px Inter, sans-serif'; const w = g.measureText(s).width + 18; rr(g, x - w / 2, y - 12, w, 24, 12); g.fillStyle = c; g.fill(); g.restore(); txt(g, s, x, y, { s: 12, w: 700, c: '#121418' }); };

  /* ---------- escenas reutilizables ---------- */
  // menú del móvil con botones; tap = índice del botón que se toca
  const menuScene = (head, items, tap, o = {}) => (g, t, p) => {
    title(g, head, 44);
    phone(g, 70, 74, 220, 420, (x, y, w, h) => {
      txt(g, o.screenTitle || 'JR Educación', x + w / 2, y + 34, { s: 11, w: 600, c: MUT });
      const cols = o.cols || 2, bw = (w - 24 - (cols - 1) * 8) / cols, bh = o.bh || 52;
      items.forEach((it, i) => { const c = i % cols, r = Math.floor(i / cols), bx = x + 12 + c * (bw + 8), by = y + 56 + r * (bh + 8);
        const on = i === tap && p > .45; btn(g, bx, by, bw, bh, it[0], { sub: it[1], on, fs: 11.5 }); it.box = [bx + bw / 2, by + bh / 2]; });
      if (o.extra) o.extra(g, x, y, w, h, p, t);
    });
    const b = items[tap] && items[tap].box; if (b) { const fx = lerp(330, b[0], seg(p, .1, .4)), fy = lerp(560, b[1], seg(p, .1, .4)); finger(g, fx, fy, p > .4 && p < .7 ? (p - .4) / .3 : 0, p < .85 ? 1 : 1 - (p - .85) / .15); }
  };
  // colocar el móvil: de frente o de lado, con distancia
  const setupScene = (view, dist = '3 m', o = {}) => (g, t, p) => {
    const gy = 470; ground(g, gy); title(g, o.head || 'Coloca el móvil', 44);
    const tx = 60, h = o.low ? 30 : view === 'side' ? 120 : 90; tripod(g, tx, gy, h, 1);
    const cx = 250, d = o.anim ? wave(t, 2.6) * .85 : 0, J = view === 'side' ? sidePose(d) : frontPose(d, 0, { arms: o.arms || 'front' });
    figure(g, J, cx, gy, 250, { side: view === 'side' });
    g.save(); g.setLineDash([5, 6]); g.strokeStyle = 'rgba(184,145,79,.55)'; g.lineWidth = 1.5; const cy = gy - h - 22;
    g.beginPath(); g.moveTo(tx + 12, cy); g.lineTo(cx + 70, 160); g.moveTo(tx + 12, cy); g.lineTo(cx + 70, gy + 6); g.stroke(); g.restore();
    arrow(g, [tx + 20, gy + 26], [cx - 20, gy + 26], GOLD, 2); arrow(g, [cx - 20, gy + 26], [tx + 20, gy + 26], GOLD, 2); chip(g, dist, (tx + cx) / 2, gy + 26);
    txt(g, view === 'side' ? 'De lado (de perfil)' : 'De frente', cx, 128, { s: 13, w: 700, c: GOLD });
    if (o.note) txt(g, o.note, 180, 560, { s: 13, w: 600, c: MUT });
  };
  // botón dorado que se pulsa en el móvil y luego la persona se mueve
  const recordScene = (label, o = {}) => (g, t, p) => {
    title(g, o.head || 'Graba', 44);
    phone(g, 90, 80, 180, 360, (x, y, w, h) => {
      const gy = y + h - 70, d = p > .5 ? wave(t, 2.2) * .85 : 0, J = o.side ? sidePose(d) : o.jump ? frontPose(0, 0, { arms: 'hips' }) : frontPose(d, o.v || 0, { arms: 'front', one: o.one });
      figure(g, J, x + w / 2, gy, 150, { side: o.side });
      if (p > .45) { dot(g, [x + 18, y + 26], 5, p % .2 < .1 ? BAD : '#6b2a27'); txt(g, 'REC', x + 40, y + 26, { s: 10, w: 700, c: BAD }); }
      btn(g, x + 14, y + h - 52, w - 28, 38, '● ' + label, { gold: 1, fs: 11.5 });
    });
    const bx = 180, by = 80 + 360 - 52 + 19 + 8; finger(g, lerp(320, bx + 30, seg(p, .05, .3)), lerp(580, by, seg(p, .05, .3)), p > .3 && p < .5 ? (p - .3) / .2 : 0, p < .55 ? 1 : 1 - (p - .55) / .1);
  };

  /* ---------- guiones de cada herramienta ---------- */
  const TUT = {};
  TUT.video = { n: 'Análisis de vídeo', s: [
    { cap: 'Elige la prueba que vas a grabar: sentadilla, sentadilla a una pierna, aterrizaje o libre.', d: 6, f: menuScene('1 · Elige la prueba', [['Sentadilla', '2 piernas'], ['A 1 pierna', 'valgo y pelvis'], ['Aterrizaje', 'saltos'], ['Libre', 'cualquiera']], 0) },
    { cap: 'Apoya el móvil quieto, en vertical, a unos 3 metros y a la altura de la rodilla. Que se vea el cuerpo entero, de la cabeza a los pies.', d: 8, f: setupScene('front', '3 m', { head: '2 · Coloca el móvil', note: 'Cuerpo entero dentro · buena luz' }) },
    { cap: 'Pulsa «Grabar o elegir vídeo» y haz 5 repeticiones lentas. También puedes elegir un vídeo que ya tengas.', d: 7, f: recordScene('Grabar o elegir vídeo', { head: '3 · Graba 5 repeticiones' }) },
    { cap: 'La app lee el vídeo y la inteligencia artificial dibuja el esqueleto encima. Espera unos segundos con la app abierta.', d: 7, f: (g, t, p) => { title(g, '4 · Espera unos segundos', 44);
      phone(g, 90, 80, 180, 360, (x, y, w, h) => { const d = wave(t, 2.2) * .85, J = frontPose(d, .2, { arms: 'front' }); figure(g, J, x + w / 2, y + h - 70, 150, { al: .55 }); skel(g, J, x + w / 2, y + h - 70, 150);
        txt(g, `Analizando el movimiento… ${Math.round(p * 100)} %`, x + w / 2, y + h - 34, { s: 10, w: 600, c: INK }); bar(g, x + 14, y + h - 22, w - 28, p); }); } },
    { cap: 'Cada repetición sale en verde si está bien, en ámbar si hay que revisarla y en rojo si es incorrecta, con sus grados.', d: 8, f: (g, t, p) => { title(g, '5 · Lee el resultado', 44);
      phone(g, 70, 80, 220, 400, (x, y, w, h) => { txt(g, '✔ Técnica correcta', x + w / 2, y + 40, { s: 13, w: 800, c: OK });
        [['1', 'Correcta', '6°', OK], ['2', 'Correcta', '8°', OK], ['3', 'Revisar', '12°', AMB], ['4', 'Correcta', '7°', OK], ['5', 'Incorrecta', '17°', BAD]].forEach((r, i) => { const yy = y + 70 + i * 46, a = seg(p, .1 + i * .1, .25 + i * .1); g.save(); g.globalAlpha = a;
          rr(g, x + 10, yy, w - 20, 38, 10); g.fillStyle = '#22262d'; g.fill(); dot(g, [x + 28, yy + 19], 7, r[3]); txt(g, 'Rep ' + r[0], x + 62, yy + 19, { s: 12, w: 700 }); txt(g, r[1], x + 98, yy + 19, { s: 12, w: 600, c: r[3], a: 'left' }); txt(g, r[2], x + w - 22, yy + 19, { s: 12, w: 700, c: MUT, a: 'right' }); g.restore(); });
        txt(g, 'Verde ≤10° · ámbar 10–15° · rojo >15°', x + w / 2, y + h - 40, { s: 10, w: 600, c: MUT }); }); } },
    { cap: 'Toca una repetición o mueve la barra para verla fotograma a fotograma. Después pulsa «Guardar» para llevar el dato a tu registro.', d: 8, f: (g, t, p) => { title(g, '6 · Revisa y guarda', 44);
      phone(g, 70, 80, 220, 420, (x, y, w, h) => { const k = seg(p, .15, .7), d = .2 + .6 * k, J = frontPose(d, .25, { arms: 'front' }); figure(g, J, x + w / 2, y + 250, 170, { al: .55 }); const pp = skel(g, J, x + w / 2, y + 250, 170);
        angArc(g, pp(J.kL), ang(pp(J.kL), pp(J.hL)), ang(pp(J.kL), pp(J.aL)), 18, OK);
        const sx = x + 20, sw = w - 40; bar(g, sx, y + 290, sw, k); dot(g, [sx + sw * k, y + 293], 8, '#fff');
        btn(g, x + 14, y + 318, (w - 36) / 3, 30, '‹', {}); btn(g, x + 18 + (w - 36) / 3, y + 318, (w - 36) / 3, 30, '▶', {}); btn(g, x + 22 + 2 * (w - 36) / 3, y + 318, (w - 36) / 3, 30, '›', {});
        btn(g, x + 14, y + 360, w - 28, 38, 'Guardar en mi registro', { gold: p > .8 }); });
      const k = seg(p, .15, .7); finger(g, lerp(110, 250, k), 80 + 290 + 6, p > .1 && p < .72 ? .01 : 0, p < .75 ? 1 : 0);
      if (p > .76) finger(g, 180, 80 + 360 + 22, (p - .76) / .24); } }
  ] };
  TUT.live = { n: 'Cámara en directo', s: [
    { cap: 'Elige qué vas a mirar: sentadilla de frente, a una pierna, de lado o ángulos libres.', d: 6, f: menuScene('1 · Elige el modo', [['Sentadilla', 'de frente'], ['A 1 pierna', 'de frente'], ['Sentadilla', 'de lado'], ['Ángulos', 'libres']], 0) },
    { cap: 'Apoya el móvil quieto en una silla, un banco o un trípode, a unos 3 metros, con todo el cuerpo dentro de la imagen.', d: 7, f: setupScene('front', '3 m', { head: '2 · Apoya el móvil' }) },
    { cap: 'Pulsa «Encender cámara» y da permiso para usarla. La primera vez tarda unos segundos en cargar la inteligencia artificial.', d: 7, f: menuScene('3 · Enciende la cámara', [['Encender cámara', 'y dar permiso']], 0, { cols: 1, bh: 60 }) },
    { cap: 'Haz las repeticiones. El esqueleto aparece en directo y cada repetición se cuenta en verde, ámbar o rojo. Si activas la voz, te avisa en cada una.', d: 9, f: (g, t, p) => { title(g, '4 · Muévete', 44);
      phone(g, 90, 80, 180, 360, (x, y, w, h) => { g.fillStyle = '#1d2026'; g.fillRect(x, y, w, h); const d = wave(t, 2.4) * .85, J = frontPose(d, .3, { arms: 'front' }); figure(g, J, x + w / 2, y + h - 60, 160, { al: .5 }); skel(g, J, x + w / 2, y + h - 60, 160, d > .5 ? AMB : OK);
        const n = Math.floor(t / 2.4 + .5); for (let i = 0; i < Math.min(5, n); i++) dot(g, [x + 24 + i * 22, y + 30], 8, [OK, OK, AMB, OK, OK][i]); txt(g, Math.min(5, n) + ' reps', x + w - 34, y + 30, { s: 12, w: 700 }); }); } },
    { cap: '«Congelar» detiene la imagen para leer los ángulos con calma. «Reiniciar reps» pone el contador a cero para la siguiente persona.', d: 7, f: menuScene('5 · Congela y reinicia', [['Cambiar cámara', ''], ['Congelar', 'leer ángulos'], ['Reiniciar reps', 'a cero'], ['Compartir', 'imagen']], 1) }
  ] };
  TUT.photo = { n: 'Goniómetro en foto', s: [
    { cap: 'Un goniómetro sirve para medir el ángulo de una articulación, por ejemplo cuánto se dobla la rodilla. Aquí lo hace la inteligencia artificial sobre una foto.', d: 9, f: (g, t, p) => { title(g, '¿Qué es un goniómetro?', 44); const gy = 470, d = .3 + .5 * wave(t, 3), J = sidePose(d, { arms: 'front' }); const pp = figure(g, J, 150, gy, 300, { side: 1 }); ground(g, gy);
      const k = pp(J.kR), a = deg3(pp(J.hR), k, pp(J.aR)); line(g, k, pp(J.hR), GOLD, 3); line(g, k, pp(J.aR), GOLD, 3); angArc(g, k, ang(k, pp(J.hR)), ang(k, pp(J.aR)), 34, GOLD, Math.round(180 - a) + '°');
      txt(g, 'Flexión de rodilla', 260, 150, { s: 14, w: 700, c: GOLD }); txt(g, '0° = pierna estirada', 260, 172, { s: 12, w: 500, c: MUT }); } },
    { cap: 'Elige qué quieres medir: rodilla, cadera, tibia, tronco, hombro, codo o valgo, que es cuánto se va la rodilla hacia dentro.', d: 8, f: menuScene('1 · Elige la articulación', [['Rodilla', 'flexión'], ['Cadera', 'flexión'], ['Tibia', 'inclinación'], ['Tronco', 'inclinación'], ['Hombro', 'elevación'], ['Codo', 'flexión'], ['Valgo', 'rodilla adentro'], ['Libre', '3 puntos']], 0, { cols: 2, bh: 46 }) },
    { cap: 'Haz la foto con la persona quieta en la posición que quieres medir, por ejemplo en lo más bajo de la sentadilla. De lado para doblar y estirar; de frente para el valgo.', d: 9, f: (g, t, p) => { title(g, '2 · Haz la foto', 44); const gy = 470; ground(g, gy); tripod(g, 60, gy, 110);
      const J = sidePose(.75); figure(g, J, 240, gy, 250, { side: 1 }); if (p > .5 && p < .6) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(0, 0, 360, 640); } txt(g, 'Quieto en lo más bajo', 240, 128, { s: 13, w: 700, c: GOLD }); txt(g, '📷 clic', 60, 300, { s: 13, w: 700, c: p > .5 ? INK : MUT }); } },
    { cap: 'La inteligencia artificial pone tres puntos: cadera, rodilla y tobillo. El ángulo se mide en el punto del medio.', d: 8, f: (g, t, p) => { title(g, '3 · La IA pone 3 puntos', 44);
      phone(g, 70, 80, 220, 420, (x, y, w, h) => { const J = sidePose(.75), pp = figure(g, J, x + 90, y + 330, 220, { side: 1, al: .5, nojoints: 1 }); const pts = [pp(J.hR), pp(J.kR), pp(J.aR)]; const n = Math.ceil(seg(p, .1, .6) * 3);
        for (let i = 0; i < n; i++) { dot(g, pts[i], 9, 'rgba(95,211,198,.35)'); dot(g, pts[i], 5, AI); txt(g, ['cadera', 'rodilla', 'tobillo'][i], pts[i][0] + 46, pts[i][1], { s: 11, w: 700, c: AI }); }
        if (n === 3) { line(g, pts[1], pts[0], AI, 2.5); line(g, pts[1], pts[2], AI, 2.5); angArc(g, pts[1], ang(pts[1], pts[0]), ang(pts[1], pts[2]), 26, GOLD, Math.round(180 - deg3(...pts)) + '°'); } }); } },
    { cap: 'Si un punto no cae justo en la articulación, pon el dedo cerca y arrástralo. El ángulo se recalcula solo.', d: 9, f: (g, t, p) => { title(g, '4 · Corrige con el dedo', 44);
      let fx, fy;
      phone(g, 70, 80, 220, 420, (x, y, w, h) => { const J = sidePose(.75), pp = figure(g, J, x + 90, y + 330, 220, { side: 1, al: .5, nojoints: 1 }); const real = pp(J.kR), off = [real[0] + 24, real[1] - 30], k = seg(p, .25, .7), kn = [lerp(off[0], real[0], k), lerp(off[1], real[1], k)];
        const pts = [pp(J.hR), kn, pp(J.aR)]; line(g, kn, pts[0], AI, 2.5); line(g, kn, pts[2], AI, 2.5); pts.forEach(q => { dot(g, q, 5, AI); }); dot(g, kn, 11, 'rgba(184,145,79,.35)'); angArc(g, kn, ang(kn, pts[0]), ang(kn, pts[2]), 26, GOLD, Math.round(180 - deg3(...pts)) + '°'); fx = kn[0]; fy = kn[1]; });
      finger(g, fx - 6, fy + 4, p > .15 && p < .75 ? .01 : 0, p < .85 ? 1 : 0); } },
    { cap: 'Lee los grados, elige en qué apartado guardarlo y pulsa «Guardar». Así queda en tus resultados.', d: 7, f: menuScene('5 · Lee y guarda', [['Ángulo', '112°'], ['Guardar en…', 'R2 · derecha'], ['Guardar', 'en mi registro']], 2, { cols: 1, bh: 56 }) }
  ] };
  TUT.jump = { n: 'Medidor de salto', s: [
    { cap: 'Este medidor calcula la altura del salto con el tiempo que pasas en el aire: cuanto más tiempo en el aire, más alto has saltado.', d: 8, f: (g, t, p) => { title(g, '¿Cómo mide el salto?', 44); const gy = 470; ground(g, gy); const c = (t % 3) / 3; let lift = 0, d = 0;
      if (c < .3) d = Math.sin(c / .3 * Math.PI) * .45; else if (c < .7) lift = Math.sin((c - .3) / .4 * Math.PI) * .22; figure(g, frontPose(d, 0, { arms: 'hips', lift }), 180, gy, 250);
      txt(g, c >= .3 && c < .7 ? '⏱ en el aire…' : ' ', 180, 130, { s: 16, w: 700, c: GOLD }); txt(g, 'Más tiempo en el aire = más altura', 180, 540, { s: 13, w: 600, c: MUT }); } },
    { cap: 'Elige el tipo de salto. Salto normal: bajas un poco y saltas. Desde abajo: parado en sentadilla, sin rebote. Desde un cajón: caes y rebotas lo más rápido posible. A una pierna: para comparar piernas.', d: 13, f: menuScene('1 · Elige el tipo de salto', [['Salto normal', 'bajas y saltas'], ['Desde abajo', 'sin rebote'], ['Desde un cajón', 'caes y rebotas'], ['A una pierna', 'comparar']], 0, { extra: (g, x, y, w, h, p, t) => { const c = (t % 2.6) / 2.6; let d = 0, lift = 0; if (c < .35) d = Math.sin(c / .35 * Math.PI) * .45; else if (c < .7) lift = Math.sin((c - .35) / .35 * Math.PI) * .2; ground(g, y + h - 30, x + 20, x + w - 20); figure(g, frontPose(d, 0, { arms: 'hips', lift }), x + w / 2, y + h - 30, 120); } }) },
    { cap: 'Apoya el móvil en el suelo, a 2 o 3 metros, de forma que se vean bien los pies. Si puedes, graba en cámara lenta: mide mejor.', d: 9, f: setupScene('front', '2–3 m', { head: '2 · Móvil en el suelo', low: 1, arms: 'hips', note: 'Que se vean bien los pies · mejor cámara lenta' }) },
    { cap: 'Pulsa «Grabar o elegir vídeo». Salta con las manos en la cintura y sin encoger las piernas en el aire. Después elige si el vídeo es normal o a cámara lenta.', d: 9, f: recordScene('Grabar o elegir vídeo', { head: '3 · Graba el salto', jump: 1 }) },
    { cap: 'La app busca sola el despegue, cuando los pies dejan el suelo, y el aterrizaje, cuando lo vuelven a tocar.', d: 9, f: (g, t, p) => { title(g, '4 · La app busca el salto', 44); const gy = 380; ground(g, gy);
      [[.0, 0, 0], [.2, .4, 0], [.45, 0, .2], [.7, 0, .02], [.9, .2, 0]].forEach(([k, d, lift], i) => figure(g, frontPose(d, 0, { arms: 'hips', lift }), 50 + i * 65, gy, 130, { al: .35 + .65 * seg(p, i * .12, i * .12 + .15) }));
      const x0 = 30, x1 = 330, ty = 470; line(g, [x0, ty], [x1, ty], '#3a3e47', 4); const a = x0 + (x1 - x0) * .38, b = x0 + (x1 - x0) * .74;
      if (p > .4) { line(g, [a, ty - 14], [a, ty + 14], OK, 3); chip(g, 'Despegue', a, ty - 30, OK); } if (p > .6) { line(g, [b, ty - 14], [b, ty + 14], BAD, 3); chip(g, 'Aterrizaje', b, ty + 32, BAD); }
      if (p > .75) { line(g, [a, ty], [b, ty], GOLD, 5); txt(g, 'Vuelo 0,52 s → 33 cm', 180, 540, { s: 17, w: 800, c: GOLD }); } } },
    { cap: 'Comprueba los dos fotogramas con las flechas. Si no es exacto, ve al fotograma correcto y toca dos veces el marcador para moverlo ahí.', d: 10, f: menuScene('5 · Comprueba los marcadores', [['‹', 'atrás'], ['›', 'adelante'], ['Despegue', '1,350 s'], ['Aterrizaje', '1,867 s']], 2, { extra: (g, x, y, w, h, p) => { txt(g, 'Toca 2 veces = marcar aquí', x + w / 2, y + 220, { s: 11, w: 700, c: GOLD }); } }) },
    { cap: 'Lee la altura y el tiempo de vuelo. En el salto desde un cajón también verás el contacto y el RSI, que mide lo rápido y reactivo que es el rebote. Pulsa «Guardar intento».', d: 11, f: (g, t, p) => { title(g, '6 · Lee y guarda', 44);
      phone(g, 70, 80, 220, 400, (x, y, w, h) => { [['Altura', '33,2 cm'], ['Vuelo', '520 ms'], ['Contacto', '210 ms'], ['RSI', '1,58']].forEach((r, i) => { const xx = x + 12 + (i % 2) * ((w - 32) / 2 + 8), yy = y + 60 + Math.floor(i / 2) * 82; rr(g, xx, yy, (w - 32) / 2, 70, 12); g.fillStyle = '#22262d'; g.fill(); txt(g, r[0], xx + (w - 32) / 4, yy + 20, { s: 11, w: 600, c: MUT }); txt(g, r[1], xx + (w - 32) / 4, yy + 46, { s: 17, w: 800, c: i === 0 ? GOLD : INK }); });
        txt(g, 'RSI = altura ÷ contacto', x + w / 2, y + 250, { s: 11, w: 600, c: MUT }); txt(g, 'más alto = rebote más reactivo', x + w / 2, y + 268, { s: 11, w: 600, c: MUT });
        btn(g, x + 14, y + h - 66, w - 28, 42, 'Guardar intento', { gold: 1 }); });
      finger(g, 190, 80 + 400 - 66 + 30, p > .7 ? (p - .7) / .3 : 0, p > .55 ? 1 : 0); } }
  ] };
  TUT.incl = { n: 'Inclinómetro', s: [
    { cap: 'El inclinómetro usa los sensores del móvil para medir grados, como un nivel de albañil. Elige «Inclinación» para la tibia, un brazo o el tronco, o «Giro» para la rotación del tronco.', d: 10, f: menuScene('1 · Elige qué medir', [['Inclinación', 'tibia, brazo, tronco'], ['Giro', 'rotación torácica']], 0, { cols: 1, bh: 60 }) },
    { cap: 'Pulsa «Empezar» y apoya el canto largo del móvil sobre el segmento. Por ejemplo, en la prueba de la pared, sobre la parte de delante de la tibia.', d: 9, f: (g, t, p) => { title(g, '2 · Apoya el móvil', 44); const gy = 470; ground(g, gy); g.fillStyle = '#2a2d34'; g.fillRect(320, 120, 14, gy - 120);
      const lean = 20 + 18 * seg(p, .1, .7), a = lean * Math.PI / 180, A = [210, gy], K = [A[0] + 170 * Math.sin(a), A[1] - 170 * Math.cos(a)]; line(g, [A[0] - 30, gy], [A[0] + 50, gy], CLAY, 12); line(g, A, K, CLAY, 16); line(g, K, [K[0] - 120, K[1] - 40], CLAY, 16); dot(g, K, 7, GOLD); dot(g, A, 7, GOLD);
      g.save(); g.translate((A[0] + K[0]) / 2 + 14 * Math.cos(a), (A[1] + K[1]) / 2 + 14 * Math.sin(a)); g.rotate(a); rr(g, -9, -48, 18, 96, 5); g.fillStyle = '#0b0c10'; g.fill(); g.strokeStyle = GOLD; g.lineWidth = 2; g.stroke(); g.restore();
      g.save(); g.setLineDash([4, 5]); line(g, A, [A[0], A[1] - 190], MUT, 1.5); g.restore(); angArc(g, A, -Math.PI / 2, ang(A, K), 70, GOLD, Math.round(lean) + '°'); txt(g, 'pared', 327, 105, { s: 11, w: 600, c: MUT }); } },
    { cap: 'Mantén el móvil quieto. Cuando la lectura no se mueve durante un segundo y medio, suena un pitido y el valor se queda fijado.', d: 8, f: (g, t, p) => { title(g, '3 · Quieto: se fija solo', 44); const v = p < .55 ? 30 + 6 * Math.sin(t * 5) * (1 - p) : 38;
      g.save(); g.lineWidth = 16; g.strokeStyle = '#262a32'; g.beginPath(); g.arc(180, 300, 110, Math.PI * .75, Math.PI * 2.25); g.stroke(); g.strokeStyle = GOLD; g.beginPath(); g.arc(180, 300, 110, Math.PI * .75, Math.PI * .75 + Math.PI * 1.5 * v / 90); g.stroke(); g.restore();
      txt(g, v.toFixed(1).replace('.', ',') + '°', 180, 300, { s: 44, w: 800, f: 'Montserrat, sans-serif' }); txt(g, p < .55 ? 'midiendo…' : '🔔 Fijado', 180, 345, { s: 15, w: 700, c: p < .55 ? MUT : OK }); } },
    { cap: 'Elige en qué prueba guardarlo, por ejemplo dorsiflexión derecha, y pulsa «Guardar». «Poner a cero» sirve para medir desde una posición de partida.', d: 8, f: menuScene('4 · Guarda el dato', [['Poner a cero', 'punto de partida'], ['Guardar en…', 'Dorsiflexión · dcha.'], ['Guardar', 'en mi registro']], 2, { cols: 1, bh: 56 }) }
  ] };
  TUT.pared = { n: 'Dorsiflexión en pared', s: [
    { cap: 'Esta prueba mide cuánto se dobla el tobillo. Ponte medio arrodillado frente a la pared, con la rodilla de atrás en el suelo y el pie de delante mirando a la pared, alineado con una cinta métrica pegada al suelo.', d: 8, f: (g, t, p) => pared(g, t, p, 0) },
    { cap: 'Lleva la rodilla a tocar la pared sin levantar el talón. Si llega, aleja un poco el pie y repite hasta encontrar la distancia máxima.', d: 9, f: (g, t, p) => pared(g, t, p, 1) },
    { cap: 'Mide en centímetros de la pared al dedo gordo y escríbelo. La app lo pasa a grados y compara la pierna derecha con la izquierda.', d: 9, f: menuScene('Escribe los centímetros', [['Derecha', '8,0 cm → 29°'], ['Izquierda', '12,5 cm → 45°'], ['Re-test', 'después del ejercicio']], 0, { cols: 1, bh: 58 }) }
  ] };
  function pared(g, t, p, step) { title(g, step ? 'Rodilla a la pared' : 'Pie mirando a la pared', 44); const gy = 470, wx = 300; ground(g, gy, 20, wx); g.fillStyle = '#2a2d34'; g.fillRect(wx, 110, 18, gy - 110);
    for (let i = 0; i <= 20; i++) { const x = wx - i * 12; line(g, [x, gy + 6], [x, gy + (i % 5 ? 14 : 22)], GOLD, 1.5); if (i % 5 === 0) txt(g, i + '', x, gy + 34, { s: 11, w: 600, c: GOLD }); }
    const cm = step ? 8 + 4.5 * seg(p, .35, .8) : 8, toe = wx - cm * 12, heel = toe - 62; const k = step ? .25 + .75 * wave(t, 3) : .15;
    const A = [heel + 12, gy - 8], Ls = 175, mx = Math.asin(Math.min(1, (wx - A[0]) / Ls)), a = Math.min(mx, k * 1.1), Kk = [A[0] + Ls * Math.sin(a), A[1] - Ls * Math.cos(a)];
    line(g, [heel, gy - 4], [toe, gy - 4], CLAY, 12); line(g, A, Kk, CLAY, 16); line(g, Kk, [Kk[0] - 150, Kk[1] - 40], CLAY, 16); dot(g, Kk, 7, Kk[0] >= wx - 3 ? OK : GOLD); dot(g, A, 7, GOLD);
    if (step) chip(g, cm.toFixed(1).replace('.', ',') + ' cm', (toe + wx) / 2, gy - 40);
    if (step) { txt(g, Kk[0] >= wx - 3 ? '✔ toca la pared' : '', 200, 130, { s: 14, w: 700, c: OK }); txt(g, 'talón siempre en el suelo', 160, 540, { s: 13, w: 600, c: MUT });  } }
  TUT.ckcuest = { n: 'CKCUEST', s: [
    { cap: 'Es una prueba de estabilidad del hombro. Pega dos cintas en el suelo separadas 91 centímetros y ponte en posición de flexión de brazos, con una mano en cada cinta.', d: 9, f: ck },
    { cap: 'Pulsa «Empezar»: hay una cuenta atrás de 3 segundos. Durante 15 segundos, toca con una mano la cinta contraria, alternando lo más rápido que puedas.', d: 10, f: ck },
    { cap: 'Tu compañero pulsa el botón grande «TOQUE» cada vez que tocas la cinta. Haz 2 intentos con descanso y guarda el mejor.', d: 9, f: menuScene('El compañero cuenta', [['TOQUE', 'tócalo en cada toque']], 0, { cols: 1, bh: 120, extra: (g, x, y, w, h, p, t) => { txt(g, '15,0 s', x + w / 2 - 50, y + 230, { s: 22, w: 800 }); txt(g, Math.floor(t * 1.4) + ' toques', x + w / 2 + 50, y + 230, { s: 18, w: 800, c: GOLD }); } }) }
  ] };
  function ck(g, t, p) { title(g, 'Prueba CKCUEST', 44); const cy = 300, L = 70, R = 290; line(g, [L, 160], [L, 440], GOLD, 5); line(g, [R, 160], [R, 440], GOLD, 5); arrow(g, [L + 6, 470], [R - 6, 470], GOLD, 2); arrow(g, [R - 6, 470], [L + 6, 470], GOLD, 2); chip(g, '91 cm', 180, 470);
    g.fillStyle = CLAY; rr(g, 140, cy - 22, 80, 44, 20); g.fill(); dot(g, [180, cy - 50], 22, CLAY); const ph = Math.floor(t / .7) % 2, k = wave(t, 1.4);
    const hR = [lerp(L, R, ph ? k * .9 : 0), cy + 40], hL = [lerp(R, L, ph ? 0 : k * .9), cy - 40]; line(g, [150, cy + 10], hR, CLAY, 12); line(g, [210, cy - 10], hL, CLAY, 12); dot(g, hR, 9, GOLD); dot(g, hL, 9, GOLD); txt(g, 'vista desde arriba', 180, 140, { s: 12, w: 600, c: MUT }); }
  TUT.plancha = { n: 'Plancha lateral', s: [
    { cap: 'Ponte de lado, apoyado en el antebrazo con el codo debajo del hombro y en los pies, con el cuerpo en línea recta.', d: 8, f: (g, t, p) => plank(g, t, p, 0) },
    { cap: 'Pulsa «Iniciar» del lado que se mide. Pulsa «Parar» cuando la cadera caiga o se desplace.', d: 8, f: (g, t, p) => plank(g, t, p, 1) },
    { cap: 'Mide el otro lado. La app calcula el cociente derecha entre izquierda: entre 0,95 y 1,05 los dos lados están equilibrados.', d: 9, f: menuScene('Mide los dos lados', [['Derecha', '62 s'], ['Izquierda', '48 s'], ['Cociente', '1,29 · desequilibrio']], 2, { cols: 1, bh: 58 }) }
  ] };
  function plank(g, t, p, step) { title(g, step ? 'Cronometra hasta que cae' : 'Plancha lateral', 44); const gy = 440; ground(g, gy); const drop = step && p > .7 ? (p - .7) / .3 * 30 : 0;
    const F = [300, gy - 6], E = [90, gy - 6], S = [92, gy - 70], Hh = [190, gy - 46 + drop]; line(g, E, S, CLAY, 14); line(g, S, Hh, CLAY, 20); line(g, Hh, F, CLAY, 16); dot(g, [70, gy - 92], 20, CLAY); dot(g, Hh, 7, step && drop > 5 ? BAD : GOLD);
    if (step) { txt(g, (Math.min(p, .7) * 62 / .7).toFixed(0) + ' s', 180, 160, { s: 40, w: 800, f: 'Montserrat, sans-serif', c: drop > 5 ? BAD : INK }); txt(g, drop > 5 ? '¡cadera abajo! → Parar' : 'aguantando…', 180, 205, { s: 14, w: 700, c: drop > 5 ? BAD : MUT }); } }
  TUT.tempo = { n: 'Metrónomo de tempo', s: [
    { cap: 'Sirve para hacer las repeticiones siempre al mismo ritmo. Elige cuántos segundos bajas y cuántos subes. En la sentadilla a una pierna: 2 y 2.', d: 8, f: menuScene('Elige el ritmo', [['Bajar 2 s', ''], ['Subir 2 s', ''], ['Bajar 3 s', ''], ['Subir 1 s', '']], 0) },
    { cap: 'Pulsa «Empezar». Con el pitido agudo empiezas a bajar y con el pitido grave empiezas a subir.', d: 9, f: (g, t, p) => { title(g, 'Pitido agudo = baja · grave = sube', 44); const gy = 470; ground(g, gy); const c = (t % 4) / 4, down = c < .5, d = down ? c * 2 : 1 - (c - .5) * 2;
      figure(g, frontPose(d * .8, 0, { arms: 'front' }), 180, gy, 260); txt(g, down ? '↓ BAJA' : '↑ SUBE', 180, 120, { s: 26, w: 800, f: 'Montserrat, sans-serif', c: down ? GOLD : AI }); txt(g, down ? '🔊 pip (agudo)' : '🔊 pop (grave)', 180, 540, { s: 14, w: 600, c: MUT }); } }
  ] };
  TUT.rotacion = { n: 'Temporizador de estaciones', s: [
    { cap: 'Elige cuántos minutos dura cada estación: 6 en rodilla, 5 en hombro y espalda.', d: 7, f: menuScene('Elige los minutos', [['6 min', 'rodilla'], ['5 min', 'hombro y espalda'], ['3 min', ''], ['1 min', 'prueba']], 0) },
    { cap: 'Pulsa «Empezar». Suena un pitido cuando falta 1 minuto y tres pitidos al acabar: es el momento de cambiar de estación.', d: 9, f: (g, t, p) => { title(g, 'Pitido a 1 min · 3 al acabar', 44); const k = 1 - p;
      g.save(); g.lineWidth = 16; g.strokeStyle = '#262a32'; g.beginPath(); g.arc(180, 300, 110, 0, 7); g.stroke(); g.strokeStyle = k < .17 ? AMB : GOLD; g.beginPath(); g.arc(180, 300, 110, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * k); g.stroke(); g.restore();
      const s = Math.round(k * 360); txt(g, Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), 180, 296, { s: 44, w: 800, f: 'Montserrat, sans-serif' }); txt(g, 'Estación 2 de 5', 180, 340, { s: 13, w: 600, c: MUT }); if (k < .17) txt(g, '🔔 queda 1 minuto', 180, 470, { s: 15, w: 700, c: AMB }); } }
  ] };

  /* la voz más natural que tenga el móvil: primero las «premium/mejoradas/naturales», luego las de España */
  let VBEST = null;
  const bestVoice = () => { if (VBEST) return VBEST; const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || []; if (!vs.length) return null;
    const score = v => { const n = (v.name || '') + ' ' + (v.voiceURI || ''); let s = 0;
      if (/^es[-_]ES/i.test(v.lang)) s += 40; else if (/^es/i.test(v.lang)) s += 25; else return -1;
      if (/premium/i.test(n)) s += 60; if (/enhanced|mejorad|natural|neural|online/i.test(n)) s += 45; if (/siri/i.test(n)) s += 35; if (/google/i.test(n)) s += 20;
      if (/m[oó]nica|marisol|elvira|alvaro|álvaro|jorge|helena|lucia|lucía/i.test(n)) s += 10;
      if (/eloquence|compact|grandma|grandpa|abuel|rocko|shelley|flo|reed|sandy|eddy|bad news|bells|bubbles|jester|organ|superstar|trinoids|whisper|zarvox|albert|boing|cellos|wobble|good news|hysterical/i.test(n)) s -= 80;
      if (v.localService === false) s += 5; return s; };
    VBEST = vs.map(v => [score(v), v]).filter(x => x[0] >= 0).sort((a, b) => b[0] - a[0])[0]?.[1] || null; return VBEST; };
  if (window.speechSynthesis) { speechSynthesis.getVoices(); speechSynthesis.addEventListener?.('voiceschanged', () => { VBEST = null; bestVoice(); }); }

  /* ---------- reproductor ---------- */
  let cur = null;
  function open(id) {
    const T = TUT[id]; if (!T) return; close();
    const w = document.createElement('div'); w.className = 'tut'; w.innerHTML = `<div class="tut-in" role="dialog" aria-label="Vídeo: cómo se usa ${T.n}">
      <div class="tut-top"><div class="tut-bars">${T.s.map(() => '<i><b></b></i>').join('')}</div><div class="tut-h"><span>Cómo se usa · <b>${T.n}</b></span><button type="button" class="tut-x" aria-label="Cerrar">✕</button></div></div>
      <div class="tut-stage"><canvas width="360" height="600"></canvas><button type="button" class="tut-prev" aria-label="Anterior"></button><button type="button" class="tut-next" aria-label="Siguiente"></button></div>
      <p class="tut-cap"></p>
      <div class="tut-ctl"><button type="button" class="tut-b" data-a="prev">‹</button><button type="button" class="tut-b big" data-a="play">❚❚</button><button type="button" class="tut-b" data-a="next">›</button><button type="button" class="tut-b" data-a="voice">🔊 Voz</button></div><p class="tut-hint">¿La voz suena a robot? En el iPhone: Ajustes › Accesibilidad › Contenido leído › Voces › Español (España) y descarga una voz «mejorada». La app la usará sola.</p></div>`;
    document.body.appendChild(w); document.documentElement.classList.add('tut-open');
    const cv = w.querySelector('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = 360 * dpr; cv.height = 600 * dpr; const g = cv.getContext('2d');
    const bars = [...w.querySelectorAll('.tut-bars b')], cap = w.querySelector('.tut-cap');
    let i = 0, t = 0, last = performance.now(), playing = true, voice = true, raf = 0, end = false;
    try { voice = localStorage.getItem('tut-voz') !== '0'; } catch (e) { }
    const vb = w.querySelector('[data-a=voice]'), pb = w.querySelector('[data-a=play]');
    const sayNow = () => { if (!window.speechSynthesis) return; speechSynthesis.cancel(); if (!voice || !playing) return; const u = new SpeechSynthesisUtterance(T.s[i].cap); u.lang = 'es-ES'; u.rate = .96; u.pitch = 1; const v = bestVoice(); if (v) u.voice = v; speechSynthesis.speak(u); };
    const setUI = () => { vb.textContent = voice ? '🔊 Voz' : '🔇 Sin voz'; vb.classList.toggle('off', !voice); pb.textContent = end ? '↺' : playing ? '❚❚' : '▶'; };
    const go = n => { end = false; i = Math.max(0, Math.min(T.s.length - 1, n)); t = 0; cap.textContent = T.s[i].cap; bars.forEach((b, k) => b.style.width = k < i ? '100%' : '0%'); sayNow(); setUI(); };
    const frame = now => { const dt = Math.min(.1, (now - last) / 1000); last = now; if (playing && !end) t += dt; const S = T.s[i], dur = S.d;
      if (t >= dur) { if (i < T.s.length - 1) go(i + 1); else { end = true; t = dur; playing = false; setUI(); } }
      bars[i].style.width = (100 * Math.min(1, t / dur)) + '%';
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = BG; g.fillRect(0, 0, 360, 600); const gr = g.createRadialGradient(180, 260, 20, 180, 260, 360); gr.addColorStop(0, 'rgba(184,145,79,.10)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 360, 600);
      try { S.f(g, t, Math.min(1, t / dur)); } catch (e) { }
      raf = requestAnimationFrame(frame); };
    w.querySelector('.tut-x').onclick = close; w.addEventListener('click', e => { if (e.target === w) close(); });
    w.querySelector('.tut-prev').onclick = () => go(t > 1.5 ? i : i - 1); w.querySelector('.tut-next').onclick = () => { if (i < T.s.length - 1) go(i + 1); };
    w.querySelector('.tut-ctl').addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (!a) return;
      if (a === 'prev') go(t > 1.5 ? i : i - 1); if (a === 'next' && i < T.s.length - 1) go(i + 1);
      if (a === 'play') { if (end) { go(0); playing = true; } else { playing = !playing; if (playing) sayNow(); else speechSynthesis?.cancel(); } setUI(); }
      if (a === 'voice') { voice = !voice; try { localStorage.setItem('tut-voz', voice ? '1' : '0'); } catch (e) { } sayNow(); setUI(); } });
    const key = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); }; document.addEventListener('keydown', key);
    cur = { w, stop: () => { cancelAnimationFrame(raf); document.removeEventListener('keydown', key); window.speechSynthesis && speechSynthesis.cancel(); } };
    go(0); raf = requestAnimationFrame(frame);
  }
  function close() { if (!cur) return; cur.stop(); cur.w.remove(); cur = null; document.documentElement.classList.remove('tut-open'); }
  const length = id => TUT[id] ? Math.round(TUT[id].s.reduce((a, s) => a + s.d, 0)) : 0;
  window.Tutor = { open, close, has: id => !!TUT[id], length, list: TUT };
})();
