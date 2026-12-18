/* Medidor de salto por vídeo (método del tiempo de vuelo, como My Jump): altura, vuelo, contacto y RSI.
   La IA propone el despegue y el aterrizaje; se ajustan fotograma a fotograma. */
(() => {
  const PK = window.PoseKit, T = window.TOOLS = window.TOOLS || {};
  const G = 9.81, ms = v => v == null ? '—' : Math.round(v * 1000) + ' ms', cm = v => v == null ? '—' : (v * 100).toFixed(1).replace('.', ',') + ' cm';
  const MODES = { cmj: ['Salto normal', 'bajas un poco y saltas'], sj: ['Desde abajo', 'parado en sentadilla, sin rebote'], dj: ['Desde un cajón', 'caes y rebotas rápido'], one: ['A una pierna', 'compara las dos piernas'] };
  T.jump = { title: 'Medidor de salto', mount(el) {
    let ci = 0, SCAN = null, GY = 1, THR = .02, mode = 'cmj', slow = 1, fps = 30, M = { to: null, ld: null, c0: null }, busy = false, url = null, ser = null;
    el.innerHTML = `
    <div class="seg seg4" id="j-m">${Object.entries(MODES).map(([k, [n, d]]) => `<button type="button" data-k="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
    <div class="tip"><b>Cómo grabar.</b> Móvil quieto en el suelo o a la altura del tobillo, a 2–3 m, viendo bien los pies. Mejor a <b>60 fps</b> (Ajustes › Cámara › Grabar vídeo) o en cámara lenta. Manos en la cintura, sin doblar las rodillas en el aire.</div>
    <div class="row gap wrap"><label class="btn gold big" for="j-file"><span class="ic">●</span> Grabar o elegir vídeo</label><input type="file" id="j-file" accept="video/*" hidden>
    <div class="demo"><span>¿No tienes a nadie a mano? Prueba con un ejemplo:</span><button type="button" class="chipb" data-src="demo/salto.mp4">Salto normal</button></div>
      <select id="j-slow" aria-label="Tipo de vídeo" style="width:auto"><option value="1">Vídeo normal</option><option value="4">Cámara lenta ×4 (120 fps)</option><option value="8">Cámara lenta ×8 (240 fps)</option></select></div>
    <div class="prog" hidden id="j-prog"><div></div></div><p class="stat" id="j-st"></p>
    <div class="stage vstage" id="j-vs" hidden><video id="j-vid" playsinline muted preload="auto"></video><canvas id="j-pv" hidden></canvas></div>
    <div id="j-out" hidden>
      <div class="stage"><canvas id="j-cv" width="640" height="360" aria-label="Fotograma"></canvas></div>
      <div class="player"><button class="ib" id="j-b10" aria-label="10 fotogramas atrás">«</button><button class="ib" id="j-b1" aria-label="Fotograma anterior">‹</button><span class="tc" id="j-tc">0,000 s</span><button class="ib" id="j-f1" aria-label="Fotograma siguiente">›</button><button class="ib" id="j-f10" aria-label="10 fotogramas adelante">»</button></div>
      <input type="range" id="j-seek" min="0" max="1" step="1" value="0" aria-label="Posición">
      <div class="marks"><button class="mk" data-m="c0" id="j-mc0" hidden><small>Contacto</small><b>—</b></button><button class="mk" data-m="to"><small>Despegue</small><b>—</b></button><button class="mk" data-m="ld"><small>Aterrizaje</small><b>—</b></button></div>
      <p class="small muted" id="j-help">Toca un marcador para ir a su fotograma. Para corregirlo, muévete con ‹ › hasta el primer fotograma sin contacto (despegue) o con contacto (aterrizaje) y vuelve a tocar el marcador dos veces.</p>
      <div class="readout big3"><div><small>Altura</small><b id="j-h">—</b></div><div><small>Vuelo</small><b id="j-ft">—</b></div><div id="j-ctw" hidden><small>Contacto</small><b id="j-ct">—</b></div><div id="j-rsiw" hidden><small>RSI</small><b id="j-rsi">—</b></div></div>
      <div class="row gap wrap"><select id="j-side" aria-label="Pierna" hidden style="width:auto"><option value="">Pierna…</option><option value="D">Derecha</option><option value="I">Izquierda</option></select><button class="btn gold" id="j-save">Guardar intento</button><button class="btn" id="j-again">Otro vídeo</button></div>
    </div>
    <div id="j-hist"></div>
    <div class="ref"><b>Referencia orientativa (salto normal).</b> Adultos activos: hombres 35–45 cm, mujeres 25–35 cm. Asimetría entre piernas &gt;10–15 %: a vigilar. En el salto desde un cajón, el <b>RSI</b> (altura ÷ tiempo de contacto) indica lo reactivo que es el rebote: &lt;1 bajo, 1–1,5 medio, &gt;1,5 bueno. Error del método con 60 fps: ±2–3 cm; con 30 fps, ±4–5 cm.</div>
`;
    const $ = s => el.querySelector(s), vid = $('#j-vid'), cv = $('#j-cv'), cx = cv.getContext('2d');
    const seg = () => el.querySelectorAll('#j-m button').forEach(b => b.classList.toggle('on', b.dataset.k === mode));
    $('#j-m').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.k; seg(); ui(); if (ser) autoMarks(); });
    $('#j-slow').addEventListener('change', e => { slow = +e.target.value; calc(); });
    const ui = () => { $('#j-mc0').hidden = mode !== 'dj'; $('#j-ctw').hidden = $('#j-rsiw').hidden = mode !== 'dj'; $('#j-side').hidden = mode !== 'one'; };
    seg(); ui(); hist();
    setTimeout(() => PK.get(1).catch(() => { }), 300); // la IA se carga mientras grabas
    const seek = t => new Promise(r => { let d = false; const f = () => { if (d) return; d = true; vid.removeEventListener('seeked', f); r(); }; vid.addEventListener('seeked', f); vid.currentTime = Math.max(0, Math.min(vid.duration - .001, t)); setTimeout(f, 700); });
    const nearI = t => { const sh = SCAN && SCAN.shots; if (!sh || !sh.length) return 0; let lo = 0, hi = sh.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (sh[m].t < t) lo = m; else hi = m; } return Math.abs(sh[lo].t - t) <= Math.abs(sh[hi].t - t) ? lo : hi; };
    const curT = () => SCAN && SCAN.shots[ci] ? SCAN.shots[ci].t : 0;
    const showI = async i => { if (!SCAN) return; ci = Math.max(0, Math.min(SCAN.shots.length - 1, i)); const bm = await PK.shotImg(SCAN, ci); if (bm) { cx.drawImage(bm, 0, 0, cv.width, cv.height); draw(); } };
    const show = t => showI(nearI(t));
    $('#j-file').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; if (!f) return; e.target.value = ''; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f); M = { to: null, ld: null, c0: null }; ser = null; $('#j-out').hidden = true; $('#j-st').textContent = 'Cargando vídeo…';
      $('#j-vs').hidden = false; $('#j-vs').classList.remove('pip'); vid.hidden = false; $('#j-pv').hidden = true;
      PK.loadVideo(vid, url).then(async () => { const s = Math.min(1, 960 / Math.max(vid.videoWidth, vid.videoHeight)); cv.width = Math.round(vid.videoWidth * s); cv.height = Math.round(vid.videoHeight * s); $('#j-seek').max = vid.duration; fps = await measureFps(); analyze(); }, err => { $('#j-vs').hidden = true; $('#j-st').textContent = err.message; }); });
    $('#j-again').addEventListener('click', () => $('#j-file').click());
    el.querySelectorAll('.demo [data-src]').forEach(b => b.addEventListener('click', () => { if (busy) return; const mb = el.querySelector('#j-m [data-k="cmj"]'); if (mb) mb.click(); APP.demoFile($('#j-file'), b.dataset.src, 'video/mp4'); }));
    // fotogramas por segundo reales del vídeo (requestVideoFrameCallback); si no existe, 30
    async function measureFps() {
      if (!vid.requestVideoFrameCallback) return 30;
      return new Promise(res => { const ts = []; let n = 0; const cb = (now, md) => { ts.push(md.mediaTime); if (++n < 14 && !vid.paused) vid.requestVideoFrameCallback(cb); else done(); };
        const done = () => { vid.pause(); const d = []; for (let i = 1; i < ts.length; i++) { const x = ts[i] - ts[i - 1]; if (x > 0.001) d.push(x); } d.sort((a, b) => a - b); const f = d.length ? 1 / d[d.length >> 1] : 30; res(Math.round(Math.min(240, Math.max(15, f)))); };
        vid.currentTime = 0; vid.requestVideoFrameCallback(cb); vid.playbackRate = 1; vid.play().catch(() => res(30)); setTimeout(() => { if (n < 14) done(); }, 1600); });
    }
    async function analyze() {
      busy = true; const pr = $('#j-prog'), bar = pr.firstElementChild; pr.hidden = false;
      try {
        $('#j-st').textContent = PK.ready() ? 'Buscando el salto…' : 'Cargando la IA (solo la primera vez)…'; await PK.get(1);
        const dur = vid.duration; let k = 0;
        const pv = $('#j-pv'), pg = pv.getContext('2d');
        const pts = await PK.scanVideo(vid, { fps: Math.min(60, fps), every: fps > 40 ? 2 : 1, maxDim: 640,
          onFrame: (c, L) => { if (pv.hidden) { $('#j-vs').classList.add('pip'); pv.hidden = false; pv.width = c.width; pv.height = c.height; } if (k++ % 3 === 0) { pg.drawImage(c, 0, 0); if (L) PK.skeleton(pg, L, c.width, c.height, null, Math.max(1, c.width / 420) * .8); } },
          onProgress: p => { bar.style.width = (100 * p).toFixed(0) + '%'; $('#j-st').textContent = p < .35 ? `Leyendo el vídeo… ${Math.round(p / .35 * 100)} %` : `Buscando el salto… ${Math.round((p - .35) / .65 * 100)} %`; } });
        $('#j-vs').hidden = true; $('#j-vs').classList.remove('pip'); vid.pause();
        cv.width = pts.cw; cv.height = pts.ch; $('#j-seek').max = pts.shots.length - 1;
        ser = pts; SCAN = pts; autoMarks(); if (M.to != null) await refine(); pr.hidden = true;
        $('#j-out').hidden = false; $('#j-st').textContent = M.to != null && M.ld != null ? `Salto encontrado (${fps} fps). Revisa los fotogramas de despegue y aterrizaje.` : 'No he encontrado el salto solo: marca el despegue y el aterrizaje a mano.';
        await show(M.to ?? 0);
      } catch (e) { $('#j-st').textContent = 'Error: ' + e.message; pr.hidden = true; }
      busy = false;
    }
    // pie: punto más bajo de talones y puntas; vuelo = los dos pies por encima del suelo
    function autoMarks() {
      if (!ser) return; const H = vid.videoHeight || 1, W = vid.videoWidth || 1;
      const fy = ser.map(p => p.L ? Math.max(p.L[29].y, p.L[30].y, p.L[31].y, p.L[32].y, p.L[27].y, p.L[28].y) : null);
      const legs = ser.map(p => p.L ? (Math.hypot((p.L[24].x - p.L[28].x) * W, (p.L[24].y - p.L[28].y) * H) / H) : null).filter(v => v); legs.sort((a, b) => a - b);
      const leg = legs[legs.length >> 1] || .4; const f = PK.fill(PK.median3(fy));
      const still = f.filter((v, i) => i > 0 && i < f.length - 1 && Math.abs(f[i + 1] - f[i - 1]) < .004).sort((a, b) => b - a);
      // niveles de apoyo (suelo, cajón…): el suelo es el nivel más bajo de la imagen con bastantes fotogramas quietos
      const pool = still.length > 8 ? still : f.slice().sort((a, b) => b - a); const lv = []; let cur = [pool[0]];
      for (let i = 1; i < pool.length; i++) { if (pool[i - 1] - pool[i] > .02) { lv.push(cur); cur = []; } cur.push(pool[i]); } lv.push(cur);
      const big = lv.find(l => l.length >= pool.length * .15) || lv[0]; const ground = big[big.length >> 1], thr = .05 * leg;
      const air = f.map(v => v < ground - thr); GY = ground; THR = thr;
      // tramos en el aire
      const segs = []; let s = -1; for (let i = 0; i < air.length; i++) { if (air[i] && s < 0) s = i; if (!air[i] && s >= 0) { segs.push([s, i]); s = -1; } }
      const valid = segs.filter(([a, b]) => ser[b].t - ser[a].t > .12 && a > 0);
      let fl = null;
      if (mode === 'dj') { // el vuelo que sigue al primer contacto tras la caída
        // caída (en el aire o sobre el cajón) → contacto corto en el suelo → vuelo
        const air2 = segs.filter(([a, b]) => ser[b].t - ser[a].t > .12); M.c0 = null;
        for (let i = 0; i < air2.length - 1; i++) { const ct = ser[air2[i + 1][0]].t - ser[air2[i][1]].t; if (ct > .05 && ct < .9) { M.c0 = ser[air2[i][1]].t; fl = air2[i + 1]; break; } }
      } else fl = valid.sort((x, y) => (ser[y[1]].t - ser[y[0]].t) - (ser[x[1]].t - ser[x[0]].t))[0] || null;
      if (fl) { M.to = ser[fl[0]].t; M.ld = ser[fl[1]].t; } else { M.to = M.ld = null; }
      marks(); calc();
    }
    // refina al fotograma exacto con la IA, a la frecuencia real del vídeo
    async function refine() {
      const lim = GY - THR * .6;
      // afina con los fotogramas ya capturados (sin saltos de vídeo): mira los vecinos del punto encontrado
      if (SCAN && SCAN.shots) {
        const sh = SCAN.shots, near = t => { let b = 0; for (let i = 0; i < sh.length; i++) if (Math.abs(sh[i].t - t) < Math.abs(sh[b].t - t)) b = i; return b; };
        const fy = async i => { const L = await PK.detectShot(SCAN, i); return L ? Math.max(L[29].y, L[30].y, L[31].y, L[32].y) : null; };
        const scan = async (t0, wantAir) => { const c = near(t0); for (let i = Math.max(0, c - 3); i <= Math.min(sh.length - 1, c + 2); i++) { const y = await fy(i); if (y != null && (y < lim) === wantAir) return sh[i].t; } return t0; };
        try { $('#j-st').textContent = 'Afinando al fotograma…'; M.to = await scan(M.to, true); M.ld = await scan(M.ld, false); if (M.c0 != null) M.c0 = await scan(M.c0, false); } catch (e) { }
      }
      marks(); calc(); await show(M.to); $('#j-st').textContent = `Salto encontrado (${fps} fps). Revisa los fotogramas de despegue y aterrizaje.`;
    }
    function marks() { el.querySelectorAll('.mk').forEach(b => { const v = M[b.dataset.m]; b.querySelector('b').textContent = v == null ? '—' : v.toFixed(3).replace('.', ',') + ' s'; b.classList.toggle('set', v != null); }); }
    function calc() {
      const ft = M.to != null && M.ld != null && M.ld > M.to ? (M.ld - M.to) / slow : null;
      const h = ft ? G * ft * ft / 8 : null, ct = mode === 'dj' && M.c0 != null && M.to != null && M.to > M.c0 ? (M.to - M.c0) / slow : null;
      $('#j-h').textContent = cm(h); $('#j-ft').textContent = ms(ft); $('#j-ct').textContent = ms(ct); $('#j-rsi').textContent = h && ct ? (h / ct).toFixed(2).replace('.', ',') : '—';
      if (ft && ft > 1) APP.toast('Vuelo de más de 1 s: ¿es un vídeo a cámara lenta? Elige el tipo de vídeo.');
      return { ft, h, ct };
    }
    let lastTap = { m: null, t: 0 };
    el.querySelectorAll('.mk').forEach(b => b.addEventListener('click', async () => { const m = b.dataset.m, now = performance.now();
      if (lastTap.m === m && now - lastTap.t < 600 || M[m] == null) { M[m] = curT(); marks(); calc(); APP.toast('Marcado en este fotograma'); lastTap = { m: null, t: 0 }; return; }
      lastTap = { m, t: now }; await show(M[m]); }));
    const stepF = n => showI(ci + n);
    $('#j-b1').addEventListener('click', () => stepF(-1)); $('#j-f1').addEventListener('click', () => stepF(1)); $('#j-b10').addEventListener('click', () => stepF(-10)); $('#j-f10').addEventListener('click', () => stepF(10));
    $('#j-seek').addEventListener('input', e => showI(+e.target.value));
    function draw(Lx) {
      const k = Math.max(1, cv.width / 420), t = curT();
      $('#j-tc').textContent = t.toFixed(3).replace('.', ',') + ' s'; $('#j-seek').value = ci;
      const near = (a) => a != null && Math.abs(a - t) < .5 / fps;
      const tag = near(M.to) ? 'DESPEGUE' : near(M.ld) ? 'ATERRIZAJE' : near(M.c0) ? 'CONTACTO' : (M.to != null && M.ld != null && t > M.to && t < M.ld ? 'EN EL AIRE' : '');
      if (Lx) PK.skeleton(cx, Lx, cv.width, cv.height, null, k * .8);
      if (tag) PK.label(cx, 8, 30 * k, tag, tag === 'EN EL AIRE' ? PK.C.blue : PK.C.gold, k * 1.2);
    }
    $('#j-save').addEventListener('click', () => { const r = calc(); if (!r.h) { APP.toast('Marca despegue y aterrizaje'); return; } const side = $('#j-side').value; if (mode === 'one' && !side) { APP.toast('Elige la pierna'); return; }
      const S = APP.state(); S.saltos = S.saltos || []; S.saltos.push({ m: mode, h: +(r.h * 100).toFixed(1), ft: Math.round(r.ft * 1000), ct: r.ct ? Math.round(r.ct * 1000) : null, s: side || null, d: Date.now() }); APP.save(); hist(); const h = (r.h * 100).toFixed(1).replace('.', ','); const S2 = APP.state(); if (mode === 'one') APP.setField('r5s.' + (side === 'D' ? 0 : 1), h); else APP.setField(S2['r5s.0'] ? 'r5s.2' : 'r5s.0', h); APP.toast('Intento guardado (también en R5)'); });
    function hist() {
      const S = window.APP ? APP.state() : {}; const a = S.saltos || []; if (!a.length) { $('#j-hist').innerHTML = ''; return; }
      const by = {}; a.forEach(x => (by[x.m] = by[x.m] || []).push(x));
      let html = '<h4 class="h4">Mis intentos</h4>';
      for (const [m, l] of Object.entries(by)) { const best = Math.max(...l.map(x => x.h));
        let extra = ''; if (m === 'one') { const D = l.filter(x => x.s === 'D').map(x => x.h), I = l.filter(x => x.s === 'I').map(x => x.h); if (D.length && I.length) { const d = Math.max(...D), i = Math.max(...I), asy = Math.abs(d - i) / Math.max(d, i) * 100; extra = `<p class="small">Mejor derecha ${d} cm · izquierda ${i} cm · asimetría <b style="color:${asy > 15 ? '#ff5a5a' : asy > 10 ? '#f5b84a' : '#3ecf8e'}">${asy.toFixed(0)} %</b></p>`; } }
        html += `<div class="hrow"><b>${MODES[m][0]}</b><span>${l.map(x => `${x.s ? x.s + ' ' : ''}${String(x.h).replace('.', ',')} cm${x.ct ? ' · RSI ' + (x.h / 100 / (x.ct / 1000)).toFixed(2).replace('.', ',') : ''}`).join(' · ')}</span><small>Mejor: ${String(best).replace('.', ',')} cm</small>${extra}</div>`; }
      html += '<button class="btn small" id="j-clr">Borrar intentos</button>';
      $('#j-hist').innerHTML = html; $('#j-clr').addEventListener('click', () => { if (!confirm('¿Borrar todos los intentos de salto?')) return; APP.state().saltos = []; APP.save(); hist(); });
    }
    return () => { vid.pause(); if (url) URL.revokeObjectURL(url); };
  } };
})();
