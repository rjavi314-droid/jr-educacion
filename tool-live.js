/* Cámara en directo con IA: esqueleto y ángulos en tiempo real, cuenta repeticiones y da el veredicto de cada una. */
(() => {
  const PK = window.PoseKit, T = window.TOOLS = window.TOOLS || {};
  const SIDE = { R: 'dcha.', L: 'izq.' };
  const MODES = {
    sqf: { n: 'Sentadilla de frente', view: 'front' },
    sq1: { n: 'A 1 pierna de frente', view: 'front', one: 1 },
    sqs: { n: 'Sentadilla de lado', view: 'side' },
    free: { n: 'Ángulos libres', view: 'auto' }
  };
  T.live = { title: 'Cámara en directo con IA', mount(el) {
    let mode = 'sqf', stream = null, facing = 'environment', run = false, raf = 0, cx2 = 0, busy = false, lastL = null, sm = PK.smoother(), cplx = 0, voice = false;
    let rep = null, reps = [], base = null, fpsT = [], frozen = false;
    el.innerHTML = `
    <div class="seg seg4" id="l-mode">${Object.entries(MODES).map(([k, m]) => `<button type="button" data-k="${k}"><b>${m.n}</b></button>`).join('')}</div>
    <div class="tip" id="l-tip">Apoya el móvil quieto (en una silla, un banco o un trípode) a unos 3 m, con todo el cuerpo dentro. Cada repetición sale en verde, ámbar o rojo.</div>
    <div class="stage live" id="l-stage"><canvas id="l-cv" width="720" height="1280" aria-label="Cámara con esqueleto"></canvas>
      <div class="lhud" id="l-hud"></div><div class="lreps" id="l-reps"></div><div class="lmsg" id="l-msg"></div>
      <button class="lstart btn gold big" id="l-go">Encender cámara</button></div>
    <div class="row gap wrap" style="margin-top:10px"><button class="btn" id="l-flip" disabled>Cambiar cámara</button><button class="btn" id="l-freeze" disabled>Congelar</button><button class="btn" id="l-reset" disabled>Reiniciar reps</button><button class="btn" id="l-shot" disabled>Compartir imagen</button></div>
    <div class="row gap wrap" style="margin-top:8px"><label class="chk"><input type="checkbox" id="l-prec"> Precisión alta (más lenta)</label><label class="chk"><input type="checkbox" id="l-voice"> Avisos por voz</label></div>
    <video id="l-vid" playsinline muted autoplay class="hidvid"></video>`;
    const $ = s => el.querySelector(s), vid = $('#l-vid'), cv = $('#l-cv'), cx = cv.getContext('2d');
    const setMode = k => { mode = k; el.querySelectorAll('#l-mode button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); resetReps(); };
    $('#l-mode').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.k); });
    setMode('sqf');
    $('#l-prec').addEventListener('change', e => { cplx = e.target.checked ? 1 : 0; });
    $('#l-voice').addEventListener('change', e => { voice = e.target.checked; if (voice) say('Avisos activados'); });
    const say = t => { if (!voice || !window.speechSynthesis) return; try { const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; u.rate = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } };

    async function start() {
      $('#l-go').disabled = true; $('#l-go').textContent = 'Abriendo cámara…';
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('Este navegador no deja usar la cámara aquí. Abre la app instalada o en Safari/Chrome.');
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
        vid.srcObject = stream; await vid.play();
        $('#l-go').textContent = 'Cargando la IA…'; await PK.get(cplx); await PK.detect(vid, { reset: true, smooth: true, complexity: cplx });
        $('#l-go').hidden = true;['#l-flip', '#l-freeze', '#l-reset', '#l-shot'].forEach(s => $(s).disabled = false);
        run = true; sm = PK.smoother(); loop();
      } catch (e) { $('#l-go').disabled = false; $('#l-go').textContent = 'Encender cámara'; msg(e.name === 'NotAllowedError' ? 'Sin permiso para la cámara. Actívalo en los ajustes del navegador y vuelve a intentarlo.' : (e.message || 'No se pudo abrir la cámara.'), 1); }
    }
    let prevRaw = null, orient = 0;
    function fixLive(L) {
      if (!L) return L;
      if (MODES[mode].view !== 'side') { const d = Math.sign(L[24].x - L[23].x); if (Math.abs(orient) > .5 && d !== Math.sign(orient) && Math.abs(L[24].x - L[23].x) > .008) PK.swapLR(L); orient = orient * .92 + Math.sign(L[24].x - L[23].x) * .08; }
      if (prevRaw) PK.fixSwaps([{ L: prevRaw }, { L }], false);
      prevRaw = L; return L;
    }
    function stop() { run = false; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; }
    $('#l-go').addEventListener('click', start);
    $('#l-flip').addEventListener('click', async () => { facing = facing === 'user' ? 'environment' : 'user'; stop(); $('#l-go').hidden = false; await start(); });
    $('#l-freeze').addEventListener('click', () => { frozen = !frozen; $('#l-freeze').textContent = frozen ? 'Seguir' : 'Congelar'; if (!frozen) loop(); });
    $('#l-reset').addEventListener('click', resetReps);
    $('#l-shot').addEventListener('click', () => window.APP && APP.shareCanvas(cv, 'camara-ia.png'));
    let msgT = 0; function msg(t, keep) { const m = $('#l-msg'); m.textContent = t; m.classList.toggle('on', !!t); clearTimeout(msgT); if (t && !keep) msgT = setTimeout(() => m.classList.remove('on'), 2500); }
    function resetReps() { reps = []; rep = null; base = null; renderReps(); }

    function loop() {
      if (!run || frozen) return;
      raf = requestAnimationFrame(loop);
      const vw = vid.videoWidth, vh = vid.videoHeight; if (!vw) return;
      const s = Math.min(1, 960 / Math.max(vw, vh)); const W = Math.round(vw * s), H = Math.round(vh * s);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const mirror = facing === 'user';
      cx.save(); if (mirror) { cx.translate(W, 0); cx.scale(-1, 1); } cx.drawImage(vid, 0, 0, W, H); cx.restore();
      if (!busy) { busy = true; const t0 = performance.now(); PK.detect(vid, { complexity: cplx }).then(L => { busy = false; fpsT.push(performance.now() - t0); if (fpsT.length > 20) fpsT.shift(); lastL = sm(fixLive(L), performance.now()); step(lastL, vw, vh); }).catch(() => { busy = false; }); }
      draw(lastL, W, H, mirror);
    }
    // lógica de repeticiones
    function step(L, vw, vh) {
      if (!L) { if (++cx2 % 30 === 0) msg('No veo a nadie: que se vea el cuerpo entero.'); return; }
      const fr = PK.framing(L); if (fr && ++cx2 % 45 === 0) msg(fr);
      const M = MODES[mode]; let view = M.view; if (view === 'auto') view = PK.viewOf(L, vw, vh) > .28 ? 'front' : 'side';
      const m = PK.metrics(L, vw, vh, view); if (!m) return; m.view = view; T.live._m = m;
      if (mode === 'free') return;
      const d = m.hipY / m.leg;
      if (!base) base = { y: d, pel: m.pel ?? 0, tr: m.trunk ?? 0, n: 0 };
      if (!rep) { base.y = d < base.y ? d : base.y * .98 + d * .02; if (d - base.y < .03) { base.pel = base.pel * .9 + (m.pel ?? base.pel) * .1; base.tr = base.tr * .9 + (m.trunk ?? base.tr) * .1; } }
      const depth = d - base.y;
      if (!rep && depth > .09) rep = { t0: performance.now(), max: depth, vals: [] };
      if (rep) {
        rep.max = Math.max(rep.max, depth);
        if (depth > rep.max * .5) rep.vals.push({ ...m, stance: stanceNow(L) });
        if (depth < .04) { finish(rep); rep = null; }
      }
    }
    const stanceNow = L => { const yr = Math.max(L[28].y, L[30].y, L[32].y), yl = Math.max(L[27].y, L[29].y, L[31].y); return yr > yl + .02 ? 'R' : yl > yr + .02 ? 'L' : null; };
    function finish(r) {
      const dur = (performance.now() - r.t0) / 1000; if (dur < .5 || r.vals.length < 2) return;
      const mx = k => { const a = r.vals.map(v => v[k]).filter(v => v != null); return a.length ? Math.max(...a) : null; };
      const why = [], warn = []; const o = { n: reps.length + 1, dur };
      if (MODES[mode].view === 'front') {
        if (MODES[mode].one) {
          const st = r.vals.map(v => v.stance).filter(Boolean); const R = st.filter(s => s === 'R').length; o.stance = st.length ? (R >= st.length / 2 ? 'R' : 'L') : null;
          if (o.stance) { const sg = o.stance === 'R' ? 1 : -1; o.v = mx(o.stance === 'R' ? 'vR' : 'vL'); o.pd = Math.max(...r.vals.map(v => v.pel == null ? -99 : (v.pel - base.pel) * sg));
            if (o.v != null) { if (o.v > 15) why.push(`rodilla ${SIDE[o.stance]} dentro ${Math.round(o.v)}°`); else if (o.v > 10) warn.push(`rodilla ${SIDE[o.stance]} ${Math.round(o.v)}°`); }
            if (o.pd > 10) why.push(`pelvis cae ${Math.round(o.pd)}°`); else if (o.pd > 6) warn.push(`pelvis ${Math.round(o.pd)}°`); }
        } else {
          o.vR = mx('vR'); o.vL = mx('vL');
          for (const [s, v] of [['R', o.vR], ['L', o.vL]]) { if (v == null) continue; if (v > 15) why.push(`rodilla ${SIDE[s]} dentro ${Math.round(v)}°`); else if (v > 10) warn.push(`rodilla ${SIDE[s]} ${Math.round(v)}°`); }
        }
      } else {
        o.knee = mx('knee'); const bot = r.vals.reduce((a, b) => (b.knee || 0) > (a.knee || 0) ? b : a, r.vals[0]); o.diff = bot.diff; o.heel = mx('heel');
        if (o.diff != null && o.diff > 15 && o.knee > 45) why.push(`tronco ${Math.round(o.diff)}° > tibia`);
        if (o.knee != null && o.knee < 60) warn.push(`poca profundidad`);
      }
      o.res = why.length ? 'bad' : warn.length ? 'warn' : 'ok'; o.why = why.concat(warn);
      reps.push(o); renderReps();
      if (window.APP) APP.beep(o.res === 'ok' ? 1 : 2, o.res === 'ok' ? 990 : 440);
      say(o.res === 'ok' ? `${o.n}, bien` : `${o.n}, ${o.why[0]}`.replace('dcha.', 'derecha').replace('izq.', 'izquierda'));
    }
    function renderReps() {
      const c = { ok: 'ok', warn: 'warn', bad: 'bad' };
      $('#l-reps').innerHTML = reps.slice(-8).map(r => `<span class="lrep ${c[r.res]}" title="${r.why.join(', ')}">${r.n}</span>`).join('');
      const nb = reps.filter(r => r.res === 'bad').length, ok = reps.filter(r => r.res === 'ok').length;
      const last = reps[reps.length - 1];
      $('#l-hud').dataset.last = last ? (last.res === 'ok' ? '✔ Rep ' + last.n + ' correcta' : (last.res === 'bad' ? '✖ ' : '⚠ ') + last.why.join(' · ')) : '';
      if (reps.length) msg(`${reps.length} reps · ${ok} correctas${nb ? ' · ' + nb + ' incorrectas' : ''}`, 0);
    }
    function draw(L, W, H, mirror) {
      const k = Math.max(1, W / 420); const hud = $('#l-hud');
      if (!L) { hud.innerHTML = ''; return; }
      const Lm = mirror ? L.map(p => ({ ...p, x: 1 - p.x })) : L, m = T.live._m, p = j => [Lm[j].x * W, Lm[j].y * H];
      if (!m) { PK.skeleton(cx, Lm, W, H, null, k); return; }
      let items = [];
      if (m.view === 'front') {
        const one = MODES[mode].one, st = one ? stanceNow(L) : null;
        const cR = PK.colV(m.vR), cL = PK.colV(m.vL);
        PK.skeleton(cx, Lm, W, H, (a, b) => { if ([24, 26, 28].includes(a) && [26, 28].includes(b)) return st && st !== 'R' ? PK.C.dim : cR; if ([23, 25, 27].includes(a) && [25, 27].includes(b)) return st && st !== 'L' ? PK.C.dim : cL; return null; }, k);
        for (const s of ['R', 'L']) { const v = s === 'R' ? m.vR : m.vL; if (v == null || (st && st !== s)) continue; const I = PK.ID[s], kp = p(I.k), right = kp[0] > W / 2; PK.label(cx, right ? kp[0] + 14 * k : kp[0] - 14 * k, kp[1] + 8 * k, `${v >= 0 ? 'Valgo' : 'Varo'} ${Math.round(Math.abs(v))}°`, PK.colV(v), k, right ? '' : 'r'); }
        items = [['Valgo dcha.', m.vR, PK.colV(m.vR)], ['Valgo izq.', m.vL, PK.colV(m.vL)]];
        if (base && m.pel != null) { const pd = m.pel - base.pel; items.push(['Pelvis', Math.abs(pd), Math.abs(pd) > 10 ? PK.C.bad : Math.abs(pd) > 6 ? PK.C.warn : PK.C.ok]); }
      } else {
        const I = m.I, bad = m.diff != null && m.diff > 15 && (m.knee || 0) > 45;
        PK.skeleton(cx, Lm, W, H, (a, b) => { const on = [I.s, I.h, I.k, I.a]; return on.includes(a) && on.includes(b) ? (a === I.s || b === I.s ? (bad ? PK.C.bad : PK.C.ok) : PK.C.ok) : PK.C.dim; }, k);
        if (m.knee != null) PK.arc(cx, p(I.h), p(I.k), p(I.a), '#5cc8ff', k);
        items = [['Rodilla', m.knee, '#5cc8ff'], ['Cadera', m.hip, '#fff'], ['Tronco', m.trunk, bad ? PK.C.bad : PK.C.ok], ['Tibia', m.tib, bad ? PK.C.bad : PK.C.ok]];
      }
      const fps = fpsT.length ? Math.round(1000 / (fpsT.reduce((a, b) => a + b, 0) / fpsT.length)) : 0;
      hud.innerHTML = items.map(([n, v, c]) => `<div><small>${n}</small><b style="color:${c}">${v == null ? '—' : Math.round(v) + '°'}</b></div>`).join('') + (mode !== 'free' ? `<div class="lcount"><small>Reps</small><b>${reps.length}</b></div>` : '') + (hud.dataset.last ? `<div class="llast">${hud.dataset.last}</div>` : '') + `<div class="lfps">${fps} fps</div>`;
    }
    return () => stop();
  } };
})();
