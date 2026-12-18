/* Goniómetro con IA sobre una foto: la app coloca los puntos sola y calcula el ángulo. */
(() => {
  const PK = window.PoseKit, T = window.TOOLS = window.TOOLS || {};
  const J = {
    knee: { n: 'Rodilla', d: 'flexión', pts: s => [s.h, s.k, s.a], val: a => 180 - a, help: 'Foto de lado. 0° = rodilla estirada.' },
    hip: { n: 'Cadera', d: 'flexión', pts: s => [s.s, s.h, s.k], val: a => 180 - a, help: 'Foto de lado. 0° = de pie y recto.' },
    tib: { n: 'Tibia', d: 'inclinación', pts: s => [s.k, s.a], vert: 1, help: 'Prueba de la pared de lado: con el talón apoyado, la inclinación de la tibia ≈ dorsiflexión (referencia ≥ 35–38°).' },
    trunk: { n: 'Tronco', d: 'inclinación', pts: s => [s.s, s.h], vert: 1, help: 'De lado (inclinación adelante) o de frente (inclinación lateral).' },
    shoulder: { n: 'Hombro', d: 'elevación', pts: s => [s.h, s.s, s.e], val: a => a, help: 'Ángulo entre el tronco y el brazo. De lado = flexión; de frente o por detrás = abducción.' },
    elbow: { n: 'Codo', d: 'flexión', pts: s => [s.s, s.e, s.w], val: a => 180 - a, help: '0° = codo estirado.' },
    fppa: { n: 'Valgo', d: 'rodilla hacia dentro', pts: s => [s.h, s.k, s.a], val: a => 180 - a, fppa: 1, help: 'Foto de frente en el punto más bajo. ≤10° correcto · 10–15° revisar · >15° incorrecto.' },
    free: { n: 'Libre', d: '3 puntos', pts: s => [s.h, s.k, s.a], val: a => a, free: 1, help: 'Arrastra los 3 puntos donde quieras: ángulo en el punto central.' }
  };
  T.photo = { title: 'Goniómetro con IA (foto)', mount(el, opt = {}) {
    let img = null, L = null, joint = 'knee', side = 'auto', P = [], drag = -1, g0 = null, W = 1, H = 1;
    el.innerHTML = `
    <div class="seg seg4" id="p-j">${Object.entries(J).map(([k, j]) => `<button type="button" data-k="${k}"><b>${j.n}</b><small>${j.d}</small></button>`).join('')}</div>
    <div class="row gap" style="margin:8px 0"><div class="seg seg3 mini" id="p-s"><button type="button" data-k="auto"><b>Lado auto</b></button><button type="button" data-k="R"><b>Derecho</b></button><button type="button" data-k="L"><b>Izquierdo</b></button></div></div>
    <div class="tip" id="p-help"></div>
    <div class="row"><label class="btn gold big" for="p-file"><span class="ic">●</span> Hacer o elegir foto</label><input type="file" id="p-file" accept="image/*" hidden></div>
    <div class="demo"><span>¿No tienes a nadie a mano? Prueba con un ejemplo:</span><button type="button" class="chipb" data-src="demo/sentadilla-foto.jpg">Sentadilla de lado</button></div>
    <p class="stat" id="p-st"></p>
    <div id="p-out" hidden>
      <div class="readout"><div><small id="p-name">Ángulo</small><b id="p-val">—</b></div><div id="p-ver"></div></div>
      <div class="stage"><canvas id="p-cv" width="800" height="600" aria-label="Foto con los puntos"></canvas></div>
      <p class="small muted">Si un punto no cae justo en la articulación, pon el dedo cerca y arrástralo: se mueve igual que tu dedo.</p>
      <div class="savebox"><select id="p-to" aria-label="Guardar en"></select><button class="btn gold" id="p-save">Guardar</button><button class="btn" id="p-share">Compartir</button></div>
    </div>`;
    const $ = s => el.querySelector(s), cv = $('#p-cv'), cx = cv.getContext('2d');
    const TARGETS = [['', 'Guardar en…'], ['r2a.0', 'R2 valgo · derecha'], ['r2a.1', 'R2 valgo · izquierda'], ['r2a.2', 'R2 valgo · re-test'], ['r3g.0', 'R3 grados de la tibia · dcha.'], ['r3g.1', 'R3 grados de la tibia · izq.'], ['r3g.2', 'R3 grados de la tibia · re-test'], ['h1l.0', 'H1 prueba en L · dcha.'], ['h1l.1', 'H1 prueba en L · izq.'], ['h1l.2', 'H1 prueba en L · re-test'], ['h2g.0', 'H2 elevación del brazo · dcha.'], ['h2g.1', 'H2 elevación del brazo · izq.'], ['h2g.2', 'H2 elevación del brazo · re-test'], ['h3t.0', 'H3 rotación torácica · dcha.'], ['h3t.1', 'H3 rotación torácica · izq.'], ['h3t.2', 'H3 rotación torácica · re-test'], ['*e1', 'E1 postura (a las anotaciones)']];
    $('#p-to').innerHTML = TARGETS.map(([v, n]) => `<option value="${v}">${n}</option>`).join(''); APP.pickFrom($('#p-to'), opt.from);
    const seg = (id, k) => el.querySelectorAll(id + ' button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
    const sync = () => { seg('#p-j', joint); seg('#p-s', side); $('#p-help').innerHTML = '<b>' + J[joint].n + '.</b> ' + J[joint].help; place(); };
    $('#p-j').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { joint = b.dataset.k; sync(); } });
    $('#p-s').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { side = b.dataset.k; sync(); } });
    el.querySelectorAll('.demo [data-src]').forEach(b => b.addEventListener('click', () => { const kb = el.querySelector('#p-j [data-k="knee"]'); if (kb) kb.click(); APP.demoFile($('#p-file'), b.dataset.src, 'image/jpeg'); }));
    $('#p-file').addEventListener('change', async e => {
      const f = e.target.files && e.target.files[0]; if (!f) return; e.target.value = '';
      const url = URL.createObjectURL(f); img = new Image(); img.onload = async () => {
        W = img.naturalWidth; H = img.naturalHeight; const s = Math.min(1, 1100 / Math.max(W, H)); cv.width = Math.round(W * s); cv.height = Math.round(H * s);
        $('#p-out').hidden = false; $('#p-st').textContent = PK.ready() ? 'Buscando las articulaciones…' : 'Cargando la IA (solo la primera vez)…'; draw();
        try { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          L = await PK.detect(c, { reset: true, smooth: false }); await PK.detect(c); L = await PK.detect(c); // 3 pasadas: la última, ya estabilizada
          $('#p-st').textContent = L ? (PK.framing(L) || 'Puntos colocados. Revisa que caigan en las articulaciones.') : 'No encuentro a la persona: que salga entera y con buena luz.';
        } catch (err) { $('#p-st').textContent = 'Error: ' + err.message; }
        place(); };
      img.src = url;
    });
    function bestSide() { if (!L) return 'R'; if (side !== 'auto') return side; if (joint === 'fppa') return 'R'; return PK.nearSide(L); }
    function place() {
      const w = cv.width, h = cv.height; const j = J[joint];
      if (L) { const s = PK.ID[bestSide()]; P = j.pts(s).map(i => [L[i].x * w, L[i].y * h]); }
      else P = joint === 'tib' || joint === 'trunk' ? [[w * .5, h * .35], [w * .52, h * .8]] : [[w * .45, h * .25], [w * .5, h * .55], [w * .48, h * .85]];
      draw();
    }
    function value() {
      const j = J[joint]; if (P.length < 2) return null;
      if (j.vert) return PK.fromVert(P[1][1] > P[0][1] ? P[1] : P[0], P[1][1] > P[0][1] ? P[0] : P[1]);
      const a = PK.ang3(P[0], P[1], P[2]); if (a == null) return null;
      let v = j.val(a);
      if (j.fppa && L) { const s = PK.ID[bestSide()], hp = PK.mid([L[23].x * cv.width, L[23].y * cv.height], [L[24].x * cv.width, L[24].y * cv.height]); const xl = P[0][0] + (P[2][0] - P[0][0]) * (P[1][1] - P[0][1]) / ((P[2][1] - P[0][1]) || 1e-6); const toward = Math.sign(hp[0] - P[0][0]) || 1; v *= Math.sign(P[1][0] - xl) === toward ? 1 : -1; }
      return v;
    }
    function draw() {
      const w = cv.width, h = cv.height, k = Math.max(1, w / 420);
      cx.clearRect(0, 0, w, h); if (img) cx.drawImage(img, 0, 0, w, h); else { cx.fillStyle = '#1b1d22'; cx.fillRect(0, 0, w, h); }
      if (L && joint !== 'free') PK.skeleton(cx, L, w, h, () => 'rgba(255,255,255,.28)', k * .7);
      const v = value(), j = J[joint], col = j.fppa ? PK.colV(v) : PK.C.gold;
      cx.save(); cx.lineCap = 'round'; cx.strokeStyle = 'rgba(0,0,0,.5)'; cx.lineWidth = 8 * k; cx.beginPath(); P.forEach((q, i) => i ? cx.lineTo(...q) : cx.moveTo(...q)); cx.stroke();
      cx.strokeStyle = col; cx.lineWidth = 4.5 * k; cx.beginPath(); P.forEach((q, i) => i ? cx.lineTo(...q) : cx.moveTo(...q)); cx.stroke(); cx.restore();
      if (j.vert && P.length === 2) { const lo = P[1][1] > P[0][1] ? P[1] : P[0]; cx.save(); cx.setLineDash([6 * k, 6 * k]); cx.strokeStyle = 'rgba(255,255,255,.7)'; cx.lineWidth = 2 * k; cx.beginPath(); cx.moveTo(lo[0], lo[1]); cx.lineTo(lo[0], lo[1] - Math.abs(P[1][1] - P[0][1])); cx.stroke(); cx.restore(); }
      else if (P.length === 3) { if (j.fppa) { cx.save(); cx.setLineDash([6 * k, 6 * k]); cx.strokeStyle = 'rgba(255,255,255,.7)'; cx.lineWidth = 2 * k; cx.beginPath(); cx.moveTo(...P[0]); cx.lineTo(...P[2]); cx.stroke(); cx.restore(); } PK.arc(cx, P[0], P[1], P[2], col, k * 1.3); }
      P.forEach((q, i) => { cx.beginPath(); cx.arc(q[0], q[1], 9 * k, 0, 7); cx.fillStyle = i === 1 && P.length === 3 ? col : '#fff'; cx.fill(); cx.lineWidth = 2.5 * k; cx.strokeStyle = '#0b0c0f'; cx.stroke(); });
      if (v != null && P.length) { const c = P[P.length === 3 ? 1 : 0]; PK.label(cx, c[0] + 16 * k, c[1] - 8 * k, Math.round(Math.abs(v)) + '°', col, k * 1.3); }
      $('#p-val').textContent = v == null ? '—' : Math.round(Math.abs(v)) + '°'; $('#p-name').textContent = j.n + (j.fppa && v != null ? (v >= 0 ? ' · valgo' : ' · varo') : ' · ' + j.d);
      $('#p-ver').innerHTML = j.fppa && v != null ? `<span class="vtag" style="background:${col}">${v <= 10 ? 'Correcto' : v <= 15 ? 'Revisar' : 'Incorrecto'}</span>` : joint === 'tib' && v != null ? `<span class="vtag" style="background:${v >= 35 ? PK.C.ok : PK.C.warn}">${v >= 35 ? 'Dorsiflexión suficiente' : 'Dorsiflexión limitada'}</span>` : '';
    }
    const toC = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.addEventListener('pointerdown', e => { if (!img) return; e.preventDefault(); const p = toC(e), tol = cv.width / (e.pointerType === 'mouse' ? 16 : 7); let b = -1, bd = tol; P.forEach((q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; b = i; } }); if (b < 0) return; drag = b; g0 = { f: p, q: P[b].slice() }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (drag < 0) return; const p = toC(e); P[drag] = [Math.max(0, Math.min(cv.width, g0.q[0] + p[0] - g0.f[0])), Math.max(0, Math.min(cv.height, g0.q[1] + p[1] - g0.f[1]))]; draw(); });
    const up = () => { drag = -1; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    ['touchstart', 'touchmove'].forEach(t => cv.addEventListener(t, e => { if (img) e.preventDefault(); }, { passive: false }));
    $('#p-save').addEventListener('click', () => { const k = $('#p-to').value, v = value(); if (!k) { APP.toast('Elige dónde guardarlo'); return; } if (v == null) return; const g = Math.round(Math.abs(v));
      if (k === '*e1') { const S = APP.state(); APP.setField('e1', ((S.e1 || '') + ' Tronco ' + g + '°').trim()); APP.toast('Guardado en E1'); return; }
      APP.setField(k, String(g)); const [f, c] = k.split('.');
      if (f === 'r2a') { APP.setField('r2.' + c, g > 15 ? 'Mal' : g > 10 ? 'Regular' : 'Bien'); APP.setField('r2e.' + c, g > 10 ? 'Valgo' : 'Ninguno'); }
      if (f === 'h2g') APP.setField('h2d.' + c, g >= 170 ? 'Normal' : 'No llega');
      APP.toast('Guardado en ' + k.slice(0, 2).toUpperCase()); });
    $('#p-share').addEventListener('click', () => APP.shareCanvas(cv, 'goniometro.png'));
    if (opt.joint && J[opt.joint]) joint = opt.joint; sync();
    return () => { };
  } };
})();
