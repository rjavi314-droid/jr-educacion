/* Herramientas sin IA: inclinómetro, CKCUEST, plancha lateral, temporizador de rotación, metrónomo de tempo y prueba de la pared. */
(() => {
  const T = window.TOOLS = window.TOOLS || {};
  const fmt = (n, d = 1) => n.toFixed(d).replace('.', ',');

  /* ---------- Inclinómetro (sensores del móvil) ---------- */
  T.incl = { title: 'Inclinómetro', mount(el, opt = {}) {
    let mode = 'tilt', zero = 0, cur = null, held = null, on = false, hist = [], stableT = 0, alpha0 = null, lastA = null;
    const M = { tilt: ['Inclinación', 'respecto a la vertical'], rot: ['Giro', 'rotación horizontal'] };
    el.innerHTML = `
    <div class="seg seg3" id="i-m"><button type="button" data-k="tilt"><b>Inclinación</b><small>tibia, brazo, tronco</small></button><button type="button" data-k="rot"><b>Giro</b><small>rotación torácica</small></button></div>
    <div class="tip" id="i-tip"></div>
    <div class="incl"><div class="dial" id="i-dial"><div class="needle" id="i-nd"></div><div class="dval"><b id="i-v">—</b><small id="i-s">pulsa Empezar</small></div></div></div>
    <div class="row gap wrap center"><button class="btn gold big" id="i-go">Empezar</button><button class="btn" id="i-zero" disabled>Poner a cero</button><button class="btn" id="i-hold" disabled>Fijar</button></div>
    <div class="savebox"><select id="i-to" aria-label="Guardar en"><option value="">Guardar en…</option><option value="r3g.0">R3 grados de la tibia · dcha.</option><option value="r3g.1">R3 grados de la tibia · izq.</option><option value="r3g.2">R3 grados de la tibia · re-test</option><option value="r4g.0">R4 rotación interna · dcha.</option><option value="r4g.1">R4 rotación interna · izq.</option><option value="r4g.2">R4 rotación interna · re-test</option><option value="h1l.0">H1 prueba en L · dcha.</option><option value="h1l.1">H1 prueba en L · izq.</option><option value="h1l.2">H1 prueba en L · re-test</option><option value="h3t.0">H3 rotación torácica · dcha.</option><option value="h3t.1">H3 rotación torácica · izq.</option><option value="h3t.2">H3 rotación torácica · re-test</option><option value="*e5">E5 cadera / torácica (a las anotaciones)</option></select><button class="btn gold" id="i-save">Guardar</button></div>
    <div class="ref" id="i-ref"></div>`;
    const $ = s => el.querySelector(s);
    const tips = { tilt: '<b>Cómo usarlo.</b> Apoya el canto largo del móvil sobre el segmento (por ejemplo, la cara anterior de la tibia en la prueba de la pared). Se fija solo cuando la lectura se queda quieta 1,5 s y suena un pitido.', rot: '<b>Cómo usarlo.</b> Sentado en la cruz, sujeta el móvil plano sobre la pica en el pecho. Pulsa «Poner a cero» mirando al frente y gira: el giro se fija solo al quedarte quieto.' };
    const refs = { tilt: '<b>Referencias.</b> Tibia en la prueba de la pared (dorsiflexión): ≥ 35–38° adecuada; diferencia entre lados &gt; 4–5° relevante. Rotación interna de cadera (boca arriba, 90/90): unos 30–40°. Rotación externa de hombro a 90°: unos 90°.', rot: '<b>Referencias.</b> Rotación torácica sentado: unos 45° por lado. Diferencia entre lados &gt; 10° relevante. El giro con el móvil es aproximado (usa el giróscopo).' };
    const sync = () => { el.querySelectorAll('#i-m button').forEach(b => b.classList.toggle('on', b.dataset.k === mode)); $('#i-tip').innerHTML = tips[mode]; $('#i-ref').innerHTML = refs[mode]; zero = 0; alpha0 = null; held = null; render(); };
    $('#i-m').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { mode = b.dataset.k; sync(); } });
    const onMotion = e => { if (mode !== 'tilt') return; const g = e.accelerationIncludingGravity; if (!g || g.x == null) return; const n = Math.hypot(g.x, g.y, g.z) || 1; const a = Math.acos(Math.min(1, Math.abs(g.y) / n)) * 180 / Math.PI; feed(a); };
    const onOri = e => { if (mode !== 'rot') return; const a = e.webkitCompassHeading != null && !e.alpha ? e.webkitCompassHeading : e.alpha; if (a == null) return; lastA = a; if (alpha0 == null) alpha0 = a; let d = a - alpha0; while (d > 180) d -= 360; while (d < -180) d += 360; feed(Math.abs(d)); };
    function feed(v) { cur = v; hist.push([performance.now(), v]); while (hist.length && hist[0][0] < performance.now() - 1500) hist.shift();
      if (held == null && hist.length > 8) { const vs = hist.map(h => h[1]), rg = Math.max(...vs) - Math.min(...vs); const val = Math.abs(v - zero); if (rg < 1.2 && val > 5 && performance.now() - stableT > 2500) { held = val; stableT = performance.now(); APP.beep(1, 1200); } }
      render(); }
    function render() { const v = held ?? (cur == null ? null : Math.abs(cur - zero)); $('#i-v').textContent = v == null ? '—' : Math.round(v) + '°'; $('#i-s').textContent = held != null ? 'Fijado · toca «Fijar» para soltar' : on ? M[mode][1] : 'pulsa Empezar'; $('#i-nd').style.transform = `rotate(${(v == null ? 0 : Math.min(180, v)) - 90}deg)`; el.querySelector('.dial').style.setProperty('--a', (v == null ? 0 : Math.min(180, v)) + 'deg'); $('#i-hold').textContent = held != null ? 'Soltar' : 'Fijar'; el.querySelector('.dial').classList.toggle('held', held != null); }
    $('#i-go').addEventListener('click', async () => {
      try { if (window.DeviceMotionEvent?.requestPermission) { const r = await DeviceMotionEvent.requestPermission(); if (r !== 'granted') throw new Error('Sin permiso para los sensores'); } if (window.DeviceOrientationEvent?.requestPermission) { try { await DeviceOrientationEvent.requestPermission(); } catch (e) { } } } catch (e) { APP.toast(e.message || 'Sin permiso para los sensores'); return; }
      if (!('DeviceMotionEvent' in window)) { APP.toast('Este dispositivo no tiene sensores de movimiento'); return; }
      window.addEventListener('devicemotion', onMotion); window.addEventListener('deviceorientation', onOri); on = true; $('#i-go').hidden = true; $('#i-zero').disabled = $('#i-hold').disabled = false; render();
      setTimeout(() => { if (cur == null) APP.toast('No llegan datos de los sensores: abre la app instalada en el móvil.'); }, 1500);
    });
    $('#i-zero').addEventListener('click', () => { if (mode === 'rot') { alpha0 = lastA; } else zero = cur ?? 0; held = null; stableT = performance.now(); render(); APP.toast('Cero puesto'); });
    $('#i-hold').addEventListener('click', () => { if (held != null) { held = null; stableT = performance.now(); } else if (cur != null) held = Math.abs(cur - zero); render(); });
    $('#i-save').addEventListener('click', () => { const k = $('#i-to').value, v = held ?? (cur == null ? null : Math.abs(cur - zero)); if (!k) { APP.toast('Elige dónde guardarlo'); return; } if (v == null) return; const g = Math.round(v);
      if (k === '*e5') { const S = APP.state(); APP.setField('e5', ((S.e5 || '') + ' ' + g + '°').trim()); APP.toast('Guardado en E5'); return; }
      APP.setField(k, String(g)); const [f, c] = k.split('.');
      if (f === 'r4g') APP.setField('r4r.' + c, g >= 35 ? 'Normal' : 'Limitada');
      APP.toast('Guardado en ' + k.slice(0, 2).toUpperCase()); });
    APP.pickFrom($('#i-to'), opt.from);
    sync();
    return () => { window.removeEventListener('devicemotion', onMotion); window.removeEventListener('deviceorientation', onOri); };
  } };

  /* ---------- CKCUEST ---------- */
  T.ckcuest = { title: 'CKCUEST · 15 s', mount(el) {
    let n = 0, end = 0, iv = 0, pre = 0;
    el.innerHTML = `<div class="tip"><b>Cómo se hace.</b> Posición de flexión de brazos con las manos en dos cintas a 91 cm. Durante 15 s toca con una mano la cinta contraria, alternando. 2 intentos con 45 s de descanso. Tú cuentas tocando el botón.</div>
    <div class="readout big2"><div><small>Tiempo</small><b id="c-t">15,0</b></div><div><small>Toques</small><b id="c-n">0</b></div></div>
    <button class="tapbig" id="c-tap" disabled>TOQUE</button>
    <div class="row gap wrap" style="margin-top:12px"><button class="btn gold big" id="c-go">Empezar (3 s de cuenta atrás)</button></div>
    <div class="savebox"><select id="c-to" aria-label="Guardar en"><option value="0">Intento 1</option><option value="1">Intento 2</option><option value="2">Re-test</option></select><button class="btn gold" id="c-save">Guardar en H5</button></div>
    <div class="ref"><b>Referencia.</b> Hombres activos ≈ 18,5 toques; las mujeres suelen puntuar algo menos. Cambio real: ≥ 3 toques.</div>`;
    const $ = s => el.querySelector(s);
    $('#c-go').addEventListener('click', () => { APP.unlock(); clearInterval(iv); n = 0; $('#c-n').textContent = 0; let c = 3; $('#c-t').textContent = c; APP.beep(1, 660); $('#c-go').disabled = true;
      pre = setInterval(() => { c--; if (c > 0) { $('#c-t').textContent = c; APP.beep(1, 660); } else { clearInterval(pre); APP.beep(1, 1200); $('#c-tap').disabled = false; end = performance.now() + 15000;
        iv = setInterval(() => { const r = Math.max(0, end - performance.now()); $('#c-t').textContent = fmt(r / 1000); if (r <= 0) { clearInterval(iv); $('#c-tap').disabled = true; $('#c-go').disabled = false; APP.beep(3, 880); APP.toast(n + ' toques'); } }, 50); } }, 1000); });
    $('#c-tap').addEventListener('pointerdown', e => { e.preventDefault(); if ($('#c-tap').disabled) return; n++; $('#c-n').textContent = n; if (navigator.vibrate) navigator.vibrate(15); });
    $('#c-save').addEventListener('click', () => { APP.setField('h5.' + $('#c-to').value, String(n)); APP.toast('Guardado en H5'); });
    return () => { clearInterval(iv); clearInterval(pre); };
  } };

  /* ---------- Plancha lateral ---------- */
  T.plancha = { title: 'Plancha lateral', mount(el) {
    const pl = { d: { t: 0, s: 0 }, i: { t: 0, s: 0 } }; let iv = 0;
    el.innerHTML = `<div class="tip"><b>Cómo se hace.</b> De lado, apoyado en el antebrazo (codo bajo el hombro) y los pies, cuerpo en línea. Para cuando la cadera caiga o se desplace. Mide los dos lados.</div>
    <div class="pl2"><div><small>Derecha</small><b id="pl-d">0 s</b><button class="btn" id="pl-bd">Iniciar</button></div><div><small>Izquierda</small><b id="pl-i">0 s</b><button class="btn" id="pl-bi">Iniciar</button></div></div>
    <div class="readout"><div><small>Cociente derecha ÷ izquierda</small><b id="pl-r">—</b></div><div id="pl-n"></div></div>
    <div class="row gap"><button class="btn gold" id="pl-save">Guardar</button><button class="btn" id="pl-reset">Reiniciar</button></div>
    <div class="ref"><b>Referencia (McGill).</b> Cociente derecha/izquierda entre 0,95 y 1,05 = equilibrado. Fuera de ese rango, un lado aguanta menos.</div>`;
    const $ = s => el.querySelector(s), val = k => (pl[k].t + (pl[k].s ? performance.now() - pl[k].s : 0)) / 1000;
    const show = () => { ['d', 'i'].forEach(k => { $('#pl-' + k).textContent = Math.floor(val(k)) + ' s'; $('#pl-b' + k).textContent = pl[k].s ? 'Parar' : 'Iniciar'; $('#pl-b' + k).classList.toggle('gold', !!pl[k].s); });
      const d = val('d'), i = val('i'); if (d > 0 && i > 0 && !pl.d.s && !pl.i.s) { const r = d / i, ok = r >= .95 && r <= 1.05; $('#pl-r').textContent = fmt(r, 2); $('#pl-n').innerHTML = `<span class="vtag" style="background:${ok ? '#3ecf8e' : '#f5b84a'}">${ok ? 'Equilibrado' : 'Desequilibrado'}</span>`; } else { $('#pl-r').textContent = '—'; $('#pl-n').innerHTML = ''; } };
    ['d', 'i'].forEach(k => $('#pl-b' + k).addEventListener('click', () => { APP.unlock(); const o = pl[k]; if (o.s) { o.t += performance.now() - o.s; o.s = 0; APP.beep(1); } else { o.s = performance.now(); APP.beep(1, 1200); } clearInterval(iv); iv = setInterval(show, 200); show(); }));
    $('#pl-reset').addEventListener('click', () => { pl.d = { t: 0, s: 0 }; pl.i = { t: 0, s: 0 }; show(); });
    $('#pl-save').addEventListener('click', () => { const d = Math.round(val('d')), i = Math.round(val('i')); if (!d || !i) { APP.toast('Mide los dos lados'); return; } APP.setField('plancha_d', d); APP.setField('plancha_i', i); APP.toast('Plancha guardada'); });
    const S = APP.state(); if (S.plancha_d) { pl.d.t = S.plancha_d * 1000; pl.i.t = (S.plancha_i || 0) * 1000; } show();
    return () => clearInterval(iv);
  } };

  /* ---------- Temporizador de rotación ---------- */
  T.rotacion = { title: 'Temporizador de estaciones', mount(el) {
    let left = 360, stn = 1, runI = 0, last = 0, warned = false, nSt = 5;
    el.innerHTML = `<div class="tip">Avisa con un pitido a falta de 1 minuto y con tres al acabar cada estación. Ponlo en el móvil del profesor o de cada pareja.</div>
    <div class="timer"><small id="rt-s">Estación 1 de 5</small><b id="rt-t">6:00</b><p id="rt-m"></p></div>
    <div class="row gap wrap center"><select id="rt-min" aria-label="Minutos" style="width:auto"><option value="6">6 min · rodilla</option><option value="5">5 min · hombro y espalda</option><option value="3">3 min</option><option value="1">1 min (prueba)</option></select><button class="btn gold big" id="rt-go">Empezar</button><button class="btn" id="rt-rs">Reiniciar</button></div>`;
    const $ = s => el.querySelector(s);
    const show = () => { const s = Math.max(0, Math.ceil(left)); $('#rt-t').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); $('#rt-s').textContent = `Estación ${stn} de ${nSt}`; };
    const reset = () => { clearInterval(runI); runI = 0; left = +$('#rt-min').value * 60; stn = 1; warned = false; $('#rt-go').textContent = 'Empezar'; $('#rt-m').textContent = ''; show(); };
    $('#rt-min').addEventListener('change', reset); $('#rt-rs').addEventListener('click', reset);
    $('#rt-go').addEventListener('click', () => { APP.unlock(); if (runI) { clearInterval(runI); runI = 0; $('#rt-go').textContent = 'Seguir'; return; }
      $('#rt-go').textContent = 'Pausa'; last = performance.now();
      runI = setInterval(() => { const n = performance.now(); left -= (n - last) / 1000; last = n;
        if (!warned && left <= 60) { warned = true; APP.beep(1); $('#rt-m').textContent = 'Un minuto: apuntad el resultado.'; }
        if (left <= 0) { APP.beep(3); if (stn < nSt) { stn++; left = +$('#rt-min').value * 60; warned = false; $('#rt-m').textContent = '¡Rotad a la siguiente estación!'; if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } else { clearInterval(runI); runI = 0; left = 0; $('#rt-go').textContent = 'Empezar'; $('#rt-m').textContent = 'Circuito terminado.'; } }
        show(); }, 250); });
    reset(); return () => clearInterval(runI);
  } };

  /* ---------- Metrónomo de tempo ---------- */
  T.tempo = { title: 'Metrónomo de tempo', mount(el) {
    let iv = 0, ph = 0, on = false;
    el.innerHTML = `<div class="tip">Marca el ritmo de la repetición: un pitido agudo para empezar a bajar y uno grave para subir. En la sentadilla a una pierna (R2): 2 s y 2 s.</div>
    <div class="timer"><small id="tp-l">Listo</small><b id="tp-p">—</b></div>
    <div class="row gap wrap center"><select id="tp-d" aria-label="Bajada" style="width:auto"><option value="2">Bajar 2 s</option><option value="3">Bajar 3 s</option><option value="4">Bajar 4 s</option></select><select id="tp-u" aria-label="Subida" style="width:auto"><option value="2">Subir 2 s</option><option value="1">Subir 1 s</option><option value="3">Subir 3 s</option></select><button class="btn gold big" id="tp-go">Empezar</button></div>`;
    const $ = s => el.querySelector(s);
    const tick = () => { const d = +$('#tp-d').value, u = +$('#tp-u').value; const down = ph === 0; $('#tp-l').textContent = down ? 'BAJA' : 'SUBE'; $('#tp-p').textContent = down ? '↓' : '↑'; APP.beep(1, down ? 1100 : 600); clearTimeout(iv); iv = setTimeout(() => { ph = 1 - ph; tick(); }, (down ? d : u) * 1000); };
    $('#tp-go').addEventListener('click', () => { APP.unlock(); on = !on; $('#tp-go').textContent = on ? 'Parar' : 'Empezar'; if (on) { ph = 0; tick(); } else { clearTimeout(iv); $('#tp-l').textContent = 'Listo'; $('#tp-p').textContent = '—'; } });
    return () => clearTimeout(iv);
  } };

  /* ---------- Prueba de dorsiflexión en pared (calculadora) ---------- */
  T.pared = { title: 'Dorsiflexión en pared', mount(el) {
    el.innerHTML = `<div class="tip"><b>Cómo se hace.</b> Medio arrodillado, rodilla de atrás en el suelo y pie de delante mirando a la pared sobre una cinta métrica. Lleva la rodilla de delante a la pared sin levantar el talón; aleja el pie hasta la distancia máxima en la que aún toca. Mide del dedo gordo a la pared. Mejor de 2 intentos.</div>
    <div class="grid2"><label class="fld"><span>Derecha (cm)</span><input type="text" inputmode="decimal" data-k="r3.0" id="pw-d"></label><label class="fld"><span>Izquierda (cm)</span><input type="text" inputmode="decimal" data-k="r3.1" id="pw-i"></label><label class="fld"><span>Re-test (cm)</span><input type="text" inputmode="decimal" data-k="r3.2" id="pw-r"></label></div>
    <div id="pw-out" class="notes"></div>
    <p class="small muted">También puedes medir los grados de la tibia con el <a href="#medir/incl?from=R3">inclinómetro</a> o con una <a href="#medir/photo?joint=tib&from=R3">foto con IA</a>.</p>
    <div class="ref"><b>Referencia.</b> Unos 12,5 cm (≈ 45°); por debajo de 10 cm, limitada. Cada cm ≈ 3,6°. Error de la prueba: 1–1,5 cm.</div>`;
    const $ = s => el.querySelector(s), num = v => { const n = parseFloat(String(v || '').replace(',', '.')); return isFinite(n) ? n : null; };
    const S = APP.state(); el.querySelectorAll('[data-k]').forEach(i => { if (S[i.dataset.k] != null) i.value = S[i.dataset.k]; i.addEventListener('input', () => { APP.setField(i.dataset.k, i.value); calc(); }); });
    function calc() { const d = num($('#pw-d').value), i = num($('#pw-i').value), r = num($('#pw-r').value), o = [];
      [[d, 'Derecha'], [i, 'Izquierda']].forEach(([x, n]) => { if (x != null) o.push(`<p><b>${n}: ${fmt(x)} cm ≈ ${Math.round(x * 3.6)}°</b> · ${x >= 12.5 ? '<span class="okc">adecuada</span>' : x >= 10 ? '<span class="warnc">algo limitada</span>' : '<span class="badc">limitada</span>'}</p>`); });
      if (d != null && i != null) { const df = Math.abs(d - i); o.push(`<p>Diferencia ${fmt(df)} cm: ${df > 1.5 ? '<b>mayor que el error (1,5 cm), es real</b>.' : 'dentro del error.'}</p>`); }
      if (r != null && d != null && i != null) { const ch = r - Math.min(d, i); o.push(`<p>Re-test ${ch >= 0 ? '+' : ''}${fmt(ch)} cm: ${ch > 1.5 ? '<b class="okc">mejora real</b>.' : 'dentro del error.'}</p>`); }
      $('#pw-out').innerHTML = o.join(''); }
    calc(); return () => { };
  } };
})();
