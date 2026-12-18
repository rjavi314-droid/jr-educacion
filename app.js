/* JR Educación · Prevención — lógica de la app */
(() => {
'use strict';
const KEY = 'prevencion-practica-v1', VERSION = '18-dic · 9';
let S = {}; try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { S = {}; }
S.steps = S.steps || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : null; };
const fmt = (n, d = 1) => n.toFixed(d).replace('.', ',');
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/* ---------- utilidades globales para las herramientas ---------- */
let toastT;
const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); };
let AC = null;
const unlock = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume && AC.resume(); } catch (e) { } };
const beep = (n = 1, f = 880) => { try { unlock(); for (let i = 0; i < n; i++) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.connect(g); g.connect(AC.destination); const t0 = AC.currentTime + i * .3; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.35, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .22); o.start(t0); o.stop(t0 + .25); } } catch (e) { } };
const setField = (k, v) => { S[k] = v; save(); if (window._toolBack && location.hash.startsWith('#medir/')) { const bb = document.querySelector('.backbar'); if (bb) { bb.classList.add('pulse'); bb.textContent = '✓ Guardado · ‹ Volver a la práctica'; } } document.querySelectorAll(`[data-k="${CSS.escape(k)}"]`).forEach(el => { if (el.type === 'checkbox') el.checked = !!v; else el.value = v; }); interp(); autoSteps(); };
const shareCanvas = (cv, name) => cv.toBlob(async b => { if (!b) return; const f = new File([b], name, { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'JR Educación' }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
async function demoFile(input, src, type) {
  try { toast('Cargando ejemplo…'); const r = await fetch(src); if (!r.ok) throw new Error(r.status); const b = await r.blob();
    const f = new File([b], src.split('/').pop(), { type }); const dt = new DataTransfer(); dt.items.add(f); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); }
  catch (e) { toast('No se pudo cargar el ejemplo: abre la app con internet una vez.'); }
}
const pickFrom = (sel, from) => { if (!sel || !from) return; const p = from.toLowerCase(); const o = [...sel.options].find(x => x.value && (x.value.startsWith(p) || x.value.startsWith('*' + p))); if (o) sel.value = o.value; };
window.APP = { pickFrom, setField, state: () => S, save, toast, beep, unlock, shareCanvas, demoFile };

/* ---------- iconos ---------- */
const IC = {
  warm: '<path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/>',
  knee: '<path d="M9 3v7c0 2 1 3 3 3h1c2 0 3 1 3 3v5"/><path d="M8 21h4"/><circle cx="12.5" cy="12.5" r="2.4"/>',
  shoulder: '<circle cx="12" cy="5" r="2.2"/><path d="M5 11c2-2 4-3 7-3s5 1 7 3"/><path d="M8 9.5V20M16 9.5V20"/><path d="M19 11l2 5"/>',
  spine: '<path d="M12 3v18"/><rect x="9" y="4" width="6" height="3" rx="1"/><rect x="9" y="9" width="6" height="3" rx="1"/><rect x="9" y="14" width="6" height="3" rx="1"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8 20h8M10 17h4"/>',
  ticket: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/><path d="M8 10l3 2-3 2z"/>',
  live: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="8" r="1.6"/><path d="M12 10v4l-2 4M12 14l2 4M9 11.5h6"/>',
  photo: '<path d="M5 19L12 7l7 12"/><path d="M9.2 12.3A5 5 0 0 1 14.8 12.3"/><circle cx="12" cy="7" r="1.5"/>',
  jump: '<path d="M4 21h16"/><circle cx="12" cy="4" r="1.8"/><path d="M12 6v6M8 9l4 2 4-2M10 17l2-5 2 5"/><path d="M6 15l-2 2M18 15l2 2"/>',
  incl: '<path d="M4 18h16"/><path d="M4 18L17 7"/><path d="M10 18a6 6 0 0 0-1.6-4.2"/>',
  ckcuest: '<path d="M3 17h18"/><path d="M7 17v-3M17 17v-3"/><path d="M6 12c2-2 4-3 6-3s4 1 6 3"/><circle cx="12" cy="6" r="1.6"/>',
  plancha: '<path d="M3 19h18"/><path d="M5 19l2-4 12-5"/><circle cx="20" cy="9" r="1.5"/><path d="M7 15v4"/>',
  pared: '<path d="M18 3v18"/><path d="M6 21l3-10 5-2"/><path d="M9 11l-2 10"/><path d="M4 21h14"/>',
  tempo: '<path d="M8 21h8l-2-17h-4z"/><path d="M12 15l4-7"/><path d="M7 21h10"/>',
  rotacion: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/><path d="M10 2h4"/>',
  tool: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'
};
const svg = k => `<svg viewBox="0 0 24 24">${IC[k] || IC.tool}</svg>`;

/* ---------- herramientas ---------- */
const TOOLS_UI = [
  { id: 'video', n: 'Análisis de vídeo', d: 'Valgo, pelvis, rodilla, tronco y tempo de cada repetición', ai: 1 },
  { id: 'live', n: 'Cámara en directo', d: 'Esqueleto y ángulos en tiempo real, reps en verde o rojo', ai: 1 },
  { id: 'photo', n: 'Goniómetro en foto', d: 'Mide los grados de una articulación (rodilla, cadera, hombro…) en una foto', ai: 1 },
  { id: 'jump', n: 'Medidor de salto', d: 'Cuánto saltas, medido con el tiempo en el aire', ai: 1 },
  { id: 'incl', n: 'Inclinómetro', d: 'Grados con los sensores del móvil' },
  { id: 'pared', n: 'Dorsiflexión en pared', d: 'cm → grados y asimetría' },
  { id: 'ckcuest', n: 'CKCUEST', d: 'Cuenta atrás y contador de toques' },
  { id: 'plancha', n: 'Plancha lateral', d: 'Dos cronos y cociente de McGill' },
  { id: 'tempo', n: 'Metrónomo de tempo', d: 'Ritmo de bajada y subida' },
  { id: 'rotacion', n: 'Temporizador de estaciones', d: 'Rotación con avisos sonoros' }
];
const TOOLUSE = {}; Object.entries(window.TOOLMAP || {}).forEach(([c, l]) => l.forEach(([id]) => { (TOOLUSE[id] = TOOLUSE[id] || []).includes(c) || TOOLUSE[id].push(c); }));

/* ---------- estructura de la práctica (bloques → unidades → pasos) ---------- */
const BLK = [
  { id: 'calentamiento', n: 'Calentamiento', d: 'Observar antes de medir', ic: 'warm', min: '25 min' },
  { id: 'rodilla', n: 'Bloque 1 · Rodilla', d: '5 estaciones × 6 min', ic: 'knee', min: '70 min', rot: 6 },
  { id: 'hombro', n: 'Bloque 2 · Hombro', d: '5 estaciones × 5 min', ic: 'shoulder', min: '50 min', rot: 5 },
  { id: 'espalda', n: 'Bloque 3 · Espalda', d: 'Pacientes simulados y core de McGill', ic: 'spine', min: '50 min', rot: 5 },
  { id: 'reto', n: 'Reto final y ticket', d: 'Por equipos · 25 min', ic: 'trophy', min: '25 min' }
];
const KEYS = { rodilla: 'La rodilla suele pagar lo que no hacen la cadera y el tobillo. Se valora <b>hacia arriba y hacia abajo</b>.', hombro: 'El dolor de hombro suele explicarse por <b>movilidad, estabilidad, fuerza o técnica</b> (diap. 35). Cada estación mira una.', espalda: 'No buscamos «la estructura rota» (diap. 54): buscamos <b>qué lo provoca: flexión, extensión, rotación o carga</b> (diap. 61). Recibes un sobre con un paciente simulado: responde como dice tu tarjeta; tu pareja deduce tu intolerancia.', calentamiento: 'Antes de medir, <b>mira</b>. Escribe tu primera sospecha sobre tu pareja: luego comprobarás si las pruebas la confirman.', reto: '8 min para preparar, 3 min para presentar y demostrar un ejercicio. Después, el ticket de salida.' };

const unitsOf = b => {
  if (b === 'calentamiento') return [{ c: 'C1', t: 'Calentamiento observacional', s: 'Mira a tu pareja moverse', steps: [['Haz los ejercicios y observa', () => animBox(['marcha', 'sentadilla', 'zancada', 'bisagra_muslos', 'brazos_arriba', 'saltos_suaves'], 'Los 6 ejercicios') + warmTable()], ['Anota tu primera sospecha', () => selFld({ k: 'sospsel', l: 'Lo que más me ha llamado la atención', sel: ['', 'Rodilla hacia dentro (valgo)', 'Rodilla hacia fuera (varo)', 'Pelvis cae de un lado', 'Talones se levantan', 'Pie se hunde', 'Arco lumbar excesivo', 'Redondea la espalda', 'Brazos en «Y» / costillas se abren', 'Aterrizaje rígido o ruidoso', 'Nada llamativo', 'Otra (anótala abajo)'] }) + notesFld('sospecha', 'En qué prueba creo que se confirmará, y lo que no esté en la lista')], ['Aprende el pie trípode', () => `<p class="txt">Peso repartido entre <b>talón, base del dedo gordo y base del quinto dedo</b>. Lo usarás en todo el tren inferior.</p>` + animBox(['pie_tripode'])]] },
    { c: 'C2', t: 'Normas y método', s: 'Semáforo del dolor y el ciclo', steps: [['Lee las normas', normas], ['Entiende el método', cycleHTML]] }];
  if (b === 'reto') return [{ c: 'RF', t: 'Reto final por equipos', s: 'Un caso, 5 preguntas', steps: [['Elegid un caso', casesHTML], ['Responded las 5 preguntas', answersHTML], ['Presentad y demostrad un ejercicio', () => '<p class="txt">3 minutos por equipo. Demostrad el primer ejercicio de vuestra progresión y explicad cómo sabréis si funciona (re-test).</p>']] },
    { c: 'TS', t: 'Ticket de salida', s: 'Lo que te llevas', steps: [['Una prueba que he aprendido', () => ta('t1', 'Cómo se hace y su valor de referencia')], ['Un hallazgo mío y su re-test', () => ta('t2', 'Hallazgo, ejercicio y si cambió el re-test')], ['Lo que todavía no tengo claro', () => ta('t3', '')], ['Borra los vídeos y envía tus resultados', ticketEnd]] }];
  const B = BLOCKS[b]; const u = B.st.map(s => ({ c: s.c, t: s.t, s: [s.g, s.s].filter(Boolean).join(' · '), st: s, steps: [
    ['Mira cómo se hace', () => animBox(SA[s.c], 'Cómo se hace') + `<div class="lbl2">Qué haces</div><p class="txt">${link(s.h)}</p>`],
    ['Hazlo y observa', () => `<div class="lbl2">Qué miras</div><p class="txt">${link(s.m)}</p>` + toolBtns(s.c)],
    [s.back ? 'Anota lo que responde' : 'Mide y anota', () => recHTML(s)],
    ['Interpreta: concepto y ejemplo resuelto', () => `<div class="concept"><b>Concepto.</b> ${link(s.k)}</div>` + ejBox(s.c)],
    ['Cambiad los papeles', () => `<p class="txt">Ahora tu pareja te evalúa a ti: repetid los pasos 2 y 3. Si vais justos de tiempo, anotad solo el resultado principal.</p>`]] }));
  if (B.fix) u.push({ c: b === 'rodilla' ? 'RX' : 'HX', t: 'Del hallazgo al ejercicio', s: 'Corrige y vuelve a medir', steps: [['Busca tu hallazgo en la tabla', () => fixTable(B.fix, b) + `<p class="small muted" style="margin-top:8px">${b === 'rodilla' ? '<b>Cadena cerrada primero</b> ante una disfunción (diap. 18). <b>Isométricos</b> calman el dolor del tendón, pero no sustituyen la carga progresiva (diap. 27).' : '<b>Primero el rango, después el control:</b> si solo estiras, el rango no se queda.'}</p>`], ['Haz el ejercicio con su dosis', () => '<p class="txt">Toca el nombre del ejercicio en la tabla para ver la animación. Respeta la dosis y el semáforo del dolor.</p>'], ['Re-test: repite la prueba', () => `<p class="txt">Misma prueba, mismas condiciones (misma distancia y altura del móvil). Anota el resultado en la columna <b>Re-test</b> de la estación.</p>` + (b === 'rodilla' ? toolBtns('R2') : toolBtns('H5'))], ['Escribe tu conclusión', () => ta(b === 'rodilla' ? 'res_rod' : 'res_hom', 'Hallazgo, ejercicio y si cambió el re-test')]] });
  if (b === 'espalda') { u.push({ c: 'EX', t: '¿Qué intolerancia tiene mi pareja?', s: 'Tu conclusión', steps: [['Elige tu hipótesis', () => `<select data-k="hipotesis" aria-label="Hipótesis"><option value="">Elige…</option><option>Flexión</option><option>Extensión</option><option>Rotación con extensión</option><option>Estabilidad ante la carga</option><option>Carga (compresión)</option></select>`], ['Las dos pruebas que te dieron la pista', () => ta('pistas', '')], ['¿Acertaste? Si no, ¿qué prueba te engañó?', () => ta('acerte', '')]] });
    u.push({ c: 'MG', t: 'Core de McGill', s: '10 s por repetición, en pirámide', steps: [['Mira los 5 ejercicios', () => animBox(MG, 'Cómo se hace') + mcgillTable()], ['Hazlos: 5, 3 y 1 repeticiones', () => '<p class="txt">Mantén unos 10 s cada repetición, en pirámide descendente (5, 3 y 1). Si el cerebro percibe inestabilidad del core, frena el impulso neural: la clave es la sinergia (diap. 71).</p>'], ['Mide tu plancha lateral', () => toolBtn('plancha', 'Cronometrar la plancha lateral') + planchaSummary()]] }); }
  return u;
};
const allUnits = () => BLK.flatMap(b => unitsOf(b.id).map(u => ({ ...u, b: b.id })));
const sid = (c, i) => c + '.' + i;
const unitDone = u => u.steps.every((_, i) => S.steps[sid(u.c, i)]);
const blockProg = b => { const us = unitsOf(b); let n = 0, d = 0; us.forEach(u => u.steps.forEach((_, i) => { n++; if (S.steps[sid(u.c, i)]) d++; })); return { n, d, p: n ? d / n : 0 }; };
const totalProg = () => { let n = 0, d = 0; BLK.forEach(b => { const p = blockProg(b.id); n += p.n; d += p.d; }); return n ? d / n : 0; };
const nextStep = () => { for (const u of allUnits()) for (let i = 0; i < u.steps.length; i++) if (!S.steps[sid(u.c, i)]) return { u, i }; return null; };

/* ---------- piezas de contenido ---------- */
const ta = (k, ph) => `<textarea data-k="${k}" placeholder="${esc(ph)}" aria-label="${esc(ph || k)}"></textarea>`;
const warmTable = () => `<div class="tscroll"><table class="tb"><tr><th>Ejercicio</th><th>Qué observas</th></tr>${WARMUP.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${link(r[1])}</td></tr>`).join('')}</table></div>`;
const normas = () => `<dl class="dl"><dt>Semáforo</dt><dd>Dolor 0–2/10 sigue · 3–5/10 adapta · más de 5/10 o dolor que aumenta, para y avisa.</dd><dt>Valoración</dt><dd>No es diagnóstico. Si una prueba reproduce dolor, se deriva.</dd><dt>Vídeo</dt><dd>Solo con el móvil de tu pareja y con su permiso. Se borra al acabar. Todo se analiza en el móvil: no se sube a ningún sitio.</dd><dt>Parejas</dt><dd>En cada estación uno evalúa y el otro es evaluado; después cambiáis. Rotación cada 6 min en rodilla y cada 5 en hombro y espalda.</dd></dl>`;
const cycleHTML = () => `<div class="cycle"><div>Observar</div><div>Medir</div><div>Interpretar</div><div>Corregir</div><div class="hl">Volver a medir</div></div><p class="small muted">Si después del ejercicio la prueba cambia más que su error de medida, has encontrado algo. Si no cambia, también es información.</p>`;
const mcgillTable = () => `<div class="tscroll"><table class="tb"><tr><th>Ejercicio</th><th>Clave</th></tr>${MCGILL.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join('')}</table></div>`;
const planchaSummary = () => S.plancha_d ? `<p class="small">Guardado: derecha ${S.plancha_d} s · izquierda ${S.plancha_i} s · cociente ${fmt(S.plancha_d / S.plancha_i, 2)}</p>` : '';
const casesHTML = () => CASES.map(c => `<div class="case${S.caso === c.c ? ' sel' : ''}" data-case="${c.c}"><div class="row" style="justify-content:space-between"><b>Caso ${c.c} · ${esc(c.t.split(' · ')[1])}</b><span class="tag">${esc(c.t.split(' · ')[0])}</span></div><p style="margin:8px 0;font-size:15px">${esc(c.p)}</p><p class="small muted" style="margin:0"><b>Pruebas:</b> ${esc(c.d)}</p></div>`).join('');
const answersHTML = () => `<ol class="small muted" style="padding-left:18px;margin:0 0 8px"><li>¿Qué problema de la teoría encaja y por qué?</li><li>¿Qué hallazgos explican la sobrecarga? Ordénalos.</li><li>¿Qué 3 pruebas repetiríais para saber si el plan funciona?</li><li>4 ejercicios en orden de progresión, con dosis.</li><li>¿Cuándo derivaríais a otro profesional?</li></ol>` + [1, 2, 3, 4, 5].map(n => `<label class="fld" style="margin-top:8px"><span>Pregunta ${n}</span><textarea data-k="q${n}" style="min-height:60px"></textarea></label>`).join('');
const ticketEnd = () => `<label class="chk"><input type="checkbox" data-k="videos"> He borrado los vídeos de mi pareja</label><div class="row gap wrap" style="margin-top:10px"><button class="btn gold" data-act="copy">Copiar mis resultados</button><button class="btn" data-act="share">Enviar</button></div><p class="small muted" style="margin-top:8px">Pega el resumen en un mensaje o correo al profesor.</p>`;
const toolBtn = (id, label, opt) => `<a class="toolbtn" href="#medir/${id}${opt ? '?' + new URLSearchParams(opt) : ''}">${svg(id)}${esc(label)}</a>`;
const toolBtns = c => { const l = (window.TOOLMAP || {})[c]; return l ? `<div class="lbl2">Mídelo con la app</div><div class="toolbtns">${l.map(([id, lab, o]) => toolBtn(id, lab, Object.assign({}, o, { from: c }))).join('')}</div>` : ''; };
const ejBox = c => { const e = EJ[c]; if (!e) return ''; return `<details class="ej" open><summary>Ejemplo resuelto · ${esc(e.n)}</summary><ol><li><b>Lo que veo</b>${esc(e.v)}</li><li><b>Cómo lo mido</b>${esc(e.m)}</li><li><b>Qué significa</b>${esc(e.s)}</li><li><b>Qué hago</b>${esc(e.h)}</li></ol></details>`; };
const recRow = (r, first) => { const cols = r.cols || LR;
  const cells = [0, 1, 2].map(i => { const lab = esc(r.l + ' · ' + cols[i]); if (r.sel) return `<select data-k="${r.k}.${i}" aria-label="${lab}">${r.sel.map(o => `<option>${esc(o)}</option>`).join('')}</select>`; return `<input type="text" data-k="${r.k}.${i}" aria-label="${lab}" ${r.n ? 'inputmode="decimal"' : ''}>`; }).join('');
  const hd = first || r.cols ? `<div class="rr hd"><span class="lb"></span>${cols.map(c => `<span>${esc(c)}</span>`).join('')}</div>` : '';
  return hd + `<div class="rr"><span class="lb">${esc(r.l)}</span>${cells}</div><div class="note" data-note="${r.k}" hidden></div>`; };
const selFld = r => `<label class="fld"><span>${esc(r.l)}</span><select data-k="${r.k}" aria-label="${esc(r.l)}">${r.sel.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>`;
const notesFld = (k, ph) => `<label class="fld" style="margin-top:10px"><span>Anotaciones</span><textarea data-k="${k}" aria-label="Anotaciones" placeholder="${esc(ph)}" style="min-height:64px"></textarea></label>`;
const recHTML = s => s.back ? s.rows.map(r => r.sel ? selFld(r) : notesFld(r.k, 'Duele, no duele, cuánto (0–10)… y lo que no esté en la lista')).join('') : s.rows.filter(r => !r.ta).map((r, j) => recRow(r, j === 0)).join('') + s.rows.filter(r => r.ta).map(r => notesFld(r.k, 'Si lo que ves no está en la lista, anótalo aquí')).join('') + toolBtns(s.c).replace('Mídelo con la app', 'O mídelo con la app');
const fixTable = (f, b) => `<div class="tscroll"><table class="tb stack"><tr><th>Si el hallazgo es…</th><th>Ejercicios</th><th>Dosis</th><th>Re-test</th></tr>${f.map((r, j) => `<tr><td data-l="Hallazgo"><b>${esc(r[0])}</b></td><td data-l="Ejercicios">${esc(r[1])}${vchips((FA[b] || [])[j])}</td><td data-l="Dosis">${esc(r[2])}</td><td data-l="Re-test">${esc(r[3])}</td></tr>`).join('')}</table></div>`;

/* enlaces al diccionario dentro de los textos (primera aparición de cada término) */
const DMAP = {}; (window.DICC || []).forEach(d => { DMAP[d[0]] = d; });
const TL = (window.TERMLINKS || []).filter(([, t]) => DMAP[t]).map(([re, t]) => [new RegExp('(^|[^\\wáéíóúñ])(' + re + ')(?![\\wáéíóúñ])', 'i'), t]);
const link = txt => { let h = esc(txt); const used = new Set(); for (const [re, t] of TL) { if (used.has(t)) continue; if (re.test(h)) { h = h.replace(re, (m, pre, w) => `${pre}<button type="button" class="dt" data-term="${esc(t)}">${w}</button>`); used.add(t); } } return h; };

/* ---------- animaciones 3D ---------- */
const HAS = !!(window.AVATAR && window.SCENES);
const short = k => { const t = (SCENES[k] || SCENES3D?.[k] || {}).t || k; return t.replace(/ \((vista|.*vista).*\)$/, ''); };
const animBox = (keys, title) => HAS && keys && keys.length ? `<div class="anim" data-anims="${keys.join(',')}">${title ? `<h5>${esc(title)}</h5>` : ''}<canvas role="img" aria-label="Animación del ejercicio"></canvas><div class="cap" aria-live="polite"></div><p class="hint3d">Arrastra de lado a lado para girar el muñeco · toca para pausar</p><div class="ctl">${keys.length > 1 ? keys.map((k, i) => `<button type="button" data-ai="${i}" class="${i ? '' : 'on'}">${esc(short(k))}</button>`).join('') : ''}<button type="button" class="sp" data-act="speed" aria-label="Velocidad">1×</button><button type="button" data-act="play" aria-label="Pausa">❚❚</button></div></div>` : '';
const vchips = keys => HAS && keys && keys.length ? `<div class="vrow">${keys.map(k => `<button type="button" class="vchip" data-v="${k}">${esc(short(k))}</button>`).join('')}</div>` : '';
const use3D = k => !!(window.AVATAR3D && window.SCENES3D && SCENES3D[k] && AVATAR3D.supported());
const mkPlayer = (el, k) => { const cv = el.querySelector('canvas'), cap = el.querySelector('.cap'); if (el._p) el._p.destroy(); const d3 = use3D(k);
  if (el._kind && el._kind !== (d3 ? '3d' : '2d')) { const n = cv.cloneNode(); cv.replaceWith(n); }
  const c2 = el.querySelector('canvas'); el._p = d3 ? new AVATAR3D.Player(c2, cap, SCENES3D[k]) : new AVATAR.Player(c2, cap, SCENES[k]); el._kind = d3 ? '3d' : '2d'; };
const mount = el => { if (el._p || !HAS) return; const keys = el.dataset.anims.split(','); el._keys = keys; el._cur = keys[0]; mkPlayer(el, keys[0]); };
const unmount = el => { if (el._p) { el._p.destroy(); el._p = null; } };
window.addEventListener('avatar3d-ready', () => document.querySelectorAll('.anim').forEach(el => { if (el._p && el._kind === '2d' && use3D(el._cur)) { const sp = el._p.speed; mkPlayer(el, el._cur); el._p.speed = sp; } }));
const mountIn = root => root.querySelectorAll('.anim').forEach(a => { if (a.offsetParent !== null) mount(a); });
const unmountIn = root => root.querySelectorAll('.anim').forEach(unmount);

/* ---------- hoja inferior ---------- */
const openSheet = (title, html, onOpen) => { const sh = $('sheet'); unmountIn($('sh-b')); $('sh-t').textContent = title; $('sh-b').innerHTML = html; sh.hidden = false; bindFields($('sh-b')); if (onOpen) onOpen($('sh-b')); mountIn($('sh-b')); };
const closeSheet = () => { unmountIn($('sh-b')); $('sh-b').innerHTML = ''; $('sheet').hidden = true; };
$('sh-x').addEventListener('click', closeSheet); $('sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('sheet').hidden) closeSheet(); });
const termSheet = t => { const d = DMAP[t]; if (!d) return; openSheet(d[0], `<p><span class="tag c${d[1]}">${CATS[d[1]]}</span></p><p style="font-size:16px;color:var(--ink2)">${esc(d[2])}</p>${d[3] ? `<p class="small muted">También: ${esc(d[3])}</p>` : ''}<a class="btn small" href="#dicc?q=${encodeURIComponent(d[0])}">Ver en el diccionario</a>`); };

/* ---------- clics globales ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('.anim button, .anim canvas');
  if (b) { const box = b.closest('.anim'); mount(box); const p = box._p;
    if (b.tagName === 'CANVAS' || b.dataset.act === 'play') { const on = p.toggle(); const pb = box.querySelector('[data-act=play]'); pb.textContent = on ? '❚❚' : '▶'; pb.setAttribute('aria-label', on ? 'Pausa' : 'Reproducir'); }
    else if (b.dataset.act === 'speed') { p.speed = p.speed === 1 ? .5 : 1; b.textContent = p.speed === 1 ? '1×' : '½×'; }
    else if (b.dataset.ai != null) { const k = box._keys[+b.dataset.ai], sp = p.speed; box._cur = k; mkPlayer(box, k); box._p.speed = sp; box.querySelectorAll('[data-ai]').forEach(x => x.classList.toggle('on', x === b)); box.querySelector('[data-act=play]').textContent = '❚❚'; }
    return; }
  const v = e.target.closest('.vchip'); if (v) { const row = v.closest('.vrow'), keys = [...row.querySelectorAll('.vchip')].map(x => x.dataset.v); openSheet(short(v.dataset.v), animBox([v.dataset.v, ...keys.filter(x => x !== v.dataset.v)])); return; }
  const dt = e.target.closest('.dt'); if (dt) { termSheet(dt.dataset.term); return; }
  const cs = e.target.closest('[data-case]'); if (cs) { setField('caso', cs.dataset.case); document.querySelectorAll('[data-case]').forEach(x => x.classList.toggle('sel', x.dataset.case === S.caso)); return; }
  const act = e.target.closest('[data-act]'); if (act) {
    if (act.dataset.act === 'copy') copyRes(); else if (act.dataset.act === 'share') shareRes();
  }
});

/* ---------- campos ---------- */
const bindFields = root => root.querySelectorAll('[data-k]').forEach(el => {
  if (el._b) return; el._b = 1; const k = el.dataset.k;
  if (el.type === 'checkbox') el.checked = !!S[k]; else if (S[k] != null) el.value = S[k];
  el.addEventListener(el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input', () => {
    S[k] = el.type === 'checkbox' ? el.checked : el.value; save();
    document.querySelectorAll(`[data-k="${CSS.escape(k)}"]`).forEach(o => { if (o !== el) { if (o.type === 'checkbox') o.checked = el.checked; else o.value = el.value; } });
    if (k === 'nombre' || k === 'pareja') who(); interp(); autoSteps();
  });
});
const who = () => { const n = (S.nombre || '').trim(); $('sttl').textContent = n ? n + (S.pareja ? ' · ' + S.pareja : '') : 'JR Educación'; };

/* interpretación automática de los registros */
const setNote = (k, cls, txt) => document.querySelectorAll(`[data-note="${k}"]`).forEach(n => { if (!txt) { n.hidden = true; return; } n.hidden = false; n.className = 'note ' + cls; n.textContent = txt; });
const vv = (k, i) => num(S[k + '.' + i]);
const interp = () => {
  { const d = vv('r3', 0), i = vv('r3', 1), t = vv('r3', 2), parts = []; let cls = 'info';
    if (d != null && i != null) { const df = Math.abs(d - i); if (df > 1.5) { parts.push(`Diferencia de ${fmt(df)} cm: mayor que el error (1,5 cm), es real.`); cls = 'warn'; } else parts.push(`Diferencia de ${fmt(df)} cm: dentro del error.`); }
    [[d, 'Derecha'], [i, 'Izquierda']].forEach(([x, n]) => { if (x != null && x < 12.5) { parts.push(`${n} por debajo de unos 12,5 cm (≈ ${Math.round(x * 3.6)}°).`); cls = 'warn'; } });
    if (t != null && d != null && i != null) { const ch = t - Math.min(d, i); parts.push(ch > 1.5 ? `Re-test +${fmt(ch)} cm: mejora real.` : `Re-test ${ch >= 0 ? '+' : ''}${fmt(ch)} cm: dentro del error.`); if (ch > 1.5) cls = 'ok'; }
    setNote('r3', cls, parts.join(' ')); }
  { const d = vv('r2a', 0), i = vv('r2a', 1), t = vv('r2a', 2), parts = []; let cls = 'info';
    [[d, 'Derecha'], [i, 'Izquierda']].forEach(([x, n]) => { if (x != null) parts.push(`${n} ${Math.round(x)}°: ${x <= 10 ? 'correcto' : x <= 15 ? 'revisar' : 'incorrecto'}.`); });
    if (d != null && i != null) { const df = Math.abs(d - i); parts.push(df > 9 ? `Diferencia de ${Math.round(df)}° entre lados: mayor que el error (≈ 9°).` : `Diferencia de ${Math.round(df)}°: dentro del error.`); if (df > 9 || Math.max(d, i) > 10) cls = 'warn'; }
    if (t != null && (d != null || i != null)) { const w = Math.max(d ?? -1e9, i ?? -1e9), ch = w - t; parts.push(ch > 9 ? `Re-test ${Math.round(ch)}° menos: mejora real.` : `Re-test: cambio de ${Math.round(Math.abs(ch))}°, dentro del error.`); if (ch > 9) cls = 'ok'; }
    setNote('r2a', cls, parts.join(' ')); }
  { const a = vv('h5', 0), b = vv('h5', 1), t = vv('h5', 2), parts = []; let cls = 'info';
    const best = a != null || b != null ? Math.max(a ?? 0, b ?? 0) : null;
    if (best != null) parts.push(`Mejor intento: ${best} toques (referencia hombres activos ≈ 18,5; las mujeres suelen puntuar menos).`);
    if (t != null && best != null) { const ch = t - best; parts.push(Math.abs(ch) >= 3 ? `Re-test ${ch > 0 ? '+' : ''}${ch}: cambio real (≥ 3).` : `Re-test ${ch > 0 ? '+' : ''}${ch}: dentro del error.`); if (ch >= 3) cls = 'ok'; }
    setNote('h5', cls, parts.join(' ')); }
  { const d = vv('h1l', 0), i = vv('h1l', 1), parts = []; [[d, 'Derecha'], [i, 'Izquierda']].forEach(([x, n]) => { if (x != null) parts.push(`${n} ${Math.round(x)}°: ${x >= 45 ? 'pasa' : 'no llega a 45°'}.`); }); setNote('h1l', parts.some(p => p.includes('no llega')) ? 'warn' : 'info', parts.join(' ')); }
  { const d = vv('h3t', 0), i = vv('h3t', 1), parts = []; [[d, 'Derecha'], [i, 'Izquierda']].forEach(([x, n]) => { if (x != null) parts.push(`${n} ${Math.round(x)}°${x < 40 ? ' (por debajo de unos 45°)' : ''}.`); }); if (d != null && i != null && Math.abs(d - i) >= 10) parts.push(`Diferencia de ${Math.round(Math.abs(d - i))}° entre lados.`); setNote('h3t', parts.some(p => p.includes('por debajo') || p.includes('Diferencia')) ? 'warn' : 'info', parts.join(' ')); }
};
// paso «Mide y anota» se marca solo cuando la estación tiene algún dato
const autoSteps = () => { let ch = false; for (const b of ['rodilla', 'hombro', 'espalda']) for (const s of BLOCKS[b].st) { const has = s.rows.some(r => (s.back || r.ta) ? (S[r.k] || '').trim() : [0, 1, 2].some(i => (S[r.k + '.' + i] || '').toString().trim())); const id = sid(s.c, 2); if (has && !S.steps[id] && !S['_auto_' + id]) { S.steps[id] = true; S['_auto_' + id] = 1; ch = true; } } if (ch) { save(); refreshProgress(); } };

/* ---------- progreso ---------- */
const ringSVG = (p, size = 62) => { const r = size / 2 - 6, c = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><circle class="bg" cx="${size / 2}" cy="${size / 2}" r="${r}"/><circle class="fg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 ${size / 2} ${size / 2})"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle">${Math.round(p * 100)}%</text></svg>`; };
const refreshProgress = () => { const p = totalProg(); $('ppc').textContent = Math.round(p * 100) + ' %'; $('pring').style.strokeDashoffset = 88 * (1 - p); };

/* ---------- vistas ---------- */
const VIEWS = ['inicio', 'practica', 'bloque', 'medir', 'tool', 'dicc', 'res'];
let toolCleanup = null, curView = '';
const parseHash = () => { const h = decodeURIComponent(location.hash.slice(1)); const [path, q] = h.split('?'); const parts = path.split('/'); return { parts, q: new URLSearchParams(q || '') }; };
const route = () => {
  const { parts, q } = parseHash(); let v = parts[0] || 'inicio';
  if (toolCleanup) { try { toolCleanup(); } catch (e) { } toolCleanup = null; }
  unmountIn($('main'));
  let view = v, sub = false;
  if (v === 'practica' && parts[1]) { view = 'bloque'; sub = true; }
  if (v === 'medir' && parts[1]) { view = 'tool'; sub = true; }
  if (!VIEWS.includes(view)) view = 'inicio';
  VIEWS.forEach(x => $('v-' + x).classList.toggle('on', x === view));
  document.querySelectorAll('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.v === (view === 'bloque' ? 'practica' : view === 'tool' ? 'medir' : view)));
  $('top').classList.toggle('sub', sub);
  const title = { inicio: 'Prevención', practica: 'Práctica', medir: 'Mediciones', dicc: 'Diccionario', res: 'Resultados' };
  $('ttl').textContent = title[view] || 'Prevención';
  if (view !== 'tool') window._toolBack = null;
  if (view === 'inicio') renderHome();
  else if (view === 'practica') renderBlocks();
  else if (view === 'bloque') renderBlock(parts[1], parts[2], parts[3]);
  else if (view === 'medir') renderTools();
  else if (view === 'tool') renderTool(parts[1], Object.fromEntries(q));
  else if (view === 'dicc') renderDicc(q.get('q') || '');
  else if (view === 'res') renderRes();
  if (curView !== location.hash || !parts[2]) window.scrollTo(0, 0);
  curView = location.hash;
};
window.addEventListener('hashchange', route);
$('back').addEventListener('click', () => { if (window._toolBack && location.hash.startsWith('#medir/')) { location.hash = window._toolBack; return; } const { parts } = parseHash(); if (history.length > 1 && document.referrer !== '' || window._navd) history.back(); else location.hash = '#' + parts[0]; });
window.addEventListener('hashchange', () => { window._navd = true; }, { once: true });
$('pill').addEventListener('click', () => { location.hash = '#practica'; });

/* inicio */
function renderHome() {
  const p = totalProg(), nx = nextStep(), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone || window.top !== window || /claudeusercontent|claude\.ai/.test(location.host);
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const nb = nx ? BLK.find(b => b.id === nx.u.b) : null;
  const sched = SCHED.map(([m, d, t, b]) => { const pr = b ? blockProg(b === 'reto' ? 'reto' : b) : null; const done = pr && pr.d === pr.n; const hh = Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    return `<li ${b ? `data-b="${b}"` : ''} class="${nb && b === nb.id ? 'now' : ''}"><time>${hh}<small>${d} min</small></time><div>${esc(t)}</div><span class="st ${done ? 'done' : ''}">${pr ? (done ? '✓' : Math.round(pr.p * 100) + '%') : ''}</span></li>`; }).join('');
  $('v-inicio').innerHTML = `
  ${!standalone && !S._hideInstall ? `<div class="install"><div><b>Instala la app en tu móvil</b><p>${ios ? 'En Safari: botón <b>Compartir</b> <span aria-hidden="true">⎋</span> → <b>Añadir a pantalla de inicio</b>.' : 'En Chrome: menú <b>⋮</b> → <b>Instalar aplicación</b> (o «Añadir a pantalla de inicio»).'} Así funciona sin conexión y a pantalla completa.</p></div><button class="x" data-hide-install aria-label="Ocultar">×</button></div>` : ''}
  <div class="hero"><img class="hlogo" src="logo-jr.png" alt="JR"><div class="eyebrow">JR Educación · Práctica</div><h1>Prevención de lesiones deportivas</h1><p>Valora, mide con inteligencia artificial, corrige y vuelve a medir. Rodilla, hombro y espalda en 4 horas.</p><div class="chips"><span>5 + 5 + 5 estaciones</span><span>Mediciones con IA</span><span>${(window.DICC || []).length} términos</span></div></div>
  ${nx ? `<a class="next" href="#practica/${nx.u.b}/${nx.u.c}">${ringSVG(p)}<div><small>${p > 0 ? 'Continúa' : 'Empieza aquí'}</small><b>${esc(nx.u.c.match(/^[RHE]\d/) ? nx.u.c + ' · ' : '')}${esc(nx.u.t)}</b><span>Paso ${nx.i + 1}: ${esc(nx.u.steps[nx.i][0])}</span></div><span class="go">›</span></a>` : `<div class="next">${ringSVG(1)}<div><small>¡Completado!</small><b>Has terminado la práctica</b><span>Revisa y envía tus resultados.</span></div><a class="go" href="#res">›</a></div>`}
  <div class="card"><h3>Tu pareja de trabajo</h3><div class="grid2"><label class="fld"><span>Mi nombre</span><input type="text" data-k="nombre" autocomplete="name"></label><label class="fld"><span>Mi pareja</span><input type="text" data-k="pareja"></label></div></div>
  <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:4px"><h3 style="margin:0">Horario</h3><span class="tag">4 h · descanso de 20 min</span></div><ul class="sched">${sched}</ul></div>
  <div class="card"><h3>El método</h3>${cycleHTML()}</div>
  <div class="card"><h3>Normas</h3>${normas()}</div>`;
  bindFields($('v-inicio'));
  $('v-inicio').querySelectorAll('.sched li[data-b]').forEach(li => li.addEventListener('click', () => { location.hash = '#practica/' + li.dataset.b; }));
  const hi = $('v-inicio').querySelector('[data-hide-install]'); if (hi) hi.addEventListener('click', () => { S._hideInstall = 1; save(); hi.closest('.install').remove(); });
}

/* lista de bloques */
function renderBlocks() {
  $('v-practica').innerHTML = `<div class="bhead"><div class="eyebrow">Práctica guiada</div><h2>Paso a paso</h2><p>Cada estación tiene 5 pasos. Marca «Hecho» y la app te lleva al siguiente.</p></div>
  ${(() => { const nx = nextStep(); return nx ? `<a class="next" href="#practica/${nx.u.b}/${nx.u.c}">${ringSVG(totalProg())}<div><small>Siguiente paso</small><b>${esc(nx.u.t)}</b><span>Paso ${nx.i + 1}: ${esc(nx.u.steps[nx.i][0])}</span></div><span class="go">›</span></a>` : ''; })()}
  <div class="blocks">${BLK.map(b => { const p = blockProg(b.id); return `<a class="blk ${p.d === p.n ? 'done' : ''}" href="#practica/${b.id}"><div class="bi">${svg(b.ic)}</div><div><b>${esc(b.n)}</b><small>${esc(b.d)} · ${b.min}</small></div><span class="pc">${Math.round(p.p * 100)}%</span><div class="bar"><i style="width:${p.p * 100}%"></i></div></a>`; }).join('')}</div>
  <div class="card flat" style="margin-top:14px"><h3>Rotación de estaciones</h3><p class="small muted">Temporizador con aviso a falta de 1 minuto y al cambiar.</p><a class="btn" href="#medir/rotacion">${svg('rotacion').replace('<svg', '<svg width="20" height="20" style="stroke:var(--gold);fill:none;stroke-width:1.8"')} Abrir temporizador</a></div>`;
}

/* bloque con unidades y pasos */
function renderBlock(b, focus, stepI) {
  const B = BLK.find(x => x.id === b); if (!B) { location.hash = '#practica'; return; }
  const us = unitsOf(b);
  $('ttl').textContent = B.n.replace(/^Bloque \d · /, '');
  $('v-bloque').innerHTML = `<div class="bhead"><div class="eyebrow">${esc(B.n.includes('·') ? B.n.split(' · ')[0] : 'Práctica')} · ${B.min}</div><h2>${esc(B.n.replace(/^Bloque \d · /, ''))}</h2><p>${esc(B.d)}</p>${B.rot ? `<a class="timerchip" href="#medir/rotacion">⏱ Temporizador de ${B.rot} min</a>` : ''}</div>
  <div class="key">${KEYS[b] || ''}</div>
  ${us.map(u => phaseHTML(b, u.c) + unitHTML(u)).join('')}
  ${b !== 'reto' ? `<a class="btn full" href="#practica/${BLK[BLK.findIndex(x => x.id === b) + 1]?.id || 'reto'}" style="margin-top:6px">Siguiente bloque ›</a>` : `<a class="btn gold full" href="#res" style="margin-top:6px">Ver mis resultados ›</a>`}`;
  const root = $('v-bloque');
  bindFields(root); interp();
  root.querySelectorAll('.stn').forEach(el => {
    el.querySelector('.sh').addEventListener('click', () => toggleUnit(el));
    el.querySelectorAll('.step>.sp').forEach(sp => sp.addEventListener('click', () => toggleStep(sp.parentElement)));
    el.querySelectorAll('.donebtn').forEach(btn => btn.addEventListener('click', () => doneStep(btn.closest('.step'))));
  });
  // abre la unidad indicada o la primera sin terminar
  const target = (focus && root.querySelector(`.stn[data-c="${focus}"]`)) || [...root.querySelectorAll('.stn')].find(s => !s.classList.contains('done'));
  if (target) { openUnit(target); if (focus) setTimeout(() => { const st = stepI != null && target.querySelector(`.step[data-i="${stepI}"]`); const el2 = st || target; window.scrollTo({ top: el2.getBoundingClientRect().top + window.scrollY - 76, behavior: 'smooth' }); }, 150); }
}
/* fases dentro de cada articulación */
const PHASES = {
  rodilla: { R1: ['1', 'Observar', 'Mira cómo se mueve tu pareja y anota qué compensa.'], R3: ['2', 'Medir', 'Cuantifica lo que has visto con pruebas y números.'], RX: ['3', 'Interpretar, corregir y volver a medir', 'Elige el ejercicio según tu hallazgo y comprueba si cambia.'] },
  hombro: { H1: ['1', 'Observar', 'Pruebas en pared y de longitud muscular: mira qué limita el gesto.'], H3: ['2', 'Medir', 'Rotación, fuerza y control con números.'], HX: ['3', 'Interpretar, corregir y volver a medir', 'Elige el ejercicio según tu hallazgo y comprueba si cambia.'] },
  espalda: { E1: ['1', 'Observar y provocar', 'Busca qué posturas y movimientos provocan o alivian los síntomas.'], EX: ['2', 'Interpretar', 'Decide qué intolerancia tiene tu pareja.'], MG: ['3', 'Corregir y volver a medir', 'Core de McGill y repite la prueba que molestaba.'] }
};
const phaseHTML = (b, c) => { const p = PHASES[b] && PHASES[b][c]; return p ? `<div class="phase"><span class="pn">${p[0]}</span><div><small>Fase ${p[0]}</small><b>${esc(p[1])}</b><p>${esc(p[2])}</p></div></div>` : ''; };
const unitHTML = u => { const done = unitDone(u);
  return `<div class="stn ${done ? 'done' : ''}" data-c="${u.c}" id="u-${u.c}"><div class="sh"><span class="code">${/^[RHE]\d$/.test(u.c) ? u.c : '★'}</span><div class="tt"><b>${esc(u.t)}</b>${u.s ? `<small>${esc(u.s)}</small>` : ''}</div><span class="dots">${u.steps.map((_, i) => `<i class="${S.steps[sid(u.c, i)] ? 'on' : ''}"></i>`).join('')}</span><span class="chev"></span></div>
  <div class="stb"><div class="steps">${u.steps.map(([t, f], i) => `<div class="step ${S.steps[sid(u.c, i)] ? 'done' : ''}" data-i="${i}"><div class="sp" data-n="${i + 1}"><b>${esc(t)}</b><span class="nowtag">AHORA</span></div><div class="sc">${f()}<button type="button" class="btn ${i === u.steps.length - 1 ? 'gold' : ''} small donebtn">${S.steps[sid(u.c, i)] ? '↺ Desmarcar este paso' : i === u.steps.length - 1 ? 'Hecho · terminar' : 'Hecho · siguiente paso'}</button></div></div>`).join('')}</div></div></div>`; };
const unitSteps = el => [...el.querySelectorAll('.step')];
function markNow(el) { const steps = unitSteps(el); steps.forEach(s => s.classList.remove('now')); const n = steps.find(s => !s.classList.contains('done')); if (n) n.classList.add('now'); return n; }
function openUnit(el) { el.classList.add('open'); markNow(el); unitSteps(el).forEach(s => s.classList.add('open')); requestAnimationFrame(() => mountIn(el)); }
function toggleUnit(el) { if (el.classList.contains('open')) { el.classList.remove('open'); unmountIn(el); } else openUnit(el); }
function toggleStep(st) { const open = !st.classList.contains('open'); st.classList.toggle('open', open); if (open) requestAnimationFrame(() => mountIn(st)); else unmountIn(st); }
function undoStep(st) {
  const el = st.closest('.stn'), c = el.dataset.c, i = +st.dataset.i, id = sid(c, i), last = i === el.querySelectorAll('.step').length - 1;
  delete S.steps[id]; S['_auto_' + id] = 1; save(); st.classList.remove('done');
  st.querySelector('.donebtn').textContent = last ? 'Hecho · terminar' : 'Hecho · siguiente paso';
  el.querySelectorAll('.dots i')[i]?.classList.remove('on'); el.classList.remove('done');
  unitSteps(el).forEach(s => s.classList.remove('now')); st.classList.add('now', 'open'); refreshProgress(); toast('Paso desmarcado: puedes repetirlo');
}
function doneStep(st) {
  if (st.classList.contains('done')) { undoStep(st); return; }
  const el = st.closest('.stn'), c = el.dataset.c, i = +st.dataset.i, id = sid(c, i);
  S.steps[id] = true; save(); st.classList.add('done');
  st.querySelector('.donebtn').textContent = '↺ Desmarcar este paso';
  el.querySelectorAll('.dots i')[i]?.classList.add('on');
  const n = markNow(el); refreshProgress(); if (navigator.vibrate) navigator.vibrate(12);
  if (n) { n.classList.add('open'); requestAnimationFrame(() => { mountIn(n); n.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); return; }
  // unidad terminada
  el.classList.add('done'); el.classList.remove('open'); unmountIn(el);
  const { parts } = parseHash(); const b = parts[1]; const pr = blockProg(b);
  if (pr.d === pr.n) { confetti(); toast('¡Bloque completado! 🎉'); beep(2, 1200); }
  else { const nxt = [...document.querySelectorAll('#v-bloque .stn')].find(s => !s.classList.contains('done')); if (nxt) { toast(`${/^[RHE]\d$/.test(c) ? 'Estación ' + c : 'Apartado'} completado · Siguiente: ${nxt.querySelector('.tt b').textContent}`); openUnit(nxt); setTimeout(() => nxt.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); } }
}

/* mediciones */
function renderTools() {
  const card = t => `<a class="tcard ${t.ai ? 'ai' : ''}" href="#medir/${t.id}">${t.ai ? '<span class="ia">IA</span>' : ''}<span class="ti">${svg(t.id)}</span><b>${esc(t.n)}</b><small>${esc(t.d)}${TOOLUSE[t.id] ? ' · ' + TOOLUSE[t.id].join(', ') : ''}</small>${window.Tutor && Tutor.has(t.id) ? '<span class="tv">▶ vídeo</span>' : ''}</a>`;
  $('v-medir').innerHTML = `<div class="bhead"><div class="eyebrow">Mediciones</div><h2>Mide como un profesional</h2><p>La IA detecta las articulaciones en tu vídeo o foto y calcula los ángulos sola. Todo se procesa en el móvil.</p></div>
  <div class="secth"><h3>Con inteligencia artificial</h3><small>esqueleto automático</small></div><div class="tgrid">${TOOLS_UI.filter(t => t.ai).map(card).join('')}</div>
  <div class="secth"><h3>Sensores y cronómetros</h3><small>sin IA</small></div><div class="tgrid">${TOOLS_UI.filter(t => !t.ai).map(card).join('')}</div>
  <div class="card flat"><h3>Para que la IA mida bien</h3><ul class="small" style="margin:0;padding-left:18px;color:var(--ink2)"><li>Móvil <b>quieto</b> (apoyado o en trípode), en vertical.</li><li><b>Cuerpo entero</b> dentro del plano, de la cabeza a los pies.</li><li>A la altura de la rodilla (de frente) o de la cadera (de lado), a unos 3 m.</li><li>Buena luz, fondo despejado y ropa ajustada (pantalón corto mejor).</li><li>Una sola persona en el plano.</li></ul></div>`;
}
function renderTool(id, opt) {
  const t = TOOLS_UI.find(x => x.id === id), T = (window.TOOLS || {})[id];
  if (!t || !T) { location.hash = '#medir'; return; }
  $('ttl').textContent = t.n;
  const hasTut = window.Tutor && Tutor.has(id), secs = hasTut ? Tutor.length(id) : 0;
  const fromC = (opt.from || '').toUpperCase(), fromB = fromC && Object.keys(window.BLOCKS || {}).find(k => window.BLOCKS[k].st.some(s => s.c === fromC));
  const backTo = fromB ? `#practica/${fromB}/${fromC}/2` : null; window._toolBack = backTo;
  $('v-tool').innerHTML = (backTo ? `<a class="backbar" href="${backTo}">‹ Volver a ${esc(fromC)} · Mide y anota</a>` : '') + `<div class="thead"><div class="eyebrow">${t.ai ? 'Medición con IA' : 'Medición'}</div><h2>${esc(t.n)}</h2><p>${esc(t.d)}</p></div>
  ${hasTut ? `<button type="button" class="tutcard" id="tut-go"><span class="pl">▶</span><span><b>Vídeo: cómo se usa</b><small>${secs < 60 ? secs + ' s' : Math.floor(secs / 60) + ' min ' + (secs % 60 ? secs % 60 + ' s' : '')} · con voz y subtítulos</small></span></button>` : ''}<div id="tool-body"></div>`;
  if (hasTut) { $('tut-go').addEventListener('click', () => { APP.unlock && APP.unlock(); Tutor.open(id); }); const seen = S._tut || (S._tut = {}); if (!seen[id]) { seen[id] = 1; save(); setTimeout(() => { if (location.hash.startsWith('#medir/' + id)) Tutor.open(id); }, 350); } }
  try { toolCleanup = T.mount($('tool-body'), opt) || null; } catch (e) { $('tool-body').innerHTML = `<p class="note warn">No se pudo abrir esta herramienta: ${esc(e.message)}</p>`; }
  if (opt.joint) { const b = $('tool-body').querySelector(`#p-j [data-k="${opt.joint}"]`); if (b) b.click(); }
}

/* diccionario */
const CATS = { A: 'Anatomía', B: 'Biomecánica', L: 'Lesiones y patologías', P: 'Pruebas y valoración', E: 'Entrenamiento y ejercicio', F: 'Fisiología', R: 'Rehabilitación y tratamiento' };
let dCat = '', dIdx = null;
function renderDicc(q0) {
  if (!dIdx) dIdx = (window.DICC || []).map(d => ({ d, t: norm(d[0]), s: norm(d[3] || ''), b: norm(d[2]) })).sort((a, b) => a.t.localeCompare(b.t, 'es'));
  $('v-dicc').innerHTML = `<div class="bhead"><div class="eyebrow">Diccionario</div><h2>${dIdx.length} términos deportivos</h2><p>Anatomía, biomecánica, lesiones, pruebas y entrenamiento. Escribe lo que buscas.</p></div>
  <div class="dsearch"><div class="in">${svg('search')}<input type="search" id="dq" placeholder="Ej.: valgo, LCA, tendinopatía, RSI…" autocomplete="off" aria-label="Buscar en el diccionario"></div>
  <div class="dcats" id="dcats"><button data-c="" class="${dCat ? '' : 'on'}">Todo</button>${Object.entries(CATS).map(([k, n]) => `<button data-c="${k}" class="${dCat === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
  <div class="dcount" id="dcount"></div><div id="dlist"></div>`;
  const inp = $('dq'); inp.value = q0;
  const run = () => {
    const q = norm(inp.value.trim()), words = q.split(/\s+/).filter(Boolean);
    let res = dIdx.filter(x => !dCat || x.d[1] === dCat);
    if (words.length) { res = res.map(x => { let sc = 0; for (const w of words) { if (x.t.startsWith(w)) sc += 10; else if (x.t.includes(w)) sc += 6; else if (x.s.includes(w)) sc += 5; else if (x.b.includes(w)) sc += 1; else { sc = -1; break; } } return [sc, x]; }).filter(r => r[0] > 0).sort((a, b) => b[0] - a[0] || a[1].t.localeCompare(b[1].t)).map(r => r[1]); }
    const hl = s => { let h = esc(s); if (!words.length) return h; for (const w of words) { const src = norm(h); const idx = src.indexOf(w); if (idx >= 0 && !src.slice(0, idx).includes('<mark')) h = h.slice(0, idx) + '<mark>' + h.slice(idx, idx + w.length) + '</mark>' + h.slice(idx + w.length); } return h; };
    $('dcount').textContent = words.length ? `${res.length} resultado${res.length === 1 ? '' : 's'}` : `${res.length} términos · de la A a la Z`;
    const list = res.slice(0, 120);
    $('dlist').innerHTML = list.length ? list.map(({ d }) => `<div class="dterm"><h4>${hl(d[0])} <span class="tag c${d[1]}">${CATS[d[1]]}</span></h4><p>${esc(d[2])}</p>${d[3] ? `<div class="syn">También: ${esc(d[3])}</div>` : ''}</div>`).join('') + (res.length > 120 ? `<p class="small muted">Mostrando 120 de ${res.length}. Escribe para afinar.</p>` : '') : `<div class="card flat"><b>No encuentro «${esc(inp.value)}».</b><p class="small muted" style="margin:6px 0 0">Prueba con otra palabra o sin tildes. Ejemplos: <a href="#dicc?q=cruzado">cruzado</a>, <a href="#dicc?q=hombro">hombro</a>, <a href="#dicc?q=salto">salto</a>.</p></div>`;
  };
  let t0; inp.addEventListener('input', () => { clearTimeout(t0); t0 = setTimeout(run, 80); });
  $('dcats').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; dCat = b.dataset.c; $('dcats').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); run(); });
  run();
}

/* resultados */
const summary = () => { const L = []; const add = (a, b) => { if (b != null && String(b).trim() !== '') L.push(a + ': ' + String(b).trim()); };
  L.push('PRÁCTICA · PREVENCIÓN EN LESIONES DEPORTIVAS (JR Educación)'); add('Nombre', S.nombre); add('Pareja', S.pareja); L.push('Progreso: ' + Math.round(totalProg() * 100) + ' %'); add('Primera sospecha', [S.sospsel, S.sospecha].filter(Boolean).join(' · '));
  for (const b of Object.keys(BLOCKS)) { L.push('', '== ' + b.toUpperCase() + ' =='); for (const s of BLOCKS[b].st) for (const r of s.rows) { if (s.back || r.ta) { add(s.c + ' ' + r.l, S[r.k]); continue; } const cols = r.cols || LR; const vals = [0, 1, 2].map(i => S[r.k + '.' + i]).map((x, i) => x ? cols[i] + ' ' + x : '').filter(Boolean); if (vals.length) L.push(s.c + ' ' + r.l + ': ' + vals.join(' · ')); } }
  add('Resultado rodilla', S.res_rod); add('Resultado hombro', S.res_hom); add('Hipótesis espalda', S.hipotesis); add('Pistas', S.pistas); add('¿Acerté?', S.acerte);
  if (S.plancha_d) L.push(`Plancha lateral: derecha ${S.plancha_d} s · izquierda ${S.plancha_i} s · cociente ${fmt(S.plancha_d / S.plancha_i, 2)}`);
  const inc = [['incl_dfD', 'Tibia dcha.'], ['incl_dfI', 'Tibia izq.'], ['incl_riD', 'RI cadera dcha.'], ['incl_riI', 'RI cadera izq.']].filter(([k]) => S[k]); if (inc.length) L.push('Inclinómetro: ' + inc.map(([k, n]) => `${n} ${S[k]}°`).join(' · '));
  if (S.saltos?.length) L.push('Saltos: ' + S.saltos.map(x => `${x.m.toUpperCase()}${x.s ? ' ' + x.s : ''} ${String(x.h).replace('.', ',')} cm`).join(' · '));
  L.push('', '== RETO =='); add('Caso', S.caso); [1, 2, 3, 4, 5].forEach(n => add('P' + n, S['q' + n]));
  L.push('', '== TICKET DE SALIDA =='); add('1', S.t1); add('2', S.t2); add('3', S.t3); L.push('Vídeos borrados: ' + (S.videos ? 'sí' : 'no'));
  return L.join('\n'); };
async function copyRes() { try { await navigator.clipboard.writeText(summary()); toast('Resumen copiado'); } catch (e) { toast('No se pudo copiar'); } }
async function shareRes() { const t = summary(); try { if (navigator.share) { await navigator.share({ title: 'Mis resultados · Práctica de prevención', text: t }); return; } } catch (e) { if (e.name === 'AbortError') return; } copyRes(); }
function renderRes() {
  const rows = []; const pv = (k, cols) => [0, 1, 2].map(i => S[k + '.' + i] ? `${(cols || LR)[i]} ${esc(S[k + '.' + i])}` : '').filter(Boolean).join(' · ');
  for (const b of Object.keys(BLOCKS)) for (const s of BLOCKS[b].st) { const parts = s.rows.map(r => (s.back || r.ta) ? (S[r.k] ? esc(S[r.k]) : '') : (pv(r.k, r.cols) ? `${esc(r.l)}: ${pv(r.k, r.cols)}` : '')).filter(Boolean); if (parts.length) rows.push(`<div class="resrow"><b>${s.c}</b><span>${parts.join('<br>')}</span></div>`); }
  const p = totalProg();
  $('v-res').innerHTML = `<div class="bhead"><div class="eyebrow">Resultados</div><h2>Lo que has medido</h2><p>Se guarda solo en este móvil.</p></div>
  <div class="next" style="cursor:default">${ringSVG(p)}<div><small>Progreso</small><b>${Math.round(p * 100)} % de la práctica</b><span>${BLK.map(b => { const x = blockProg(b.id); return b.n.replace(/^Bloque \d · /, '') + ' ' + Math.round(x.p * 100) + '%'; }).join(' · ')}</span></div></div>
  <div class="card"><h3>Estaciones</h3>${rows.length ? rows.join('') : '<p class="muted small">Todavía no has anotado nada. Empieza en <a href="#practica">Práctica</a>.</p>'}</div>
  ${S.plancha_d || S.saltos?.length ? `<div class="card"><h3>Otras mediciones</h3>${S.plancha_d ? `<div class="resrow"><b>Core</b><span>Plancha lateral: derecha ${S.plancha_d} s · izquierda ${S.plancha_i} s · cociente ${fmt(S.plancha_d / S.plancha_i, 2)}</span></div>` : ''}${S.saltos?.length ? `<div class="resrow"><b>Salto</b><span>${S.saltos.map(x => `${x.m.toUpperCase()}${x.s ? ' ' + x.s : ''} ${String(x.h).replace('.', ',')} cm`).join(' · ')}</span></div>` : ''}</div>` : ''}
  <div class="card"><h3>Enviar al profesor</h3><p class="small muted">Copia el resumen y pégalo en un mensaje, o envíalo directamente.</p><div class="row gap wrap"><button class="btn gold" data-act="copy">Copiar resumen</button><button class="btn" data-act="share">Enviar…</button></div></div>
  <div class="card flat"><h3>Empezar de cero</h3><p class="small muted">Borra todos tus datos de este móvil (nombre, mediciones y progreso).</p><button class="btn" id="wipe">Borrar mis datos</button></div>`;
  let arm = 0; $('wipe').addEventListener('click', e => { if (!arm) { arm = 1; e.target.textContent = 'Pulsa otra vez para borrar'; setTimeout(() => { arm = 0; e.target.textContent = 'Borrar mis datos'; }, 4000); return; } S = { steps: {} }; save(); who(); refreshProgress(); toast('Datos borrados'); renderRes(); });
}

/* ---------- confeti ---------- */
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('confetti'), cx = cv.getContext('2d'), W = cv.width = innerWidth * devicePixelRatio, H = cv.height = innerHeight * devicePixelRatio;
  const cols = ['#f0dcaa', '#d6b26a', '#a9823f', '#ffffff', '#3ecf8e'];
  const P = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 22 * devicePixelRatio, vy: (-Math.random() * 18 - 6) * devicePixelRatio, r: (Math.random() * 6 + 4) * devicePixelRatio, c: cols[Math.random() * cols.length | 0], a: Math.random() * 6, va: (Math.random() - .5) * .4 }));
  let t = 0; const step = () => { t++; cx.clearRect(0, 0, W, H); P.forEach(p => { p.vy += .55 * devicePixelRatio; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.a += p.va; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cx.restore(); }); if (t < 150) requestAnimationFrame(step); else cx.clearRect(0, 0, W, H); };
  step();
}

/* ---------- PWA ---------- */
const swOK = 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !/claudeusercontent|claude\.ai/.test(location.host);
if (swOK) {
  navigator.serviceWorker.register('sw.js').then(reg => { reg.update().catch(() => { }); }).catch(() => { });
  let reloaded = false; const hadCtrl = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.addEventListener('message', e => { if (e.data?.type === 'cached') { $('offl').classList.add('on'); if (!S._offToast) { S._offToast = 1; save(); toast('✓ App lista para usar sin conexión'); } } if (e.data?.type === 'progress') { $('offl').title = `Descargando para usar sin conexión… ${e.data.p} %`; } });
  navigator.serviceWorker.ready.then(r => { r.active && r.active.postMessage({ type: 'status' }); });
}

/* ---------- arranque ---------- */
const fv = document.querySelector('.foot'); if (fv) fv.insertAdjacentHTML('afterbegin', `<b>Versión ${VERSION}</b> · `);
who(); refreshProgress(); route();
})();
