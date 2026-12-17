window.SCENES = {
/* ---------- RODILLA ---------- */
sentadilla: { t: 'Sentadilla con peso corporal', vb: [-110, -200, 220, 215],
  figs: [{ x: 0, ax: 'AR', kfs: [
    { d: 700, h: 700, c: 'Pies a la anchura de los hombros, peso en el pie trípode' },
    { d: 1500, h: 600, t: 38, hR: 92, kR: 128, hL: 92, kL: 128, sR: 128, eR: 0, sL: 122, eL: 0, c: 'Baja con los talones apoyados y las rodillas en línea con los pies' },
    { d: 1300, h: 300, t: 0, hR: 0, kR: 0, hL: 0, kL: 0, sR: 6, eR: 12, sL: -4, eL: 12, c: 'Sube empujando el suelo' } ] }] },

sentadilla1p: { t: 'Sentadilla a una pierna', vb: [-150, -205, 300, 222],
  figs: [
    { x: -70, label: 'Bien', view: 'front', ax: 'AL', base: { aR: -4, sR: 6, flR: .72, shR: .55, bR: 30, cR: -40, bL: 30, cL: -40 }, kfs: [
      { d: 600, h: 600, c: 'Brazos al frente o manos en la cintura, apoyo sobre una pierna' },
      { d: 1700, h: 700, flL: .5, aL: 1, sL: 1, c: 'Baja 2 s: rodilla sobre el pie, pelvis nivelada, tronco recto' },
      { d: 1500, h: 300, flL: 0, aL: 3, sL: 2, c: 'Sube 2 s y repite 5 veces' } ] },
    { x: 70, label: 'Mal', good: false, view: 'front', ax: 'AL', hl: ['thighL', 'shinL'], base: { aR: -4, sR: 6, flR: .72, shR: .55, bR: 30, cR: -40, bL: 30, cL: -40 }, kfs: [
      { d: 600, h: 600 },
      { d: 1700, h: 700, flL: .5, aL: -16, sL: 12, pd: 9, tl: -9 },
      { d: 1500, h: 300, flL: 0, aL: 3, sL: 2, pd: 0, tl: 0 } ] }] },

dorsiflexion: { t: 'Prueba de dorsiflexión en pared', vb: [-120, -200, 200, 215],
  props: [{ k: 'wall', x: 30, w: 14 }, { k: 'tape', x1: -30, x2: 30 }, { k: 'arrow', a: 'HeR', dx: 0, dy: -16, ox: 0, oy: 18, c: '#1F7A4D', layer: 'front' }],
  figs: [{ x: 0, ax: 'AR', low: ['HeR', 'TR'], base: { t: 6, hR: 18, kR: 22, hL: -30, kL: 0, fL: 60, sR: 78, eR: 8, sL: 74, eL: 10 }, kfs: [
    { d: 700, h: 700, c: 'Pie alineado con la cinta, mirando a la pared' },
    { d: 1600, h: 900, hR: 40, kR: 80, hL: -36, kL: 20, t: 8, c: 'Lleva la rodilla a la pared sin levantar el talón' },
    { d: 1200, h: 500, hR: 18, kR: 22, hL: -30, kL: 0, t: 6, c: 'Aleja el pie hasta la distancia máxima y mide hasta el dedo gordo' } ] }] },

rot_interna: { t: 'Rotación interna de cadera (vista desde arriba)', custom: true, vb: [-150, -190, 300, 205],
  kfs: [{ v: 0, d: 600, h: 700, c: 'Boca arriba, cadera y rodilla a 90°: la rodilla apunta al techo' }, { v: 1, d: 1500, h: 900, c: 'Lleva el pie hacia fuera hasta notar el tope: la cadera rota hacia dentro' }, { v: 0, d: 1200, h: 300, c: 'Compara con el otro lado' }],
  draw(ctx, o, H) {
    const { seg, dot, COL } = H; const v = o.v; const y0 = -95;
    ctx.fillStyle = '#B9C0C7'; ctx.fillRect(-140, y0 - 45, 280, 90);
    dot(ctx, [-112, y0], 12, COL.near);
    ctx.fillStyle = COL.torso; ctx.beginPath(); ctx.roundRect(-98, y0 - 21, 62, 42, 9); ctx.fill();
    seg(ctx, [-90, y0 - 22], [-48, y0 - 34], 9, COL.near); seg(ctx, [-90, y0 + 22], [-48, y0 + 34], 9, COL.near);
    seg(ctx, [-36, y0 - 11], [50, y0 - 11], 13, COL.far); seg(ctx, [50, y0 - 11], [128, y0 - 11], 10, COL.far);
    const hip = [-36, y0 + 11], knee = [-30, y0 + 11];
    dot(ctx, hip, 8, COL.near); dot(ctx, knee, 9.5, '#56636F');
    const ang = v * 38 * Math.PI / 180, L = 72;
    const foot = [knee[0] + L * Math.cos(ang), knee[1] + L * Math.sin(ang)];
    seg(ctx, knee, foot, 10.5, COL.hl);
    seg(ctx, foot, [foot[0] - 3 * Math.sin(ang), foot[1] + 3 * Math.cos(ang)], 8, COL.near);
    ctx.setLineDash([4, 4]); seg(ctx, knee, [knee[0] + L, knee[1]], 1.5, COL.muted); ctx.setLineDash([]);
    ctx.fillStyle = COL.muted; ctx.font = '700 13px Barlow, Arial, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('cabeza', -128, y0 - 52); ctx.fillText('pies', 108, y0 - 52);
    ctx.fillText(Math.round(v * 38) + '°', knee[0] + 74, knee[1] - 6);
    H.arrow(ctx, [foot[0] + 4, foot[1] + 14], 0, 16, COL.hl);
  } },

puente1p: { t: 'Puente a una pierna', vb: [-120, -150, 230, 165], props: [{ k: 'mat', x: -110, w: 210 }],
  figs: [{ x: 30, ax: 'HeR', base: { t: -90, hR: 135, kR: 100, fR: 90, hL: 135, kL: 0, fL: 180, sR: 0, eR: 0, sL: 0, eL: 0, n: 0 }, kfs: [
    { d: 600, h: 700, c: 'Boca arriba, una rodilla doblada y la otra pierna estirada' },
    { d: 1500, h: 1600, t: -112, hR: 110, kR: 108, hL: 110, kL: 0, c: 'Eleva la pelvis y aguanta 10 s: ¿dónde lo notas?' },
    { d: 1200, h: 300, t: -90, hR: 135, kR: 100, hL: 135, kL: 0, c: 'Si lo notas en isquios o lumbar, el glúteo no está entrando' } ] }] },

salto_encogido: { t: 'Salto encogido', vb: [-110, -240, 220, 255],
  figs: [{ x: 0, base: { sR: 6, sL: -4 }, kfs: [
    { d: 500, h: 400, c: 'De pie, pies a la anchura de las caderas' },
    { d: 600, h: 100, t: 30, hR: 70, kR: 100, hL: 70, kL: 100, sR: -40, eR: 10, sL: -45, eL: 10, c: 'Flexiona para coger impulso' },
    { d: 380, h: 150, up: 48, t: 2, hR: 105, kR: 135, hL: 105, kL: 135, sR: 70, eR: 20, sL: 65, eL: 20, c: 'Salta y lleva las rodillas al pecho' },
    { d: 380, h: 350, up: 0, t: 28, hR: 68, kR: 96, hL: 68, kL: 96, sR: 60, eR: 10, sL: 55, eL: 10, c: 'Aterriza blando: rodillas alineadas con los pies' },
    { d: 700, h: 300, t: 0, hR: 0, kR: 0, hL: 0, kL: 0, sR: 6, eR: 12, sL: -4, eL: 12, c: 'Observa: ¿aterrizaje rígido o con rodillas hacia dentro?' } ] }] },

drop_jump: { t: 'Caída desde el cajón con salto', vb: [-140, -255, 260, 270], props: [{ k: 'box', x: -110, w: 50, h: 32 }],
  figs: [{ x: -85, base: { up: 32 }, kfs: [
    { d: 400, h: 600, c: 'De pie sobre un cajón de unos 30 cm' },
    { d: 500, h: 50, ox: 30, up: 34, hR: 40, kR: 30, t: 5, c: 'Da un paso al frente, sin saltar' },
    { d: 450, h: 120, ox: 70, up: 0, t: 30, hR: 72, kR: 100, hL: 72, kL: 100, sR: -30, sL: -35, c: 'Cae con los dos pies a la vez' },
    { d: 380, h: 150, up: 52, t: 0, hR: 4, kR: 6, hL: 4, kL: 6, sR: 175, eR: 0, sL: 170, eL: 0, c: 'Salta hacia arriba lo antes posible' },
    { d: 380, h: 450, up: 0, t: 26, hR: 66, kR: 94, hL: 66, kL: 94, sR: 60, eR: 10, sL: 55, eL: 10, c: 'Aterriza blando y mira las rodillas' },
    { d: 700, h: 200, t: 0, hR: 0, kR: 0, hL: 0, kL: 0, sR: 6, eR: 12, sL: -4, eL: 12 } ] }] },

/* ---------- RODILLA: CORRECCIÓN ---------- */
movil_tobillo: { t: 'Movilización de tobillo contra la pared', vb: [-110, -170, 190, 185], props: [{ k: 'wall', x: 25, w: 14 }],
  figs: [{ x: 0, ax: 'AR', base: { hR: 88, kR: 88, hL: -5, kL: 85, fL: 262, sR: 62, eR: 20, sL: 58, eL: 20 }, kfs: [
    { d: 600, h: 500, c: 'Media rodilla, pie de delante cerca de la pared' },
    { d: 1400, h: 700, hR: 81, kR: 111, t: 4, c: 'Lleva la rodilla hacia la pared sin levantar el talón' },
    { d: 1100, h: 300, hR: 88, kR: 88, t: 0, c: '2 × 10 por lado; vuelve a medir R3' } ] }] },

touchdown: { t: 'Sentadilla touchdown', vb: [-110, -205, 220, 220], props: [{ k: 'box', x: -30, w: 50, h: 22 }],
  figs: [{ x: 5, ax: 'AR', low: ['HeR', 'TR'], base: { up: 22, hL: 25, kL: 0, fL: 80 }, kfs: [
    { d: 600, h: 500, c: 'Apoyado en el escalón con una pierna, la otra por delante' },
    { d: 1700, h: 400, t: 34, hR: 70, kR: 125, hL: 45, kL: 0, sR: 122, eR: 0, sL: 118, eL: 0, c: 'Baja despacio hasta rozar el suelo con el talón, rodilla alineada' },
    { d: 1300, h: 300, t: 0, hR: 0, kR: 0, hL: 25, kL: 0, sR: 6, eR: 12, sL: -4, eL: 12, c: 'Sube sin impulso. Progresión: desde 4 discos y luego desde 2' } ] }] },

pie_tripode: { t: 'Pie trípode', custom: true, vb: [-130, -200, 260, 210],
  kfs: [{ v: 0, d: 400, h: 400, c: 'Reparte el peso en tres puntos' }, { v: 1, d: 900, h: 900, c: 'Talón, base del dedo gordo y base del quinto dedo' }, { v: 0, d: 700, h: 200, c: 'Mantén el arco activo: no dejes que se hunda' }],
  draw(ctx, o, H) {
    const { dot, COL } = H, v = o.v;
    ctx.save(); ctx.translate(0, -100);
    ctx.fillStyle = '#E8B48F'; ctx.strokeStyle = '#9C6B4A'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, 78); ctx.bezierCurveTo(-34, 70, -38, 30, -30, 0); ctx.bezierCurveTo(-26, -30, -40, -50, -34, -70); ctx.bezierCurveTo(-28, -88, 0, -92, 20, -84); ctx.bezierCurveTo(38, -76, 36, -50, 26, -30); ctx.bezierCurveTo(14, -6, 22, 40, 18, 62); ctx.bezierCurveTo(14, 80, 2, 82, -10, 78); ctx.fill(); ctx.stroke();
    const pts = [[-8, 58], [-22, -60], [24, -46]];
    ctx.strokeStyle = COL.hl; ctx.lineWidth = 2; ctx.globalAlpha = .35 + .65 * v; ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); ctx.lineTo(...pts[2]); ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1;
    pts.forEach(p => dot(ctx, p, 7 + 4 * v, COL.hl));
    ctx.fillStyle = COL.text; ctx.font = '700 13px Barlow, Arial, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('talón', 8, 64); ctx.fillText('base del 5.º dedo', 36, -42); ctx.textAlign = 'center'; ctx.fillText('base del dedo gordo', -40, -82);
    ctx.restore();
  } },

sent_abiertas: { t: 'Sentadilla con rodillas abiertas', vb: [-110, -200, 220, 215],
  props: [{ k: 'band', a: 'KL', b: 'KR', layer: 'front' }, { k: 'arrow', a: 'KL', dx: -16, dy: 0, ox: -12, when: [1], layer: 'front' }, { k: 'arrow', a: 'KR', dx: 16, dy: 0, ox: 12, when: [1], layer: 'front' }],
  figs: [{ x: 0, view: 'front', base: { aL: 8, aR: 8, sL: 2, sR: 2, bL: 22, cL: -115, bR: 22, cR: -115 }, kfs: [
    { d: 600, h: 500, c: 'Minibanda por encima de las rodillas' },
    { d: 1500, h: 700, fl: .55, aL: 13, aR: 13, sL: 4, sR: 4, c: 'Baja empujando las rodillas hacia fuera contra la banda' },
    { d: 1300, h: 300, fl: 0, aL: 8, aR: 8, sL: 2, sR: 2, c: '2 × 8–10, rodillas siempre sobre los pies' } ] }] },

sent_rnt: { t: 'Sentadilla RNT', vb: [-120, -200, 240, 215],
  props: [{ k: 'band', a: 'KL', b: [95, -60] }, { k: 'box', x: 92, w: 8, h: 70 }, { k: 'arrow', a: 'KL', dx: -16, dy: 0, ox: -12, layer: 'front' }],
  figs: [{ x: -20, view: 'front', base: { aL: 6, aR: 6, bL: 22, cL: -115, bR: 22, cR: -115 }, kfs: [
    { d: 600, h: 500, c: 'La banda tira de la rodilla hacia dentro (hacia el valgo)' },
    { d: 1500, h: 700, fl: .55, aL: 7, aR: 9, c: 'Baja resistiendo: la rodilla se queda alineada con el pie' },
    { d: 1300, h: 300, fl: 0, aL: 6, aR: 6, c: 'El cuerpo corrige solo el patrón: 2 × 8–10' } ] }] },

split_rnt: { t: 'Split RNT', vb: [-130, -200, 250, 215],
  props: [{ k: 'band', a: 'KR', b: [95, -55], dash: true }, { k: 'box', x: 92, w: 8, h: 70 }],
  figs: [{ x: 10, ax: 'AR', low: ['HeR', 'TR'], base: { hR: 15, kR: 0, hL: -20, kL: 0, fL: 60, sR: 40, eR: 90, sL: 30, eL: 90 }, kfs: [
    { d: 600, h: 500, c: 'Zancada fija; la banda tira de la rodilla de delante hacia dentro' },
    { d: 1500, h: 600, hR: 80, kR: 85, hL: -10, kL: 63, c: 'Baja manteniendo la rodilla sobre el pie contra la banda' },
    { d: 1300, h: 300, hR: 15, kR: 0, hL: -20, kL: 0, c: '2 × 8–10 por lado' } ] }] },

almeja: { t: 'Almeja', custom: true, vb: [-150, -120, 300, 135],
  kfs: [{ v: 0, d: 500, h: 600, c: 'De lado, caderas y rodillas dobladas, pies juntos' }, { v: 1, d: 1100, h: 700, c: 'Abre la rodilla de arriba sin separar los pies ni rotar la pelvis' }, { v: 0, d: 1100, h: 300, c: '2 × 10–12 por lado (con minibanda si es fácil)' }],
  draw(ctx, o, H) {
    const { seg, dot, COL } = H, v = o.v;
    ctx.fillStyle = '#D3D8DD'; ctx.fillRect(-140, -3, 280, 3);
    const Hb = [-10, -16], Ht = [-10, -30], Kb = [48, -12], F = [6, -9];
    const Kt = [48 - 6 * v, -24 - 38 * v];
    seg(ctx, [-120, -40], [-118, -10], 9, COL.far); seg(ctx, [-118, -10], [-90, -8], 8, COL.far);
    dot(ctx, [-112, -48], 12, COL.near);
    ctx.strokeStyle = COL.torso; ctx.lineWidth = 24; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-92, -28); ctx.lineTo(-14, -24); ctx.stroke();
    seg(ctx, Hb, Kb, 13, COL.far); seg(ctx, Kb, F, 10.5, COL.far);
    seg(ctx, Ht, Kt, 13, COL.hl); seg(ctx, Kt, [F[0] + 2, F[1] - 6], 10.5, COL.near);
    seg(ctx, [-60, -36], [-20, -40], 9, COL.near); seg(ctx, [-20, -40], [-8, -30], 8, COL.near);
    seg(ctx, Kb, Kt, 3.5, COL.band);
    H.arrow(ctx, [Kt[0] + 2, Kt[1] - 14], 0, -14, COL.hl);
  } },

pierna_lateral: { t: 'Elevación de pierna recta de lado', vb: [-130, -110, 260, 125], props: [{ k: 'mat', x: -120, w: 240 }],
  figs: [{ x: 0, view: 'front', base: { rot: 90, bR: 175, cR: 175, bL: 25, cL: -30 }, kfs: [
    { d: 600, h: 500, c: 'Tumbado de lado, cuerpo en línea recta' },
    { d: 1200, h: 600, aL: 38, sL: 38, c: 'Eleva la pierna de arriba con la punta mirando al frente' },
    { d: 1100, h: 300, aL: 3, sL: 2, c: '2 × 10–12 por lado, sin rotar la pelvis hacia atrás' } ] }] },

pasos_laterales: { t: 'Pasos laterales con banda', vb: [-150, -190, 300, 205],
  props: [{ k: 'band', a: 'KL', b: 'KR', layer: 'front' }],
  figs: [{ x: -55, view: 'front', base: { fl: .28, bL: 22, cL: -115, bR: 22, cR: -115, aL: 7, aR: 7, sL: 3, sR: 3 }, kfs: [
    { ax: 'AL', d: 500, h: 400, c: 'Media sentadilla, minibanda en las rodillas' },
    { ax: 'AL', d: 650, h: 200, aR: 20, sR: 16, c: 'Paso lateral sin perder la tensión de la banda' },
    { ax: 'AR', d: 650, h: 200, aR: 7, sR: 3, c: 'Acerca el otro pie sin juntarlos del todo' },
    { ax: 'AL', d: 650, h: 200, aR: 20, sR: 16 },
    { ax: 'AR', d: 650, h: 500, aR: 7, sR: 3, c: '2 × 10–12 pasos hacia cada lado' } ] }] },

puente: { t: 'Puente de glúteo', vb: [-120, -150, 230, 165], props: [{ k: 'mat', x: -110, w: 210 }],
  figs: [{ x: 30, ax: 'HeR', base: { t: -90, hR: 135, kR: 100, fR: 90, hL: 135, kL: 100, fL: 90, sR: 0, eR: 0, sL: 0, eL: 0 }, kfs: [
    { d: 600, h: 600, c: 'Boca arriba, rodillas dobladas, pies apoyados' },
    { d: 1400, h: 1200, t: -112, hR: 110, kR: 108, hL: 110, kL: 108, c: 'Eleva la pelvis apretando glúteos, sin arquear la lumbar' },
    { d: 1200, h: 300, t: -90, hR: 135, kR: 100, hL: 135, kL: 100, c: '2 × 10–12 o mantén 30 s' } ] }] },

sent1p_cajon: { t: 'Sentadilla a una pierna con cajón', vb: [-110, -200, 220, 215], props: [{ k: 'box', x: -42, w: 32, h: 27 }],
  figs: [{ x: 0, ax: 'AR', low: ['HeR', 'TR'], base: { hL: 30, kL: 0, fL: 90 }, kfs: [
    { d: 600, h: 500, c: 'Con un cajón detrás, apoyo sobre una pierna' },
    { d: 1700, h: 400, t: 40, hR: 95, kR: 130, hL: 70, kL: 0, sR: 128, eR: 0, sL: 124, eL: 0, c: 'Baja controlando hasta rozar el cajón, rodilla sobre el pie' },
    { d: 1300, h: 300, t: 0, hR: 0, kR: 0, hL: 30, kL: 0, sR: 6, eR: 12, sL: -4, eL: 12, c: '3 × 6 por lado; baja la altura del cajón al progresar' } ] }] },

equilibrio: { t: 'Equilibrio con balón medicinal', vb: [-110, -215, 220, 230], props: [{ k: 'ball', a: 'HaL', b: 'HaR', r: 13, layer: 'front' }],
  figs: [{ x: 0, view: 'front', ax: 'AL', base: { flR: .72, shR: .55, aR: -4, sR: 6, flL: .18 }, kfs: [
    { d: 700, h: 300, bL: -150, cL: -150, bR: 150, cR: 150, tl: 4, c: 'Apoyo a una pierna, rodilla un poco flexionada' },
    { d: 900, h: 250, bL: 40, cL: 40, bR: -40, cR: -40, tl: -6, c: 'Lleva el balón en diagonal sin que la rodilla se vaya hacia dentro' },
    { d: 900, h: 250, bL: 150, cL: 150, bR: -150, cR: -150, tl: -4 },
    { d: 900, h: 400, bL: -40, cL: -40, bR: 40, cR: 40, tl: 6, c: 'Cambia de plano: arriba, abajo, cruzado' } ] }] },

aterrizaje: { t: 'Aterrizaje clavado', vb: [-120, -275, 240, 290],
  figs: [{ x: 0, kfs: [
    { d: 500, h: 300, c: 'De pie, prepara el salto' },
    { d: 550, h: 100, t: 28, hR: 66, kR: 95, hL: 66, kL: 95, sR: -40, eR: 10, sL: -45, eL: 10 },
    { d: 380, h: 120, up: 40, t: 0, hR: 4, kR: 8, hL: 4, kL: 8, sR: 170, eR: 0, sL: 165, eL: 0, c: 'Salta' },
    { d: 360, h: 1500, up: 0, t: 30, hR: 72, kR: 100, hL: 72, kL: 100, sR: 100, eR: 0, sL: 95, eL: 0, c: 'Aterriza y aguanta 2 s «clavado»: blando, rodillas sobre los pies' },
    { d: 700, h: 300, t: 0, hR: 0, kR: 0, hL: 0, kL: 0, sR: 6, eR: 12, sL: -4, eL: 12, c: '3 × 5; después a una pierna' } ] }] },

iso_pared: { t: 'Sentadilla isométrica en pared', vb: [-90, -200, 200, 215], props: [{ k: 'wall', x: -44, w: 12, side: 'r' }],
  figs: [{ x: -21, ax: 'P', base: { sR: 70, eR: 100, sL: 66, eL: 104 }, kfs: [
    { d: 600, h: 500, hR: 14, kR: 14, hL: 14, kL: 14, c: 'Espalda apoyada en la pared, pies adelantados' },
    { d: 1500, h: 2200, hR: 90, kR: 90, hL: 90, kL: 90, c: 'Baja a unos 90° y aguanta 45 s a esfuerzo alto, sin dolor' },
    { d: 1200, h: 400, hR: 14, kR: 14, hL: 14, kL: 14, c: '5 repeticiones, 2 min de pausa' } ] }] },

split_iso: { t: 'Split isométrico', vb: [-120, -200, 230, 215],
  figs: [{ x: 10, ax: 'AR', low: ['HeR', 'TR'], base: { hR: 15, kR: 0, hL: -20, kL: 0, fL: 60, sR: 30, eR: 90, sL: 26, eL: 90 }, kfs: [
    { d: 600, h: 500, c: 'Zancada fija, tronco recto' },
    { d: 1500, h: 2200, hR: 80, kR: 85, hL: -10, kL: 63, c: 'Baja y aguanta 45 s sin dolor' },
    { d: 1200, h: 400, hR: 15, kR: 0, hL: -20, kL: 0, c: '5 repeticiones, 2 min de pausa' } ] }] },

/* ---------- HOMBRO ---------- */
pared_brazos: { t: 'Brazos arriba contra la pared', vb: [-150, -200, 300, 215], props: [{ k: 'box', x: -150, w: 300, h: 200, c: '#E9ECEF' }],
  figs: [
    { x: -70, label: 'Pasa', view: 'front', base: { aL: 62, aR: 62, fl: .6, sL: -62, sR: -62, bL: 15, cL: 15, bR: 15, cR: 15 }, kfs: [
      { d: 500, h: 400, c: 'Sentado: espalda alta, cabeza y pelvis contra la pared' },
      { d: 1600, h: 900, bL: 176, cL: 176, bR: 176, cR: 176, c: 'Sube los brazos estirados hasta tocar la pared junto a las orejas' },
      { d: 1300, h: 300, bL: 15, cL: 15, bR: 15, cR: 15, c: 'No pasa si dobla los codos, abre en «Y» o arquea la lumbar' } ] },
    { x: 70, label: 'No pasa', good: false, view: 'front', hl: ['uarmL', 'uarmR', 'farmL', 'farmR'], base: { aL: 62, aR: 62, fl: .6, sL: -62, sR: -62, bL: 15, cL: 15, bR: 15, cR: 15 }, kfs: [
      { d: 500, h: 400 }, { d: 1600, h: 900, bL: 148, cL: 168, bR: 148, cR: 168 }, { d: 1300, h: 300, bL: 15, cL: 15, bR: 15, cR: 15 } ] }] },

prueba_L: { t: 'Prueba en L', vb: [-110, -165, 220, 180], props: [{ k: 'box', x: -110, w: 220, h: 165, c: '#E9ECEF' }],
  figs: [{ x: 0, view: 'front', base: { aL: 62, aR: 62, fl: .6, sL: -62, sR: -62, bL: 90, cL: 180, bR: 90, cR: 180 }, kfs: [
    { d: 600, h: 600, c: 'Brazos en L: codos a la altura de los hombros, dorso de las manos en la pared' },
    { d: 1500, h: 700, bL: 45, bR: 45, c: 'Desliza hacia abajo sin despegar brazos ni manos de la pared' },
    { d: 1200, h: 300, bL: 90, bR: 90, c: 'Pasa con al menos 45° sin abrir costillas ni arquear la espalda' } ] }] },

rot_L: { t: 'Rotación interna en L', vb: [-90, -160, 180, 175], props: [{ k: 'wall', x: -40, w: 12, side: 'r' }],
  figs: [{ x: -18, ax: 'P', base: { hR: 90, kR: 0, fR: 180, hL: 90, kL: 0, fL: 180, sR: 90, uR: .14, eR: 90, sL: 90, uL: .14, eL: 90 }, kfs: [
    { d: 600, h: 600, c: 'Sentado contra la pared, brazos en L (vista lateral)' },
    { d: 1500, h: 800, eR: -2, eL: -2, c: 'Rota las manos hacia el suelo sin despegar las escápulas' },
    { d: 1200, h: 300, eR: 90, eL: 90, c: 'Pasa si el antebrazo llega al menos a paralelo al suelo' } ] }] },

dorsal: { t: 'Flexibilidad del dorsal ancho', vb: [-120, -150, 240, 165], props: [{ k: 'bench', x: -115, w: 210, h: 40 }, { k: 'hand', a: 'S', ox: 4, oy: -10, layer: 'front' }],
  figs: [{ x: 40, ax: 'HeR', base: { up: 40, t: -90, hR: 135, kR: 100, hL: 135, kL: 100, sR: 90, eR: 0, sL: 0, eL: 0 }, kfs: [
    { d: 500, h: 500, c: 'Boca arriba; tu pareja fija la escápula' },
    { d: 1500, h: 700, sR: 178, c: 'Eleva el brazo con el pulgar hacia arriba' },
    { d: 900, h: 300, sR: 90 },
    { d: 1400, h: 800, sR: 150, c: 'Repite con el pulgar girado hacia fuera: si sube menos, limita el dorsal' },
    { d: 900, h: 200, sR: 90 } ] }] },

rot_toracica: { t: 'Rotación torácica (vista desde arriba)', custom: true, vb: [-130, -200, 260, 210],
  kfs: [{ v: 0, d: 500, h: 500, c: 'Sentado en el centro de la cruz, pica sobre el pecho' }, { v: 1, d: 1300, h: 600, c: 'Gira el tronco: lo ideal son unos 45° por lado' }, { v: 0, d: 900, h: 200 }, { v: -1, d: 1300, h: 600, c: 'Compara los dos lados sin mover la pelvis' }, { v: 0, d: 900, h: 300 }],
  draw(ctx, o, H) {
    const { seg, dot, COL } = H, v = o.v; ctx.save(); ctx.translate(0, -95);
    ctx.fillStyle = COL.band; ctx.fillRect(-110, -1.5, 220, 3); ctx.save(); ctx.rotate(-Math.PI / 4); ctx.fillRect(-90, -1.5, 180, 3); ctx.restore(); ctx.save(); ctx.rotate(Math.PI / 4); ctx.fillRect(-90, -1.5, 180, 3); ctx.restore();
    seg(ctx, [-22, 18], [26, 40], 12, COL.far); seg(ctx, [22, 18], [-26, 40], 12, COL.far);
    ctx.save(); ctx.rotate(-v * Math.PI / 4);
    ctx.fillStyle = COL.torso; ctx.beginPath(); ctx.roundRect(-30, -11, 60, 22, 10); ctx.fill();
    seg(ctx, [-82, 0], [82, 0], 4, COL.propD);
    seg(ctx, [-26, 2], [-16, 14], 7, COL.near); seg(ctx, [26, 2], [16, 14], 7, COL.near);
    dot(ctx, [0, 0], 11, COL.near); dot(ctx, [0, -9], 3, '#fff');
    ctx.restore();
    ctx.fillStyle = COL.text; ctx.font = '700 14px Barlow, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(Math.round(Math.abs(v) * 45) + '°', 0, 72);
    ctx.restore();
  } },

sent_overhead: { t: 'Sentadilla con brazos arriba', vb: [-150, -235, 300, 250],
  props: [{ k: 'endon', a: 'HaR', r: 5, f: 0, layer: 'front' }, { k: 'endon', a: 'HaR', r: 5, f: 1, layer: 'front' }],
  figs: [
    { x: -65, ax: 'AR', label: 'Bien', base: { sR: 180, eR: 0, sL: 176, eL: 0 }, kfs: [
      { d: 600, h: 500, c: 'Pica arriba con los brazos estirados' },
      { d: 1600, h: 800, t: 30, hR: 92, kR: 126, hL: 92, kL: 126, sR: 212, sL: 208, c: 'Bien: pica sobre la mitad del pie, pecho alto, costillas abajo' },
      { d: 1300, h: 300, t: 0, hR: 0, kR: 0, hL: 0, kL: 0, sR: 180, sL: 176 } ] },
    { x: 65, ax: 'AR', label: 'Mal', good: false, base: { sR: 180, eR: 0, sL: 176, eL: 0 }, kfs: [
      { d: 600, h: 500 },
      { d: 1600, h: 800, t: 52, hR: 92, kR: 120, hL: 92, kL: 120, sR: 240, sL: 236, hl: ['torso', 'uarmR'], c: 'Mal: el pecho cae y los brazos se van atrás para equilibrar la barra' },
      { d: 1300, h: 300, t: 0, hR: 0, kR: 0, hL: 0, kL: 0, sR: 180, sL: 176, hl: [] } ] }] },

Y_cuadrupedia: { t: 'Prueba de fuerza en Y', vb: [-120, -130, 240, 145], props: [{ k: 'arrow', a: 'WR', dx: 0, dy: 16, oy: -6, when: [1], layer: 'front' }, { k: 'mat', x: -110, w: 220 }],
  figs: [{ x: -20, ax: 'P', base: { t: 90, hR: 0, kR: 90, fR: 262, hL: 0, kL: 90, fL: 262, sR: 90, eR: 0, sL: 90, eL: 0 }, kfs: [
    { d: 500, h: 500, c: 'En cuadrupedia, espalda neutra' },
    { d: 1100, h: 1400, sR: 200, c: 'Brazo arriba en Y; tu pareja empuja hacia abajo 3 s: ¿aguanta o cede?' },
    { d: 1000, h: 300, sR: 90, c: 'Repite en T (brazo en cruz) y compara lados' } ] }] },

rot_ext_test: { t: 'Prueba de rotación externa', vb: [-110, -205, 220, 220],
  props: [{ k: 'arrow', a: 'HaL', dx: 14, dy: 0, ox: -8, when: [1], layer: 'front' }, { k: 'arrow', a: 'HaR', dx: -14, dy: 0, ox: 8, when: [1], layer: 'front' }],
  figs: [{ x: 0, view: 'front', base: { bL: 4, bR: 4, cL: 70, cR: 70, fL: .18, fR: .18 }, kfs: [
    { d: 500, h: 500, c: 'Codos a 90° pegados al cuerpo, antebrazos al frente' },
    { d: 1100, h: 1400, cL: 92, cR: 92, fL: .72, fR: .72, c: 'Rota hacia fuera y resiste: tu pareja intenta juntar tus manos' },
    { d: 1000, h: 300, cL: 70, cR: 70, fL: .18, fR: .18, c: 'Repite con el brazo a la altura del hombro' } ] }] },

full_can: { t: 'Prueba full can (supraespinoso)', vb: [-130, -205, 260, 220],
  props: [{ k: 'arrow', a: 'HaL', dx: 0, dy: 15, oy: -8, when: [1], layer: 'front' }, { k: 'arrow', a: 'HaR', dx: 0, dy: 15, oy: -8, when: [1], layer: 'front' }],
  figs: [{ x: 0, view: 'front', kfs: [
    { d: 500, h: 400, c: 'De pie, brazos a los lados' },
    { d: 1100, h: 1400, bL: 88, cL: 88, bR: 88, cR: 88, uL: .9, uR: .9, fL: .9, fR: .9, c: 'Brazos a la altura del hombro en «V», pulgares arriba; resiste el empuje 3 s' },
    { d: 1000, h: 300, bL: 12, cL: 10, bR: 12, cR: 10, uL: 1, uR: 1, fL: 1, fR: 1 } ] }] },

serrato: { t: 'Prueba del serrato anterior (vista posterior)', vb: [-150, -215, 300, 230],
  props: [{ k: 'arrow', a: 'SR', dx: 0, dy: 14, ox: -6, oy: 14, f: 0, when: [1], layer: 'front' }, { k: 'arrow', a: 'SR', dx: 0, dy: 14, ox: -6, oy: 14, f: 1, when: [1], layer: 'front' }],
  figs: [
    { x: -70, label: 'Bien', view: 'back', scap: true, kfs: [
      { d: 500, h: 400, c: 'Brazo un poco por encima del hombro' },
      { d: 1100, h: 1400, bR: 120, cR: 120, c: 'Tu pareja empuja abajo y atrás: la escápula se queda pegada' },
      { d: 1000, h: 300, bR: 12, cR: 10 } ] },
    { x: 70, label: 'Falla', good: false, view: 'back', scap: true, kfs: [
      { d: 500, h: 400 },
      { d: 1100, h: 1400, bR: 120, cR: 120, wR: 1, c: 'Falla si la escápula se despega (aleteo) o el hombro se encoge' },
      { d: 1000, h: 300, bR: 12, cR: 10, wR: 0 } ] }] },

ckcuest: { t: 'CKCUEST (vista desde arriba)', custom: true, vb: [-130, -200, 260, 210],
  kfs: [{ v: 0, d: 300, h: 500, c: 'Posición de flexión, una mano en cada cinta (91 cm)' }, { v: 1, d: 380, h: 80, c: '15 s: toca la cinta contraria alternando manos' }, { v: 0, d: 380, h: 80 }, { v: -1, d: 380, h: 80 }, { v: 0, d: 380, h: 80 }, { v: 1, d: 380, h: 80 }, { v: 0, d: 380, h: 80 }, { v: -1, d: 380, h: 80 }, { v: 0, d: 380, h: 700, c: 'Cuenta los toques; 2 intentos' }],
  draw(ctx, o, H) {
    const { seg, dot, COL } = H, v = o.v; ctx.save(); ctx.translate(0, -105);
    ctx.fillStyle = COL.band; ctx.fillRect(-58, -90, 6, 180); ctx.fillRect(52, -90, 6, 180);
    ctx.fillStyle = COL.text; ctx.font = '700 12px Barlow, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('91 cm', 0, -76); seg(ctx, [-49, -72], [49, -72], 1.5, COL.muted);
    seg(ctx, [-12, 30], [-14, 90], 12, COL.far); seg(ctx, [12, 30], [14, 90], 12, COL.far);
    ctx.fillStyle = COL.torso; ctx.beginPath(); ctx.roundRect(-20, -32, 40, 66, 12); ctx.fill();
    dot(ctx, [0, -42], 11, COL.near);
    const sL = [-20, -24], sR = [20, -24];
    const hR = v > 0 ? [55 - 110 * v, -28 - 12 * Math.sin(v * Math.PI)] : [55, -28];
    const hL = v < 0 ? [-55 - 110 * v, -28 - 12 * Math.sin(-v * Math.PI)] : [-55, -28];
    seg(ctx, sL, hL, 9, v < 0 ? COL.hl : COL.near); seg(ctx, sR, hR, 9, v > 0 ? COL.hl : COL.near);
    dot(ctx, hL, 6, COL.near); dot(ctx, hR, 6, COL.near);
    ctx.restore();
  } },

discinesia: { t: 'Discinesia escapular (vista posterior)', vb: [-150, -230, 300, 245],
  props: [{ k: 'db', a: 'HaL', f: 0, layer: 'front' }, { k: 'db', a: 'HaR', f: 0, layer: 'front' }, { k: 'db', a: 'HaL', f: 1, layer: 'front' }, { k: 'db', a: 'HaR', f: 1, layer: 'front' }],
  figs: [
    { x: -70, label: 'Normal', view: 'back', scap: true, kfs: [
      { d: 500, h: 300, c: 'Mancuernas de 1,4 o 2,3 kg según el peso corporal' },
      { d: 1500, h: 400, bL: 165, cL: 165, bR: 165, cR: 165, c: 'Eleva los brazos: las escápulas rotan a la vez y pegadas' },
      { d: 1500, h: 400, bL: 10, cL: 10, bR: 10, cR: 10, c: 'Baja despacio: es donde más se ve la discinesia' } ] },
    { x: 70, label: 'Discinesia', good: false, view: 'back', scap: true, kfs: [
      { d: 500, h: 300 },
      { d: 1500, h: 400, bL: 165, cL: 165, bR: 158, cR: 158, wR: .5, tl: 4 },
      { d: 1500, h: 400, bL: 10, cL: 10, bR: 10, cR: 10, wR: 1, tl: 0 } ] }] },

/* ---------- HOMBRO: CORRECCIÓN ---------- */
mahometano: { t: 'Estiramiento mahometano', vb: [-120, -120, 240, 135], props: [{ k: 'mat', x: -110, w: 220 }],
  figs: [{ x: -30, ax: 'P', base: { t: 100, sp: 10, hR: 55, kR: 145, fR: 262, hL: 55, kL: 145, fL: 262, sR: 192, eR: 0, sL: 190, eL: 0, n: 0 }, kfs: [
    { d: 600, h: 500, c: 'De rodillas, siéntate sobre los talones y estira los brazos al frente' },
    { d: 1500, h: 1500, t: 108, sp: -12, n: -8, c: 'Deja caer el pecho hacia el suelo: notarás la torácica y los dorsales' },
    { d: 1100, h: 300, t: 100, sp: 10, n: 0, c: '2 × 30–45 s (con rodillo bajo las manos si quieres más)' } ] }] },

toracica_cajon: { t: 'Movilidad torácica en cajón', vb: [-120, -140, 240, 155], props: [{ k: 'box', x: 38, w: 40, h: 50 }],
  figs: [{ x: -40, ax: 'P', base: { t: 72, hR: 0, kR: 90, fR: 262, hL: 0, kL: 90, fL: 262, sR: 168, eR: 150, sL: 164, eL: 150 }, kfs: [
    { d: 600, h: 500, c: 'De rodillas, codos sobre el cajón y manos detrás de la cabeza' },
    { d: 1500, h: 1500, t: 96, sp: -16, n: -6, sR: 178, sL: 174, c: 'Lleva la cadera atrás y deja caer el pecho entre los brazos' },
    { d: 1100, h: 300, t: 72, sp: 0, n: 0, sR: 168, sL: 164, c: '2 × 8 lentas o mantén 30–45 s' } ] }] },

rot_cuadrupedia: { t: 'Rotación torácica en cuadrupedia', vb: [-120, -170, 240, 185], props: [{ k: 'mat', x: -110, w: 220 }],
  figs: [{ x: -20, ax: 'P', base: { t: 90, hR: 0, kR: 90, fR: 262, hL: 0, kL: 90, fL: 262, sR: 90, eR: 0, sL: 90, eL: 0 }, kfs: [
    { d: 500, h: 400, sR: 60, eR: 150, c: 'En cuadrupedia, una mano detrás de la cabeza' },
    { d: 900, h: 300, sR: 20, eR: 160, c: 'Lleva el codo hacia la muñeca contraria' },
    { d: 1400, h: 800, sR: 250, eR: 150, c: 'Abre el codo hacia el techo siguiéndolo con la mirada' },
    { d: 1000, h: 300, sR: 60, eR: 150, c: '2 × 8 por lado (con banda para añadir resistencia)' } ] }] },

pec_rincon: { t: 'Estiramiento de pectorales en rincón (vista desde arriba)', custom: true, vb: [-130, -200, 260, 210],
  kfs: [{ v: 0, d: 500, h: 500, c: 'Antebrazos en las dos paredes del rincón, codos a la altura de los hombros' }, { v: 1, d: 1500, h: 1500, c: 'Lleva el pecho hacia el rincón hasta notar el estiramiento' }, { v: 0, d: 1100, h: 300, c: '2 × 30–45 s, sin arquear la lumbar' }],
  draw(ctx, o, H) {
    const { seg, dot, COL } = H, v = o.v;
    ctx.fillStyle = '#C9CED4'; ctx.save(); ctx.translate(0, -175); ctx.rotate(Math.PI / 4); ctx.fillRect(0, -6, 150, 12); ctx.rotate(Math.PI / 2); ctx.fillRect(0, -6, 150, 12); ctx.restore();
    const y = -70 - 28 * v, P1 = [-50, -118], P2 = [50, -118];
    seg(ctx, [-12, y + 18], [-14, y + 70], 12, COL.far); seg(ctx, [12, y + 18], [14, y + 70], 12, COL.far);
    ctx.fillStyle = COL.torso; ctx.beginPath(); ctx.roundRect(-26, y - 10, 52, 24, 10); ctx.fill();
    seg(ctx, [-24, y], P1, 9, COL.near); seg(ctx, [24, y], P2, 9, COL.near);
    dot(ctx, P1, 7, COL.hl); dot(ctx, P2, 7, COL.hl);
    dot(ctx, [0, y - 4], 11, COL.near); dot(ctx, [0, y - 13], 3, '#fff');
    H.arrow(ctx, [0, y - 24], 0, -14, COL.hl);
  } },

W_banda: { t: '«W» con banda / rotación externa', vb: [-110, -205, 220, 220], props: [{ k: 'band', a: 'HaL', b: 'HaR', layer: 'front' }],
  figs: [{ x: 0, view: 'front', base: { bL: 6, bR: 6, cL: 60, cR: 60, fL: .2, fR: .2 }, kfs: [
    { d: 500, h: 400, c: 'Codos pegados al cuerpo a 90°, banda entre las manos' },
    { d: 1300, h: 500, cL: 96, cR: 96, fL: .85, fR: .85, c: 'Separa las manos llevando los antebrazos hacia fuera' },
    { d: 1300, h: 300, cL: 60, cR: 60, fL: .2, fR: .2, c: 'Vuelve lento: 2 × 10–12' } ] }] },

estab_ritmica: { t: 'Estabilización rítmica en supino', vb: [-120, -150, 240, 165], props: [{ k: 'mat', x: -110, w: 220 },
  { k: 'arrow', a: 'HaR', dx: 14, dy: 0, ox: -9, when: [1], layer: 'front' }, { k: 'arrow', a: 'HaR', dx: -14, dy: 0, ox: 9, when: [2], layer: 'front' }, { k: 'arrow', a: 'HaR', dx: 0, dy: 14, oy: -10, when: [3], layer: 'front' }, { k: 'arrow', a: 'HaR', dx: 12, dy: 8, ox: -8, oy: -6, when: [4], layer: 'front' }],
  figs: [{ x: 30, ax: 'HeR', base: { t: -90, hR: 135, kR: 100, hL: 135, kL: 100, sR: 90, eR: 0, sL: 0, eL: 0 }, kfs: [
    { d: 500, h: 600, c: 'Boca arriba, brazo vertical y fuerte' },
    { d: 160, h: 700, sR: 87, c: 'Tu pareja da pequeños empujones en direcciones distintas' },
    { d: 160, h: 700, sR: 93 },
    { d: 160, h: 700, sR: 90, c: 'Mantén el brazo quieto: 3 × 20–30 s' },
    { d: 160, h: 700, sR: 88 } ] }] },

molino: { t: 'Molino con kettlebell', vb: [-130, -245, 260, 260], props: [{ k: 'kb', a: 'HaR', dy: -18, layer: 'front' }],
  figs: [{ x: 0, view: 'front', ax: 'AL', base: { aL: 16, sL: 14, aR: 16, sR: 14, bR: 178, cR: 178, bL: 6, cL: 4 }, kfs: [
    { d: 600, h: 500, c: 'Kettlebell arriba con el brazo estirado, pies separados' },
    { d: 1700, h: 700, tl: -52, pd: -6, ox: 0, aR: 22, sR: 20, c: 'Inclínate hacia el lado contrario sin dejar de mirar la kettlebell' },
    { d: 1500, h: 300, tl: 0, pd: 0, aR: 16, sR: 14, c: '5 por lado, lento y controlado' } ] }] },

/* ---------- ESPALDA ---------- */
postura: { t: 'Postura de pie', vb: [-100, -200, 200, 215],
  figs: [{ x: 0, ax: 'AR', kfs: [
    { d: 500, h: 1400, sp: -22, t: -5, n: 8, hl: ['torso'], c: 'Postura habitual: ¿columna extendida en exceso o redondeada?' },
    { d: 1300, h: 1500, sp: 0, t: 0, n: 0, hl: [], c: '«Ponte alto»: abdomen activado suave y glúteos apretados. ¿Cambia el síntoma?' },
    { d: 900, h: 200, sp: -22, t: -5, n: 8, hl: ['torso'] } ] }] },

sent_guino: { t: 'Sentadilla profunda: guiño de glúteo', vb: [-110, -200, 220, 215],
  figs: [{ x: 0, ax: 'AR', base: { sR: 6, sL: -4 }, kfs: [
    { d: 500, h: 400, hl: [], c: 'Sentadilla profunda, grabada de lado' },
    { d: 1200, h: 300, t: 36, hR: 92, kR: 126, hL: 92, kL: 126, sR: 126, eR: 0, sL: 122, eL: 0, c: 'Hasta aquí la lumbar se mantiene neutra' },
    { d: 900, h: 1500, t: 40, sp: 26, hR: 108, kR: 144, hL: 108, kL: 144, hl: ['torso'], c: 'Guiño de glúteo: al final la pelvis bascula y la lumbar se redondea' },
    { d: 1300, h: 300, t: 0, sp: 0, hR: 0, kR: 0, hL: 0, kL: 0, sR: 6, eR: 12, sL: -4, eL: 12, hl: [], c: 'Si duele abajo, sospecha intolerancia a la flexión' } ] }] },

bisagra: { t: 'Bisagra de cadera con pica', vb: [-110, -205, 220, 220], props: [{ k: 'backstick', layer: 'front' }],
  figs: [{ x: 0, ax: 'AR', base: { sR: 196, eR: 140, sL: -28, eL: 70 }, kfs: [
    { d: 500, h: 500, c: 'Pica pegada en cabeza, espalda alta y sacro' },
    { d: 1600, h: 800, t: 66, hR: 20, kR: 20, hL: 20, kL: 20, c: 'Lleva la cadera atrás sin perder ninguno de los tres contactos' },
    { d: 1300, h: 300, t: 0, hR: 0, kR: 0, hL: 0, kL: 0, c: 'Si la pica se separa de alguno, la espalda se ha movido' } ] }] },

peso_muerto: { t: 'Peso muerto rumano', vb: [-110, -205, 220, 220], props: [{ k: 'endon', a: 'HaR', r: 4, plates: true, layer: 'front' }],
  figs: [{ x: 0, ax: 'AR', base: { sR: 0, eR: 0, sL: 0, eL: 0 }, kfs: [
    { d: 500, h: 500, c: 'Barra o pica en las manos' },
    { d: 1600, h: 800, t: 68, hR: 18, kR: 22, hL: 18, kL: 22, sR: 68, sL: 66, c: 'Baja hasta media tibia: ¿duele al bajar? → flexión' },
    { d: 1300, h: 400, t: 0, hR: 0, kR: 0, hL: 0, kL: 0, sR: 0, sL: 0, c: '¿Duele solo al subir? → extensión. Repite con abdomen activado' } ] }] },

extension_barra: { t: 'Extensión con barra', vb: [-110, -205, 220, 220], props: [{ k: 'endon', a: 'S', r: 4, plates: true, layer: 'front' }],
  figs: [{ x: 0, ax: 'AR', base: { sR: 168, eR: 150, sL: 164, eL: 150 }, kfs: [
    { d: 500, h: 500, c: 'Barra o pica sobre la espalda alta' },
    { d: 1400, h: 1000, t: -16, sp: -16, n: -10, hR: -6, hL: -6, c: 'Inclina el tronco hacia atrás: dolor aquí → intolerancia a la extensión' },
    { d: 1100, h: 300, t: 0, sp: 0, n: 0, hR: 0, hL: 0 } ] }] },

traccion: { t: 'Prueba de tracción sentado', vb: [-100, -165, 190, 180], props: [{ k: 'stool', x: -26, w: 40, h: 38 }, { k: 'arrow', a: 'HaR', dx: 0, dy: -14, oy: -2, layer: 'front' }],
  figs: [{ x: 0, ax: 'P', base: { hR: 90, kR: 90, hL: 90, kL: 90, sR: 10, eR: 6, sL: 6, eL: 6 }, kfs: [
    { d: 500, h: 1300, c: 'Neutro: tira del asiento hacia arriba. Dolor aquí → compresión' },
    { d: 1100, h: 1300, t: 18, sp: 24, n: 16, sR: -6, sL: -10, c: 'Redondeado: dolor aquí → intolerancia a la flexión' },
    { d: 1100, h: 1300, t: -4, sp: -20, n: -8, sR: 12, sL: 8, c: 'Arqueado: dolor aquí → intolerancia a la extensión' },
    { d: 900, h: 200, t: 0, sp: 0, n: 0, sR: 10, sL: 6 } ] }] },

carga_kb: { t: 'Prueba de carga con kettlebell', vb: [-110, -205, 220, 220], props: [{ k: 'kb', a: 'HaR', dy: 8, layer: 'front' }],
  figs: [{ x: 0, ax: 'AR', base: { sR: 0, eR: 0, sL: 0, eL: 0 }, kfs: [
    { d: 500, h: 600, c: 'Kettlebell ligera, primero relajado' },
    { d: 1200, h: 900, sR: 90, sL: 88, c: 'Elévala al frente: ¿duele?' },
    { d: 1000, h: 400, sR: 0, sL: 0 },
    { d: 1200, h: 900, sR: 90, sL: 88, c: 'Repite con el abdomen activado: si deja de doler → estabilidad ante la carga' },
    { d: 1000, h: 300, sR: 0, sL: 0 } ] }] },

caida_talon: { t: 'Caída sobre el talón', vb: [-100, -215, 200, 230],
  figs: [{ x: 0, ax: 'AR', kfs: [
    { d: 500, h: 400, c: 'De pie, primero relajado' },
    { d: 700, h: 500, fR: 48, fL: 48, c: 'Sube de puntillas' },
    { d: 160, h: 900, fR: 90, fL: 90, c: 'Déjate caer sobre los talones. Repite a una pierna y con abdomen activado' },
    { d: 400, h: 600, c: 'Si duele MÁS al activar el abdomen, se para y se deriva' } ] }] },

prono_ext: { t: 'Extensión de cadera en prono', vb: [-130, -90, 260, 105], props: [{ k: 'mat', x: -125, w: 250 }],
  figs: [{ x: 10, ax: 'P', base: { t: 90, hR: -90, kR: 0, fR: 0, hL: -90, kL: 0, fL: 0, sR: 178, eR: 160, sL: 176, eL: 160 }, kfs: [
    { d: 500, h: 900, c: 'Boca abajo 1 min: ¿aparece o se alivia el dolor?' },
    { d: 1000, h: 900, hR: -100, c: 'Eleva la pierna estirada unos 10°' },
    { d: 900, h: 300, hR: -90 },
    { d: 1000, h: 900, hL: -100, c: 'Compara con el otro lado. Si duele, repite con almohada bajo el abdomen' },
    { d: 900, h: 300, hL: -90 } ] }] },

/* ---------- McGILL ---------- */
gato_camello: { t: 'Gato-camello', vb: [-120, -150, 240, 165], props: [{ k: 'mat', x: -110, w: 220 }],
  figs: [{ x: -20, ax: 'P', base: { t: 90, hR: 0, kR: 90, fR: 262, hL: 0, kL: 90, fL: 262, sR: 90, eR: 0, sL: 90, eL: 0 }, kfs: [
    { d: 500, h: 300, c: 'En cuadrupedia, espalda neutra' },
    { d: 1400, h: 400, sp: 30, n: 30, c: 'Gato: redondea la espalda despacio' },
    { d: 1600, h: 400, sp: -22, n: -18, c: 'Camello: arquea suave, sin forzar' },
    { d: 1200, h: 300, sp: 0, n: 0, c: '5–8 ciclos lentos: es movilidad, no un estiramiento' } ] }] },

curl_up: { t: 'Curl-up de McGill', vb: [-120, -120, 240, 135], props: [{ k: 'mat', x: -110, w: 220 }],
  figs: [{ x: 30, ax: 'HeR', base: { t: -90, hR: 135, kR: 100, hL: 90, kL: 0, fL: 180, sR: 4, eR: 0, sL: 2, eL: 0 }, kfs: [
    { d: 500, h: 600, c: 'Una rodilla doblada, la otra pierna estirada, manos bajo la lumbar' },
    { d: 900, h: 1600, t: -79, hl: ['head'], c: 'Despega solo cabeza y hombros unos centímetros, sin doblar el cuello · 10 s' },
    { d: 800, h: 300, t: -90, hl: [], c: 'Pirámide 5-3-1 repeticiones' } ] }] },

plancha_lateral: { t: 'Plancha lateral', vb: [-130, -120, 260, 135], props: [{ k: 'mat', x: -125, w: 250 }],
  figs: [{ x: 0, view: 'front', ax: 'P', base: { rot: 72, aL: 2, sL: 2, aR: 2, sR: 2, bR: 92, cR: 165, bL: 30, cL: -40 }, kfs: [
    { d: 500, h: 600, tl: -12, pd: 10, c: 'Apoyo en antebrazo, codo debajo del hombro' },
    { d: 1200, h: 1600, tl: 0, pd: 0, c: 'Eleva la cadera: línea recta de cabeza a pies · 10 s' },
    { d: 900, h: 300, tl: -12, pd: 10, c: 'De rodillas si es demasiado. Cronómetralo en «Medir»' } ] }] },

perro_caza: { t: 'Perro de caza', vb: [-130, -130, 260, 145], props: [{ k: 'mat', x: -120, w: 240 }],
  figs: [{ x: -15, ax: 'P', base: { t: 90, hR: 0, kR: 90, fR: 262, hL: 0, kL: 90, fL: 262, sR: 90, eR: 0, sL: 90, eL: 0 }, kfs: [
    { d: 500, h: 400, c: 'En cuadrupedia, espalda neutra' },
    { d: 1200, h: 1400, sR: 180, hL: -90, kL: 0, fL: 0, c: 'Estira mano y pie contrarios sin que la pelvis rote · 10 s' },
    { d: 1000, h: 300, sR: 90, hL: 0, kL: 90, fL: 262 },
    { d: 1200, h: 1400, sL: 180, hR: -90, kR: 0, fR: 0, c: 'Cambia de lado' },
    { d: 1000, h: 300, sL: 90, hR: 0, kR: 90, fR: 262 } ] }] },
};
