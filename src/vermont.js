// Vermont hill farm, Christmas Eve 1948: the connected farm outside, the barn, the woodshed passage, the kitchen, the front room.
// Each set: export function X(E) → { S, update(t), post(), grade() }. E.view picks the camera; E.T0/E.dur place the shot.
// E.loop: every motion repeats exactly every 60 s (the ambience loop).
import { sheet, skyPanel } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, lerp, TAU, ss, seg, eio, vnoise, clamp } from './lib.js';
import { PAPER, tint, cut, firs } from './world.js';
import { glowDisc, band } from './shots.js';

const L = 60;
const per = (t, n) => Math.sin(TAU * n * t / L);
const flick = (t, loop) => loop ? 1 + .02 * per(t, 23) * per(t, 9) + .012 * per(t, 41) : 1 + .025 * (vnoise(t * 2.1) - .5) + .015 * Math.sin(t * 2.3) * Math.sin(t * 1.1);
const cam = (V, view, k, t, S, still) => { const v = V[view]; const p = v[0].map((a, i) => lerp(a, v[1][i], eio(k))); aim(S.cam, p, t, { hand: still ? 0 : .0003, handF: .18 }); return p[2] - p[5]; };
const glowMat = m => m.material.userData.u.uGlowLit;

// falling snow: round flakes on a tall periodic sheet; P / v divides 60 s so the loop is seamless; a slow sideways sway
function snow(S, U, o) {
  const P = .3, W = o.w ?? 1.0;
  const m = S.add(sheet({ U, w: W, h: P * 2.2, x: o.x || 0, z: o.z, trans: o.trans ?? .7, shadow: false, recv: false, ppm: o.ppm ?? 2600, finish: { grain: false, rim: 0, under: 0 },
    draw: x => { x.fillStyle = PAPER; const R = mulberry(o.seed);
      for (let i = 0; i < o.n; i++) { const u = (R() - .5) * W, y0 = (R() - .5) * P, r = o.r * (.6 + R() * .8);
        for (const dy of [-P, 0, P]) { x.beginPath(); x.arc(u, y0 + dy, r, 0, TAU); x.fill(); } } } }));
  return { m, set(t, k) { m.position.y = (o.y0 ?? .02) + P / 2 - ((t * o.v + o.seed * .05) % P); m.position.x = (o.x || 0) + o.sway * per(t, 2) + o.sway * .5 * per(t, 5); m.visible = k > .02; tint(m, o.col, o.k * k); } };
}
const SNOWS = (S, U, zs) => [snow(S, U, { z: zs[0], seed: 3, n: 900, r: .0007, v: .01, sway: .002, col: '#c8d0e8', k: .8 }),
  snow(S, U, { z: zs[1], seed: 7, n: 380, r: .0012, v: .015, sway: .003, col: '#d0d8ee', k: .75 }),
  snow(S, U, { z: zs[2], seed: 11, n: 70, r: .0024, v: .02, sway: .005, col: '#b8c2e0', k: .55, trans: .5 })];

// Mae: one cut-paper outline. Hair in a bun indoors, a knotted wool scarf in the barn. No face. Faces left unless noted.
export function mae(x, px, py, h, pose) {
  const s = h / .1; x.save(); x.translate(px, py); x.scale(s, s); x.fillStyle = PAPER; x.strokeStyle = PAPER; x.lineCap = 'round'; x.lineJoin = 'round';
  const head = (hx, hy, scarf, tilt = 0) => { x.save(); x.translate(hx, hy); x.rotate(tilt);
    x.beginPath(); x.ellipse(0, 0, .0078, .0088, 0, 0, TAU); x.fill();
    if (scarf) { x.beginPath(); x.moveTo(-.009, .004); x.quadraticCurveTo(0, .014, .0095, .003); x.lineTo(.006, -.012); x.lineTo(-.001, -.016); x.lineTo(-.006, -.01); x.closePath(); x.fill(); }
    else { x.beginPath(); x.ellipse(.0085, .002, .0045, .004, 0, 0, TAU); x.fill(); }   // bun at the back
    x.restore(); };
  if (pose === 'milk') {   // on a low stool, leaning toward the cow on her left, arms forward, pail at her knees
    head(-.006, .062, true, -.25);
    x.beginPath(); x.moveTo(-.006, .054); x.quadraticCurveTo(.006, .05, .01, .03); x.lineTo(.012, .018); x.lineTo(-.016, .018); x.lineTo(-.018, .026); x.quadraticCurveTo(-.012, .04, -.012, .05); x.closePath(); x.fill();
    x.lineWidth = .0045; x.beginPath(); x.moveTo(-.008, .046); x.lineTo(-.02, .032); x.lineTo(-.03, .03); x.stroke();
    x.fillRect(-.02, .0, .005, .02); x.fillRect(.0, .0, .005, .018); x.fillRect(-.004, .008, .016, .004); x.fillRect(.0, .0, .003, .008); x.fillRect(.009, .0, .003, .008);   // shins, stool
    x.beginPath(); x.moveTo(-.016, .016); x.lineTo(-.002, .016); x.lineTo(-.004, 0); x.lineTo(-.014, 0); x.closePath(); x.fill();   // the pail
  } else if (pose === 'rock' || pose === 'thread') {   // seated; 'rock' wrapped in the quilt facing the stove (left); 'thread' facing right with the garland in her lap
    const f = pose === 'thread' ? -1 : 1; x.scale(f, 1);
    head(-.004, .074, false, pose === 'rock' ? -.12 : .1);
    x.beginPath(); x.moveTo(-.01, .066); x.quadraticCurveTo(.012, .064, .018, .04); x.lineTo(.02, .0); x.lineTo(-.034, .0); x.quadraticCurveTo(-.036, .02, -.026, .03); x.quadraticCurveTo(-.014, .034, -.014, .05); x.closePath(); x.fill();
    if (pose === 'thread') { x.lineWidth = .004; x.beginPath(); x.moveTo(-.01, .05); x.lineTo(-.024, .038); x.stroke(); }
  } else {   // standing / walking; 'carry' holds an armful of split wood up against her chest
    head(0, .09, pose === 'coat');
    x.beginPath(); x.moveTo(-.008, .08); x.lineTo(.008, .08); x.lineTo(.012, .05); x.lineTo(.017, .012); x.lineTo(-.017, .012); x.lineTo(-.012, .05); x.closePath(); x.fill();
    x.fillRect(-.008, 0, .005, .013); x.fillRect(.003, 0, .005, .013);
    if (pose === 'carry') { x.lineWidth = .0048; x.beginPath(); x.moveTo(-.006, .074); x.lineTo(-.016, .056); x.lineTo(-.008, .05); x.stroke();
      for (let k = 0; k < 5; k++) { x.save(); x.translate(-.02, .054 + k * .0052); x.rotate(.08 * (k % 2 ? 1 : -1)); x.fillRect(-.012, -.0024, .024, .0048); x.restore(); } }
    else { x.lineWidth = .0045; x.beginPath(); x.moveTo(-.007, .074); x.lineTo(-.011, .046); x.stroke(); x.beginPath(); x.moveTo(.007, .074); x.lineTo(.011, .046); x.stroke(); }
  }
  x.restore();
}
export function quiltShape(x) { x.beginPath(); x.moveTo(-.008, .062); x.quadraticCurveTo(.016, .06, .02, .03); x.lineTo(.022, .0); x.lineTo(-.036, .0); x.quadraticCurveTo(-.04, .02, -.03, .03); x.quadraticCurveTo(-.016, .034, -.016, .05); x.closePath(); }

// a cow in profile facing left, head down to the manger; bent: the one ear that never stands up (Clover)
function cow(x, px, py, s, bent) {
  x.save(); x.translate(px, py); x.scale(s, s);
  x.beginPath(); x.moveTo(-.04, .05); x.quadraticCurveTo(-.01, .056, .03, .054); x.quadraticCurveTo(.046, .054, .048, .044); x.lineTo(.047, .024); x.quadraticCurveTo(.03, .016, .0, .018); x.quadraticCurveTo(-.03, .016, -.042, .026); x.closePath(); x.fill();   // body
  x.beginPath(); x.moveTo(-.036, .05); x.quadraticCurveTo(-.05, .05, -.058, .036); x.lineTo(-.066, .02); x.quadraticCurveTo(-.068, .014, -.062, .013); x.lineTo(-.054, .016); x.quadraticCurveTo(-.046, .026, -.036, .03); x.closePath(); x.fill();   // neck + head, lowered
  x.beginPath(); x.ellipse(-.054, .036, .006, .0022, bent ? .9 : -.5, 0, TAU); x.fill();   // ear
  for (const [u, w] of [[-.036, .0055], [-.028, .005], [.034, .006], [.042, .0055]]) x.fillRect(u, .0, w, .022);   // legs
  x.beginPath(); x.ellipse(.026, .016, .007, .004, 0, 0, TAU); x.fill();   // udder
  x.lineWidth = .0016; x.strokeStyle = PAPER; x.beginPath(); x.moveTo(.047, .05); x.quadraticCurveTo(.052, .03, .05, .01); x.stroke(); x.beginPath(); x.ellipse(.05, .009, .0016, .003, 0, 0, TAU); x.fill();   // tail
  x.restore();
}

// ——— outside: the connected farm in one long white line under the snow; or the barn alone (E.view 'barn', the ambience) ———
const BLD = [   // [x of left wall, width, wall height, roof rise, name] — big house, little house (kitchen ell), back house (woodshed), barn
  [-.25, .11, .06, .042, 'big'], [-.14, .075, .038, .022, 'little'], [-.065, .09, .034, .02, 'back'], [.025, .15, .062, .05, 'barn']];
function farmShape(x, GY, o = {}) {
  for (const [x0, w, h, r, n] of BLD) { x.fillRect(x0, GY, w, h); x.beginPath(); x.moveTo(x0 - .004, GY + h); x.lineTo(x0 + w / 2, GY + h + r); x.lineTo(x0 + w + .004, GY + h); x.closePath(); x.fill();
    if (n === 'big') { x.fillRect(x0 + w * .7, GY + h + r * .3, .008, .03); x.fillRect(x0 + w * .2, GY + h + r * .5, .008, .02); }
    if (n === 'little') x.fillRect(x0 + w * .6, GY + h + r * .4, .007, .022);
    if (n === 'barn') { x.fillRect(x0 + w / 2 - .008, GY + h + r - .004, .016, .014); x.beginPath(); x.moveTo(x0 + w / 2 - .011, GY + h + r + .01); x.lineTo(x0 + w / 2, GY + h + r + .02); x.lineTo(x0 + w / 2 + .011, GY + h + r + .01); x.closePath(); x.fill(); } }   // cupola
}
const WINS = { big: [[.012, .01], [.045, .01], [.08, .01], [.012, .036], [.045, .036], [.08, .036]], little: [[.012, .01], [.045, .01]], back: [[.04, .014]], barn: [[.02, .02], [.12, .02]] };
function windows(x, GY, which, f) { for (const [x0, , , , n] of BLD) for (const [i, [u, v]] of WINS[n].entries()) if (!which || which(n, i)) f(x0 + u, GY + v, n === 'barn' ? .012 : .014, n === 'barn' ? .012 : .018, n, i); }

export function outside(E) {
  const loop = !!E.loop, barnOnly = E.view === 'barn';
  const S = stage({ light: [.0, -.01, -.1], lightR: .14, lightCol: '#9aa8d8', key: .75, keyCol: '#c4d0f4', amb: .2, ambCol: '#3a4a84', floor: .3, keyPos: [-.05, .3, .3], keyTarget: [0, -.03, -.09], keyAngle: 1.0 });
  const { U } = S;
  S.add(skyPanel({ w: 1.0, h: .5, z: -.15, stops: [[0, '#060a22'], [.55, '#101a42'], [1, '#1e2a5a']], stars: 0 }));
  const hills = S.add(sheet({ U, w: 1.0, h: .36, z: -.14, trans: .3, ppm: 2400, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, u => .03 + .03 * Math.sin(u * 4 + .8) + .012 * Math.sin(u * 11), -.18); } }));
  const woods = S.add(sheet({ U, w: 1.0, h: .36, z: -.132, trans: .2, ppm: 3200, draw: x => { x.fillStyle = PAPER; firs(x, { x0: -.5, x1: .5, base: .0 + .0, h: .03, gap: .008, seed: 5, roll: .006 }); } }));
  const field = S.add(sheet({ U, w: 1.0, h: .36, z: -.124, trans: .2, ppm: 3000, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, u => -.02 + .006 * Math.sin(u * 6), -.18);
    cut(x, () => { x.lineWidth = .0009; x.beginPath(); for (let u = -.5; u < .5; u += .004) x.lineTo(u, -.03 + .006 * Math.sin(u * 6) + .0007 * Math.sin(u * 300)); x.stroke(); }); } }));   // stone wall line
  const GY = -.05;
  const farm = S.add(sheet({ U, w: .6, h: .2, x: 0, y: GY + .05, z: -.11, trans: .08, glow: 2.4, glowCol: '#ffbf6a', ppm: 5200, glowRes: 1,
    draw: x => { x.translate(0, -(GY + .05)); x.fillStyle = PAPER; if (barnOnly) { const b = BLD[3]; x.fillRect(b[0], GY, b[1], b[2]); x.beginPath(); x.moveTo(b[0] - .004, GY + b[2]); x.lineTo(b[0] + b[1] / 2, GY + b[2] + b[3]); x.lineTo(b[0] + b[1] + .004, GY + b[2]); x.closePath(); x.fill(); x.fillRect(b[0] + b[1] / 2 - .008, GY + b[2] + b[3] - .004, .016, .014); } else farmShape(x, GY);
      cut(x, () => { x.lineWidth = .00035; for (const [x0, w, h] of BLD) for (let yy = GY + .004; yy < GY + h; yy += .004) { x.beginPath(); x.moveTo(x0, yy); x.lineTo(x0 + w, yy); x.stroke(); } });
      x.save(); x.fillStyle = '#c8a070'; windows(x, GY, barnOnly ? (n, i) => n === 'barn' && i === 1 : null, (u, v, w, h) => x.fillRect(u, v, w, h)); x.restore();
      cut(x, () => { const b = BLD[3]; x.fillRect(b[0] + .06, GY, .03, .04); });   // big barn door (dark)
      if (!barnOnly) { x.save(); x.fillStyle = '#1e3a26'; x.beginPath(); x.moveTo(-.25 + .019, GY + .045); x.lineTo(-.25 + .024, GY + .053); x.lineTo(-.25 + .029, GY + .045); x.closePath(); x.fill(); x.restore(); } },   // the little tree in the front-room window
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.3, -.1, .6, .2); g.translate(0, -(GY + .05)); g.fillStyle = '#fff'; windows(g, GY, barnOnly ? (n, i) => n === 'barn' && i === 1 : null, (u, v, w, h) => g.fillRect(u, v, w, h));
      if (!barnOnly) { g.fillStyle = '#000'; g.beginPath(); g.moveTo(-.25 + .019, GY + .045); g.lineTo(-.25 + .024, GY + .053); g.lineTo(-.25 + .029, GY + .045); g.closePath(); g.fill(); } } }));
  const roofs = S.add(sheet({ U, w: .6, h: .2, x: 0, y: GY + .05, z: -.1085, trans: .15, shadow: false, ppm: 5200, draw: x => { x.translate(0, -(GY + .05)); x.fillStyle = PAPER;
    for (const [x0, w, h, r, n] of BLD) { if (barnOnly && n !== 'barn') continue; x.beginPath(); x.moveTo(x0 - .006, GY + h - .001); x.lineTo(x0 + w / 2, GY + h + r + .003); x.lineTo(x0 + w + .006, GY + h - .001); x.lineTo(x0 + w + .002, GY + h - .004); x.lineTo(x0 + w / 2, GY + h + r - .002); x.lineTo(x0 - .002, GY + h - .004); x.closePath(); x.fill(); } } }));
  // power poles along the road (the line came up the hill some years ago)
  const poles = S.add(sheet({ U, w: 1.0, h: .3, z: -.1, trans: .05, ppm: 4000, draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER; const P = [-.42, -.33, .22, .33, .44];
    for (const u of P) { x.fillRect(u, -.07, .0018, .085); x.fillRect(u - .006, .01, .0138, .0014); } x.lineWidth = .0004; for (let i = 0; i + 1 < P.length; i++) { if (P[i + 1] - P[i] > .2) continue; x.beginPath(); x.moveTo(P[i], .0105); x.quadraticCurveTo((P[i] + P[i + 1]) / 2, .002, P[i + 1], .0105); x.stroke(); } } }));
  const bank = S.add(sheet({ U, w: 1.0, h: .36, z: -.06, trans: .05, ppm: 3600, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, u => -.098 + .01 * Math.sin(u * 5 + 1.2) + .003 * Math.sin(u * 17), -.18);
    for (let u = -.46; u < .5; u += .045) { const b = -.098 + .01 * Math.sin(u * 5 + 1.2) + .003 * Math.sin(u * 17); x.fillRect(u, b - .002, .0026, .016); x.fillRect(u - .001, b + .012, .0046, .002); } } }));   // fence posts with snow caps
  const front = S.add(sheet({ U, w: 1.1, h: .36, z: -.035, trans: .03, ppm: 2600, draw: x => { x.fillStyle = PAPER; firs(x, { x0: -.55, x1: -.3, base: -.12, h: .06, gap: .02, seed: 9 }); firs(x, { x0: .36, x1: .55, base: -.12, h: .07, gap: .022, seed: 4 }); band(x, -.55, .55, u => -.125 + .004 * Math.sin(u * 9), -.18); } }));
  const smoke = [0, 1].map(i => S.add(sheet({ U, w: .02, h: .05, z: -.1095, trans: .9, shadow: false, recv: false, ppm: 9000, finish: { grain: false, rim: 0, under: 0 }, draw: c => { c.fillStyle = PAPER; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(.002 * Math.sin(k), -.02 + k * .008, .003 + k * .0008, .003 + k * .0006, 0, 0, TAU); c.fill(); } } })));
  const flares = []; if (!barnOnly) windows(null, GY, null, (u, v, w, h, n) => { const f = S.add(glowDisc(n === 'barn' ? .02 : .022, '#ffcf8a')); f.position.set(u + w / 2, v + h / 2, -.108); flares.push(f); });
  else { const b = BLD[3], f = S.add(glowDisc(.03, '#ffcf8a')); f.position.set(b[0] + WINS.barn[1][0] + .006, GY + WINS.barn[1][1] + .006, -.108); flares.push(f); }
  const snows = SNOWS(S, U, [-.115, -.08, -.03]);
  tint(hills, '#3a4a80'); tint(woods, '#141c40'); tint(field, '#7c8ab8'); tint(farm, '#9aa6cc'); tint(roofs, '#d4dcf2'); tint(poles, '#10152e'); tint(bank, '#aab4d8'); tint(front, '#0a0e22');
  const V = {
    farm: [[-.04, .01, .5, -.05, -.02, -.1], [-.02, .006, .44, -.04, -.022, -.1]],
    house: [[-.2, -.0, .28, -.2, -.02, -.1], [-.19, -.004, .24, -.19, -.021, -.1]],
    barn: [[.1, .0, .36, .1, -.02, -.1], [.1, .0, .36, .1, -.02, -.1]],
  };
  return {
    S,
    update(t) {
      const k = loop ? 0 : seg(t, E.T0 - 2.4, E.T0 + E.dur), lit = (E.lit ?? 1) * flick(t, loop);
      glowMat(farm).value = lit; flares.forEach(f => f.userData.set(.14 * lit));
      U.uLight.value.set(-.05, -.02, -.1); U.uLit.value = .7 + .1 * Math.min(1, lit);
      smoke.forEach((m, i) => { const p = ((loop ? t / 12 : t / 12) + i / 2) % 1; m.position.set(-.25 + .11 * .7 + .004 + .006 * p, GY + .06 + .042 * .3 + .03 + .04 * p, -.1095); m.visible = !barnOnly; tint(m, '#8a96c0', Math.sin(Math.PI * p) * .5); });
      snows.forEach(s => s.set(t, E.snow ?? .6));
      this._f = cam(V, E.view, k, t, S, loop);
      this._fade = 1;
    },
    post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: { strength: .32, radius: .55, threshold: 1.1 } }; },
    grade() { return { expo: 1.0, vig: .5, sat: .95, contrast: .1, lift: [0, .004, .018], gain: [1, 1, 1.02], fade: this._fade }; },
  };
}

// ——— the barn: a row of cows, one hanging bulb, the hay loft above, a small window with snow; Mae milking or standing at the end of the aisle ———
export function barn(E) {
  const S = stage({ light: [.0, .05, -.1], lightR: .2, lightCol: '#ffc27a', key: 1.1, keyCol: '#ffd0a0', amb: .34, ambCol: '#6a5040', floor: .22, keyPos: [-.05, .3, .3], keyTarget: [0, -.03, -.09], keyAngle: 1.1 });
  const { U } = S;
  const BX = .0, BY = .055;   // the bulb
  S.add(skyPanel({ w: .3, h: .2, x: .2, y: .03, z: -.125, stops: [[0, '#0a1030'], [1, '#1c2856']], stars: 0 }));
  const winSnow = [snow(S, U, { z: -.122, seed: 21, n: 200, r: .0009, v: .015, sway: .002, col: '#c8d0e8', k: .8, w: .3, x: .2, y0: .03 })];
  const wall = S.add(sheet({ U, w: 1.0, h: .4, z: -.118, trans: .2, ppm: 3000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.5, -.2, 1, .4); cut(x, () => { x.lineWidth = .0006; for (let u = -.5; u < .5; u += .014) { x.beginPath(); x.moveTo(u, -.2); x.lineTo(u, .2); x.stroke(); } x.fillRect(.18, .02, .04, .03); }); } }));
  const loft = S.add(sheet({ U, w: 1.0, h: .4, z: -.105, trans: .1, ppm: 3200, draw: x => { x.fillStyle = PAPER; x.fillRect(-.5, .085, 1, .008); x.fillRect(-.5, .093, 1, .1); for (let u = -.45; u < .5; u += .12) x.fillRect(u, -.2, .006, .3);
    const R = mulberry(12); for (let u = -.5; u < .5; u += .002) { const h = .004 + R() * .01; x.fillRect(u, .085 - h, .0012, h); } } }));   // beam, loft floor, posts, hay hanging over the edge
  const CXS = [-.225, -.075, .075, .225];
  const cows = CXS.map((cx, i) => S.add(sheet({ U, w: .2, h: .12, x: cx, y: -.1, z: -.098 + i * .0004, trans: .06, ppm: 6000, draw: x => cow(x, 0, -.05, 1.1, i === 1), trans: .45 })));
  const stalls = S.add(sheet({ U, w: 1.0, h: .4, z: -.092, trans: .06, ppm: 3600, draw: x => { x.fillStyle = PAPER; for (let i = 0; i < 5; i++) { const u = -.3 + i * .15; x.fillRect(u, -.15, .004, .1); x.fillRect(u - .003, -.052, .01, .003); }
    x.fillRect(-.5, -.15, 1, .012); x.fillRect(-.5, -.14, 1, .003); } }));   // stall posts, the gutter edge
  const cord = S.add(sheet({ U, w: .02, h: .06, x: BX, y: BY + .025, z: -.08, ay: .03, trans: .05, shadow: false, ppm: 12000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.0005, -.03, .001, .06); x.beginPath(); x.moveTo(-.004, -.028); x.lineTo(.004, -.028); x.lineTo(.002, -.024); x.lineTo(-.002, -.024); x.fill(); } }));
  const bulb = S.add(sheet({ U, w: .02, h: .02, x: BX, y: BY - .005, z: -.0795, trans: .6, glow: 3.0, glowCol: '#ffc27a', ppm: 12000, glowRes: 1, shadow: false, draw: x => { x.fillStyle = '#d8b080'; x.beginPath(); x.ellipse(0, 0, .003, .0038, 0, 0, TAU); x.fill(); }, glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.01, -.01, .02, .02); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, .003, .0038, 0, 0, TAU); g.fill(); } }));
  const flare = S.add(glowDisc(.08, '#ffc88a'));
  const lantern = S.add(sheet({ U, w: .02, h: .03, x: .27, y: -.03, z: -.1, trans: .05, ppm: 12000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.004, -.008, .008, .012); x.beginPath(); x.arc(0, .006, .004, Math.PI, 0); x.fill(); x.fillRect(-.0005, .008, .001, .006); } }));
  const POSE = E.mae;
  const fig = S.add(sheet({ U, w: .1, h: .14, x: POSE === 'milk' ? -.042 : .2, y: -.1, z: -.08, trans: .02, ppm: 8000, draw: x => mae(x, 0, -.05, POSE === 'milk' ? .085 : .1, POSE === 'milk' ? 'milk' : 'coat') }));
  fig.visible = !!POSE;
  const straw = S.add(sheet({ U, w: 1.0, h: .4, z: -.07, trans: .1, ppm: 3000, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, u => -.152 + .002 * Math.sin(u * 40), -.2); } }));
  const front = S.add(sheet({ U, w: 1.0, h: .4, z: -.03, trans: .03, ppm: 2500, draw: x => { x.fillStyle = PAPER; x.fillRect(-.5, -.2, .07, .4); x.fillRect(.43, -.2, .07, .4); band(x, -.5, .5, () => -.18, -.2); } }));
  tint(wall, '#8a6440'); tint(loft, '#4a3220'); cows.forEach((m, i) => tint(m, ['#c8a47c', '#ece0cc', '#b08860', '#d4b490'][i])); tint(stalls, '#2a1a0e'); tint(cord, '#1a120a'); tint(lantern, '#1e1610'); tint(fig, '#0e0806'); tint(straw, '#8a6a3a'); tint(front, '#0a0604');
  const V = {
    row: [[.0, -.03, .48, .0, -.07, -.1], [.02, -.034, .42, .01, -.075, -.1]],
    mae: [[-.04, -.09, .36, -.05, -.105, -.09], [-.046, -.092, .31, -.052, -.106, -.09]],
    end: [[.14, -.06, .34, .12, -.08, -.1], [.12, -.06, .3, .1, -.08, -.1]],
  };
  return {
    S,
    update(t) {
      const k = seg(t, E.T0 - 2.4, E.T0 + E.dur), on = (E.bulb ?? 1) * (E.off ? 1 - ss(seg(t, E.T0 + E.dur - 14, E.T0 + E.dur - 8)) : 1) * flick(t);
      const sw = .05 * Math.sin(t * .7) + .02 * Math.sin(t * 1.9); cord.rotation.z = sw; bulb.position.set(BX + Math.sin(sw) * .05, BY - .005 - .0, -.0795);
      glowMat(bulb).value = on; flare.position.set(bulb.position.x, BY - .005, -.079); flare.userData.set(.5 * on);
      U.uLight.value.set(bulb.position.x, BY, -.08); U.uLit.value = .35 + .55 * on;
      cows.forEach((m, i) => { m.position.x = CXS[i] + .0015 * Math.sin(t * .23 + i * 2); });
      winSnow.forEach(s => s.set(t, 1));
      this._f = cam(V, E.view, k, t, S, false); this._expo = .72 + .4 * on;
    },
    post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: { strength: .34, radius: .6, threshold: 1.1 } }; },
    grade() { return { expo: this._expo, vig: .58, sat: .92, contrast: .1, lift: [.006, .003, 0], gain: [1.02, 1, .95] }; },
  };
}

// ——— the woodshed passage: wood stacked to the rafters, the sleigh hung up, the wagon; Mae walks right with her armful toward the lit kitchen door ———
export function shed(E) {
  const S = stage({ light: [.2, -.04, -.1], lightR: .2, lightCol: '#ffb870', key: .45, keyCol: '#c8d0ec', amb: .26, ambCol: '#3a3a5a', floor: .22, keyPos: [-.05, .3, .3], keyTarget: [0, -.03, -.09], keyAngle: 1.1 });
  const { U } = S;
  const DX = .2;
  const wall = S.add(sheet({ U, w: 1.0, h: .4, z: -.118, trans: .2, glow: 2.6, glowCol: '#ffc070', ppm: 3000, glowRes: 1, draw: x => { x.fillStyle = PAPER; x.fillRect(-.5, -.2, 1, .4); cut(x, () => { x.lineWidth = .0006; for (let u = -.5; u < .5; u += .016) { x.beginPath(); x.moveTo(u, -.2); x.lineTo(u, .2); x.stroke(); } });
    x.save(); x.fillStyle = '#c8a070'; x.fillRect(DX, -.15, .05, .1); x.restore(); }, glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.5, -.2, 1, .4); g.fillStyle = '#fff'; g.fillRect(DX, -.15, .05, .1); } }));
  const door = S.add(sheet({ U, w: .06, h: .11, x: DX + .021, y: -.1, z: -.115, ay: 0, trans: .05, ppm: 8000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.026, -.05, .05, .1); cut(x, () => { x.lineWidth = .0006; for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(-.026 + k * .01, -.05); x.lineTo(-.026 + k * .01, .05); x.stroke(); } }); } }));
  const wood = S.add(sheet({ U, w: .5, h: .3, x: -.14, y: -.02, z: -.11, trans: .08, ppm: 5000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.2, -.13, .4, .23);
    cut(x, () => { const R = mulberry(8); x.lineWidth = .0005; for (let yy = -.125; yy < .1; yy += .0105) for (let u = -.2 + R() * .01; u < .2; u += .0105 + R() * .004) { x.beginPath(); x.arc(u, yy + R() * .002, .0035 + R() * .0015, 0, TAU); x.stroke(); } }); } }));   // log ends
  const hung = S.add(sheet({ U, w: .5, h: .2, x: .05, y: .1, z: -.106, trans: .06, ppm: 5000, draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER; x.fillRect(-.25, .05, .5, .006);
    x.lineWidth = .002; x.beginPath(); x.moveTo(-.04, .0); x.lineTo(.06, .0); x.quadraticCurveTo(.08, .0, .08, .02); x.stroke(); x.beginPath(); x.moveTo(-.04, .0); x.quadraticCurveTo(-.06, .0, -.06, .016); x.stroke();   // sleigh runners turned up
    x.beginPath(); x.moveTo(-.03, .004); x.lineTo(.05, .004); x.lineTo(.044, .028); x.lineTo(-.02, .028); x.closePath(); x.fill(); x.lineWidth = .0008; x.beginPath(); x.moveTo(-.02, .028); x.lineTo(-.02, .05); x.moveTo(.044, .028); x.lineTo(.044, .05); x.stroke(); } }));
  const wagon = S.add(sheet({ U, w: .2, h: .1, x: .06, y: -.12, z: -.104, trans: .06, ppm: 6000, draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER; x.fillRect(-.05, .0, .1, .012); x.lineWidth = .0024;
    for (const u of [-.035, .035]) { x.beginPath(); x.arc(u, -.006, .02, 0, TAU); x.stroke(); for (let a = 0; a < 6; a++) { x.beginPath(); x.moveTo(u, -.006); x.lineTo(u + .02 * Math.cos(a), -.006 + .02 * Math.sin(a)); x.stroke(); } } } }));
  const fig = S.add(sheet({ U, w: .1, h: .14, x: -.1, y: -.1, z: -.09, trans: .02, ppm: 8000, draw: x => { x.scale(-1, 1); mae(x, 0, -.05, .1, 'carry'); } }));
  const floor = S.add(sheet({ U, w: 1.0, h: .4, z: -.07, trans: .1, ppm: 3000, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, () => -.15, -.2); } }));
  const front = S.add(sheet({ U, w: 1.0, h: .4, z: -.03, trans: .03, ppm: 2500, draw: x => { x.fillStyle = PAPER; x.fillRect(-.5, -.2, .08, .4); band(x, -.5, .5, () => -.18, -.2); x.fillRect(-.5, .16, 1, .04); } }));
  const flare = S.add(glowDisc(.1, '#ffc88a')); flare.position.set(DX + .025, -.1, -.112);
  tint(wall, '#5e4c3a'); tint(door, '#3e2e1e'); tint(wood, '#94683c'); tint(hung, '#20160e'); tint(wagon, '#1e140c'); tint(fig, '#0c0806'); tint(floor, '#4a3a2a'); tint(front, '#080604');
  const V = { pile: [[-.12, -.02, .3, -.12, -.04, -.1], [-.06, -.03, .3, -.06, -.05, -.1]], door: [[.12, -.06, .3, .15, -.07, -.1], [.15, -.07, .27, .18, -.08, -.1]] };
  return {
    S,
    update(t) {
      const k = seg(t, E.T0 - 2.4, E.T0 + E.dur), w = seg(t, E.T0, E.T0 + E.dur);
      fig.position.x = E.view === 'door' ? lerp(.06, .19, w) : lerp(-.22, .02, w); fig.position.y = -.1 + .0015 * Math.abs(Math.sin(t * 2.4));
      const open = E.view === 'door' ? ss(seg(w, .75, .95)) : 0; door.scale.x = 1 - .9 * open; door.position.x = DX + .046 - .025 * door.scale.x;   // swings open toward its hinge
      const l = (.55 + .45 * open) * flick(t); glowMat(wall).value = l; flare.userData.set(.35 * l);
      U.uLight.value.set(DX, -.08, -.1); U.uLit.value = .5 + .3 * l;
      this._f = cam(V, E.view, k, t, S, false);
    },
    post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: { strength: .34, radius: .6, threshold: 1.1 } }; },
    grade() { return { expo: 1.05, vig: .55, sat: .9, contrast: .1, lift: [.002, .003, .01], gain: [1.02, 1, .97] }; },
  };
}

// ——— the kitchen: black iron cookstove (firebox glows), kettle, mantel clock on the shelf, Pepper under the stove, the rocker, the table, the window with snow ———
function clockFace(x, hh, mm) { x.fillStyle = PAPER; x.beginPath(); x.arc(0, 0, .009, 0, TAU); x.fill(); x.strokeStyle = '#000'; x.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.lineWidth = .0006; x.beginPath(); x.moveTo(.0075 * Math.sin(a), .0075 * Math.cos(a)); x.lineTo(.0085 * Math.sin(a), .0085 * Math.cos(a)); x.stroke(); }
  const ah = (hh % 12 + mm / 60) / 12 * TAU, am = mm / 60 * TAU; x.lineWidth = .0009; x.beginPath(); x.moveTo(0, 0); x.lineTo(.0045 * Math.sin(ah), .0045 * Math.cos(ah)); x.stroke(); x.lineWidth = .0006; x.beginPath(); x.moveTo(0, 0); x.lineTo(.0068 * Math.sin(am), .0068 * Math.cos(am)); x.stroke(); }
export function kitchen(E) {
  const loop = !!E.loop;
  const S = stage({ light: [-.1, -.06, -.1], lightR: .2, lightCol: '#ffb870', key: .5, keyCol: '#ffd8b0', amb: .14, ambCol: '#5a4030', floor: .22, keyPos: [-.05, .3, .3], keyTarget: [0, -.03, -.09], keyAngle: 1.1 });
  const { U } = S;
  const SX = -.1, SY = -.085, WX = .16;   // stove, window
  S.add(skyPanel({ w: .3, h: .2, x: WX, y: .0, z: -.125, stops: [[0, '#0a1030'], [1, '#1c2856']], stars: 0 }));
  const ws = [snow(S, U, { z: -.122, seed: 31, n: 260, r: .001, v: .015, sway: .003, col: '#c8d0e8', k: .85, w: .3, x: WX, y0: .0 })];
  const sill = S.add(sheet({ U, w: .2, h: .1, x: WX, y: -.03, z: -.12, trans: .2, ppm: 6000, shadow: false, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.moveTo(-.05, -.02); x.quadraticCurveTo(-.03, .0, .0, -.004); x.quadraticCurveTo(.03, .004, .05, -.02); x.closePath(); x.fill(); } }));   // snow piled on the outside sill
  const wall = S.add(sheet({ U, w: 1.0, h: .4, z: -.118, trans: .22, ppm: 3000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.5, -.2, 1, .4); cut(x, () => { x.lineWidth = .0005; for (let u = -.5; u < .5; u += .018) { x.beginPath(); x.moveTo(u, -.2); x.lineTo(u, .2); x.stroke(); } x.fillRect(WX - .045, -.05, .09, .1); }); } }));
  const frame = S.add(sheet({ U, w: .12, h: .13, x: WX, y: .0, z: -.116, trans: .05, ppm: 6000, draw: x => { x.strokeStyle = PAPER; x.lineWidth = .005; x.strokeRect(-.045, -.05, .09, .1); x.lineWidth = .0025; x.beginPath(); x.moveTo(0, -.05); x.lineTo(0, .05); x.moveTo(-.045, 0); x.lineTo(.045, 0); x.stroke(); x.fillStyle = PAPER; x.fillRect(-.052, -.056, .104, .007); } }));
  const shelf = S.add(sheet({ U, w: .2, h: .1, x: SX, y: .07, z: -.115, trans: .05, ppm: 6000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.07, -.004, .14, .004); x.fillRect(-.06, -.012, .004, .008); x.fillRect(.056, -.012, .004, .008);
    x.beginPath(); x.moveTo(-.02, .0); x.lineTo(-.02, .022); x.quadraticCurveTo(0, .034, .02, .022); x.lineTo(.02, .0); x.closePath(); x.fill();   // the mantel clock case
    x.fillRect(.035, .0, .008, .014); x.fillRect(.046, .0, .01, .01); x.fillRect(-.055, .0, .012, .016); } }));   // tins, a jar
  const face = S.add(sheet({ U, w: .02, h: .02, x: SX, y: .083, z: -.1145, trans: .1, ppm: 16000, shadow: false, draw: x => clockFace(x, E.hh ?? 7, E.mm ?? 10) }));
  const pipe = S.add(sheet({ U, w: .05, h: .3, x: SX + .03, y: .06, z: -.113, trans: .05, ppm: 5000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.006, -.12, .012, .25); x.fillRect(-.008, -.02, .016, .003); } }));
  const stove = S.add(sheet({ U, w: .2, h: .14, x: SX, y: SY, z: -.105, trans: .08, ppm: 7000, draw: x => { x.fillStyle = PAPER;
    x.fillRect(-.06, -.03, .12, .07); x.fillRect(-.064, .04, .128, .006); x.fillRect(-.06, .062, .12, .004); x.fillRect(-.058, .046, .003, .016); x.fillRect(.055, .046, .003, .016);   // body, top, warming shelf
    for (const u of [-.055, -.02, .05]) x.fillRect(u, -.045, .006, .016); x.fillRect(.06, -.02, .014, .055);   // legs, water tank
    cut(x, () => { x.lineWidth = .0008; x.strokeRect(.0, -.022, .052, .05); x.strokeRect(-.054, .0, .042, .028); x.fillRect(-.05, .012, .034, .003); x.fillRect(-.05, .019, .034, .003); }); } }));   // oven door, firebox door with draft slits
  const fireGlow = S.add(sheet({ U, w: .05, h: .03, x: SX - .033, y: SY + .016, z: -.106, trans: .6, glow: 3.0, glowCol: '#ff9a40', ppm: 9000, glowRes: 1, shadow: false, draw: x => { x.fillStyle = '#c8783a'; x.fillRect(-.02, -.006, .04, .012); }, glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.025, -.015, .05, .03); g.fillStyle = '#fff'; g.fillRect(-.017, -.004, .034, .003); g.fillRect(-.017, .003, .034, .003); } }));
  const fireFlare = S.add(glowDisc(.09, '#ff9e50')); fireFlare.position.set(SX - .033, SY + .016, -.1);
  const kettle = S.add(sheet({ U, w: .04, h: .04, x: SX + .02, y: SY + .056, z: -.104, trans: .05, ppm: 10000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.ellipse(0, .0, .011, .009, 0, Math.PI, 0, true); x.lineTo(.011, -.002); x.lineTo(-.011, -.002); x.fill(); x.fillRect(-.012, -.003, .024, .003);
    x.beginPath(); x.moveTo(.009, .002); x.lineTo(.018, .01); x.lineTo(.017, .012); x.lineTo(.008, .006); x.fill(); x.strokeStyle = PAPER; x.lineWidth = .0012; x.beginPath(); x.arc(0, .006, .007, Math.PI * 1.1, Math.PI * 1.9, true); x.stroke(); } }));
  const steam = [0, 1].map(i => S.add(sheet({ U, w: .012, h: .03, z: -.1035, trans: .9, shadow: false, recv: false, ppm: 12000, finish: { grain: false, rim: 0, under: 0 }, draw: c => { c.strokeStyle = PAPER; c.lineWidth = .0008; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k <= 30; k++) { const yy = -.014 + k * .001, xx = .0025 * Math.sin(yy * 260 + i * 2); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } })));
  const cat = S.add(sheet({ U, w: .05, h: .03, x: SX - .01, y: SY - .052, z: -.1, trans: .04, ppm: 10000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.ellipse(0, .0, .012, .006, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(-.011, .002, .0045, .004, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-.014, .005); x.lineTo(-.013, .009); x.lineTo(-.011, .005); x.fill(); x.beginPath(); x.moveTo(-.009, .005); x.lineTo(-.0085, .009); x.lineTo(-.007, .005); x.fill(); x.lineWidth = .0025; x.strokeStyle = PAPER; x.beginPath(); x.moveTo(.011, -.002); x.quadraticCurveTo(.018, -.006, .008, -.006); x.stroke(); } }));
  const rocker = S.add(sheet({ U, w: .1, h: .12, x: -.005, y: -.1, z: -.09, trans: .08, ppm: 7000, draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER; x.fillRect(-.028, -.012, .05, .005); x.fillRect(.018, -.012, .005, .07); for (let k = 0; k < 4; k++) x.fillRect(.019, .01 + k * .012, .012, .002);
    x.fillRect(-.024, -.04, .004, .03); x.fillRect(.014, -.04, .004, .03); x.lineWidth = .003; x.beginPath(); x.moveTo(-.036, -.034); x.quadraticCurveTo(-.004, -.048, .03, -.036); x.stroke(); } }));
  const her = S.add(sheet({ U, w: .1, h: .12, x: -.009, y: -.105, z: -.088, trans: .02, ppm: 8000, draw: x => mae(x, 0, -.003, .085, 'rock') }));
  const quilt = S.add(sheet({ U, w: .1, h: .12, x: -.009, y: -.105, z: -.0875, trans: .3, ppm: 9000, draw: x => { x.translate(0, -.003); x.scale(.85, .85); quiltShape(x); x.clip(); const C = ['#4a5a7a', '#8a6a4a', '#b8b0a0', '#7a3a30', '#5a6a5a']; let i = 0; for (let yy = 0; yy < .066; yy += .009) for (let u = -.04; u < .026; u += .009) { x.fillStyle = C[i++ % 5]; x.fillRect(u, yy, .0088, .0088); } } }));
  const quiltBack = S.add(sheet({ U, w: .03, h: .04, x: .015, y: -.075, z: -.0895, trans: .3, ppm: 9000, draw: x => { const C = ['#4a5a7a', '#8a6a4a', '#b8b0a0', '#7a3a30']; for (let k = 0; k < 4; k++) { x.fillStyle = C[k]; x.fillRect(-.004, -.01 + k * .006, .012, .006); } } }));
  const table = S.add(sheet({ U, w: .2, h: .1, x: .13, y: -.1, z: -.08, trans: .08, ppm: 7000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.06, .016, .12, .006); x.fillRect(-.056, -.03, .005, .046); x.fillRect(.051, -.03, .005, .046); x.fillRect(-.058, .006, .116, .01);
    x.save(); x.translate(-.02, .022); x.fillRect(-.004, .0, .008, .01); x.fillRect(.004, .003, .003, .005); x.restore(); x.fillRect(.02, .022, .012, .004); x.fillRect(.022, .026, .008, .002); } }));   // oilcloth table, the blue mug, a saucer
  const mugSteam = [0, 1].map(i => S.add(sheet({ U, w: .012, h: .03, z: -.0795, trans: .9, shadow: false, recv: false, ppm: 12000, finish: { grain: false, rim: 0, under: 0 }, draw: c => { c.strokeStyle = PAPER; c.lineWidth = .0007; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k <= 30; k++) { const yy = -.014 + k * .001, xx = .002 * Math.sin(yy * 300 + i * 2); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } })));
  const light = S.add(sheet({ U, w: .03, h: .1, x: .1, y: .11, z: -.075, trans: .5, glow: 2.6, glowCol: '#ffc070', ppm: 10000, glowRes: 1, shadow: false, draw: x => { x.fillStyle = PAPER; x.fillRect(-.0005, .0, .001, .05); x.beginPath(); x.moveTo(-.012, -.004); x.lineTo(.012, -.004); x.lineTo(.004, .004); x.lineTo(-.004, .004); x.fill(); x.save(); x.fillStyle = '#d8b080'; x.beginPath(); x.ellipse(0, -.006, .003, .003, 0, 0, TAU); x.fill(); x.restore(); }, glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.015, -.05, .03, .1); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, -.006, .003, .003, 0, 0, TAU); g.fill(); } }));
  const lightFlare = S.add(glowDisc(.07, '#ffc88a')); lightFlare.position.set(.1, .104, -.074);
  const floor = S.add(sheet({ U, w: 1.0, h: .4, z: -.06, trans: .2, ppm: 3000, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, () => -.14, -.2); cut(x, () => { x.lineWidth = .0005; for (let i = 0; i < 4; i++) { const yy = -.145 - i * .013; x.beginPath(); x.moveTo(-.5, yy); x.lineTo(.5, yy); x.stroke(); } }); } }));
  const front = S.add(sheet({ U, w: 1.0, h: .4, z: -.025, trans: .03, ppm: 2500, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, u => -.18 + .002 * Math.sin(u * 7), -.2); } }));
  tint(wall, '#7a5a3a'); tint(sill, '#c8d0e8'); tint(frame, '#e0d4bc'); tint(shelf, '#3a2416'); tint(pipe, '#141210'); tint(stove, '#16141a'); tint(kettle, '#2a2a30'); tint(cat, '#3a3a40'); tint(rocker, '#3a2418'); tint(her, '#120a08'); quilt.material.color.setScalar(.75); quiltBack.material.color.setScalar(.7);
  tint(table, '#3a2a1e'); tint(light, '#2a2018'); tint(floor, '#6a4a2e'); tint(front, '#0a0604'); face.material.color.setScalar(.95);
  const sit = E.mae === 'rock'; her.visible = quilt.visible = sit; quiltBack.visible = !sit;
  const V = {
    wide: [[.02, .0, .5, .02, -.03, -.1], [.03, -.006, .43, .03, -.034, -.1]],
    stove: [[SX + .02, SY + .03, .26, SX, SY + .02, -.1], [SX + .01, SY + .025, .21, SX - .01, SY + .018, -.1]],
    clock: [[SX, .06, .2, SX, .075, -.11], [SX, .065, .15, SX, .08, -.11]],
    rocker: [[-.04, -.06, .3, -.04, -.075, -.09], [-.045, -.062, .25, -.045, -.078, -.09]],
    table: [[.12, -.06, .22, .12, -.075, -.08], [.115, -.065, .18, .112, -.077, -.08]],
    window: [[WX, .0, .22, WX, -.0, -.12], [WX, -.004, .18, WX, -.004, -.12]],
  };
  return {
    S,
    update(t) {
      const k = loop ? 0 : seg(t, E.T0 - 2.4, E.T0 + E.dur), fk = loop ? 1 + .06 * per(t, 7) * per(t, 3) + .04 * per(t, 19) : 1 + .12 * (vnoise(t * 3.1) - .5) + .06 * Math.sin(t * 7.3);
      const fireL = E.fire ?? 1, lightL = E.light ?? 1;
      glowMat(fireGlow).value = fireL * fk; fireFlare.userData.set(.5 * fireL * fk);
      glowMat(light).value = lightL; lightFlare.userData.set(.4 * lightL);
      U.uLight.value.set(lerp(SX - .03, .1, lightL / (lightL + fireL * .7 + .01)), -.03, -.1); U.uLit.value = .45 + .45 * Math.max(lightL, fireL * .75);
      steam.forEach((m, i) => { const p = ((t / 8 + i / 2) % 1); m.position.set(SX + .039 + .002 * Math.sin(t * .4 + i), SY + .072 + .012 * p, -.1035); const a = Math.sin(p * Math.PI) * .6; m.visible = a > .02; tint(m, '#d8cfc0', a); });
      mugSteam.forEach((m, i) => { const p = ((t / 7 + i / 2) % 1); m.position.set(.11 + .0015 * Math.sin(t * .4 + i), -.06 + .01 * p, -.0795); const a = Math.sin(p * Math.PI) * (E.cocoa ? .8 : 0); m.visible = a > .02; tint(m, '#d8cfc0', a); });
      if (sit && !loop) { const r = .012 * Math.sin(t * .9) * (1 - ss(seg(t, E.T0, E.T0 + 40)) * (E.still ? 1 : .4)); rocker.rotation.z = r; her.rotation.z = r; quilt.rotation.z = r; }
      cat.scale.y = 1 + .04 * (loop ? per(t, 15) : Math.sin(t * 1.6));
      ws.forEach(s => s.set(t, 1));
      this._f = cam(V, E.view, k, t, S, loop); this._expo = .6 + .42 * Math.max(lightL, fireL * .8);
    },
    post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: { strength: .34, radius: .6, threshold: 1.1 } }; },
    grade() { return { expo: this._expo, vig: .58, sat: .95, contrast: .1, lift: [.006, .003, 0], gain: [1.02, 1, .95] }; },
  };
}

// ——— the front room: the little spruce by the window (E.trim 0..1: popcorn and cranberry garland, glass ornaments, the tin star), the radio with its amber dial, the lamp, Mae in the armchair ———
export function parlor(E) {
  const S = stage({ light: [.0, -.05, -.1], lightR: .2, lightCol: '#ffbe78', key: .45, keyCol: '#ffd8b0', amb: .14, ambCol: '#4a3a3a', floor: .22, keyPos: [-.05, .3, .3], keyTarget: [0, -.03, -.09], keyAngle: 1.1 });
  const { U } = S;
  const TX = .12, TY = -.13, WX = .14, RX = -.12, LX = -.02;
  S.add(skyPanel({ w: .3, h: .25, x: WX, y: .01, z: -.125, stops: [[0, '#0a1030'], [1, '#1c2856']], stars: 0 }));
  const ws = [snow(S, U, { z: -.122, seed: 41, n: 300, r: .001, v: .015, sway: .003, col: '#c8d0e8', k: .85, w: .3, x: WX, y0: .01 })];
  const wall = S.add(sheet({ U, w: 1.0, h: .4, z: -.118, trans: .22, ppm: 3000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.5, -.2, 1, .4); cut(x, () => { x.lineWidth = .0004; const R = mulberry(3); for (let u = -.5; u < .5; u += .02) for (let yy = -.2; yy < .2; yy += .02) { x.beginPath(); x.arc(u + ((yy * 50) % 2 ? .01 : 0), yy, .0018, 0, TAU); x.stroke(); } x.fillRect(WX - .05, -.06, .1, .13); }); } }));   // sprigged wallpaper, window
  const frost = S.add(sheet({ U, w: .12, h: .14, x: WX, y: .005, z: -.117, trans: .6, shadow: false, ppm: 8000, finish: { grain: false, rim: 0, under: 0 }, draw: x => { x.strokeStyle = PAPER; x.lineWidth = .0005; x.lineCap = 'round'; const R = mulberry(17);
    for (let i = 0; i < 14; i++) { let u = -.05 + R() * .1, yy = -.065, a = -Math.PI / 2 + (R() - .5); for (let k = 0; k < 7; k++) { const l = .004 + R() * .004, nu = u + l * Math.cos(a + Math.PI), ny = yy - l * Math.sin(a + Math.PI); x.beginPath(); x.moveTo(u, yy); x.lineTo(nu, ny); x.stroke(); x.beginPath(); x.moveTo(nu, ny); x.lineTo(nu + .003 * Math.cos(a + 2.4), ny + .003 * Math.sin(a + 2.4)); x.stroke(); u = nu; yy = ny; a += (R() - .5) * .8; } } } }));
  const frame = S.add(sheet({ U, w: .13, h: .16, x: WX, y: .005, z: -.116, trans: .05, ppm: 6000, draw: x => { x.strokeStyle = PAPER; x.lineWidth = .005; x.strokeRect(-.05, -.065, .1, .13); x.lineWidth = .0025; x.beginPath(); x.moveTo(0, -.065); x.lineTo(0, .065); x.moveTo(-.05, 0); x.lineTo(.05, 0); x.stroke(); x.fillStyle = PAPER; x.fillRect(-.056, -.071, .112, .007); } }));
  const curtains = S.add(sheet({ U, w: .2, h: .2, x: WX, y: .01, z: -.114, trans: .3, ppm: 6000, draw: x => { x.fillStyle = PAPER; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .07, .08); x.lineTo(s * .052, .08); x.quadraticCurveTo(s * .056, .0, s * .066, -.075); x.lineTo(s * .074, -.075); x.closePath(); x.fill(); } x.fillRect(-.075, .078, .15, .004); } }));
  // the spruce in its bucket of sand
  const treeShape = x => { x.beginPath(); x.moveTo(0, .1); for (let k = 0; k < 5; k++) { const y1 = .1 - (k + 1) * .018, w = .012 + (k + 1) * .009; x.lineTo(w, y1); x.lineTo(w * .55, y1 + .004); } x.lineTo(-.054, .01 + .004); for (let k = 4; k >= 0; k--) { const y1 = .1 - (k + 1) * .018, w = .012 + (k + 1) * .009; x.lineTo(-w * .55, y1 + .004); x.lineTo(-w, y1); } x.closePath(); x.fill(); };
  const tree = S.add(sheet({ U, w: .14, h: .16, x: TX, y: TY + .03, z: -.1, trans: .06, ppm: 7000, draw: x => { x.translate(0, -.04); x.fillStyle = PAPER; treeShape(x); x.fillRect(-.003, -.0, .006, .012); } }));
  const bucket = S.add(sheet({ U, w: .05, h: .04, x: TX, y: TY - .004, z: -.0995, trans: .05, ppm: 9000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.moveTo(-.014, .01); x.lineTo(.014, .01); x.lineTo(.011, -.012); x.lineTo(-.011, -.012); x.closePath(); x.fill(); } }));
  const garland = S.add(sheet({ U, w: .14, h: .16, x: TX, y: TY + .03, z: -.0985, trans: .2, shadow: false, ppm: 12000, draw: x => { x.translate(0, -.04);
    for (let k = 0; k < 4; k++) { const y1 = .082 - k * .019, w = .014 + k * .009; for (let j = 0; j <= 22; j++) { const u = -w + 2 * w * j / 22, yy = y1 - .006 * Math.sin(Math.PI * j / 22); x.fillStyle = j % 3 === 2 ? '#9a2a24' : '#e8e2d0'; x.beginPath(); x.arc(u, yy, j % 3 === 2 ? .0011 : .0013, 0, TAU); x.fill(); } } } }));
  const orns = S.add(sheet({ U, w: .14, h: .16, x: TX, y: TY + .03, z: -.098, trans: .3, shadow: false, ppm: 12000, draw: x => { x.translate(0, -.04); const O = [[-.012, .07, '#b8bcc8'], [.016, .058, '#9a2a24'], [-.028, .04, '#c8a040'], [.03, .03, '#b8bcc8'], [.0, .045, '#9a2a24'], [-.04, .022, '#9a2a24'], [.042, .018, '#c8a040'], [-.008, .022, '#b8bcc8']];
    for (const [u, v, c] of O) { x.fillStyle = c; x.beginPath(); x.arc(u, v, .0032, 0, TAU); x.fill(); }
    x.fillStyle = '#d8c070'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? .0028 : .0068; x.lineTo(.0 + r * Math.sin(a + (i === 2 ? .2 : 0)), .104 + r * Math.cos(a)); } x.closePath(); x.fill(); } }));   // glass balls, the tin star (one point a little bent)
  // radio on a small table, lamp, armchair with Mae threading popcorn
  const rtable = S.add(sheet({ U, w: .1, h: .1, x: RX, y: -.1, z: -.1, trans: .06, ppm: 7000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.03, .014, .06, .005); x.fillRect(-.026, -.04, .004, .055); x.fillRect(.022, -.04, .004, .055);
    x.beginPath(); x.moveTo(-.016, .019); x.lineTo(-.016, .036); x.quadraticCurveTo(-.016, .046, .0, .046); x.quadraticCurveTo(.016, .046, .016, .036); x.lineTo(.016, .019); x.closePath(); x.fill();   // cathedral-top radio
    cut(x, () => { x.lineWidth = .0006; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(-.01 + k * .004, .03); x.lineTo(-.01 + k * .004, .042); x.stroke(); } x.beginPath(); x.arc(-.009, .023, .0013, 0, TAU); x.fill(); x.beginPath(); x.arc(.009, .023, .0013, 0, TAU); x.fill(); }); } }));
  const dial = S.add(sheet({ U, w: .012, h: .012, x: RX + .004, y: -.077, z: -.0995, trans: .6, glow: 2.4, glowCol: '#ffb860', ppm: 14000, glowRes: 1, shadow: false, draw: x => { x.fillStyle = '#c89050'; x.beginPath(); x.arc(0, 0, .0035, Math.PI, 0); x.fill(); }, glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.006, -.006, .012, .012); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, .0035, Math.PI, 0); g.fill(); } }));
  const dialFlare = S.add(glowDisc(.03, '#ffb860')); dialFlare.position.set(RX + .004, -.076, -.099);
  const chair = S.add(sheet({ U, w: .1, h: .1, x: LX, y: -.095, z: -.085, trans: .08, ppm: 7000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.roundRect(-.03, -.03, .06, .022, .006); x.fill(); x.beginPath(); x.roundRect(-.034, -.03, .014, .075, .007); x.fill(); x.beginPath(); x.roundRect(.024, -.03, .012, .04, .005); x.fill(); x.fillRect(-.028, -.045, .004, .016); x.fillRect(.024, -.045, .004, .016); } }));
  const her = S.add(sheet({ U, w: .1, h: .12, x: LX + .004, y: -.1, z: -.083, trans: .02, ppm: 8000, draw: x => mae(x, 0, -.012, .085, 'thread') }));
  const lap = S.add(sheet({ U, w: .1, h: .06, x: LX + .02, y: -.09, z: -.082, trans: .2, shadow: false, ppm: 12000, draw: x => { x.fillStyle = '#d8c8a0'; x.beginPath(); x.ellipse(.0, .0, .009, .003, 0, 0, TAU); x.fill(); for (let j = 0; j < 18; j++) { x.fillStyle = j % 3 === 2 ? '#9a2a24' : '#e8e2d0'; x.beginPath(); x.arc(.008 + j * .0024, -.002 - .018 * Math.pow(j / 18, 1.6), .0011, 0, TAU); x.fill(); } } }));   // the bowl in her lap, the string falling to the rug
  const lamp = S.add(sheet({ U, w: .04, h: .08, x: LX - .05, y: -.06, z: -.09, trans: .4, glow: 2.6, glowCol: '#ffc070', ppm: 10000, glowRes: 1, draw: x => { x.fillStyle = PAPER; x.fillRect(-.002, -.03, .004, .03); x.fillRect(-.012, -.034, .024, .004); x.fillRect(-.014, -.084 + .07, .028, .003);
    x.save(); x.fillStyle = '#d8b080'; x.beginPath(); x.moveTo(-.008, .022); x.lineTo(.008, .022); x.lineTo(.013, .002); x.lineTo(-.013, .002); x.closePath(); x.fill(); x.restore(); }, glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.02, -.04, .04, .08); g.fillStyle = '#fff'; g.globalAlpha = .6; g.beginPath(); g.moveTo(-.008, .022); g.lineTo(.008, .022); g.lineTo(.013, .002); g.lineTo(-.013, .002); g.closePath(); g.fill(); } }));
  const lampFlare = S.add(glowDisc(.08, '#ffc88a')); lampFlare.position.set(LX - .05, -.048, -.089);
  const rug = S.add(sheet({ U, w: .3, h: .05, x: .02, y: -.14, z: -.075, trans: .2, shadow: false, ppm: 6000, draw: x => { x.fillStyle = '#7a3a30'; x.beginPath(); x.ellipse(0, 0, .12, .012, 0, 0, TAU); x.fill(); x.strokeStyle = '#4a5a7a'; x.lineWidth = .002; x.beginPath(); x.ellipse(0, 0, .1, .009, 0, 0, TAU); x.stroke(); } }));
  const floor = S.add(sheet({ U, w: 1.0, h: .4, z: -.07, trans: .2, ppm: 3000, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, () => -.135, -.2); } }));
  const front = S.add(sheet({ U, w: 1.0, h: .4, z: -.025, trans: .03, ppm: 2500, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, u => -.18 + .002 * Math.sin(u * 7), -.2); } }));
  tint(wall, '#6a4e3a'); tint(frost, '#c8d4ec', .7); tint(frame, '#e0d4bc'); tint(curtains, '#8a3a30'); tint(tree, '#1a3a24'); tint(bucket, '#3a2a1e'); garland.material.color.setScalar(.9); orns.material.color.setScalar(.9);
  tint(rtable, '#3a2416'); tint(chair, '#4a2a1c'); tint(her, '#120a08'); lap.material.color.setScalar(.85); tint(lamp, '#2a2018'); rug.material.color.setScalar(.6); tint(floor, '#6a4a2e'); tint(front, '#0a0604');
  her.visible = lap.visible = !!E.mae;
  const V = {
    wide: [[.0, -.01, .5, .0, -.04, -.1], [.01, -.014, .43, .01, -.044, -.1]],
    tree: [[TX, -.07, .26, TX, -.08, -.1], [TX - .005, -.075, .21, TX - .005, -.082, -.1]],
    radio: [[RX + .01, -.07, .2, RX + .004, -.077, -.1], [RX + .006, -.072, .16, RX + .004, -.078, -.1]],
    mae: [[LX + .02, -.07, .27, LX + .01, -.085, -.09], [LX + .016, -.072, .22, LX + .01, -.086, -.09]],
  };
  return {
    S,
    update(t) {
      const k = seg(t, E.T0 - 2.4, E.T0 + E.dur), trim = E.trimTo != null ? lerp(E.trim ?? 0, E.trimTo, ss(seg(t, E.T0 + 5, E.T0 + E.dur - 5))) : (E.trim ?? 0);
      garland.visible = trim > .02; garland.scale.set(1, 1, 1); tint(garland, '#e8e2d0', clamp(trim * 2)); orns.visible = trim > .5; tint(orns, '#ffffff', clamp(trim * 2 - 1));
      const lampL = (E.lamp ?? 1) * (E.lampOff ? 1 - ss(seg(t, E.T0 + E.dur - 18, E.T0 + E.dur - 10)) : 1), rad = E.radio ? 1 : 0;
      glowMat(lamp).value = lampL * flick(t); lampFlare.userData.set(.45 * lampL);
      glowMat(dial).value = rad; dial.visible = rad > 0; dialFlare.userData.set(.25 * rad * (1 + .05 * Math.sin(t * 3)));
      U.uLight.value.set(lerp(RX, LX - .05, lampL / (lampL + .3 * rad + .01)), -.05, -.1); U.uLit.value = .35 + .5 * Math.max(lampL, .35 * rad);
      ws.forEach(s => s.set(t, 1));
      this._f = cam(V, E.view, k, t, S, false); this._expo = .45 + .45 * Math.max(lampL, .4 * rad);
    },
    post() { return { focus: this._f, aper: 5, maxCoc: 4, bloom: { strength: .34, radius: .6, threshold: 1.1 } }; },
    grade() { return { expo: this._expo, vig: .58, sat: .95, contrast: .1, lift: [.006, .003, 0], gain: [1.02, 1, .95] }; },
  };
}
