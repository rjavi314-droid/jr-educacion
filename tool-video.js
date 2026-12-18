/* Análisis de vídeo con IA: sentadilla, sentadilla a una pierna, aterrizaje y modo libre. */
(() => {
  const PK = window.PoseKit, T = window.TOOLS = window.TOOLS || {};
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f0 = v => v == null || !isFinite(v) ? '—' : Math.round(v) + '°';
  const f2 = v => v == null ? '—' : v.toFixed(2).replace('.', ',');
  const fs = v => v == null ? '—' : v.toFixed(1).replace('.', ',') + ' s';
  const avg = a => { a = a.filter(v => v != null && isFinite(v)); return a.length ? a.reduce((s, v) => s + v, 0) / a.length : null; };
  const maxOf = a => { a = a.filter(v => v != null); return a.length ? Math.max(...a) : null; };
  const minOf = a => { a = a.filter(v => v != null); return a.length ? Math.min(...a) : null; };
  const pct = (a, p) => { a = a.filter(v => v != null).sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * (a.length - 1)))] : null; };
  const SIDE = { R: 'derecha', L: 'izquierda' };

  const PRESETS = {
    sq2: { n: 'Sentadilla', d: '2 piernas · R1', views: ['front', 'side'] },
    sq1: { n: 'Sentadilla a 1 pierna', d: 'R2 · valgo y pelvis', views: ['front'] },
    land: { n: 'Aterrizaje y saltos', d: 'R5 · caída del cajón', views: ['front'] },
    free: { n: 'Libre', d: 'Cualquier ejercicio', views: ['front', 'side'] }
  };
  const TIPS = {
    sq2: { front: 'Móvil en vertical, a la altura de la rodilla y a unos 3 m, justo delante. Cuerpo entero dentro. 5 sentadillas lentas.', side: 'Móvil en vertical, a la altura de la cadera y a unos 3 m, perpendicular a la persona (de perfil). 5 sentadillas lentas.' },
    sq1: { front: 'Móvil en vertical, a la altura de la rodilla, a unos 3 m y justo delante. Brazos al frente, 5 repeticiones hasta unos 60° (2 s abajo, 2 s arriba). Primero una pierna, luego la otra en otro vídeo.' },
    land: { front: 'Móvil en vertical a unos 3–4 m, de frente y a la altura de la rodilla, con el cajón y la zona de caída dentro. Graba la caída completa.' },
    free: { front: 'De frente, cuerpo entero dentro y móvil quieto.', side: 'De perfil, cuerpo entero dentro y móvil quieto.' }
  };

  T.video = { title: 'Análisis de vídeo con IA', mount(el, opt = {}) {
    let SC = null, playT = 0, preset = opt.preset || 'sq2', view = opt.view || 'auto', frames = [], A = null, busy = false, raf = 0, cur = 0, W = 1, H = 1, fileUrl = null;
    el.innerHTML = `
    <div class="tsec"><div class="tlabel">1 · Prueba</div><div class="seg" id="v-pre" role="radiogroup">${Object.entries(PRESETS).map(([k, p]) => `<button type="button" role="radio" data-k="${k}"><b>${p.n}</b><small>${p.d}</small></button>`).join('')}</div></div>
    <div class="tsec"><div class="tlabel">2 · Cómo está grabado</div><div class="seg seg3" id="v-view" role="radiogroup"><button type="button" data-k="auto"><b>Automático</b><small>la app lo detecta</small></button><button type="button" data-k="front"><b>De frente</b><small>valgo, pelvis</small></button><button type="button" data-k="side"><b>De lado</b><small>rodilla, cadera, tronco</small></button></div></div>
    <div class="tip" id="v-tip"></div>
    <div class="tsec row"><label class="btn gold big" for="v-file"><span class="ic">●</span> Grabar o elegir vídeo</label><input type="file" id="v-file" accept="video/*" hidden></div>
    <div class="demo"><span>¿No tienes a nadie a mano? Prueba con un ejemplo:</span><button type="button" class="chipb" data-src="demo/sentadilla-front.mp4" data-pre="sq2">Sentadilla de frente</button><button type="button" class="chipb" data-src="demo/sentadilla-side.mp4" data-pre="sq2">Sentadilla de lado</button><button type="button" class="chipb" data-src="demo/una-pierna-mal.mp4" data-pre="sq1">A una pierna (con valgo)</button></div>
    <div class="prog" hidden id="v-prog"><div></div></div><p class="stat" id="v-st" aria-live="polite"></p>
    <div class="stage vstage" id="v-vs" hidden><video id="v-vid" playsinline muted preload="auto"></video><canvas id="v-pv" class="pv" hidden></canvas></div>
    <div id="v-out" hidden>
      <div id="v-verd"></div>
      <div class="stage"><canvas id="v-cv" width="640" height="360" aria-label="Vídeo con el esqueleto y los ángulos"></canvas></div>
      <div class="player"><button class="ib" id="v-back" aria-label="Fotograma anterior">‹</button><button class="ib play" id="v-play" aria-label="Reproducir">▶</button><button class="ib" id="v-fwd" aria-label="Fotograma siguiente">›</button><input type="range" id="v-seek" min="0" max="1" step="1" value="0" aria-label="Posición"><select id="v-rate" aria-label="Velocidad"><option value="0.25">¼×</option><option value="0.5" selected>½×</option><option value="1">1×</option></select></div>
      <canvas id="v-chart" class="chart" aria-label="Gráfica de ángulos"></canvas>
      <div id="v-res"></div>
      <div class="row gap"><button class="btn" id="v-share">Compartir imagen</button><button class="btn" id="v-again">Analizar otro vídeo</button></div>
    </div>
`;
    const $ = s => el.querySelector(s), vid = $('#v-vid'), cv = $('#v-cv'), cx = cv.getContext('2d'), ch = $('#v-chart'), chx = ch.getContext('2d');
    const st = t => { $('#v-st').textContent = t; };
    const setSeg = (id, k) => el.querySelectorAll(id + ' button').forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    const tip = () => { const v = view === 'auto' ? (PRESETS[preset].views[0]) : view; const t = TIPS[preset][v] || TIPS[preset].front; $('#v-tip').innerHTML = `<b>Cómo grabar.</b> ${esc(t)}${preset === 'sq1' || preset === 'land' ? ' <span class="muted">Esta prueba se mide de frente.</span>' : ''}`; };
    const refresh = () => { setSeg('#v-pre', preset); setSeg('#v-view', view); el.querySelectorAll('#v-view button').forEach(b => b.disabled = b.dataset.k === 'side' && !PRESETS[preset].views.includes('side')); tip(); };
    el.querySelector('#v-pre').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; preset = b.dataset.k; if (!PRESETS[preset].views.includes('side') && view === 'side') view = 'front'; refresh(); if (frames.length && !busy) { compute(); } });
    el.querySelector('#v-view').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; view = b.dataset.k; refresh(); if (frames.length && !busy) compute(); });
    refresh();
    setTimeout(() => PK.get(1).catch(() => { }), 300); // la IA se carga mientras grabas

    const seek = t => new Promise(r => { let done = false; const f = () => { if (done) return; done = true; vid.removeEventListener('seeked', f); r(); }; vid.addEventListener('seeked', f); vid.currentTime = t; setTimeout(f, 1500); });
    const fit = () => { W = vid.videoWidth || 640; H = vid.videoHeight || 360; const s = Math.min(1, 960 / Math.max(W, H)); cv.width = Math.round(W * s); cv.height = Math.round(H * s); };

    $('#v-file').addEventListener('change', e => {
      const f = e.target.files && e.target.files[0]; if (!f) return; e.target.value = '';
      if (fileUrl) URL.revokeObjectURL(fileUrl); fileUrl = URL.createObjectURL(f);
      frames = []; A = null; $('#v-out').hidden = true; st('Cargando vídeo…');
      const vs = $('#v-vs'); vs.hidden = false; vs.classList.remove('pip'); $('#v-pv').hidden = true; vid.hidden = false;
      PK.loadVideo(vid, fileUrl).then(() => { fit(); analyze(); }, err => { vs.hidden = true; st(err.message); });
    });
    $('#v-again').addEventListener('click', () => $('#v-file').click());
    el.querySelectorAll('.demo [data-src]').forEach(b => b.addEventListener('click', () => { if (busy) return; const pb = el.querySelector(`#v-pre [data-k="${b.dataset.pre}"]`); if (pb) pb.click(); const vb = el.querySelector('#v-view [data-k="auto"]'); if (vb) vb.click(); APP.demoFile($('#v-file'), b.dataset.src, 'video/mp4'); }));

    async function analyze() {
      if (busy) return; busy = true; const prog = $('#v-prog'), bar = prog.firstElementChild; prog.hidden = false; bar.style.width = '2%';
      try {
        st(PK.ready() ? 'Analizando…' : 'Cargando la IA (solo la primera vez)…');
        const dur = vid.duration; if (!isFinite(dur) || dur <= 0) throw new Error('vídeo sin duración');
        const vs = $('#v-vs'), pv = $('#v-pv'), pg = pv.getContext('2d'); vs.hidden = false; pv.hidden = true; vid.hidden = false;
        frames = []; let k = 0; const t0 = performance.now();
        frames = await PK.scanVideo(vid, { fps: preset === 'land' ? 15 : preset === 'sq1' ? 10 : 8, maxDim: 640,
          onFrame: (c, L) => { if (pv.hidden) { vs.classList.add('pip'); pv.hidden = false; pv.width = c.width; pv.height = c.height; } if (k++ % 2 === 0) { pg.drawImage(c, 0, 0); if (L) PK.skeleton(pg, L, c.width, c.height, null, Math.max(1, c.width / 420)); } },
          onProgress: (p, n, el, left) => { bar.style.width = (100 * p).toFixed(0) + '%'; st(p < .35 ? `Leyendo el vídeo… ${Math.round(p / .35 * 100)} %` : `Analizando el movimiento… ${Math.round((p - .35) / .65 * 100)} %${left != null ? ' · quedan ' + left + ' s' : ''}`); } });
        vs.hidden = true; vs.classList.remove('pip'); vid.pause();
        SC = frames; const S0 = frames.stats; if (S0) if (S0) frames.timing = `Tiempo: leer el vídeo ${S0.cap.toFixed(1).replace('.', ',')} s · IA ${Math.round(S0.ms)} ms por foto · ${frames.length} fotos · total ${S0.ia.toFixed(0)} s`; cv.width = frames.cw || cv.width; cv.height = frames.ch || cv.height; W = vid.videoWidth; H = vid.videoHeight;
        const okN = frames.filter(f => f.L).length;
        if (okN < frames.length * .4) { const msg = PK.framing(frames.find(f => f.L)?.L); st('No se ve bien a la persona. ' + (msg || 'Graba con el cuerpo entero dentro, buena luz y fondo despejado.')); return; }
        $('#v-out').hidden = true; compute(); bar.style.width = '100%'; prog.hidden = true;
      } catch (e) { st('Error: ' + e.message); prog.hidden = true; }
      finally { busy = false; }
    }

    /* ---------- cálculo ---------- */
    function compute() {
      const withL = frames.filter(f => f.L);
      if (!frames._fixed) { frames._fixed = 1; const vr0 = pct(withL.map(f => PK.viewOf(f.L, W, H)), .5); PK.fixSwaps(frames, (view === 'auto' ? vr0 > .28 : view === 'front')); }
      const vr = pct(withL.map(f => PK.viewOf(f.L, W, H)), .5);
      let v = view === 'auto' ? (vr > .28 ? 'front' : 'side') : view;
      if (!PRESETS[preset].views.includes(v)) v = 'front';
      const autoNote = view === 'auto' ? `Detectado: grabado ${v === 'front' ? 'de frente' : 'de lado'}.` : '';
      const stance = preset === 'sq1' ? PK.stanceOf(frames, W, H) : null;
      // lado visible en vista lateral: el más visible en todo el vídeo
      let side = null; if (v === 'side') { let l = 0; withL.forEach(f => { if (PK.nearSide(f.L) === 'L') l++; }); side = l >= withL.length / 2 ? 'L' : 'R'; }
      frames.forEach(f => f.m = PK.metrics(f.L, W, H, v, { side }));
      const keys = v === 'front' ? ['vR', 'vL', 'pel', 'trunk', 'kasr', 'hipY', 'footY', 'leg'] : ['knee', 'hip', 'trunk', 'tib', 'diff', 'heel', 'hipY', 'footY', 'leg'];
      const S = {}; keys.forEach(k => { S[k] = PK.smooth(frames.map(f => f.m ? f.m[k] : null)); });
      const leg = pct(S.leg, .5) || 1;
      A = { v, stance, side, S, leg, autoNote, framing: PK.framing(withL[Math.floor(withL.length / 2)].L) };
      A.reps = preset === 'land' ? landings() : reps();
      judge();
      render(); $('#v-out').hidden = false;
      goTo(A.reps.length ? A.reps[0].b : 0);
      st('Listo. Toca una repetición o dale a reproducir.' + (frames.timing ? ' (' + frames.timing + ')' : ''));
    }
    // Repeticiones por el descenso de la cadera (normalizado a la longitud de la pierna)
    function reps() {
      const y = PK.fill(A.S.hipY).map(v => v / A.leg), base = pct(y, .1), d = y.map(v => v - base);
      const rg = Math.max(...d), out = [];
      if (rg > .04) {
        const hi = .55 * rg, lo = .25 * rg; let down = false, bi = 0, s0 = 0;
        for (let i = 0; i < d.length; i++) {
          if (!down && d[i] > hi) { down = true; bi = i; let s = i; while (s > 0 && d[s - 1] > .12 * d[i] && d[s - 1] <= d[s] + .01) s--; s0 = s; }
          if (down) { if (d[i] > d[bi]) bi = i; if (d[i] < lo) { out.push({ s: s0, b: bi }); down = false; } }
        }
        if (down) out.push({ s: s0, b: bi });
        out.forEach((r, k) => { let e = r.b; const lim = k < out.length - 1 ? out[k + 1].s : d.length - 1; while (e < lim && d[e + 1] > .12 * d[r.b]) e++; r.e = e;
          // inicio real de la bajada
          let s = r.b; while (s > (k ? out[k - 1].e : 0) && d[s - 1] > .12 * d[r.b]) s--; r.s = s; r.depth = d[r.b];
          r.down = frames[r.b].t - frames[r.s].t; r.up = frames[r.e].t - frames[r.b].t; });
      }
      if (!out.length) { const bi = d.indexOf(rg); out.push({ s: 0, b: bi, e: d.length - 1, depth: rg, down: null, up: null }); }
      A.baseIdx = []; const first = out[0].s; for (let i = 0; i < Math.max(1, first); i++) A.baseIdx.push(i);
      return out;
    }
    // Aterrizajes: fases de vuelo por la altura de los pies
    function landings() {
      const fy = PK.fill(A.S.footY), ground = pct(fy, .9), thr = .035 * A.leg, hy = PK.fill(A.S.hipY), out = [];
      const air = fy.map(v => v < ground - thr);
      for (let i = 1; i < air.length; i++) {
        if (air[i - 1] && !air[i]) { // contacto inicial
          let j = i - 1; while (j > 0 && air[j - 1]) j--; const flight = frames[i].t - frames[j].t;
          let b = i, lim = Math.min(hy.length - 1, i + Math.round(.6 / ((frames[1]?.t - frames[0].t) || .05)));
          for (let k = i; k <= lim; k++) { if (air[k]) { lim = k - 1; break; } if (hy[k] > hy[b]) b = k; }
          out.push({ s: i, b, e: Math.max(b, lim), ic: i, flight: flight > .08 ? flight : null, drop: (hy[b] - hy[i]) / A.leg });
        }
      }
      // contacto en el suelo entre dos vuelos (drop jump)
      out.forEach((r, k) => { let e = r.ic; while (e < air.length - 1 && !air[e + 1]) e++; if (e < air.length - 1) r.contact = frames[e + 1].t - frames[r.ic].t; });
      if (!out.length) { const b = hy.indexOf(Math.max(...hy)); out.push({ s: 0, b, e: hy.length - 1, ic: 0, drop: null }); A.noFlight = true; }
      A.baseIdx = [0, 1, 2]; return out;
    }
    function judge() {
      const S = A.S, rng = (r, k, f = maxOf, from = r.s) => { const a = []; for (let i = from; i <= r.e; i++) a.push(S[k][i]); return f(a); };
      // línea base (de pie, antes de empezar) para pelvis y tronco: corrige la inclinación del móvil
      const bi = A.baseIdx.length ? A.baseIdx : [0];
      const basePel = avg(bi.map(i => S.pel?.[i])) ?? 0, baseTr = avg(bi.map(i => S.trunk?.[i])) ?? 0, baseHeel = avg(bi.map(i => S.heel?.[i])) ?? 0;
      A.reps.forEach(r => {
        const why = [], warn = [], deep = []; // solo la mitad más profunda de la repetición
        const hy = S.hipY; const thrY = hy[r.s] + .5 * (hy[r.b] - hy[r.s]);
        for (let i = r.s; i <= r.e; i++) if (hy[i] != null && hy[i] >= thrY) deep.push(i);
        const D = k => deep.map(i => S[k][i]);
        if (A.v === 'front') {
          const p85 = a => pct(a, .85); r.vR = p85(preset === 'land' ? range(r.ic, r.e, 'vR') : D('vR')); r.vL = p85(preset === 'land' ? range(r.ic, r.e, 'vL') : D('vL'));
          r.kasr = minOf(D('kasr'));
          const pel = D('pel').map(v => v == null ? null : v - basePel), tr = D('trunk').map(v => v == null ? null : v - baseTr);
          const absMax = a => a.reduce((m, v) => v != null && Math.abs(v) > Math.abs(m) ? v : m, 0);
          if (preset === 'sq1' && A.stance) {
            const sg = A.stance === 'R' ? 1 : -1; // pelvis: + = cae el lado libre · tronco: + = se va hacia la pierna de apoyo
            r.pd = pct(pel.map(v => v == null ? null : v * sg), .85); r.tl = pct(tr.map(v => v == null ? null : v * sg), .85);
            r.fppa = A.stance === 'R' ? r.vR : r.vL;
          } else { r.pel = absMax(pel); r.tr = absMax(tr); }
          const legs = preset === 'sq1' && A.stance ? [[A.stance, r.fppa]] : [['R', r.vR], ['L', r.vL]];
          for (const [s, val] of legs) { if (val == null) continue; if (val > 15) why.push(`rodilla ${SIDE[s]} hacia dentro ${Math.round(val)}°`); else if (val > 10) warn.push(`rodilla ${SIDE[s]} hacia dentro ${Math.round(val)}°`); }
          if (preset === 'sq1') {
            if (r.pd != null) { if (r.pd > 10) why.push(`la pelvis cae ${Math.round(r.pd)}° hacia la pierna libre`); else if (r.pd > 6) warn.push(`la pelvis cae ${Math.round(r.pd)}°`); }
            if (r.tl != null && r.tl > 10) warn.push(`tronco inclinado ${Math.round(r.tl)}° hacia la pierna de apoyo`);
            if (r.depth != null && r.depth < .08) warn.push('baja muy poco: no se puede valorar bien');
          } else if (preset === 'land') {
            if (r.drop != null && r.drop < .08) warn.push('aterrizaje rígido (casi no flexiona)');
          } else if (r.pel != null && Math.abs(r.pel) > 6) warn.push(`pelvis inclinada ${Math.round(Math.abs(r.pel))}°`);
        } else {
          r.knee = maxOf(D('knee')); r.hip = maxOf(D('hip'));
          const b = r.b; r.trunk = S.trunk[b]; r.tib = S.tib[b]; r.diff = S.diff[b];
          { const hv = range(r.s, r.e, 'heel').filter(v => v != null).map(v => v - baseHeel); r.heel = hv.length > 2 && pct(hv, .8) > .15; }
          if (preset !== 'free') {
            if (r.diff != null && r.diff > 15 && r.knee > 45) why.push(`tronco ${Math.round(r.diff)}° más inclinado que la tibia`);
            if (r.heel) why.push('el talón se levanta');
            if (r.knee != null && r.knee < 60) warn.push(`poca profundidad (rodilla ${Math.round(r.knee)}°)`);
          }
        }
        r.v = preset === 'free' ? 'info' : why.length ? 'bad' : warn.length ? 'warn' : 'ok'; r.why = why.concat(warn);
      });
      function range(a, b, k) { const o = []; for (let i = a; i <= b; i++) o.push(S[k][i]); return o; }
    }

    /* ---------- resultados ---------- */
    const VC = { ok: ['#3ecf8e', 'Correcta'], warn: ['#f5b84a', 'Revisar'], bad: ['#ff5a5a', 'Incorrecta'], info: ['#5cc8ff', 'Medida'] };
    function render() {
      const R = A.reps, P = preset, front = A.v === 'front', timed = R.some(r => r.down != null);
      let head = '<th>Rep</th>' + (P === 'free' ? '' : '<th>Resultado</th>'), rows, notes = [];
      if (A.autoNote) notes.push(A.autoNote);
      if (A.framing) notes.push('⚠ ' + A.framing);
      if (front) {
        if (P === 'sq1') {
          if (!A.stance) notes.push('No he podido saber qué pierna apoya: graba cada pierna en un vídeo, con la otra bien levantada.');
          else notes.push(`Pierna de apoyo: <b>${SIDE[A.stance]}</b> (la detecto sola).`);
          head += (timed ? '<th>Bajada</th><th>Subida</th>' : '') + '<th>Valgo</th><th>Pelvis</th><th>Tronco</th>';
          rows = R.map((r, i) => tr(r, i, (timed ? `<td class="n">${fs(r.down)}</td><td class="n">${fs(r.up)}</td>` : '') + `<td class="n"><i style="background:${PK.colV(r.fppa)}"></i>${f0(r.fppa)}</td><td class="n">${r.pd == null ? '—' : f0(Math.max(0, r.pd))}</td><td class="n">${r.tl == null ? '—' : f0(Math.max(0, r.tl))}</td>`)).join('');
          const m = avg(R.map(r => r.fppa)); if (m != null) notes.push(`<b>Valgo medio (pico de cada repetición): ${f0(m)}.</b> Compara con la otra pierna: una diferencia de más de 9° supera el error de la medida (7,5–9°).`);
        } else {
          head += (timed && P !== 'land' ? '<th>Bajada</th><th>Subida</th>' : '') + (P === 'land' ? '<th>Vuelo</th>' : '') + '<th>Valgo dcha.</th><th>Valgo izq.</th><th>Rod./tob.</th>';
          rows = R.map((r, i) => tr(r, i, (timed && P !== 'land' ? `<td class="n">${fs(r.down)}</td><td class="n">${fs(r.up)}</td>` : '') + (P === 'land' ? `<td class="n">${fs(r.flight)}</td>` : '') + `<td class="n"><i style="background:${PK.colV(r.vR)}"></i>${f0(r.vR)}</td><td class="n"><i style="background:${PK.colV(r.vL)}"></i>${f0(r.vL)}</td><td class="n">${f2(r.kasr)}</td>`)).join('');
          const mR = avg(R.map(r => r.vR)), mL = avg(R.map(r => r.vL));
          if (mR != null || mL != null) notes.push(`<b>Valgo medio:</b> derecha ${f0(mR)}, izquierda ${f0(mL)}.`);
          if (mR != null && mL != null) { const d = Math.abs(mR - mL), w = mR > mL ? 'derecha' : 'izquierda'; notes.push(d > 9 ? `La ${w} se va hacia dentro ${Math.round(d)}° más: supera el error de la medida (7,5–9°), la diferencia probablemente es real.` : `Diferencia entre lados de ${Math.round(d)}°: dentro del error de la medida (7,5–9°).`); }
          const k = avg(R.map(r => r.kasr)); if (k != null) notes.push(`Separación rodillas/tobillos media: ${f2(k)}${k < 1 ? ' (las rodillas quedan más juntas que los tobillos)' : ''}.`);
          if (P === 'land') { if (A.noFlight) notes.push('No he visto ninguna fase de vuelo: graba el salto entero, con los pies dentro del plano.'); const ct = R.map(r => r.contact).filter(Boolean); if (ct.length) notes.push(`Tiempo de contacto en el suelo entre saltos: ${fs(avg(ct))}. Para la altura y el RSI usa el <a href="#medir/salto">medidor de salto</a>.`); }
        }
      } else {
        head += (timed ? '<th>Bajada</th><th>Subida</th>' : '') + '<th>Rodilla</th><th>Cadera</th><th>Tronco / tibia</th><th>Talón</th>';
        rows = R.map((r, i) => tr(r, i, (timed ? `<td class="n">${fs(r.down)}</td><td class="n">${fs(r.up)}</td>` : '') + `<td class="n">${f0(r.knee)}</td><td class="n">${f0(r.hip)}</td><td class="n"><i style="background:${r.diff == null ? '#888' : r.diff > 15 ? VC.bad[0] : VC.ok[0]}"></i>${f0(r.trunk)} / ${f0(r.tib)}</td><td>${r.heel ? `<i style="background:${VC.bad[0]}"></i>Sube` : `<i style="background:${VC.ok[0]}"></i>Apoyado`}</td>`)).join('');
        const d = avg(R.map(r => r.diff)); if (d != null) notes.push(Math.abs(d) <= 15 ? `Tronco y tibia casi paralelos abajo (diferencia ${Math.round(Math.abs(d))}°): reparto equilibrado entre cadera y rodilla.` : d > 0 ? `Abajo el tronco va ${Math.round(d)}° más inclinado que la tibia: más carga en cadera y espalda. Si además sube el talón, mira la dorsiflexión (R3).` : `La tibia va ${Math.round(-d)}° más inclinada que el tronco: la rodilla avanza mucho.`);
        const tb = avg(R.map(r => r.tib)); if (tb != null) notes.push(`Inclinación de la tibia abajo: ${f0(tb)} (con el talón apoyado es aproximadamente la dorsiflexión que usa).`);
        if (R.some(r => r.heel)) notes.push('El talón se levanta en alguna repetición: compensación típica de poca dorsiflexión → compruébalo en R3.');
        notes.push(`Flexión máxima de rodilla media: ${f0(avg(R.map(r => r.knee)))} · Lado medido: ${SIDE[A.side]} (el que mira a la cámara).`);
      }
      if (timed && P !== 'land') { const dn = avg(R.map(r => r.down)), up = avg(R.map(r => r.up)); notes.push(`<b>${R.length} ${R.length === 1 ? 'repetición' : 'repeticiones'}.</b> Media ${fs(dn)} bajando y ${fs(up)} subiendo${P === 'sq1' ? ' (objetivo: 2 s y 2 s)' : ''}.`); }
      notes.push('<span class="muted">Criterios: valgo (FPPA) ≤10° correcto, 10–15° revisar, >15° incorrecto · caída de pelvis >6° revisar, >10° incorrecto · de lado: tronco más de 15° por delante de la tibia o talón levantado = incorrecto. Error típico de la medida en vídeo: 7,5–9°.</span>');
      // veredicto
      let card;
      if (P === 'free') card = `<div class="verdict info"><b>Medido</b><span>${R.length} ${R.length === 1 ? 'movimiento' : 'movimientos'} detectados. Mira los ángulos en el vídeo y en la tabla.</span></div>`;
      else { const nb = R.filter(r => r.v === 'bad').length, nw = R.filter(r => r.v === 'warn').length, why = [...new Set(R.flatMap(r => r.why))].slice(0, 4);
        card = `<div class="verdict ${nb ? 'bad' : nw ? 'warn' : 'ok'}"><b>${nb ? '✖ Técnica incorrecta' : nw ? '⚠ Técnica mejorable' : '✔ Técnica correcta'}</b><span>${nb + nw ? `${nb ? nb + ' de ' + R.length + (R.length === 1 ? ' incorrecta' : ' incorrectas') : nw + ' de ' + R.length + ' a revisar'}: ${esc(why.join(' · '))}` : `${R.length === 1 ? 'La repetición cumple' : 'Las ' + R.length + ' repeticiones cumplen'} los criterios.`}</span></div>`; }
      $('#v-verd').innerHTML = card;
      const save = saveTarget();
      $('#v-res').innerHTML = `<div class="tscroll"><table class="dtab"><tr>${head}</tr>${rows}</table></div><div class="notes">${notes.map(n => `<p>${n}</p>`).join('')}</div>` +
        (save ? `<div class="savebox"><label class="chk"><input type="checkbox" id="v-rt"> Es el re-test (después del ejercicio)</label><button class="btn gold" id="v-save">${esc(save.label)}</button></div>` : '');
      $('#v-res').querySelectorAll('.rep').forEach(b => b.addEventListener('click', () => goTo(A.reps[+b.dataset.r].b)));
      const sb = $('#v-save'); if (sb) sb.addEventListener('click', () => { const ok = save.go($('#v-rt').checked); sb.textContent = ok ? '✓ ' + ok : 'No hay datos que guardar'; });
      drawChart();
    }
    const tr = (r, i, cells) => `<tr><td><button type="button" class="rep" data-r="${i}">${i + 1}</button></td>${preset === 'free' ? '' : `<td><span class="vtag" style="background:${VC[r.v][0]}">${VC[r.v][1]}</span></td>`}${cells}</tr>`;
    const mainErr = (w, none) => { if (!w.length) return none; const cnt = {}; const map = x => /hacia dentro/.test(x) ? 'Valgo' : /talón/.test(x) ? 'Talones arriba' : /pelvis/.test(x) ? 'Pelvis cae' : /tronco/.test(x) ? (preset === 'sq1' ? 'Tronco al lado' : 'Tronco inclinado') : 'Otra (abajo)';
      w.forEach(x => { const k = map(x); cnt[k] = (cnt[k] || 0) + 1; }); return Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0]; };
    function saveTarget() {
      const put = window.APP && APP.setField; if (!put) return null;
      const R = A.reps, from = (opt.from || '').toUpperCase();
      if (from && !['R1', 'R2', 'R5'].includes(from)) { const back = from[0] === 'E', key = back ? from.toLowerCase() : from.toLowerCase() + 'n';
        return { label: `Guardar en ${from} (anotaciones)`, go: rt => { const w = [...new Set(R.flatMap(r => r.why))]; const txt = `IA vídeo${rt ? ' re-test' : ''}: ${R.length} reps, ${w.length ? w.join(', ') : 'sin errores'}.`; const S = APP.state(); put(key, ((S[key] || '') + ' ' + txt).trim());
          if (from === 'H3') put('h3s.' + (rt ? 2 : 0), w.length ? (w.some(x => /tronco/.test(x)) ? 'Pecho cae' : w.some(x => /talón/.test(x)) ? 'Talones arriba' : 'Otra (abajo)') : 'Bien');
          return 'Guardado en ' + from; } }; }
      if (preset === 'sq1' && A.v === 'front' && A.stance) return { label: `Guardar en R2 (${SIDE[A.stance]})`, go: rt => { const m = avg(R.map(r => r.fppa)); if (m == null) return ''; const c = rt ? 2 : A.stance === 'R' ? 0 : 1; put('r2a.' + c, String(Math.round(m))); const g = R.some(r => r.v === 'bad') ? 'Mal' : R.some(r => r.v === 'warn') ? 'Regular' : 'Bien'; put('r2.' + c, g); const w = R.flatMap(r => r.why); put('r2e.' + c, mainErr(w, 'Ninguno')); return 'Guardado en R2'; } };
      if (preset === 'sq2') { const rb = A.v === 'front' || A.v === 'side'; if (!rb) return null; return { label: 'Guardar en R1', go: rt => { const w = R.flatMap(r => r.why); const c = rt ? '2' : null;
        const val = mainErr(w, 'Sin compensar'); if (c) put('r1.2', val); else { put('r1.0', val); put('r1.1', val); }
        const extra = [...new Set(w)]; if (extra.length > 1) { const S = APP.state(); put('r1n', ((S.r1n || '') + ' IA: ' + extra.join(', ') + '.').trim()); }
        return 'Guardado en R1'; } }; }
      if (preset === 'land' && A.v === 'front') return { label: 'Guardar aterrizaje en R5', go: rt => { const mR = avg(R.map(r => r.vR)), mL = avg(R.map(r => r.vL)); const stiff = R.some(r => r.drop != null && r.drop < .08); const lab = v => v != null && v > 10 ? 'Valgo' : stiff ? 'Rígido' : 'Blando'; if (rt) put('r5.2', lab(Math.max(mR ?? 0, mL ?? 0))); else { put('r5.0', lab(mR)); put('r5.1', lab(mL)); } return 'Guardado en R5'; } };
      return null;
    }

    /* ---------- dibujo ---------- */
    const nearest = t => { let lo = 0, hi = frames.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (frames[m].t < t) lo = m; else hi = m; } return Math.abs(frames[lo].t - t) <= Math.abs(frames[hi].t - t) ? lo : hi; };
    let drawTok = 0;
    function drawFrame(i, live) {
      const fr = frames[i]; if (!fr || !SC) return; const tok = ++drawTok;
      PK.shotImg(SC, fr.i ?? i).then(bm => { if (!bm || tok !== drawTok) return; cx.drawImage(bm, 0, 0, cv.width, cv.height); overlay(i, live); drawChart(); });
    }
    function overlay(i, live) {
      const fr = frames[i];
      const L = fr.L, k = Math.max(1, cv.width / 420), w = cv.width, h = cv.height;
      if (!L) { PK.label(cx, 10, 30 * k, 'Sin persona en este fotograma', PK.C.warn, k); return; }
      if (live || !A) { PK.skeleton(cx, L, w, h, null, k); return; }
      const S = A.S, p = j => [L[j].x * w, L[j].y * h];
      if (A.v === 'front') {
        const cR = PK.colV(S.vR[i]), cL = PK.colV(S.vL[i]), one = preset === 'sq1' && A.stance;
        PK.skeleton(cx, L, w, h, (a, b) => { if ([24, 26, 28].includes(a) && [26, 28].includes(b)) return one && A.stance !== 'R' ? PK.C.dim : cR; if ([23, 25, 27].includes(a) && [25, 27].includes(b)) return one && A.stance !== 'L' ? PK.C.dim : cL; if (a === 23 && b === 24) return preset === 'sq1' ? PK.C.gold : null; return null; }, k);
        // línea cadera-tobillo (referencia de la FPPA)
        cx.save(); cx.setLineDash([5 * k, 5 * k]); cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 1.5 * k;
        for (const s of one ? [A.stance] : ['R', 'L']) { const I = PK.ID[s]; cx.beginPath(); cx.moveTo(...p(I.h)); cx.lineTo(...p(I.a)); cx.stroke(); }
        cx.restore();
        const lab = (s, v) => { if (v == null) return; const I = PK.ID[s], kp = p(I.k), right = kp[0] > w / 2; PK.label(cx, right ? kp[0] + 14 * k : kp[0] - 14 * k, kp[1] + 8 * k, `${v >= 0 ? 'Valgo' : 'Varo'} ${Math.round(Math.abs(v))}°`, PK.colV(v), k, right ? '' : 'r'); };
        if (!one || A.stance === 'R') lab('R', S.vR[i]); if (!one || A.stance === 'L') lab('L', S.vL[i]);
        if (preset === 'sq1' && S.pel[i] != null) { const hp = PK.mid(p(23), p(24)); const base = avg(A.baseIdx.map(j => S.pel[j])) ?? 0; const pd = (S.pel[i] - base) * (A.stance === 'L' ? -1 : 1); PK.label(cx, hp[0] - 50 * k, hp[1] - 18 * k, `Pelvis ${Math.round(Math.max(0, pd))}°`, pd > 10 ? PK.C.bad : pd > 6 ? PK.C.warn : PK.C.ok, k); }
      } else {
        const I = PK.ID[A.side], bad = S.diff[i] != null && S.diff[i] > 15 && (S.knee[i] || 0) > 45, ct = bad ? PK.C.bad : PK.C.ok;
        PK.skeleton(cx, L, w, h, (a, b) => { const on = [I.s, I.h, I.k, I.a]; if (on.includes(a) && on.includes(b)) return a === I.s || b === I.s ? ct : PK.C.ok; return PK.C.dim; }, k);
        cx.save(); cx.setLineDash([6 * k, 6 * k]); cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 1.5 * k; const hp = p(I.h), ap = p(I.a); cx.beginPath(); cx.moveTo(hp[0], hp[1]); cx.lineTo(hp[0], hp[1] - 95 * k); cx.moveTo(ap[0], ap[1]); cx.lineTo(ap[0], ap[1] - 95 * k); cx.stroke(); cx.restore();
        if (S.knee[i] != null) PK.arc(cx, p(I.h), p(I.k), p(I.a), '#5cc8ff', k);
        const sp = p(I.s), kp = p(I.k);
        if (S.trunk[i] != null) PK.label(cx, sp[0] + 12 * k, sp[1], `Tronco ${Math.round(S.trunk[i])}°`, ct, k);
        if (S.hip[i] != null) { const face = (p(I.t)[0] - p(I.he)[0]) >= 0; PK.label(cx, face ? hp[0] - 14 * k : hp[0] + 14 * k, hp[1] - 10 * k, `Cadera ${Math.round(S.hip[i])}°`, '#fff', k, face ? 'r' : ''); }
        if (S.knee[i] != null) PK.label(cx, kp[0] + 14 * k, kp[1] + 6 * k, `Rodilla ${Math.round(S.knee[i])}°`, '#5cc8ff', k);
        if (S.tib[i] != null) PK.label(cx, ap[0] + 14 * k, ap[1] - 26 * k, `Tibia ${Math.round(S.tib[i])}°`, ct, k);
      }
      const ri = A.reps.findIndex(r => i >= r.s && i <= r.e);
      if (ri >= 0) { const R0 = A.reps[ri]; PK.label(cx, 8, 30 * k, `${preset === 'land' ? 'Aterrizaje' : 'Rep'} ${ri + 1}${i === R0.b ? ' · punto más bajo' : i < R0.b ? (preset === 'land' ? ' · amortiguando' : ' · bajando') : ' · subiendo'}`, '#fff', k); if (preset !== 'free') PK.label(cx, 8, 58 * k, `${VC[R0.v][1].toUpperCase()}${R0.why.length ? ': ' + R0.why[0] : ''}`, VC[R0.v][0], k); }
    }
    function drawChart() {
      const w = ch.clientWidth || 320, h = 110, d = Math.min(2, devicePixelRatio || 1); ch.width = w * d; ch.height = h * d; chx.setTransform(d, 0, 0, d, 0, 0); chx.clearRect(0, 0, w, h);
      if (!A) return;
      const T = frames.length ? frames[frames.length - 1].t || 1 : 1, X = t => 8 + (w - 16) * t / T;
      A.reps.forEach((r, i) => { chx.fillStyle = 'rgba(216,184,116,.12)'; chx.fillRect(X(frames[r.s].t), 0, Math.max(2, X(frames[r.e].t) - X(frames[r.s].t)), h); chx.fillStyle = '#d8b874'; chx.font = '700 11px Inter,sans-serif'; chx.fillText(String(i + 1), X(frames[r.b].t) - 3, 12); });
      const one = preset === 'sq1' && A.stance;
      const series = A.v === 'front' ? (one ? [[A.stance === 'R' ? 'vR' : 'vL', '#5cc8ff', 'Valgo ' + SIDE[A.stance]]] : [['vR', '#5cc8ff', 'Dcha.'], ['vL', '#f59e6b', 'Izq.']]) : [['knee', '#5cc8ff', 'Rodilla'], ['trunk', '#f59e6b', 'Tronco']];
      const all = series.flatMap(([k]) => A.S[k].filter(v => v != null)); const lo = Math.min(0, ...all), hi = Math.max(20, ...all), Y = v => h - 18 - (h - 32) * (v - lo) / (hi - lo || 1);
      if (A.v === 'front') { chx.strokeStyle = 'rgba(255,90,90,.6)'; chx.setLineDash([4, 4]); chx.beginPath(); chx.moveTo(8, Y(15)); chx.lineTo(w - 8, Y(15)); chx.stroke(); chx.strokeStyle = 'rgba(245,184,74,.5)'; chx.beginPath(); chx.moveTo(8, Y(10)); chx.lineTo(w - 8, Y(10)); chx.stroke(); chx.setLineDash([]); }
      series.forEach(([k, c, n], si) => { chx.strokeStyle = c; chx.lineWidth = 2; chx.beginPath(); let s0 = false; A.S[k].forEach((v, j) => { if (v == null) return; const x = X(frames[j].t), y = Y(v); s0 ? chx.lineTo(x, y) : chx.moveTo(x, y); s0 = true; }); chx.stroke(); chx.fillStyle = c; chx.font = '600 11px Inter,sans-serif'; chx.fillText(n, 8 + si * 90, h - 4); });
      chx.fillStyle = '#fff'; chx.fillRect(X(frames[cur] ? frames[cur].t : 0) - 1, 0, 2, h);
    }
    function goTo(i) { stopPlay(); cur = Math.max(0, Math.min(frames.length - 1, i)); drawFrame(cur); $('#v-seek').max = frames.length - 1; $('#v-seek').value = cur; }
    const setPlay = on => { const b = $('#v-play'); b.textContent = on ? '❚❚' : '▶'; b.setAttribute('aria-label', on ? 'Pausa' : 'Reproducir'); };
    const stopPlay = () => { clearInterval(playT); playT = 0; setPlay(false); };
    $('#v-play').addEventListener('click', () => { if (!A) return; if (playT) { stopPlay(); return; }
      if (cur >= frames.length - 1) cur = 0; setPlay(true);
      const dt = Math.max(30, ((frames[1]?.t - frames[0].t) || .1) * 1000 / +$('#v-rate').value);
      playT = setInterval(() => { if (cur >= frames.length - 1) { stopPlay(); return; } cur++; drawFrame(cur); $('#v-seek').value = cur; }, dt); });
    $('#v-rate').addEventListener('change', () => { if (playT) { stopPlay(); $('#v-play').click(); } });
    $('#v-seek').addEventListener('input', e => { if (!A) return; goTo(+e.target.value); });
    $('#v-back').addEventListener('click', () => A && goTo(cur - 1));
    $('#v-fwd').addEventListener('click', () => A && goTo(cur + 1));
    ch.addEventListener('click', e => { if (!A) return; const r = ch.getBoundingClientRect(); const T = frames[frames.length - 1].t; goTo(nearest((e.clientX - r.left - 8) / (r.width - 16) * T)); });
    $('#v-share').addEventListener('click', () => window.APP && APP.shareCanvas(cv, 'analisis-video.png'));
    const ro = new ResizeObserver(() => A && drawChart()); ro.observe(ch);
    return () => { ro.disconnect(); vid.pause(); stopPlay(); if (fileUrl) URL.revokeObjectURL(fileUrl); };
  } };
})();
