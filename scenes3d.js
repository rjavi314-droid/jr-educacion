/* Escenas 3D. Ángulos en grados (convención del maniquí):
   B/BT/BR cuerpo entero (inclinación adelante / lateral / giro), T/TT/TR tronco sobre pelvis, N/NT/NR cabeza,
   h? cadera (flexión), a? abducción de cadera, r? rotación de cadera, k? rodilla, f? tobillo,
   s? hombro (flexión), b? abducción de hombro, t? rotación de hombro, e? codo, w? muñeca. ?=R/L.
   y: elevar (m) · ax: punto anclado al suelo · float: no apoyar en el suelo · hl: segmentos en rojo. */
window.SCENES3D = {
/* ---------- CALENTAMIENTO ---------- */
marcha: { t: 'Marcha y talones al glúteo', cam: 'q', az: -20,
  figs: [{ base: { aR: 3, aL: 3, eR: 80, eL: 80 }, kfs: [
    { ax: 'lA', d: 500, h: 200, c: 'Marcha en el sitio subiendo las rodillas a la altura de la cadera' },
    { ax: 'lA', d: 450, h: 150, hR: 92, kR: 95, fR: 20, sR: -35, sL: 45 },
    { ax: 'lA', d: 400, h: 50, hR: 0, kR: 0, fR: 0, sR: 0, sL: 0 },
    { ax: 'rA', d: 450, h: 150, hL: 92, kL: 95, fL: 20, sL: -35, sR: 45, c: 'Observa: ¿la pelvis se mantiene nivelada?' },
    { ax: 'rA', d: 400, h: 50, hL: 0, kL: 0, fL: 0, sL: 0, sR: 0 },
    { ax: 'lA', d: 450, h: 150, hR: -12, kR: 125, fR: -20, c: 'Después, talones al glúteo' },
    { ax: 'lA', d: 400, h: 50, hR: 0, kR: 0, fR: 0 },
    { ax: 'rA', d: 450, h: 150, hL: -12, kL: 125, fL: -20 },
    { ax: 'rA', d: 400, h: 300, hL: 0, kL: 0, fL: 0, c: '30 s de cada' }] }] },
zancada: { t: 'Zancada con brazos arriba', cam: 'side', az: -18,
  figs: [{ base: { aR: 2, aL: 2, eR: 0, eL: 0 }, kfs: [
    { d: 500, h: 300, hR: 25, kR: 0, hL: -20, kL: 0, fR: 0, fL: -10, c: 'Un pie adelante y otro atrás, brazos arriba' },
    { d: 400, h: 200, sR: 175, sL: 175 },
    { d: 1600, h: 600, hR: 85, kR: 90, fR: 20, hL: -12, kL: 95, fL: -25, c: 'Baja 2 s hasta que la rodilla de atrás casi toque el suelo' },
    { d: 1400, h: 300, hR: 25, kR: 0, fR: 0, hL: -20, kL: 0, fL: -10, c: 'Observa: ¿se arquea la lumbar? ¿la rodilla delantera se va hacia dentro?' },
    { d: 500, h: 300, sR: 0, sL: 0, c: '8 por pierna' }] }] },
brazos_arriba: { t: 'Brazos por encima de la cabeza', cam: 'q', az: 25,
  figs: [{ base: { aR: 4, aL: 4, eR: 0, eL: 0 }, kfs: [
    { d: 500, h: 400, sR: 0, sL: 0, c: 'De pie, brazos estirados a los lados' },
    { d: 1800, h: 900, sR: 178, sL: 178, c: 'Sube los brazos por delante hasta junto a las orejas' },
    { d: 1500, h: 300, sR: 0, sL: 0, c: 'Observa: ¿abre los brazos en «Y»? ¿se abren las costillas y se arquea la espalda?' }] }] },
bisagra_muslos: { t: 'Bisagra con manos en muslos', cam: 'side', az: -14,
  figs: [{ ax: 'rA', base: { aR: 4, aL: 4 }, kfs: [
    { d: 500, h: 500, kR: 6, kL: 6, fR: 4, fL: 4, sR: 8, sL: 8, eR: 8, eL: 8, c: 'De pie, manos apoyadas en la parte delantera de los muslos' },
    { d: 1800, h: 700, B: 58, hR: 80, hL: 80, kR: 22, kL: 22, fR: 4, fL: 4, sR: 40, sL: 40, eR: 6, eL: 6, c: 'Lleva la cadera atrás y desliza las manos hasta las rodillas, espalda recta' },
    { d: 1500, h: 300, B: 0, hR: 0, hL: 0, kR: 6, kL: 6, fR: 4, fL: 4, sR: 8, sL: 8, eR: 8, eL: 8, c: 'Observa: ¿dobla la cadera o redondea la espalda?' }] }] },
saltos_suaves: { t: 'Saltos suaves', cam: 'q', az: -10, el: -8,
  figs: [{ base: { aR: 4, aL: 4, eR: 60, eL: 60 }, kfs: [
    { d: 500, h: 200, c: 'Saltitos suaves en el sitio, sin parar' },
    { d: 220, h: 40, B: 10, hR: 30, hL: 30, kR: 40, kL: 40, fR: 18, fL: 18 },
    { d: 200, h: 40, y: .1, B: 0, hR: 2, hL: 2, kR: 2, kL: 2, fR: -30, fL: -30 },
    { d: 220, h: 40, y: 0, B: 10, hR: 30, hL: 30, kR: 40, kL: 40, fR: 18, fL: 18, c: 'Observa: ¿aterriza blando y en silencio? ¿las rodillas se van hacia dentro?' },
    { d: 200, h: 40, y: .1, B: 0, hR: 2, hL: 2, kR: 2, kL: 2, fR: -30, fL: -30 },
    { d: 220, h: 40, y: 0, B: 10, hR: 30, hL: 30, kR: 40, kL: 40, fR: 18, fL: 18 },
    { d: 200, h: 40, y: .1, B: 0, hR: 2, hL: 2, kR: 2, kL: 2, fR: -30, fL: -30 },
    { d: 220, h: 300, y: 0, B: 10, hR: 30, hL: 30, kR: 40, kL: 40, fR: 18, fL: 18 },
    { d: 500, h: 300, B: 0, hR: 0, hL: 0, kR: 0, kL: 0, fR: 0, fL: 0, c: '20–30 saltos' }] }] },
caida_talon: { t: 'Caída sobre el talón', cam: 'side', az: -14, el: -3,
  figs: [{ ax: 'rA', base: { aR: 3, aL: 3 }, kfs: [
    { d: 500, h: 500, c: 'De pie y relajado' },
    { d: 700, h: 500, fR: -38, fL: -38, kR: 4, kL: 4, c: 'Sube de puntillas' },
    { d: 140, h: 900, fR: 0, fL: 0, kR: 6, kL: 6, B: 2, c: 'Déjate caer sobre los talones. Repite a una pierna y con el abdomen activado' },
    { d: 400, h: 600, B: 0, kR: 0, kL: 0, c: 'Si duele MÁS al activar el abdomen, se para y se deriva' }] }] },

gato_camello: { t: 'Gato-camello', cam: 'side', az: -16,
  props: [{ k: 'mat', x: 0, z: .2, w: .7, d: 1.5 }],
  figs: [{ ax: 'rK', base: { kR: 90, kL: 90, fR: -60, fL: -60, eR: 0, eL: 0, aR: 4, aL: 4 }, kfs: [
    { d: 500, h: 300, B: 90, T: 0, N: 0, hR: 90, hL: 90, sR: 90, sL: 90, c: 'En cuadrupedia: manos bajo hombros, rodillas bajo caderas, espalda neutra' },
    { d: 1500, h: 500, B: 66, T: 40, N: 42, hR: 66, hL: 66, sR: 106, sL: 106, c: 'Gato: redondea la espalda hacia el techo, mete el coxis y deja caer la cabeza' },
    { d: 1700, h: 500, B: 112, T: -34, N: -32, hR: 112, hL: 112, sR: 78, sL: 78, c: 'Camello: deja caer el abdomen, saca el coxis y mira al frente' },
    { d: 1200, h: 300, B: 90, T: 0, N: 0, hR: 90, hL: 90, sR: 90, sL: 90, c: '5–8 ciclos lentos: es movilidad, no un estiramiento' }] }] },

extension_barra: { t: 'Extensión con barra', cam: 'side', az: -14,
  props: [{ k: 'stick', a: 'back@0', lat: .75, plates: true }],
  figs: [{ ax: 'rA', base: { aR: 6, aL: 6, sR: -20, sL: -20, bR: 30, bL: 30, eR: 80, eL: 80, tR: 90, tL: 90 }, kfs: [
    { d: 500, h: 500, c: 'Barra o pica apoyada en la espalda alta, sujeta con las dos manos' },
    { d: 1500, h: 1000, B: -8, T: -14, N: -10, hR: -6, hL: -6, kR: 10, kL: 10, fR: 6, fL: 6, c: 'Inclina el tronco hacia atrás: si duele aquí → intolerancia a la extensión' },
    { d: 1100, h: 300, B: 0, T: 0, N: 0, hR: 0, hL: 0, kR: 0, kL: 0, fR: 0, fL: 0 }] }] },

bisagra: { t: 'Bisagra de cadera con pica', cam: 'side', az: -14,
  props: [{ k: 'stick', a: 'occiput@0', b: 'sacrum@0', ext: .12 }],
  figs: [{ ax: 'rA', base: { aR: 4, aL: 4, sR: 150, eR: 150, bR: 25, tR: 70, sL: -45, eL: 95, bL: 10 }, kfs: [
    { d: 500, h: 500, kR: 8, kL: 8, fR: 6, fL: 6, c: 'Pica en la espalda: toca cabeza, espalda alta y sacro' },
    { d: 1700, h: 800, B: 66, T: 0, hR: 86, hL: 86, kR: 20, kL: 20, fR: 2, fL: 2, c: 'Lleva la cadera atrás sin perder ninguno de los tres contactos' },
    { d: 1400, h: 300, B: 0, hR: 0, hL: 0, kR: 8, kL: 8, fR: 6, fL: 6, c: 'Si la pica se separa de alguno, la espalda se ha movido' }] }] },

peso_muerto: { t: 'Peso muerto rumano', cam: 'side', az: -14,
  props: [{ k: 'stick', a: 'hands@0', lat: .65, plates: true }],
  figs: [{ ax: 'rA', base: { aR: 4, aL: 4, bR: 6, bL: 6, eR: 0, eL: 0 }, kfs: [
    { d: 500, h: 500, sR: 4, sL: 4, hR: 0, hL: 0, kR: 8, kL: 8, fR: 6, fL: 6, c: 'Barra pegada a los muslos, rodillas ligeramente flexionadas' },
    { d: 1700, h: 800, B: 72, T: 0, hR: 92, hL: 92, kR: 18, kL: 18, fR: 0, fL: 0, sR: 60, sL: 60, c: 'Lleva la cadera atrás: la barra baja rozando los muslos hasta debajo de las rodillas, tibias verticales' },
    { d: 1400, h: 400, B: 0, hR: 0, hL: 0, kR: 8, kL: 8, fR: 6, fL: 6, sR: 4, sL: 4, c: '¿Duele al bajar? → flexión · ¿Solo al subir? → extensión. Repite con abdomen activado' }] }] },

aterrizaje: { t: 'Aterrizaje clavado', cam: 'q', az: -10, el: -10,
  figs: [{ base: { aR: 4, aL: 4 }, kfs: [
    { d: 500, h: 300, sR: 0, sL: 0, eR: 10, eL: 10, c: 'De pie, prepara el salto' },
    { d: 420, h: 60, B: 26, T: 6, hR: 76, hL: 76, kR: 88, kL: 88, fR: 28, fL: 28, sR: -45, sL: -45, eR: 5, eL: 5 },
    { d: 240, h: 60, y: .22, B: 2, T: 0, hR: 4, hL: 4, kR: 4, kL: 4, fR: -30, fL: -30, sR: 150, sL: 150, c: 'Salta hacia arriba' },
    { d: 260, h: 0, y: .05, hR: 8, hL: 8, kR: 10, kL: 10, fR: -22, fL: -22, sR: 90, sL: 90 },
    { d: 240, h: 1600, y: 0, B: 30, T: 6, hR: 82, hL: 82, kR: 92, kL: 92, fR: 32, fL: 32, rR: -6, rL: -6, sR: 60, sL: 60, eR: 15, eL: 15, c: 'Aterriza y aguanta 2 s «clavado»: blando, rodillas sobre los pies, pecho alto' },
    { d: 700, h: 300, B: 0, T: 0, hR: 0, hL: 0, kR: 0, kL: 0, fR: 0, fL: 0, rR: 0, rL: 0, sR: 0, sL: 0, eR: 10, eL: 10, c: '3 × 5; después a una pierna' }] }] },

drop_jump: { t: 'Salto desde cajón (drop jump)', cam: 'side', az: -18, el: -4,
  props: [{ k: 'box', x: 0, z: -.12, w: .55, d: .5, h: .3 }],
  figs: [{ ax: 'rA', base: { aR: 4, aL: 4, bR: 8, bL: 8, sR: 0, sL: 0, eR: 0, eL: 0 }, kfs: [
    { d: 500, h: 500, y: .3, c: 'De pie en el borde del cajón (30 cm)' },
    { d: 350, h: 50, y: .3, hR: 35, kR: 10, fR: -15, B: 4, c: 'Da un paso al vacío: no saltes desde el cajón' },
    { d: 330, h: 0, y: .12, pz: .3, hR: 10, kR: 8, fR: -25, hL: 6, kL: 10, fL: -20 },
    { d: 200, h: 60, y: 0, pz: .42, B: 26, T: 6, hR: 76, hL: 76, kR: 88, kL: 88, fR: 30, fL: 30, sR: -35, sL: -35, c: 'Cae con los dos pies a la vez…' },
    { d: 260, h: 0, y: .36, pz: .42, B: 2, T: 0, hR: 4, hL: 4, kR: 4, kL: 4, fR: -32, fL: -32, sR: 160, sL: 160, c: '…y salta inmediatamente lo más alto posible' },
    { d: 260, h: 0, y: .05, pz: .42, B: 2, hR: 6, hL: 6, kR: 8, kL: 8, fR: -20, fL: -20, sR: 80, sL: 80 },
    { d: 220, h: 800, y: 0, pz: .42, B: 22, T: 6, hR: 64, hL: 64, kR: 76, kL: 76, fR: 26, fL: 26, sR: 50, sL: 50, c: 'Aterriza y aguanta: ¿las rodillas se van hacia dentro?' },
    { d: 400, h: 200, y: 0, pz: .42, B: 0, T: 0, hR: 0, hL: 0, kR: 0, kL: 0, fR: 0, fL: 0, sR: 0, sL: 0 }] }] },

salto_encogido: { t: 'Salto con rodillas al pecho', cam: 'side', az: -18, el: -5,
  figs: [{ base: { aR: 4, aL: 4 }, kfs: [
    { d: 500, h: 300, B: 6, hR: 12, hL: 12, kR: 16, kL: 16, fR: 10, fL: 10, sR: 10, sL: 10, eR: 20, eL: 20, c: 'Posición atlética, pies a la anchura de los hombros' },
    { d: 420, h: 60, B: 28, T: 6, hR: 82, hL: 82, kR: 92, kL: 92, fR: 30, fL: 30, sR: -45, sL: -45, eR: 5, eL: 5, c: 'Pequeña flexión y brazos atrás' },
    { d: 220, h: 0, y: .12, B: 2, T: 0, hR: 4, hL: 4, kR: 4, kL: 4, fR: -32, fL: -32, sR: 150, sL: 150, eR: 10, eL: 10, c: 'Salta extendiendo cadera, rodillas y tobillos' },
    { d: 230, h: 120, y: .42, B: 8, hR: 112, hL: 112, kR: 120, kL: 120, fR: -10, fL: -10, sR: 70, sL: 70, eR: 40, eL: 40, c: 'Arriba: muslos paralelos al suelo' },
    { d: 220, h: 0, y: .1, B: 2, hR: 8, hL: 8, kR: 10, kL: 10, fR: -28, fL: -28, sR: 60, sL: 60, eR: 20, eL: 20 },
    { d: 220, h: 650, y: 0, B: 24, T: 6, hR: 70, hL: 70, kR: 82, kL: 82, fR: 28, fL: 28, sR: 55, sL: 55, eR: 25, eL: 25, c: 'Aterriza suave, rodillas sobre los pies. Mira: valgo, ruido, que no lleguen a paralelo' },
    { d: 500, h: 300, y: 0, B: 6, T: 0, hR: 12, hL: 12, kR: 16, kL: 16, fR: 10, fL: 10, sR: 10, sL: 10, eR: 20, eL: 20 }] }] },

dorsiflexion: { t: 'Prueba de la rodilla a la pared', cam: 'side', az: -12,
  props: [{ k: 'wall', x: .55, z: .55, w: 1.3, h: 2, d: .06 }, { k: 'tape', segs: [[[0, .52], [0, .02]]] }],
  figs: [{ ax: 'rA', low: ['rA', 'lK'], base: { aL: -4, hL: -6, kL: 92, fL: -35, sR: 78, sL: 78, eR: 8, eL: 8 }, kfs: [
    { d: 700, h: 900, hR: 92, kR: 92, fR: 2, c: 'Medio arrodillado frente a la pared: la rodilla de atrás apoyada en el suelo y el pie de delante sobre la cinta, mirando a la pared' },
    { d: 1600, h: 1300, hR: 76, kR: 122, fR: 32, c: 'Lleva la rodilla de delante hacia la pared hasta tocarla, sin levantar el talón y sin que la rodilla se vaya hacia dentro' },
    { d: 900, h: 300, hR: 92, kR: 92, fR: 2, c: 'Si toca, aleja el pie 1 cm y repite' },
    { d: 1600, h: 1300, hR: 76, kR: 118, fR: 28, c: 'La distancia máxima es la última en la que la rodilla toca con el talón apoyado' },
    { d: 900, h: 1200, hR: 92, kR: 92, fR: 2, c: 'Mide del dedo gordo a la pared. Normal: unos 12,5 cm o más. Mejor de 2 intentos por lado' }] }] },

sentadilla: { t: 'Sentadilla', cam: 'q',
  figs: [{ kfs: [
    { d: 600, h: 500, c: 'Pies a la anchura de los hombros, peso repartido en todo el pie' },
    { d: 1800, h: 600, B: 22, T: 16, hR: 108, hL: 108, kR: 118, kL: 118, fR: 32, fL: 32, sR: 128, sL: 128, eR: 0, eL: 0, c: 'Baja 2 s: cadera atrás, rodillas en la línea de los pies' },
    { d: 1600, h: 400, B: 0, T: 0, hR: 0, hL: 0, kR: 0, kL: 0, fR: 0, fL: 0, sR: -5, sL: -5, eR: 15, eL: 15, c: 'Sube 2 s. Observa: talones, rodillas, tronco' }] }] },
/* ---------- RODILLA (vista frontal) ---------- */
sentadilla1p: { t: 'Sentadilla a una pierna', cam: 'front', az: 12,
  figs: [
    { x: .55, label: 'Bien', ax: 'lA', base: { aL: -4, hR: 12, kR: 90, fR: -20, sR: 10, sL: 10, bR: 40, bL: 40, eR: 100, eL: 100, tR: -50, tL: -50 }, kfs: [
      { d: 500, h: 400, c: 'De pie sobre una pierna, la otra rodilla a 90° y el muslo vertical' },
      { d: 1800, h: 500, B: 16, T: 6, hL: 78, kL: 72, fL: 24, hR: 16, c: 'Bien: baja 2 s con la rodilla sobre el 2.º dedo y la pelvis nivelada' },
      { d: 1700, h: 300, B: 0, T: 0, hL: 0, kL: 0, fL: 0, hR: 12, c: 'Sube 2 s. Se mira de frente: rodilla, pelvis y tronco' }] },
    { x: -.55, label: 'Mal', good: false, ax: 'lA', base: { aL: -4, hR: 12, kR: 90, fR: -20, sR: 10, sL: 10, bR: 40, bL: 40, eR: 100, eL: 100, tR: -50, tL: -50 }, kfs: [
      { d: 500, h: 400 },
      { d: 1800, h: 500, B: 16, T: 6, hL: 78, kL: 72, fL: 24, rL: 26, BT: -8, TT: 8, hR: 16, hl: ['thighL', 'shinL'], c: 'Mal: la rodilla se va hacia dentro (valgo), cae la pelvis del otro lado y el tronco se inclina' },
      { d: 1700, h: 300, B: 0, T: 0, hL: 0, kL: 0, fL: 0, rL: 0, BT: 0, TT: 0, hR: 12, hl: [] }] }] },

sent_abiertas: { t: 'Sentadilla con rodillas hacia fuera', cam: 'front', az: 14,
  props: [{ k: 'band', a: 'rK@0', b: 'lK@0' }, { k: 'arrow', a: 'rK@0', dir: [-1, 0, 0], off: [-.11, .02, .06], when: [1] }, { k: 'arrow', a: 'lK@0', dir: [1, 0, 0], off: [.11, .02, .06], when: [1] }],
  figs: [{ base: { aR: 7, aL: 7, rR: -6, rL: -6, sR: 10, sL: 10, bR: 40, bL: 40, eR: 100, eL: 100, tR: -50, tL: -50 }, kfs: [
    { d: 600, h: 500, c: 'Minibanda justo por encima de las rodillas, pies a la anchura de los hombros' },
    { d: 1600, h: 700, B: 20, T: 12, hR: 100, hL: 100, kR: 105, kL: 105, fR: 26, fL: 26, rR: -20, rL: -20, c: 'Baja empujando las rodillas hacia fuera contra la banda' },
    { d: 1300, h: 300, B: 0, T: 0, hR: 0, hL: 0, kR: 0, kL: 0, fR: 0, fL: 0, rR: -6, rL: -6, c: '2 × 8–10: rodillas siempre en la línea de los pies' }] }] },

sent_rnt: { t: 'Sentadilla RNT', cam: 'front', az: 16,
  props: [{ k: 'box', x: -1.0, z: 0, w: .08, d: .08, h: .8, c: 'wall' }, { k: 'band', a: 'lK@0', b: [-1.0, .5, 0] }, { k: 'arrow', a: 'lK@0', dir: [1, 0, 0], off: [.12, .03, .06] }],
  figs: [{ base: { aR: 7, aL: 7, rR: -6, rL: -6, sR: 10, sL: 10, bR: 40, bL: 40, eR: 100, eL: 100, tR: -50, tL: -50 }, kfs: [
    { d: 600, h: 500, c: 'La banda tira de la rodilla izquierda hacia dentro (hacia el valgo)' },
    { d: 1600, h: 700, B: 20, T: 12, hR: 100, hL: 100, kR: 105, kL: 105, fR: 26, fL: 26, rR: -10, rL: -10, c: 'Baja resistiendo: la rodilla empuja hacia fuera y se queda sobre el pie' },
    { d: 1300, h: 300, B: 0, T: 0, hR: 0, hL: 0, kR: 0, kL: 0, fR: 0, fL: 0, rR: -6, rL: -6, c: 'La banda «exagera» el error y el cuerpo lo corrige solo: 2 × 8–10' }] }] },

pierna_lateral: { t: 'Elevación de pierna de lado', cam: 'front', el: 8,
  props: [{ k: 'mat', x: 0, z: 0, w: 2, d: .7 }],
  figs: [{ ax: 'pelvis', base: { BT: -90, sR: 170, eR: 40, sL: 0, bL: 10, eL: 40, aR: -6 }, kfs: [
    { d: 600, h: 500, c: 'Tumbado de lado, cuerpo en línea recta' },
    { d: 1200, h: 600, aL: 38, c: 'Eleva la pierna de arriba con la punta mirando al frente' },
    { d: 1100, h: 300, aL: 0, c: '2 × 10–12 por lado, sin rotar la pelvis hacia atrás' }] }] },

pasos_laterales: { t: 'Pasos laterales con banda', cam: 'front', az: 10,
  props: [{ k: 'band', a: 'rK@0', b: 'lK@0' }],
  figs: [{ base: { B: 10, T: 8, hR: 38, hL: 38, kR: 48, kL: 48, fR: 20, fL: 20, aR: 8, aL: 8, sR: 30, sL: 30, eR: 80, eL: 80 }, kfs: [
    { ax: 'lA', d: 500, h: 400, c: 'Media sentadilla, minibanda en las rodillas' },
    { ax: 'lA', d: 650, h: 200, aR: 24, c: 'Paso lateral sin perder la tensión de la banda' },
    { ax: 'rA', d: 650, h: 200, aR: 8, c: 'Acerca el otro pie sin juntarlos del todo' },
    { ax: 'lA', d: 650, h: 200, aR: 24 },
    { ax: 'rA', d: 650, h: 500, aR: 8, c: '2 × 10–12 pasos hacia cada lado' }] }] },

equilibrio: { t: 'Equilibrio con balón medicinal', cam: 'front', az: 15,
  props: [{ k: 'ball', a: 'rH@0', b: 'lH@0', r: .12 }],
  figs: [{ ax: 'lA', base: { hR: -15, kR: 70, fR: -20, hL: 18, kL: 22, fL: 4, B: 6, eR: 10, eL: 10, bR: -12, bL: -12 }, kfs: [
    { d: 700, h: 300, sR: 150, sL: 150, TR: 30, c: 'Apoyo a una pierna, rodilla un poco flexionada' },
    { d: 900, h: 250, sR: 30, sL: 30, TR: -35, B: 16, c: 'Lleva el balón en diagonal sin que la rodilla se vaya hacia dentro' },
    { d: 900, h: 250, sR: 150, sL: 150, TR: -30, B: 6 },
    { d: 900, h: 400, sR: 30, sL: 30, TR: 35, B: 16, c: 'Cambia de plano: arriba, abajo, cruzado' }] }] },

/* ---------- HOMBRO (vista frontal / posterior) ---------- */
pared_brazos: { t: 'Brazos arriba contra la pared', cam: 'front', az: 25, el: 6,
  props: [{ k: 'wall', z: -.2, w: 2.4, h: 1.6, d: .06 }],
  figs: [
    { x: .5, label: 'Pasa', ax: 'pelvis', base: { hR: 90, hL: 90, kR: 0, kL: 0, fR: 0, fL: 0, eR: 0, eL: 0, sR: 0, sL: 0 }, kfs: [
      { d: 500, h: 400, c: 'Sentado: espalda alta, cabeza y pelvis contra la pared' },
      { d: 1600, h: 900, sR: 178, sL: 178, c: 'Sube los brazos estirados hasta tocar la pared junto a las orejas' },
      { d: 1300, h: 300, sR: 0, sL: 0, c: 'No pasa si dobla los codos, abre en «Y» o arquea la lumbar' }] },
    { x: -.5, label: 'No pasa', good: false, ax: 'pelvis', base: { hR: 90, hL: 90, kR: 0, kL: 0, fR: 0, fL: 0, eR: 0, eL: 0, sR: 0, sL: 0 }, kfs: [
      { d: 500, h: 400 },
      { d: 1600, h: 900, sR: 150, sL: 150, bR: 22, bL: 22, eR: 28, eL: 28, hl: ['uarmR', 'uarmL', 'farmR', 'farmL'] },
      { d: 1300, h: 300, sR: 0, sL: 0, bR: 0, bL: 0, eR: 0, eL: 0, hl: [] }] }] },

prueba_L: { t: 'Prueba en L', cam: 'front', az: 20,
  props: [{ k: 'wall', z: -.2, w: 2, h: 1.6, d: .06 }],
  figs: [{ ax: 'pelvis', base: { hR: 90, hL: 90, kR: 0, kL: 0, fR: 0, fL: 0, bR: 83, bL: 83, eR: 90, eL: 90, tR: 90, tL: 90 }, kfs: [
    { d: 600, h: 600, c: 'Brazos en L: codos a la altura de los hombros, dorso de las manos en la pared' },
    { d: 1500, h: 700, bR: 40, bL: 40, c: 'Desliza hacia abajo sin despegar brazos ni manos de la pared' },
    { d: 1200, h: 300, bR: 83, bL: 83, c: 'Pasa con al menos 45° sin abrir costillas ni arquear la espalda' }] }] },

rot_L: { t: 'Rotación interna en L', cam: 'q', az: 15,
  props: [{ k: 'wall', z: -.2, w: 2, h: 1.6, d: .06 }],
  figs: [{ ax: 'pelvis', base: { hR: 90, hL: 90, kR: 0, kL: 0, fR: 0, fL: 0, bR: 83, bL: 83, eR: 90, eL: 90, tR: 90, tL: 90 }, kfs: [
    { d: 600, h: 600, c: 'Sentado contra la pared, brazos en L' },
    { d: 1500, h: 800, tR: -2, tL: -2, c: 'Rota las manos hacia delante y abajo sin despegar las escápulas' },
    { d: 1200, h: 300, tR: 90, tL: 90, c: 'Pasa si el antebrazo llega al menos a paralelo al suelo' }] }] },

rot_ext_test: { t: 'Prueba de rotación externa', cam: 'front', az: 20,
  props: [{ k: 'arrow', a: 'rH@0', dir: [1, 0, 0], off: [-.12, 0, 0], when: [1] }, { k: 'arrow', a: 'lH@0', dir: [-1, 0, 0], off: [.12, 0, 0], when: [1] }],
  figs: [{ base: { sR: 0, sL: 0, bR: -4, bL: -4, eR: 90, eL: 90, tR: 0, tL: 0 }, kfs: [
    { d: 500, h: 500, c: 'Codos a 90° pegados al cuerpo, antebrazos al frente' },
    { d: 1100, h: 1400, tR: 35, tL: 35, c: 'Rota hacia fuera y resiste: tu pareja intenta juntar tus manos' },
    { d: 1000, h: 300, tR: 0, tL: 0, c: 'Repite con el brazo a la altura del hombro' }] }] },

full_can: { t: 'Prueba full can (supraespinoso)', cam: 'front', az: 25,
  props: [{ k: 'arrow', a: 'rH@0', dir: [0, -1, 0], off: [0, .12, 0], when: [1] }, { k: 'arrow', a: 'lH@0', dir: [0, -1, 0], off: [0, .12, 0], when: [1] }],
  figs: [{ kfs: [
    { d: 500, h: 400, c: 'De pie, brazos a los lados' },
    { d: 1100, h: 1400, sR: 32, sL: 32, bR: 78, bL: 78, eR: 0, eL: 0, tR: 30, tL: 30, c: 'Brazos a la altura del hombro en «V», pulgares arriba; resiste el empuje 3 s' },
    { d: 1000, h: 300, sR: -5, sL: -5, bR: 0, bL: 0, eR: 15, eL: 15, tR: 0, tL: 0 }] }] },

serrato: { t: 'Prueba del serrato anterior', cam: 'qb', az: 10,
  props: [{ k: 'arrow', a: 'rH@0', dir: [0, -1, -1], off: [0, .14, .1], when: [1] }, { k: 'arrow', a: 'rH@1', dir: [0, -1, -1], off: [0, .14, .1], when: [1] }, { k: 'ball', a: 'rScap@1', r: .055, c: 'hl', when: [1] }],
  figs: [
    { x: -.45, label: 'Bien', kfs: [
      { d: 500, h: 400, c: 'Brazo un poco por encima de la altura del hombro' },
      { d: 1100, h: 1400, sR: 120, eR: 0, c: 'Tu pareja empuja abajo y atrás: la escápula se queda pegada' },
      { d: 1000, h: 300, sR: -5, eR: 15 }] },
    { x: .45, label: 'Falla', good: false, kfs: [
      { d: 500, h: 400 },
      { d: 1100, h: 1400, sR: 120, eR: 0, c: 'Falla si la escápula se despega (aleteo) o el hombro se encoge' },
      { d: 1000, h: 300, sR: -5, eR: 15 }] }] },

discinesia: { t: 'Discinesia escapular', cam: 'back', az: -20,
  props: [{ k: 'db', a: 'rH@0' }, { k: 'db', a: 'lH@0' }, { k: 'db', a: 'rH@1' }, { k: 'db', a: 'lH@1' }, { k: 'ball', a: 'rScap@1', r: .055, c: 'hl', when: [2] }],
  figs: [
    { x: -.45, label: 'Normal', base: { tR: 40, tL: 40 }, kfs: [
      { d: 500, h: 300, c: 'Mancuernas de 1,4 o 2,3 kg según el peso corporal' },
      { d: 1500, h: 400, sR: 25, sL: 25, bR: 155, bL: 155, eR: 0, eL: 0, c: 'Eleva los brazos: las escápulas rotan a la vez y pegadas' },
      { d: 1500, h: 400, sR: -5, sL: -5, bR: 0, bL: 0, eR: 15, eL: 15, c: 'Baja despacio: es donde más se ve la discinesia' }] },
    { x: .45, label: 'Discinesia', good: false, base: { tR: 40, tL: 40 }, kfs: [
      { d: 500, h: 300 },
      { d: 1500, h: 400, sR: 25, sL: 25, bR: 142, bL: 155, eR: 0, eL: 0, TT: -4 },
      { d: 1500, h: 400, sR: -5, sL: -5, bR: 0, bL: 0, eR: 15, eL: 15, TT: 0 }] }] },

W_banda: { t: 'Rotación externa con banda', cam: 'front', az: 15,
  props: [{ k: 'band', a: 'rH@0', b: 'lH@0' }],
  figs: [{ base: { sR: 0, sL: 0, bR: -4, bL: -4, eR: 90, eL: 90 }, kfs: [
    { d: 500, h: 400, tR: 0, tL: 0, c: 'Codos pegados al cuerpo a 90°, banda entre las manos' },
    { d: 1300, h: 500, tR: 55, tL: 55, c: 'Separa las manos llevando los antebrazos hacia fuera' },
    { d: 1300, h: 300, tR: 0, tL: 0, c: 'Vuelve lento: 2 × 10–12' }] }] },

molino: { t: 'Molino con kettlebell', cam: 'front', az: 0,
  props: [{ k: 'kb', a: 'rH@0', off: [0, .2, 0], rot: [0, 0, 180] }],
  figs: [{ base: { aR: 14, aL: 14, rL: 30, bR: 172, eR: 0, sL: -5, bL: 0, eL: 0, N: -10 }, kfs: [
    { d: 600, h: 500, c: 'Kettlebell arriba con el brazo estirado, pies separados' },
    { d: 1700, h: 700, B: 50, TT: 50, TR: -35, hR: 50, hL: 50, kR: 0, kL: 18, bR: 132, NR: -30, c: 'Inclínate hacia el lado contrario sin dejar de mirar la kettlebell' },
    { d: 1500, h: 300, B: 0, TT: 0, TR: 0, hR: 0, hL: 0, kL: 0, bR: 172, NR: 0, c: '5 por lado, lento y controlado' }] }] },

plancha_lateral: { t: 'Plancha lateral', cam: 'front', el: 8, az: 0,
  props: [{ k: 'mat', x: 0, z: 0, w: 2.1, d: .7 }],
  figs: [{ ax: 'rA', base: { aR: -6, aL: -6, hL: 6, sR: 0, eR: 90, tR: 0, sL: 50, bL: -25, eL: 125 }, kfs: [
    { d: 500, h: 600, BT: -80, TT: -10, bR: 80, c: 'De lado, apoyado en el antebrazo con el codo justo debajo del hombro' },
    { d: 1200, h: 1600, BT: -70, TT: 0, bR: 70, c: 'Eleva la cadera hasta una línea recta de cabeza a pies · 10 s' },
    { d: 900, h: 300, BT: -80, TT: -10, bR: 80, c: 'Versión fácil: rodillas dobladas. Cronométralo en «Medir»' }] }] },

/* ---------- escenas que antes eran vistas desde arriba ---------- */
rot_interna: { t: 'Rotación interna de cadera', cam: 'back', el: 14, az: 0,
  props: [{ k: 'bench', x: 0, z: .2, w: .5, d: 1.9, h: .5 }],
  figs: [{ ax: 'pelvis', base: { B: 90, kR: 90, kL: 0, fR: 0, fL: -40, sR: 8, sL: 8, eR: 5, eL: 5, aL: 14, y: .5 }, kfs: [
    { d: 500, h: 500, rR: 0, c: 'Boca abajo, rodilla a 90° y tibia vertical' },
    { d: 1500, h: 1000, rR: -38, c: 'El pie cae hacia fuera: eso es rotación INTERNA de cadera' },
    { d: 1100, h: 300, rR: 0, c: 'Compara los dos lados (normal ≈ 35–45°). Pelvis quieta' }] }] },

almeja: { t: 'Almeja', cam: 'front', el: 28,
  props: [{ k: 'mat', x: 0, z: 0, w: 2, d: .8 }, { k: 'band', a: 'rK@0', b: 'lK@0' }],
  figs: [{ ax: 'pelvis', base: { BT: -90, hR: 45, hL: 45, kR: 90, kL: 90, fR: 0, fL: 0, sR: 170, eR: 50, sL: 20, eL: 60, aR: -6 }, kfs: [
    { d: 500, h: 600, aL: 0, c: 'De lado, caderas y rodillas dobladas, pies juntos' },
    { d: 1100, h: 700, aL: 38, rL: -15, c: 'Abre la rodilla de arriba sin separar los pies ni rotar la pelvis' },
    { d: 1100, h: 300, aL: 0, rL: 0, c: '2 × 10–12 por lado (con minibanda si es fácil)' }] }] },

rot_toracica: { t: 'Rotación torácica', cam: 'top', el: -10,
  props: [{ k: 'tape', segs: [[[-1, 0], [1, 0]], [[-.75, -.75], [.75, .75]], [[-.75, .75], [.75, -.75]], [[0, -1], [0, 1]]] }, { k: 'stick', a: 'rS@0', b: 'lS@0', ext: .45 }],
  figs: [{ ax: 'pelvis', base: { hR: 90, hL: 90, kR: 130, kL: 130, aR: 35, aL: 35, rR: 40, rL: 40, fR: 0, fL: 0, sR: 70, sL: 70, eR: 120, eL: 120, bR: 20, bL: 20 }, kfs: [
    { d: 500, h: 500, TR: 0, c: 'Sentado en el centro de la cruz, pica sobre el pecho' },
    { d: 1300, h: 600, TR: 45, c: 'Gira el tronco: lo ideal son unos 45° por lado' },
    { d: 900, h: 200, TR: 0 },
    { d: 1300, h: 600, TR: -45, c: 'Compara los dos lados sin mover la pelvis' },
    { d: 900, h: 300, TR: 0 }] }] },

ckcuest: { t: 'CKCUEST', cam: 'q', el: 30,
  props: [{ k: 'tape', segs: [[[-.455, -.4], [-.455, .5]], [[.455, -.4], [.455, .5]]] }],
  figs: [{ ax: 'pelvis', base: { B: 66, hR: 0, hL: 0, fR: -25, fL: -25, sR: 68, sL: 68, bR: 18, bL: 18, eR: 0, eL: 0, N: 15 }, kfs: [
    { d: 300, h: 500, c: 'Posición de flexión, una mano en cada cinta (91 cm)' },
    { d: 380, h: 80, sR: 55, bR: -28, eR: 10, c: '15 s: toca la cinta contraria alternando manos' }, { d: 380, h: 80, sR: 68, bR: 18, eR: 0 },
    { d: 380, h: 80, sL: 55, bL: -28, eL: 10 }, { d: 380, h: 80, sL: 68, bL: 18, eL: 0 },
    { d: 380, h: 80, sR: 55, bR: -28, eR: 10 }, { d: 380, h: 80, sR: 68, bR: 18, eR: 0 },
    { d: 380, h: 80, sL: 55, bL: -28, eL: 10 }, { d: 380, h: 700, sL: 68, bL: 18, eL: 0, c: 'Cuenta los toques; 2 intentos' }] }] },

dorsal_test: { t: 'Longitud del dorsal ancho', cam: 'side', az: -30, el: 18,
  props: [{ k: 'bench', x: 0, z: -.15, w: .55, d: 2.3, h: .5 }],
  figs: [{ ax: 'pelvis', base: { B: -90, y: .5, hR: 55, hL: 55, kR: 105, kL: 105, fR: -20, fL: -20, eR: 0, eL: 0, sR: 0, sL: 0 }, kfs: [
    { d: 600, h: 900, c: 'Boca arriba, rodillas dobladas y la zona lumbar pegada a la camilla. Brazos estirados junto al cuerpo' },
    { d: 1800, h: 900, sR: 178, sL: 178, c: 'Sube los dos brazos estirados por encima de la cabeza, pegados a las orejas, con el pulgar hacia arriba' },
    { d: 400, h: 1400, c: 'Normal: los brazos llegan a la camilla y la lumbar no se despega' },
    { d: 1200, h: 300, sR: 0, sL: 0 },
    { d: 1800, h: 1600, sR: 150, sL: 150, tR: 60, tL: 60, c: 'Repite con el pulgar girado hacia fuera. Si se queda más alto o la lumbar se arquea para llegar, el dorsal está corto' },
    { d: 1200, h: 300, sR: 0, sL: 0, tR: 0, tL: 0 }] }] },
pectoral_test: { t: 'Longitud de los pectorales', cam: 'side', az: -30, el: 22,
  props: [{ k: 'bench', x: 0, z: -.15, w: .55, d: 2.3, h: .5 }],
  figs: [{ ax: 'pelvis', base: { B: -90, y: .5, hR: 55, hL: 55, kR: 105, kL: 105, fR: -20, fL: -20, sR: 0, sL: 0, eR: 5, eL: 5 }, kfs: [
    { d: 600, h: 2200, c: 'Pectoral menor: brazos relajados junto al cuerpo. Tu pareja mira desde los pies si la parte de atrás del hombro toca la camilla' },
    { d: 300, h: 1600, c: 'Corto si el hombro queda a más de 2,5 cm de la camilla (mídelo con una regla)' },
    { d: 1600, h: 700, bR: 85, bL: 85, eR: 130, eL: 130, tR: 70, tL: 70, sR: 20, sL: 20, c: 'Pectoral mayor: manos detrás de la nuca, codos apuntando al techo' },
    { d: 1600, h: 1600, bR: 92, bL: 92, tR: 95, tL: 95, sR: 0, sL: 0, c: 'Deja caer los codos hacia la camilla. Normal: llegan a la camilla. Corto: los codos se quedan altos' },
    { d: 1200, h: 300, bR: 0, bL: 0, eR: 5, eL: 5, tR: 0, tL: 0, sR: 0, sL: 0 }] }] },
pec_rincon: { t: 'Estiramiento de pectorales en rincón', cam: 'back', az: 0, el: 48,
  props: [{ k: 'wall', x: .42, z: .1, w: 1.1, h: 2, d: .06, ry: 45 }, { k: 'wall', x: -.42, z: .1, w: 1.1, h: 2, d: .06, ry: -45 }],
  figs: [{ dz: -.05, base: { bR: 88, bL: 88, eR: 90, eL: 90, tR: 90, tL: 90, sR: 8, sL: 8 }, kfs: [
    { d: 500, h: 500, c: 'De cara al rincón, antebrazos en cada pared y codos a la altura de los hombros' },
    { d: 1500, h: 1500, hL: 28, kL: 20, fL: 12, pz: .14, sR: -14, sL: -14, c: 'Da un paso adelante y lleva el pecho hacia el rincón hasta notar el estiramiento' },
    { d: 1100, h: 300, hL: 0, kL: 0, fL: 0, pz: 0, sR: 8, sL: 8, c: '2 × 30–45 s, sin arquear la lumbar ni encoger los hombros' }] }] },
};

/* ---------- conversión automática de las escenas laterales 2D ---------- */
(function () {
  const K = .0095, S2 = window.SCENES || {}, O = window.SCENES3D;
  const SIDE = { t: 0, sp: 0, n: 0, hR: 0, kR: 0, fR: 90, hL: 0, kL: 0, fL: 90, sR: 6, eR: 12, sL: -4, eL: 12, uR: 1, uL: 1, up: 0, ox: 0 };
  const JM = { AR: 'rA', AL: 'lA', HeR: 'rA', HeL: 'lA', TR: 'rA', TL: 'lA', P: 'pelvis', KR: 'rK', KL: 'lK', S: 'rS', H: 'head', N: 'neck', C: 'chest', ER: 'rE', EL: 'lE', WR: 'rW', WL: 'lW', HaR: 'rH', HaL: 'lH' };
  const P3 = (a, f) => Array.isArray(a) ? [0, -a[1] * K, a[0] * K] : (JM[a] || a) + '@' + (f || 0);
  const conv = v => {
    const B = Math.abs(v.t) >= 60 ? v.t : v.t * .55;
    return { B, T: v.t - B + v.sp * .55, N: v.n + v.sp * .35, hR: v.hR + B, hL: v.hL + B, kR: v.kR, kL: v.kL, fR: v.kR - v.hR + v.fR - 90, fL: v.kL - v.hL + v.fL - 90,
      sR: v.sR, sL: v.sL, eR: v.eR, eL: v.eL, y: v.up * K, pz: v.ox * K, hl: v.hl, ax: v.ax ? (JM[v.ax] || v.ax) : undefined, c: v.c, d: v.d, h: v.h };
  };
  const props = (list) => (list || []).map(p => {
    const z = x => x * K;
    switch (p.k) {
      case 'wall': return { k: 'wall', x: .75, z: z(p.x + (p.w || 10) / 2), w: 1.9, d: Math.max(.06, z(p.w || 10)), h: 2.2 };
      case 'box': return { k: 'box', z: z(p.x + p.w / 2), w: .55, d: z(p.w), h: z(p.h), c: p.c ? 'wall' : 'box' };
      case 'bench': return { k: 'bench', z: z(p.x + p.w / 2), w: .45, d: z(p.w), h: z(p.h) };
      case 'stool': return { k: 'stool', z: z(p.x + p.w / 2), h: z(p.h) };
      case 'mat': return { k: 'mat', z: z(p.x + p.w / 2), w: .7, d: z(p.w) };
      case 'tape': return { k: 'tape', segs: [[[0, z(p.x1)], [0, z(p.x2)]]] };
      case 'band': return { k: 'band', a: P3(p.a, p.f), b: P3(p.b, p.f) };
      case 'endon': return p.a === 'S' ? { k: 'stick', a: 'back@' + (p.f || 0), lat: .75, plates: p.plates } : { k: 'stick', a: P3(p.a, p.f), lat: .65, plates: p.plates };
      case 'backstick': return { k: 'stick', a: 'occiput@' + (p.f || 0), b: 'sacrum@' + (p.f || 0), ext: .1 };
      case 'kb': return { k: 'kb', a: P3(p.a, p.f) };
      case 'db': return { k: 'db', a: P3(p.a, p.f) };
      case 'ball': return { k: 'ball', a: P3(p.a, p.f), b: p.b ? P3(p.b, p.f) : undefined, r: (p.r || 10) * K * 1.1 };
      case 'hand': return { k: 'hand', a: P3(p.a, p.f), off: [0, -(p.oy || 0) * K, (p.ox || 0) * K] };
      case 'arrow': return { k: 'arrow', a: P3(p.a, p.f), dir: [0, -p.dy, p.dx], off: [0, -(p.oy || 0) * K, (p.ox || 0) * K], when: p.when };
      default: return null;
    }
  }).filter(Boolean);
  for (const key in S2) {
    if (O[key]) continue;
    const s = S2[key]; if (s.custom || s.figs.some(f => f.view && f.view !== 'side')) continue;
    O[key] = { t: s.t, cam: 'side', az: 14, props: props(s.props), conv: true,
      figs: s.figs.map(f => { let cur = { ...SIDE, ...(f.base || {}) }; return { z: (f.x || 0) * K, label: f.label, good: f.good, hl: f.hl, low: f.low ? [...new Set(f.low.map(n => JM[n] || n))] : null, ax: JM[f.ax] || f.ax,
        kfs: f.kfs.map(k => { cur = { ...cur, ...k, hl: k.hl ?? cur.hl ?? f.hl }; const o = conv(cur); o.d = k.d; o.h = k.h; o.c = k.c; if (!k.ax) delete o.ax; return o; }) }; }) };
  }
})();
