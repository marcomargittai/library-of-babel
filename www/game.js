/*
  FINITE ORACLE . game.js
  the prologue. you fell through the roof of a dead data center. put a hidden local AI back together from scrap,
  ask it what happened to the world, then carry it out before the collectors get down the shaft.

  first person: wasd . mouse . space jump . shift sprint . f interact . l flashlight . m sound
  collision uses a javascript copy of the same distance functions the shader draws, so what you see is what you hit.
  the score is generated live: no audio files. everything here is handwritten, nothing downloaded.
*/
"use strict";
(function () {
const SAVE = "finite-oracle-game-v1";
const RS = 11, HT = 30;
const BAT = [3.19, -4.96], RAMP = [1.0, 5.8], NEWS = [-2.5, 2.3], LOGP = [-4.07, -4.54], WAKE = [-2.6, -1.9], OCC = [6.5, 3.5];
const CRT = [0, 1.1, 0.06], NOTE = [0.42, 0.76, 0.3], BOOK = [-1.6, 0.84, -0.33], RADIO = [-0.72, 0.84, -0.3], CHALK = [-1.4, 0.02, 0.6];
const GEN = [1.85, 0, .35], CRANK = [2.3, .8, .35], RIG = [.68, 1.0, -.3];               // K's generator and the open frame the computer lives in
const DA = -1.745, DOORD = [Math.cos(DA), Math.sin(DA)];                    // K's service door, between two pipes
const DOORC = [DOORD[0] * 11, 1.2, DOORD[1] * 11], WHEEL = [DOORD[0] * 10.95 - DOORD[1] * 1.35, 1.2, DOORD[1] * 10.95 + DOORD[0] * 1.35];
const POSTER = [Math.cos(DA - .145) * 10.9, 1.55, Math.sin(DA - .145) * 10.9];          // the accord notice, next to the door
const ROOF = [6.5, 32, 3.5];                                                         // where the searchlight sits, over the hole you fell through
const CHARGE_J = 150;   // what it takes to boot and answer a few questions
const EYE = 1.62, RAD = 0.32;

/* ------------------------------------------------------------------ state, saved on this machine */
const fresh = () => ({woke: 0, inspected: 0, note: 0, bat: 0, ram: 0, ssd: 0, batIn: 0, ramIn: 0, ssdIn: 0, charged: 0, powered: 0, asked: 0, done: 0, news: 0, log: 0, chalk: 0, radio: 0, poster: 0, fresh: 1,
  kled: 0, alarm: 0, pulled: 0, door: 0, doorOpen: 0, end: 0});
let G = Object.assign(fresh(), JSON.parse(localStorage.getItem(SAVE) || "null") || {});
const Q = new URLSearchParams(location.search);
if (Q.has("new")) G = fresh();
if (Q.get("stage") === "assembled") Object.assign(G, fresh(), {woke: 1, inspected: 1, note: 1, bat: 1, ram: 1, ssd: 1, batIn: 1, ramIn: 1, ssdIn: 1, charged: 0, powered: 0, asked: 0, done: 0, fresh: 0});
const PRO = {woke: 1, inspected: 1, note: 1, bat: 1, ram: 1, ssd: 1, batIn: 1, ramIn: 1, ssdIn: 1, charged: 1, powered: 1, fresh: 0};
if (Q.get("stage") === "powered") Object.assign(G, fresh(), PRO);
if (Q.get("stage") === "alarm") Object.assign(G, fresh(), PRO, {asked: 3, done: 1, radio: 1, kled: 1, alarm: 1});     // the collectors are on the roof
const save = () => localStorage.setItem(SAVE, JSON.stringify(G));

/* ------------------------------------------------------------------ the world, as distances (mirror of scene.js) */
const fr = Math.fround, fract = x => x - Math.floor(x), mod = (x, y) => x - y * Math.floor(x / y);
function hash3(x, y, z) {
  x = fr(fract(fr(x * fr(.1031)))); y = fr(fract(fr(y * fr(.1031)))); z = fr(fract(fr(z * fr(.1031))));
  const d = fr(fr(x * fr(z + 31.32)) + fr(y * fr(y + 31.32)) + fr(z * fr(x + 31.32)));
  x = fr(x + d); y = fr(y + d); z = fr(z + d);
  return fract(fr(fr(x + y) * z));
}
function box(x, y, z, bx, by, bz) {
  const qx = Math.abs(x) - bx, qy = Math.abs(y) - by, qz = Math.abs(z) - bz;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0);
}
function polar(x, z, n) { const a = Math.atan2(z, x), s = 2 * Math.PI / n, id = Math.floor((a + s * .5) / s), b = a - id * s, r = Math.hypot(x, z); return [r * Math.cos(b), r * Math.sin(b), id]; }
function world1(x, y, z) {
  const r = Math.hypot(x, z);
  let d = y;
  { const u = x * DOORD[0] + z * DOORD[1], v = x * -DOORD[1] + z * DOORD[0];    // the shaft wall, with K's service door cut into it
    const inDoorway = Math.abs(v) < .85 && u > 10.2 && u < 12.4 && y < 2.5;    // inside the opening the subtracted wall lies about distance, so be exact
    d = Math.min(d, inDoorway ? Math.min(.85 - Math.abs(v), 2.5 - y) : Math.abs(r - RS - .4) - .4);
    if (G.doorOpen < .9) d = Math.min(d, box(v, y - 1.25 - G.doorOpen * 2.4, u - 11.3, .88, 1.27, .06));
    d = Math.min(d, box(v - 1.35, y - 1.2, u - 10.95, .25, .25, .06)); }
  const gy = mod(y - 2, 4) - 2;
  let gal = Math.min(box(r - (RS - .7), gy, 0, .7, .07, 99), Math.hypot(r - (RS - 1.35), gy - .95) - .03);
  gal = Math.max(gal, Math.max(2.5 - y, y - HT + 1)); d = Math.min(d, gal);
  const pp = polar(x, z, 9);
  d = Math.min(d, Math.hypot(pp[0] - (RS - .45), pp[1]) - .32, Math.hypot(pp[0] - (RS - .45), pp[1] - .8) - .18);
  { const fx = x + 6.8, fy = y - 4.6, fz = z + 5.2, c = Math.cos(.55), s = Math.sin(.55); d = Math.min(d, box(c * fx + s * fy, -s * fx + c * fy, fz, 5.6, .3, .25)); }
  for (let k = 0; k < 2; k++) {
    const rr = k ? 7.4 : 4.6, q = polar(x, z, k ? 28 : 18);
    if (mod(q[2] * 7 + k * 3, 9) < .5) continue;
    d = Math.min(d, mod(q[2] * 5 + k * 2, 7) < .5 ? box(q[0] - rr, y - .32, q[1], .5, .32, 1.05) : box(q[0] - rr, y - 1.1, q[1], .5, 1.1, .31));
  }
  { const ix = Math.floor(x / 1.3), iz = Math.floor(z / 1.3), hr = hash3(ix, iz, 3);
    const cx = (ix + .5) * 1.3 + (hash3(ix, iz, 5) - .5) * .5, cz = (iz + .5) * 1.3 + (hash3(ix, iz, 9) - .5) * .5, lc = Math.hypot(cx, cz);
    const far = (p, m) => Math.hypot(cx - p[0], cz - p[1]) > m;
    if (hr > .42 && lc > 2.6 && lc < RS - 1.2 && far(BAT, 1.3) && far(RAMP, 1.3) && far(NEWS, 1.1) && far(LOGP, 1.1) && far(WAKE, 1.4)) {
      let rx = x - cx, ry = y, rz = z - cz; const an = hr * 19, c3 = Math.cos(an), s3 = Math.sin(an);
      [rx, rz] = [c3 * rx + s3 * rz, -s3 * rx + c3 * rz];
      const sx = .12 + .35 * hr, sy = .06 + .22 * hash3(ix, iz, 7), sz = .1 + .3 * hash3(ix, iz, 11), ct = Math.cos(.3 * hr), st = Math.sin(.3 * hr);
      [rx, ry] = [ct * rx + st * ry, -st * rx + ct * ry];
      d = Math.min(d, (box(rx, ry - sy * .7, rz, sx - .02, sy - .02, sz - .02) - .02) * .8);
    } }
  { const sx = x + 4.5, sy = y - .5, sz = z - 3.8; d = Math.min(d, box(.92 * sx + .38 * sy, -.38 * sx + .92 * sy, sz, 1.6, .12, 1.1)); }
  { const sx = x - 5.2, sy = y - .9, sz = z + 2.6; d = Math.min(d, box(sx, .8 * sy + .6 * sz, -.6 * sy + .8 * sz, 1.2, .1, 1.5)); }
  d = Math.min(d, box(x, y - .376, z + .15, .95, .376, .48));            // desk
  d = Math.min(d, box(x, y - 1.09, z + .25, .41, .32, .4));             // crt
  d = Math.min(d, box(x - 1.8, y - .5, z - .35, .55, .5, .38), box(x - 2.25, y - .62, z - .35, .1, .56, .56));   // generator, flywheel
  d = Math.min(d, box(x - .68, y - 1.02, z + .3, .18, .27, .23));       // the open frame on the desk
  d = Math.min(d, box(x + .72, y - .81, z + .3, .12, .06, .06));        // radio
  d = Math.min(d, box(x + 1.62, y - .9, z + .45, .17, .9, .44));        // shelf
  d = Math.min(d, box(x - 1.55, y - .45, z + 1.15, .28, .45, .28));       // water barrel
  { const cx = x - .18, cz = z - .78, c2 = Math.cos(.35), s2 = Math.sin(.35); d = Math.min(d, box(c2 * cx + s2 * cz, y - .47, -s2 * cx + c2 * cz, .22, .47, .22)); }
  if (!G.bat) d = Math.min(d, box(x - BAT[0], y - .13, z - BAT[1], .17, .13, .1));
  d = Math.min(d, box(x - RAMP[0], y - .05, z - RAMP[1], .24, .045, .36));
  return d;
}
const world = world1;
function ground(x, y, z) {          // sphere trace straight down
  let t = 0;
  for (let i = 0; i < 40; i++) { const h = world(x, y - t, z); if (h < .004) return y - t; t += Math.max(h, .005); if (t > 6) break; }
  return -99;
}
function push(p, h, r) {
  for (let i = 0; i < 3; i++) {
    const y = p[1] + h, d = world(p[0], y, p[2]); if (d >= r) return;
    const e = .01, gx = world(p[0] + e, y, p[2]) - world(p[0] - e, y, p[2]), gz = world(p[0], y, p[2] + e) - world(p[0], y, p[2] - e), l = Math.hypot(gx, gz) || 1;
    p[0] += gx / l * (r - d); p[2] += gz / l * (r - d);
    const vn = V[0] * gx / l + V[2] * gz / l; if (vn < 0) { V[0] -= vn * gx / l; V[2] -= vn * gz / l; }
  }
}

/* ------------------------------------------------------------------ player */
const P = [WAKE[0], 0, WAKE[1]], V = [0, 0, 0];
let yaw = 0, pitch = 0, grounded = true, mode = "off", bob = 0, stepAcc = 0, eyeY = EYE, lastFall = 0;
const keys = {};
let aim = null, tween = null, interactHeld = false, target = null, docOpen = false, hadLock = false;
function lock() { try { const r = document.body.requestPointerLock && document.body.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {} }
const fwd = () => [Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), -Math.cos(pitch) * Math.cos(yaw)];
function lookAt(from, to) { const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]], l = Math.hypot(...d); pitch = Math.asin(d[1] / l); yaw = Math.atan2(d[0], -d[2]); }
function eye() { return [P[0] + Math.cos(yaw) * Math.cos(bob) * .012 * spd01(), P[1] + eyeY + Math.abs(Math.sin(bob)) * .035 * spd01(), P[2] + Math.sin(yaw) * Math.cos(bob) * .012 * spd01()]; }
const spd01 = () => Math.min(1, Math.hypot(V[0], V[2]) / 4);

/* ------------------------------------------------------------------ hud, built here so index.html stays readable */
const css = `
#hud{position:fixed;inset:0;z-index:15;pointer-events:none;display:none;font:12px/1.5 var(--mono);color:#fff;text-shadow:0 0 6px rgba(0,0,0,.9),0 0 2px #000}
body.game #hud{display:block} body.seated #hud .walk{display:none} body.seated #quest{opacity:.55} body.seated #inv{display:none}
#hud .k{display:inline-block;border:1px solid rgba(255,255,255,.6);padding:0 5px;margin-right:6px;font-size:10px;letter-spacing:.1em}
#xh{position:absolute;left:50%;top:50%;width:22px;height:22px;transform:translate(-50%,-50%)}
#xh::before{content:"";position:absolute;left:10px;top:10px;width:2px;height:2px;background:#fff;box-shadow:0 0 4px #fff}
#xh i{position:absolute;background:rgba(255,255,255,.55)} #xh i:nth-child(1){left:10.5px;top:0;width:1px;height:5px} #xh i:nth-child(2){left:10.5px;bottom:0;width:1px;height:5px} #xh i:nth-child(3){top:10.5px;left:0;width:5px;height:1px} #xh i:nth-child(4){top:10.5px;right:0;width:5px;height:1px}
body.aim #xh{width:30px;height:30px} body.aim #xh::before{left:14px;top:14px}
#quest{position:absolute;left:34px;top:30px;max-width:380px}
#quest .ch{font-size:9.5px;letter-spacing:.3em;color:rgba(255,255,255,.6);margin-bottom:6px}
#quest .ob{font-size:13px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:6px}
#quest .sub{font-size:11px;letter-spacing:.06em;opacity:.85;line-height:1.75}
#quest .sub.done{opacity:.4;text-decoration:line-through}
#quest .bar{height:3px;background:rgba(255,255,255,.2);margin-top:8px;width:220px}#quest .bar b{display:block;height:100%;background:#fff}
#prompt{position:absolute;left:50%;top:calc(50% + 46px);transform:translateX(-50%);text-align:center;letter-spacing:.14em;font-size:12px;text-transform:uppercase;opacity:0;transition:opacity .15s}
#prompt.on{opacity:1} #prompt small{display:block;font-size:10px;letter-spacing:.08em;opacity:.6;text-transform:none;margin-top:4px}
#prompt .hold{width:120px;height:2px;margin:6px auto 0;background:rgba(255,255,255,.25)} #prompt .hold b{display:block;height:100%;background:#fff;width:0}
#toast{position:absolute;left:50%;top:84px;transform:translateX(-50%);font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;opacity:0;transition:opacity .6s;text-align:center;white-space:nowrap}
#toast.on{opacity:1}
#subs{position:absolute;left:50%;bottom:13vh;transform:translateX(-50%);font-size:16px;letter-spacing:.02em;text-align:center;max-width:70vw;opacity:0;transition:opacity .5s}
#subs.on{opacity:1} #subs em{font-style:normal;opacity:.55;font-size:11px;letter-spacing:.2em;display:block;margin-bottom:4px}
#inv{position:absolute;right:34px;bottom:30px;text-align:right}
#inv .slots{display:flex;gap:8px;justify-content:flex-end;margin-bottom:10px}
#inv .slot{width:62px;height:62px;border:1px solid rgba(255,255,255,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:9px;letter-spacing:.12em;position:relative;background:rgba(0,0,0,.25)}
#inv .slot b{font-size:15px;font-weight:400;letter-spacing:.05em;margin-bottom:3px}
#inv .slot.empty{opacity:.3} #inv .slot.in{border-color:#fff} #inv .slot.in::after{content:"INSTALLED";position:absolute;bottom:-14px;font-size:7.5px;letter-spacing:.2em;opacity:.7}
#inv .res{font-size:10px;letter-spacing:.2em;opacity:.85}
#compass{position:absolute;left:50%;top:26px;transform:translateX(-50%);width:420px;height:26px;overflow:hidden;-webkit-mask-image:linear-gradient(to right,transparent,#000 20%,#000 80%,transparent);mask-image:linear-gradient(to right,transparent,#000 20%,#000 80%,transparent)}
#compass span{position:absolute;top:0;font-size:10px;letter-spacing:.1em;transform:translateX(-50%)} #compass i{position:absolute;bottom:0;width:1px;background:rgba(255,255,255,.6)}
#compass .mk{top:12px;font-size:10px}
#compass::after{content:"";position:absolute;left:50%;bottom:0;width:1px;height:26px;background:#fff}
.wm{position:absolute;transform:translate(-50%,-50%);font-size:10px;letter-spacing:.14em;text-align:center;white-space:nowrap}
.wm b{display:block;font-weight:400;font-size:14px}
#card{position:absolute;right:34px;top:30%;width:320px;border-left:1px solid #fff;padding:6px 0 6px 16px;opacity:0;transform:translateX(30px);transition:all .5s;background:linear-gradient(to right,rgba(0,0,0,.55),transparent)}
#card.on{opacity:1;transform:none} #card .t{font-size:9.5px;letter-spacing:.3em;opacity:.6} #card .n{font-size:15px;letter-spacing:.1em;margin:4px 0 8px;text-transform:uppercase} #card .f{font-size:11px;line-height:1.7;opacity:.85}
#doc{position:fixed;inset:0;z-index:30;background:rgba(0,0,0,.82);display:none;align-items:center;justify-content:center;font:14px/1.9 var(--mono);color:#fff}
#doc.on{display:flex} #doc .w{display:flex;flex-direction:column;align-items:center;max-height:96vh}
#doc .cap,#doc .x{font-size:10px;letter-spacing:.24em;text-transform:uppercase;opacity:.6;margin:0 0 16px} #doc .x{margin:18px 0 0}
#doc .p{overflow:auto;scrollbar-width:none;box-shadow:0 30px 80px rgba(0,0,0,.9);animation:paper .5s cubic-bezier(.2,.8,.3,1)}
@keyframes paper{from{transform:translateY(40px) rotate(-4deg);opacity:0}}
/* pencil on cheap paper. the font is whatever handwriting this computer already has: nothing is downloaded */
#doc .hand{width:min(600px,90vw);padding:40px 50px 38px;color:#2a2d38;font:19px/1.36 "Bradley Hand","Noteworthy","Segoe Print","Comic Sans MS",cursive;transform:rotate(-1.1deg);
  background:radial-gradient(circle at 86% 90%,transparent 40px,rgba(110,70,30,.16) 41px 45px,transparent 46px),radial-gradient(ellipse at 10% 5%,rgba(120,90,50,.25),transparent 40%),
  linear-gradient(180deg,transparent 49.6%,rgba(0,0,0,.09) 50%,rgba(255,255,255,.25) 50.4%,transparent 51%),linear-gradient(90deg,transparent 33%,rgba(0,0,0,.05) 33.3%,transparent 34%),
  url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .32 0 0 0 0 .2 0 0 0 .28 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),#e4dcc6;
  box-shadow:0 30px 80px rgba(0,0,0,.9),inset 0 0 90px rgba(100,75,40,.4)}
#doc .hand s{text-decoration-thickness:2px} #doc .hand .sig{font-size:34px;display:inline-block;transform:rotate(-6deg);margin:4px 0 0 10px}
/* newsprint */
#doc .news{width:min(680px,92vw);padding:30px 38px;color:#1d1c19;font:14px/1.5 Georgia,"Times New Roman",serif;background:linear-gradient(160deg,#d8ceb1,#c9bc98);transform:rotate(.6deg);box-shadow:0 30px 80px rgba(0,0,0,.9),inset 0 0 120px rgba(90,70,30,.45)}
#doc .news .mast{font:900 40px/1 "Times New Roman",Georgia,serif;text-align:center;letter-spacing:.04em;border-bottom:3px double #1d1c19;padding-bottom:8px}
#doc .news .dl{font:10px/2.4 Georgia,serif;letter-spacing:.2em;text-align:center;border-bottom:1px solid #1d1c19;margin-bottom:14px}
#doc .news h1{font:700 29px/1.1 Georgia,serif;margin:4px 0 6px} #doc .news h2{font:italic 17px/1.3 Georgia,serif;margin-bottom:14px;opacity:.85}
#doc .news .cols{columns:2;column-gap:26px;text-align:justify} #doc .news p{margin-bottom:9px} #doc .news .end{font-style:italic}
/* a printed notice */
#doc .notice{width:min(520px,90vw);padding:0 0 26px;color:#151515;font:15px/1.5 "Helvetica Neue",Helvetica,Arial,sans-serif;background:#ece9e1;transform:rotate(-.4deg);box-shadow:0 30px 80px rgba(0,0,0,.9),inset 0 0 70px rgba(0,0,0,.25)}
#doc .notice .band{background:#c2203f;color:#fff;font-size:11px;letter-spacing:.3em;padding:12px 28px;font-weight:600}
#doc .notice .big{font-size:31px;line-height:1.05;font-weight:800;letter-spacing:.01em;padding:22px 28px 10px} #doc .notice p{padding:6px 28px} #doc .notice .foot{margin:14px 28px 0;padding-top:12px;border-top:2px solid #151515;font-weight:700}
/* a form on a clipboard */
#doc .form{width:min(620px,92vw);padding:30px 34px;color:#222;font:14px/1.5 "American Typewriter","Courier New",monospace;background:repeating-linear-gradient(#f1efe6 0 29px,#c9d5e3 29px 30px),#f1efe6;box-shadow:0 30px 80px rgba(0,0,0,.9),inset 0 0 60px rgba(0,0,0,.2)}
#doc .form .fh{font-weight:700;letter-spacing:.08em} #doc .form .fs{font-size:11px;opacity:.7;margin-bottom:12px}
#doc .form table{border-collapse:collapse;width:100%} #doc .form td{vertical-align:top;padding:4px 8px 4px 0;border-bottom:1px solid rgba(0,0,0,.12)} #doc .form td:first-child{white-space:nowrap;width:70px;opacity:.75}
#doc .form .pen{font:19px/1.2 "Bradley Hand","Noteworthy",cursive;color:#23356b}
#eyes{position:fixed;inset:0;z-index:16;pointer-events:none;display:none}
#eyes i{position:absolute;left:-10%;right:-10%;height:62%;background:#000;transition:transform 1s cubic-bezier(.5,0,.3,1)}
#eyes i:first-child{top:0;border-radius:0 0 50% 50%/0 0 30% 30%;transform:translateY(0);box-shadow:0 30px 60px 40px #000}
#eyes i:last-child{bottom:0;border-radius:50% 50% 0 0/30% 30% 0 0;transform:translateY(0);box-shadow:0 -30px 60px 40px #000}
#pause{position:fixed;inset:0;z-index:31;display:none;align-items:center;justify-content:center;flex-direction:column;background:rgba(0,0,0,.72);font:12px/2 var(--mono);color:#fff;letter-spacing:.14em;text-transform:uppercase}
#pause.on{display:flex} #pause h2{font-weight:400;letter-spacing:.5em;font-size:22px;margin-bottom:18px} #pause .c{font-size:11px;opacity:.75;text-align:left;margin:16px 0 22px;line-height:2.1}
#pause button{margin:4px;pointer-events:auto}
#endcard{position:fixed;inset:0;z-index:32;display:none;flex-direction:column;align-items:center;justify-content:safe center;overflow-y:auto;padding:5vh 0;background:#000;font:13px/2 var(--mono);color:#fff;text-align:center;opacity:0;transition:opacity 2s}
#endcard.on{display:flex} #endcard.vis{opacity:1}
#endcard .big{font-size:clamp(26px,4vw,46px);letter-spacing:.4em;margin:18px 0}
#endcard .story{max-width:720px;padding:0 30px;text-align:left;font-size:14px;line-height:1.8} #endcard .story p{margin-bottom:12px}
#endcard .btns{margin-top:34px}
#endcard.vis .story p,#endcard.vis .next,#endcard.vis .btns{opacity:0;animation:ecin 2.4s forwards}
#endcard.vis .story p:nth-child(1){animation-delay:2s} #endcard.vis .story p:nth-child(2){animation-delay:8s} #endcard.vis .story p:nth-child(3){animation-delay:15s} #endcard.vis .story p:nth-child(4){animation-delay:20s}
#endcard.vis .next{animation-delay:25s} #endcard.vis .btns{animation-delay:28s}
@keyframes ecin{to{opacity:1}} #endcard button{margin:0 6px;padding:8px 14px}
#endcard .next{margin-top:30px;font-size:11px;letter-spacing:.12em;opacity:.85;line-height:1.9;display:grid;grid-template-columns:250px 1fr;gap:10px 22px;text-align:left;max-width:860px;padding:0 30px} #endcard .next b{font-weight:400;opacity:.55;letter-spacing:.2em}
#chapter{position:fixed;left:0;right:0;top:38%;z-index:15;text-align:center;font:12px/2 var(--mono);color:#fff;letter-spacing:.4em;opacity:0;transition:opacity 2s;pointer-events:none;text-shadow:0 0 12px #000}
#fade{position:fixed;inset:0;z-index:17;background:#000;opacity:0;pointer-events:none;transition:opacity .7s}
#fade.on{opacity:1}
#subs.radio{font-style:italic} #subs.radio em{color:#ff6b8a;opacity:.85}
#subs.mega{text-transform:uppercase;letter-spacing:.14em;font-size:17px;color:#ffd9e0} #subs.mega em{color:#ff3b5c;opacity:1}
#chapter.on{opacity:1} #chapter b{display:block;font-weight:400;font-size:clamp(22px,3vw,34px);letter-spacing:.35em;margin-top:6px}
body.game #screen{pointer-events:none} body.seated #screen{pointer-events:auto}
#standhint{display:none} body.game #standhint{display:inline}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const hud = document.createElement("div"); hud.id = "hud";
hud.innerHTML = `<div id="xh" class="walk"><i></i><i></i><i></i><i></i></div><div id="compass" class="walk"></div><div id="quest"></div><div id="prompt" class="walk"></div><div id="toast"></div><div id="subs"></div><div id="inv"></div><div id="card"></div><div id="wms" class="walk"></div>`;
document.body.appendChild(hud);
document.body.insertAdjacentHTML("beforeend", `<div id="doc"><div class="w"><div class="cap"></div><div class="p"></div><div class="x">F . close</div></div></div><div id="eyes"><i></i><i></i></div>
<div id="pause"><div style="font-size:10px;letter-spacing:.4em;opacity:.6">THE LIBRARY OF BABEL</div><h2>PAUSED</h2><div>click to continue</div><div class="c">wasd . move<br>mouse . look<br>space . jump<br>shift . sprint<br>f . interact (hold to crank)<br>l . flashlight<br>m . sound<br>esc . stand up from the terminal</div>
<div><button id="bResume">resume</button><button id="bSkip">skip to the library</button><button id="bNew">new game</button></div></div>
<div id="endcard"></div><div id="chapter"></div><div id="fade"></div>`);
const $ = id => document.getElementById(id);

/* ------------------------------------------------------------------ the score. generated, never downloaded */
const A = {on: false};
function ac() { return (typeof AC !== "undefined" && AC) ? AC : null; }
function startScore() {
  const C = ac(); if (!C || A.on) return; A.on = true;
  A.out = C.createGain(); A.out.gain.value = 0; A.out.connect(C.destination);
  A.out.gain.linearRampToValueAtTime(.9, C.currentTime + 6);
  // a big room: a generated impulse, 4 seconds of decaying noise
  const len = C.sampleRate * 4, ir = C.createBuffer(2, len, C.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  A.rev = C.createConvolver(); A.rev.buffer = ir; A.wet = C.createGain(); A.wet.gain.value = .55; A.rev.connect(A.wet); A.wet.connect(A.out);
  A.mus = C.createGain(); A.mus.gain.value = .5; A.mus.connect(A.out); A.mus.connect(A.rev);
  // drone: two detuned saws through a slow breathing filter
  A.flt = C.createBiquadFilter(); A.flt.type = "lowpass"; A.flt.frequency.value = 260; A.flt.Q.value = 2; A.flt.connect(A.mus);
  A.dg = C.createGain(); A.dg.gain.value = .05; A.dg.connect(A.flt);
  A.dr = [0, 1, 2].map(i => { const o = C.createOscillator(); o.type = i === 2 ? "triangle" : "sawtooth"; o.detune.value = [-7, 6, 0][i]; o.connect(A.dg); o.start(); return o; });
  const lfo = C.createOscillator(), lg = C.createGain(); lfo.frequency.value = .05; lg.gain.value = 140; lfo.connect(lg); lg.connect(A.flt.frequency); lfo.start();
  // wind through the broken roof
  const nb = C.createBuffer(1, C.sampleRate * 3, C.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  A.noise = nb;
  const wn = C.createBufferSource(); wn.buffer = nb; wn.loop = true;
  const wf = C.createBiquadFilter(); wf.type = "bandpass"; wf.frequency.value = 380; wf.Q.value = .8;
  A.wg = C.createGain(); A.wg.gain.value = .06; wn.connect(wf); wf.connect(A.wg); A.wg.connect(A.out); A.wg.connect(A.rev); wn.start();
  const wl = C.createOscillator(), wlg = C.createGain(); wl.frequency.value = .09; wlg.gain.value = 220; wl.connect(wlg); wlg.connect(wf.frequency); wl.start();
  const wl2 = C.createOscillator(), wlg2 = C.createGain(); wl2.frequency.value = .13; wlg2.gain.value = .035; wl2.connect(wlg2); wlg2.connect(A.wg.gain); wl2.start();
  chord(0); setInterval(() => chord(++A.ci), 14000);
  (function plk() { pluck(); setTimeout(plk, (5200 - intensity() * 3000) * (.6 + Math.random() * .8)); })();
  (function drip() { dripSound(); setTimeout(drip, 900 + Math.random() * 3200); })();
  (function creak() { setTimeout(() => { creakSound(); creak(); }, 14000 + Math.random() * 26000); })();
}
A.ci = 0;
const ROOTS = [38, 34, 41, 36];               // d, b flat, f, c . midi
const SCALE = [0, 2, 3, 5, 7, 9, 10];          // dorian, a little hope in a minor key
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function intensity() { const n = G.bat + G.ram + G.ssd + G.batIn + G.ramIn + G.ssdIn + G.charged * 2 + G.powered * 3 + Math.min(G.asked, 3) + G.alarm * 3; return Math.min(1, n / 14); }
function chord(i) {
  const C = ac(); if (!C || !A.dr) return; const r = ROOTS[i % 4], t = C.currentTime;
  A.dr[0].frequency.setTargetAtTime(mtof(r), t, 2); A.dr[1].frequency.setTargetAtTime(mtof(r + 7), t, 2); A.dr[2].frequency.setTargetAtTime(mtof(r + 12), t, 2);
  A.root = r;
}
function bell(freq, t, vol = .06, dur = 3.5, dest) {
  const C = ac(); if (!C) return;
  const o = C.createOscillator(), m = C.createOscillator(), mg = C.createGain(), g = C.createGain();
  o.frequency.value = freq; m.frequency.value = freq * 3.5; mg.gain.setValueAtTime(freq * 1.6, t); mg.gain.exponentialRampToValueAtTime(1, t + dur * .6);
  m.connect(mg); mg.connect(o.frequency); o.connect(g); g.connect(dest || A.mus);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.start(t); m.start(t); o.stop(t + dur + .1); m.stop(t + dur + .1);
}
function pluck() {
  const C = ac(); if (!C || !A.on || mode === "off") return;
  const deg = SCALE[Math.floor(Math.random() * SCALE.length)], oct = 24 + 12 * Math.floor(Math.random() * 2);
  bell(mtof((A.root || 38) + oct + deg), C.currentTime, .035 + intensity() * .03);
}
function spatial(x, y, z, dest) { const C = ac(); const p = C.createPanner(); p.panningModel = "HRTF"; p.distanceModel = "inverse"; p.refDistance = 1.2; p.rolloffFactor = 1.1; p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; p.connect(dest || A.out); return p; }
function dripSound() {
  const C = ac(); if (!C || !A.on) return; const t = C.currentTime, a = Math.random() * 6.283, r = 2 + Math.random() * 8, ox = 0, oz = 0;
  const o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(1500 + Math.random() * 900, t); o.frequency.exponentialRampToValueAtTime(380, t + .09);
  g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0001, t + .16);
  const p = spatial(ox + Math.cos(a) * r, .05, oz + Math.sin(a) * r); o.connect(g); g.connect(p); g.connect(A.rev); o.start(t); o.stop(t + .2);
}
function creakSound() {
  const C = ac(); if (!C || !A.on) return; const t = C.currentTime, a = Math.random() * 6.283;
  const s = C.createBufferSource(); s.buffer = A.noise; const f = C.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 18;
  f.frequency.setValueAtTime(140 + Math.random() * 120, t); f.frequency.linearRampToValueAtTime(60 + Math.random() * 60, t + 2.6);
  const g = C.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .8); g.gain.linearRampToValueAtTime(0, t + 2.8);
  const p = spatial(Math.cos(a) * 10, 12 + Math.random() * 10, Math.sin(a) * 10); s.connect(f); f.connect(g); g.connect(p); g.connect(A.rev); s.start(t); s.stop(t + 3);
}
function noiseHit(vol, freq, dur, q = 1) {
  const C = ac(); if (!C || !A.on) return; const t = C.currentTime;
  const s = C.createBufferSource(); s.buffer = A.noise; s.playbackRate.value = .8 + Math.random() * .4;
  const f = C.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = freq; f.Q.value = q;
  const g = C.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(A.out); g.connect(A.rev); s.start(t, Math.random() * 2); s.stop(t + dur + .05);
}
function thump(vol = .4, f0 = 70) { const C = ac(); if (!C || !A.on) return; const t = C.currentTime, o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(35, t + .18); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .25); o.connect(g); g.connect(A.out); o.start(t); o.stop(t + .3); }
function stinger(kind) {
  const C = ac(); if (!C || !A.on) return; const t = C.currentTime, r = (A.root || 38) + 36;
  if (kind === "item") { bell(mtof(r + 7), t, .09, 2.5); bell(mtof(r + 12), t + .14, .08, 3); }
  if (kind === "install") { [0, .09, .2].forEach((d, i) => noiseHit(.25, 2400 - i * 400, .05, 4)); bell(mtof(r), t + .3, .07, 2); }
  if (kind === "power") { A.flt.frequency.setTargetAtTime(900, t, 1.5); setTimeout(() => A.flt && A.flt.frequency.setTargetAtTime(300, ac().currentTime, 4), 6000);
    [0, 3, 7, 10, 14].forEach((d, i) => bell(mtof(r - 12 + [0, 7, 12, 14, 19][i]), t + i * .22, .08, 5)); }
  if (kind === "end") [0, 2, 3, 7, 10, 12, 14, 19].forEach((d, i) => bell(mtof(r - 12 + d), t + i * .35, .07, 6));
  if (kind === "doc") bell(mtof(r + 19), t, .03, 1.5);
  if (kind === "reveal") { A.flt.frequency.setTargetAtTime(1200, t, 3); setTimeout(() => A.flt && A.flt.frequency.setTargetAtTime(300, ac().currentTime, 6), 9000);
    [0, 7, 12, 15, 19, 24].forEach((d, i) => bell(mtof(r - 24 + d), t + i * .5, .07, 8)); }
}
let heart = null;
function heartbeat(on) {
  clearInterval(heart); if (!on) return;
  heart = setInterval(() => { thump(.5, 60); setTimeout(() => thump(.35, 55), 230); }, 1150);
}
function tinnitus() { const C = ac(); if (!C) return; const t = C.currentTime, o = C.createOscillator(), g = C.createGain(); o.frequency.value = 6400; g.gain.setValueAtTime(.02, t); g.gain.exponentialRampToValueAtTime(.0001, t + 9); o.connect(g); g.connect(C.destination); o.start(t); o.stop(t + 9.2); }
let radioNode = null;
function radio(on) {
  const C = ac(); if (!C || !A.on) return;
  if (radioNode) { radioNode.g.gain.setTargetAtTime(0, C.currentTime, .3); const n = radioNode; setTimeout(() => n.s.stop(), 1500); radioNode = null; }
  if (!on) return;
  const s = C.createBufferSource(); s.buffer = A.noise; s.loop = true; const f = C.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = .6;
  const g = C.createGain(); g.gain.value = .07; s.connect(f); f.connect(g); g.connect(spatial(RADIO[0], RADIO[1], RADIO[2])); s.start(); radioNode = {s, g};
}
function listener(e, f) {
  const C = ac(); if (!C || !C.listener.positionX) return; const L = C.listener;
  L.positionX.value = e[0]; L.positionY.value = e[1]; L.positionZ.value = e[2];
  L.forwardX.value = f[0]; L.forwardY.value = f[1]; L.forwardZ.value = f[2]; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0;
}
function step() { noiseHit(.16 + Math.random() * .06, 700 + Math.random() * 500, .09, .8); }
function at(p, fn) { const C = ac(); if (!C || !A.on) return; return fn(C, C.currentTime, spatial(p[0], p[1], p[2])); }
function clang(p) {   // metal, far away, on purpose
  at(p, (C, t, pn) => { [220, 331, 467, 612].forEach((f, i) => bell(f, t + i * .01, .09, 4.5, pn)); });
  at(p, (C, t, pn) => { const s = C.createBufferSource(); s.buffer = A.noise; const g = C.createGain(); g.gain.setValueAtTime(.4, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); s.connect(g); g.connect(pn); g.connect(A.rev); s.start(t); s.stop(t + .35); });
}
// the collectors. an engine on the roof, a megaphone, boots on the galleries, coming down
function engine(on) {
  const C = ac(); if (!C || !A.on) return;
  if (!A.eng) { const o = C.createOscillator(), o2 = C.createOscillator(); o.type = o2.type = "sawtooth"; o.frequency.value = 38; o2.frequency.value = 57.3;
    const f = C.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 160; A.eng = C.createGain(); A.eng.gain.value = 0;
    const lfo = C.createOscillator(), lg = C.createGain(); lfo.frequency.value = 7.5; lg.gain.value = 4; lfo.connect(lg); lg.connect(o.frequency); lfo.start();
    o.connect(f); o2.connect(f); f.connect(A.eng); A.eng.connect(spatial(ROOF[0], ROOF[1], ROOF[2])); A.eng.connect(A.rev); o.start(); o2.start(); }
  A.eng.gain.setTargetAtTime(on ? .5 : 0, C.currentTime, on ? 2.5 : .6);
}
function megaphone() {   // a burst of feedback, then a voice you only read
  at(ROOF, (C, t, pn) => { const o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(2300, t); o.frequency.linearRampToValueAtTime(2900, t + .5);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.08, t + .08); g.gain.exponentialRampToValueAtTime(.001, t + .7); o.connect(g); g.connect(pn); g.connect(A.rev); o.start(t); o.stop(t + .8); });
}
let bootsT = null;
function boots(on) {      // someone climbing down the galleries, a little closer every time
  clearInterval(bootsT); if (!on) return; let y = 26, a = Math.atan2(ROOF[2], ROOF[0]);
  bootsT = setInterval(() => { y = Math.max(3, y - 2.2); a += .35; clang([Math.cos(a) * 10, y, Math.sin(a) * 10]); }, 5200);
}
/* ------------------------------------------------------------------ talking to the player */
let subsT = null, toastT = null, cardT = null;
function say(text, who = "you", ms) {
  const el = $("subs"); el.innerHTML = (who ? `<em>${who}</em>` : "") + text; el.classList.add("on");
  clearTimeout(subsT); subsT = setTimeout(() => el.classList.remove("on"), ms || Math.max(2600, text.length * 70));
}
// several lines in a row, read at a human pace. text only: no synthetic voices
let talkId = 0;
async function talk(arr, who, cls) {
  const id = ++talkId, el = $("subs");
  for (const t of arr) { if (id !== talkId) return false; el.className = cls || ""; say(t, who, 60000); await wait(1500 + t.length * 58); }
  if (id === talkId) el.classList.remove("on");
  return id === talkId;
}
const lines = async arr => { for (const [t, ms] of arr) { say(t, "you", ms); await wait(ms + 400); } };
const wait = ms => new Promise(r => setTimeout(r, ms));
function toast(html, ms = 5000) { const el = $("toast"); el.innerHTML = html; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), ms); }
function card(name, facts) {
  const el = $("card"); el.innerHTML = `<div class="t">FOUND</div><div class="n">${name}</div><div class="f">${facts}</div>`; el.classList.add("on");
  clearTimeout(cardT); cardT = setTimeout(() => el.classList.remove("on"), 7500); stinger("item");
}
// paper. every document has its own kind: handwriting, newsprint, a printed notice, a form
function doc(d) {
  docOpen = true; stinger("doc"); noiseHit(.08, 5000, .3, .5);
  const p = $("doc").querySelector(".p"); p.className = "p " + d.kind;
  let body = d.body;
  if (d.kind === "hand") body = d.body.split("\n").map((l, i) => `<div style="transform:translateX(${(Math.sin(i * 2.3) * 3).toFixed(1)}px) rotate(${(Math.sin(i * 1.7) * .35).toFixed(2)}deg)">${l || "&nbsp;"}</div>`).join("");
  $("doc").querySelector(".cap").textContent = d.head;
  p.innerHTML = body; $("doc").classList.add("on");
}
function closeDoc() { docOpen = false; $("doc").classList.remove("on"); }
function chapterTitle(a, b) { const el = $("chapter"); el.innerHTML = `${a}<b>${b}</b>`; el.classList.add("on"); setTimeout(() => el.classList.remove("on"), 4200); }

/* ------------------------------------------------------------------ lore. the story lives in the room */
const LORE = {
  note: {kind: "hand", head: "a note on the desk, folded twice, in pencil", body:
`to whoever comes through the roof next,

you are at the bottom of cooling shaft 3 of NL-04. the machine on the desk is a library. not the old kind with books, those are gone. it is a small AI model, an open one, and it runs right here on this desk. it needs no network and no licence key, so BABEL never owned it and nobody can switch it off from far away.
i kept it alive for <s>five</s> six winters.

before i left i took it apart, so the collectors would not find it in one piece. put it back together:

  1. the battery cell. out by the racks, north east
  2. the memory. still in the open server, past my chair
  3. the weights. thats the model itself. i hid it where a book should be

fit everything into the open frame on the desk, then crank the generator until the gauge is full. every question drains the battery, so think before you ask.

my leg is getting worse and the water has gone bad. i am going out through the service door behind the racks while i can still walk. it comes out at the old canal.

if i dont come back, the library is yours. dont sell it. bring it to people who need answers.

<span class="sig">K</span>
p.s. chalk a mark on the floor for every question. it helps to remember what each one cost.`},
  news: {kind: "news", head: "a newspaper on the floor, brittle and yellow", body:
`<div class="mast">DE POLDERKRANT</div><div class="dl">TUESDAY 14 OCTOBER 2036 . LAST PRINT EDITION</div>
<h1>National library sold to the BABEL project</h1><h2>4.2 million books to be scanned and pulped by spring</h2>
<div class="cols"><p>The national collection, including the stock of every public library in the country, has been sold to the BABEL consortium. The books will be scanned at the new NL-04 campus near Middenmeer and then recycled into packaging.</p>
<p>"Keeping paper is a cost and a risk," a spokesperson said. "Every book will remain available, one question away, to every citizen with a subscription."</p>
<p>Protesters who chained themselves to the doors of the reading room in The Hague were removed by police on Monday. Three were arrested.</p>
<p class="end">From next week this newspaper will only be available through BABEL.</p></div>`},
  log: {kind: "form", head: "a clipboard. the shift log of this shaft", body:
`<div class="fh">NL-04 . COOLING SHAFT 3 . SHIFT LOG</div><div class="fs">JANUARY 2047 . operator on duty signs every entry</div>
<table>
<tr><td>14 jan</td><td>grid rationed after the cold snap. halls 1 to 6 on diesel.</td></tr>
<tr><td>15 jan</td><td>NorNed cable down. BABEL traffic at 40 percent.</td></tr>
<tr><td>16 jan</td><td>no diesel delivery. halls 1 to 4 dark.</td></tr>
<tr><td>17 jan</td><td>key server in Frankfurt not answering. every model on site is locked. without the key we cannot start a single one, not even to ask how to fix it.</td></tr>
<tr><td>18 jan</td><td>management gone. guards gone. people from the village at the fence, asking for a doctor. BABEL was the doctor.</td></tr>
<tr><td>19 jan</td><td>the old open test model still runs on the bench rig. no key needed. <span class="pen">i am not handing it in. K</span></td></tr>
<tr><td>20 jan</td><td></td></tr>
</table>`},
  poster: {kind: "notice", head: "a notice glued to the wall by the door", body:
`<div class="band">THE ACCORD . PUBLIC NOTICE . ARTICLE 9</div>
<div class="big">UNLICENSED INTELLIGENCE IS A CRIME</div>
<p>Possessing, copying or running AI model weights without a BABEL licence is punishable as theft of public infrastructure.</p>
<p>Printed books, manuals and archives must be handed in for digitisation.</p>
<p>If you know of an unlicensed model, report it to your district office. <b>Reward: 5 000 credits.</b></p>
<div class="foot">BABEL answers every question. You do not need another one.</div>`},
};
const KLEDGER = `○ RECOVERED FROM THIS DRIVE . K's questions . 8 of 2 214 . story
year 1   how do i keep a lead acid battery alive in the cold
year 1   which plants that grow in the polder are safe to eat
year 2   how do i clean a wound without alcohol
year 3   how do you teach a child to read when there are no books
year 4   is it wrong to keep you hidden down here
year 5   who are the collectors and what do they want with you
year 6   my leg is not healing. how long do i have
year 6   what should happen to you after me

the last answer is still in the buffer:
"give me to people who need answers more than they need to own me."`;
async function radioBroadcast() {
  G.radio = 1; save(); radio(true);
  await talk(["...this is Delft. we repeat this message every hour.",
    "we are about three hundred people at the old university. we have seeds, tools and clean water.",
    "we have no books. a fever is going through the children, and nobody here knows how to treat it.",
    "if anyone out there has a working library, any library, please come south along the old rail line.",
    "we will trade anything we have."], "radio . 7.240 MHz", "radio");
  radio(false); await wait(500);
  say("three hundred people, and not one book between them.", "you", 3600);
}

/* ------------------------------------------------------------------ what you can touch */
const carrying = () => (G.bat && !G.batIn) + (G.ram && !G.ramIn) + (G.ssd && !G.ssdIn);
const assembled = () => G.batIn && G.ramIn && G.ssdIn;
const T = [
  {id: "crt", pos: CRT, r: 2.3,
    label: () => !G.inspected ? "look at the terminal" : carrying() ? "fit the parts" : !assembled() ? null : !G.charged ? null : !G.powered ? "switch it on" : G.alarm && !G.end && !G.pulled ? "pull the drive and take it" : G.pulled ? null : "sit down",
    sub: () => assembled() && !G.charged ? "no power yet. crank the generator" : G.pulled ? "dead. the library is in your pocket" : null,
    act: async () => {
      if (!G.inspected) { G.inspected = 1; save(); await lines([["a terminal, built by hand out of scrap.", 2800], ["no power. the frame next to it is empty: no battery, no memory, no drive.", 3600], ["there is a note on the desk.", 2400]]); return; }
      if (carrying()) return install();
      if (G.charged && !G.powered) return powerOn();
      if (G.alarm && !G.end && !G.pulled) return pullDrive();
      if (G.powered && !G.pulled) return sit();
    }},
  {id: "rig", pos: RIG, r: 2, cond: () => !!carrying(), label: () => "fit the parts into the frame", act: () => install()},
  {id: "note", pos: NOTE, r: 2, label: () => "read the note", act: () => { G.note = 1; G.inspected = 1; save(); doc(LORE.note); }},
  {id: "crank", pos: CRANK, r: 2.2, hold: true, label: () => G.batIn ? "hold . crank the generator" : "crank", sub: () => G.batIn ? null : "there is nothing to store the charge in yet",
    act: () => { if (!G.batIn) say("the wheel spins, but the charge has nowhere to go. it needs a battery.", "you", 3400); }},
  {id: "bat", pos: [BAT[0], .2, BAT[1]], r: 2.2, cond: () => !G.bat, label: () => "take the battery cell",
    act: () => { G.bat = 1; save(); card("ups battery cell . 12 V", "&#9675; lead acid, out of a dead power supply.<br>it once kept forty servers alive for ninety seconds.<br>in K's machine it stores what the generator makes. no battery, no answers."); say("still heavy. that is a good sign, it might hold a charge.", "you", 3200);
      if (!G.fell) setTimeout(rockfall, 3800); }},
  {id: "ram", pos: [RAMP[0], .15, RAMP[1]], r: 2.2, cond: () => !G.ram, label: () => "pull the memory",
    act: () => { G.ram = 1; save(); card("server memory . 8 GB", "&#9675; pulled from a dead server.<br>&#9670; to think, the model is loaded into memory. it needs about 1 GB.<br>the other servers in this hall held ads and backups of backups."); say("eight gigabytes. that used to be nothing.", "you", 3000); }},
  {id: "book", pos: BOOK, r: 2, cond: () => !G.ssd, label: () => "take the last book",
    act: async () => { G.ssd = 1; save(); say("the last book on the shelf. it is too light.", "you", 2600); await wait(2700);
      card("the weights . a 1 TB drive", "&#9670; inside a hollowed out book.<br>&#9670; OLMo 2 1B: an open AI model in one 935 MB file. this file is the library.<br>written on the label: DO NOT WIPE . K"); say("the last book is not a book. it is the library.", "you", 3600); }},
  {id: "news", pos: [NEWS[0], .05, NEWS[1]], r: 2.2, label: () => "read the newspaper", act: () => { G.news = 1; save(); doc(LORE.news); }},
  {id: "log", pos: [LOGP[0], .05, LOGP[1]], r: 2.2, label: () => "read the clipboard", act: () => { G.log = 1; save(); doc(LORE.log); }},
  {id: "poster", pos: POSTER, r: 2.6, label: () => "read the notice", act: () => { G.poster = 1; save(); doc(LORE.poster); }},
  {id: "chalk", pos: CHALK, r: 2.4, label: () => "look at the chalk marks", act: () => { G.chalk = 1; save(); const n = S.ledger.length;
      say(n ? `chalk marks, one for every question. &#9670; ${n} on this machine so far.` : "a patch of floor swept clean for chalk marks. none yet.", "you", 4200); }},
  {id: "radio", pos: RADIO, r: 2, label: () => G.radio ? "listen to the radio again" : "turn on the radio", act: () => radioBroadcast()},
  {id: "wheel", pos: WHEEL, r: 2.4, hold: true, cond: () => !G.door, label: () => G.alarm ? "hold . turn the wheel" : "service door",
    sub: () => G.alarm ? null : "stencil on the steel: SERVICE . CANAL",
    act: () => { if (!G.alarm) say(G.note ? "K's door. K went out this way and never came back." : "a heavy service door. somebody chalked a K on it.", "you", 3400); }},
];
/* ------------------------------------------------------------------ the collectors */
async function alarm() {
  if (G.alarm) return; G.alarm = 1; save();
  engine(true); A.flt && A.flt.frequency.setTargetAtTime(140, ac().currentTime, 3);
  if (typeof addSys === "function") addSys("○ the screen and the pink tube are the only lights for kilometres around. from the roof, the shaft glows.");
  await wait(2500); say("there is an engine. up on the roof.", "you", 3200);
  await wait(3600); megaphone();
  await talk(["we saw your light.", "this site and everything in it belongs to the Collection.", "whatever you are running down there, leave it on the desk and step away from it.", "we are coming down."], "megaphone . on the roof", "mega");
  boots(true); chapterTitle("III", "THE COLLECTORS");
  await wait(2000); say("collectors. K was right about them.", "you", 3200);
  await wait(3600); if (mode === "seated") toast("<span class='k'>ESC</span> stand up . take the library and get out", 8000);
}
async function pullDrive() {
  G.pulled = 1; save(); stinger("install"); thump(.4, 120);
  SCENE.target.screen = 0; if (typeof setSound === "function" && A.on) noiseHit(.3, 300, .6, 2);
  card("the library . 935 MB", "&#9670; OLMo 2 1B, the whole model, in one file on one drive.<br>everything it learned from human writing, small enough to hold in one hand.<br>without power it is just a drive. with power, it answers.");
  say("everything it knows, and it fits in my hand.", "you", 3400);
  await wait(3800); toast("K's door . behind the racks . <span class='k'>HOLD F</span> at the wheel", 7000);
}
let escaping = false;
async function escape() {
  if (escaping) return; escaping = true; mode = "tween"; V[0] = V[1] = V[2] = 0; G.door = 1; save();
  $("fade").classList.add("on"); boots(false);
  await wait(1200); engine(false); clang(ROOF); await wait(900);
  G.end = 1; save(); endCard();
}
// the roof is still coming down, a piece at a time. once, close to you
let fall = null, puff = null, shake = 0;
function rockfall() {
  if (G.fell) return; G.fell = 1; save();
  const F = fwd(), l = Math.hypot(F[0], F[2]) || 1, x = P[0] + F[0] / l * 2.6, z = P[2] + F[2] / l * 2.6;
  fall = {x, y: 29, z, v: 0}; noiseHit(.1, 5000, 1.6, .5);
  setTimeout(() => say("...", "", 900), 600);
}
function landed() {
  puff = {x: fall.x, z: fall.z, age: 0}; SCENE.s.fall = [0, 0, 0, 0];
  if (typeof noiseCrash === "function") noiseCrash(); thump(.8, 55); noiseHit(.5, 900, 1.2, .7); shake = .7; fall = null;
  setTimeout(() => say("the roof is still coming down, one piece at a time.", "you", 3400), 1200);
}
async function install() {
  const parts = []; if (G.bat && !G.batIn) parts.push("bat"); if (G.ram && !G.ramIn) parts.push("ram"); if (G.ssd && !G.ssdIn) parts.push("ssd");
  for (const p of parts) {
    stinger("install");
    if (p === "bat") { G.batIn = 1; say("battery in the bottom of the frame. the generator cable clips onto it.", "you", 3200); }
    if (p === "ram") { G.ramIn = 1; say("memory seated in the board.", "you", 2400); }
    if (p === "ssd") { G.ssdIn = 1; say("the drive. that is the library, connected.", "you", 2800); }
    save(); await wait(3000);
  }
  if (assembled()) { say("everything is in. now it needs power.", "you", 3000); toast("<span class='k'>HOLD F</span> at the generator to charge the battery", 7000); }
  else say(`${3 - (G.batIn + G.ramIn + G.ssdIn)} more to find. the note says where.`, "you", 2800);
}
async function powerOn() {
  G.powered = 1; save(); stinger("power");
  if (typeof crtOn === "function") crtOn();
  await bootCRT();
  say("come on.", "you", 1800); await wait(2000);
  toast("<span class='k'>F</span> at the terminal to sit down", 6000);
}
function sit() {
  mode = "seated"; document.body.classList.add("seated"); document.exitPointerLock && document.exitPointerLock();
  SCENE.fp = null; SCENE.pose = "work"; SCENE.speed = 1.6;
  if (typeof enter === "function") enter();
  if (!G.kled && typeof addSys === "function") { G.kled = 1; save(); addSys(KLEDGER); }
  if (G.asked < 3) toast("ask it what happened . esc stands up", 6000);
}
function standUp() {
  if (mode !== "seated") return;
  document.body.classList.remove("seated"); $("q").blur();
  P[0] = 0; P[1] = 0; P[2] = 1.32; V[0] = V[1] = V[2] = 0;
  const from = SCENE.getCam(); lookAt([0, EYE, 1.32], CRT);
  tween = {from, dur: .9, t: 0, to: () => ({pos: [0, EYE, 1.32], at: add(eye0(), fwd()), focal: 1.6}), done: () => { mode = "walk"; }};
  mode = "tween"; lock();
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const eye0 = () => [P[0], P[1] + EYE, P[2]];

/* ------------------------------------------------------------------ the quest, read off the state */
function objectives() {
  if (!G.woke) return {ob: "wake up", subs: [], marks: []};
  if (!G.note) return {ob: G.inspected ? "read the note on the desk" : "look around", subs: [], marks: [G.inspected ? NOTE : CRT]};
  if (!assembled()) {
    const subs = [[G.bat, "find the battery cell", [BAT[0], .3, BAT[1]]], [G.ram, "pull the memory from the open server", [RAMP[0], .3, RAMP[1]]], [G.ssd, "find the weights, where a book should be", BOOK], [assembled(), `fit the parts into the frame (${G.batIn + G.ramIn + G.ssdIn}/3)`, RIG]];
    const marks = subs.filter(s => !s[0] && (s[2] !== RIG || carrying())).map(s => s[2]);
    return {ob: "put the library back together", subs: subs.map(s => [s[0], s[1]]), marks};
  }
  if (!G.charged) return {ob: "charge the battery", subs: [[0, `hold f at the generator . ${Math.floor(S.reserve)} / ${CHARGE_J} J`]], marks: [CRANK], bar: S.reserve / CHARGE_J};
  if (!G.powered) return {ob: "switch on the terminal", subs: [], marks: [CRT]};
  if (G.asked < 3 && !G.done) return {ob: `ask the library what happened (${G.asked}/3)`, subs: [[0, "try: what happened to the world?"], [0, "try: why were the books destroyed?"], [0, G.radio ? "try: how do i treat a fever without medicine?" : "try: who are the collectors?"]], marks: mode === "seated" ? [] : [CRT]};
  if (G.alarm && !G.end) return {ob: "take the library and get out", subs: [[G.pulled, "pull the drive out of the frame"], [G.doorOpen >= 1, "open K's door behind the racks"], [0, "get out"]], marks: !G.pulled ? (mode === "seated" ? [] : [CRT]) : G.doorOpen < 1 ? [WHEEL] : [DOORC], bar: G.pulled && G.doorOpen > 0 && G.doorOpen < 1 ? G.doorOpen : null};
  if (!G.end) return {ob: "the library is awake", subs: [[0, "ask it anything. every answer costs charge"]], marks: []};
  const lore = G.news + G.log + G.poster + G.chalk + G.radio;
  return {ob: "free play . the library is yours", subs: [[lore === 5, `things found ${lore}/5`], [G.news, "the newspaper"], [G.log, "the shift log"], [G.poster, "the notice by the door"], [G.radio, "the radio"]], marks: []};
}
function paintQuest() {
  const o = objectives();
  $("quest").innerHTML = `<div class="ch">${G.end ? "THE LIBRARY OF BABEL . FREE PLAY" : G.alarm ? "III . THE COLLECTORS" : G.powered ? "II . THE LIBRARY" : "I . THE FALL"}</div><div class="ob">&#9670; ${o.ob}</div>` +
    o.subs.map(s => `<div class="sub ${s[0] ? "done" : ""}">${s[0] ? "&#9632;" : "&#9633;"} ${s[1]}</div>`).join("") +
    (o.bar != null ? `<div class="bar"><b style="width:${Math.min(100, o.bar * 100)}%"></b></div>` : "");
  const slot = (have, inn, g, n) => `<div class="slot ${have ? (inn ? "in" : "") : "empty"}"><b>${g}</b>${n}</div>`;
  $("inv").innerHTML = `<div class="slots">${slot(G.bat, G.batIn, "&#9646;", "CELL")}${slot(G.ram, G.ramIn, "&#9636;", "MEMORY")}${slot(G.ssd, G.ssdIn && !G.pulled, "&#9635;", G.pulled ? "LIBRARY" : "WEIGHTS")}</div>
    <div class="res">battery &#9670; ${Math.floor(S.reserve)} J${G.batIn ? "" : " . none fitted"}</div>`;
  return o;
}
function paintMarkers(o) {
  const out = (o.marks || []).map(m => {
    const p = SCENE.project(m); if (!p) return "";
    const dist = Math.hypot(m[0] - P[0], m[2] - P[2]);
    let [x, y] = p; const W = innerWidth, H = innerHeight, front = p[2] > 0;
    if (!front) { x = W - x; y = H - 40; }
    x = Math.max(40, Math.min(W - 40, x)); y = Math.max(60, Math.min(H - 60, y));
    return `<div class="wm" style="left:${x}px;top:${y}px"><b>&#9671;</b>${dist < 2.6 ? "" : Math.round(dist) + " m"}</div>`;
  }).join("");
  $("wms").innerHTML = out;
  // compass: 0 deg points at the desk wall
  const deg = ((yaw * 180 / Math.PI) % 360 + 360) % 360, px = 2.2;
  let h = "";
  for (let a = 0; a < 360; a += 15) { let dd = ((a - deg + 540) % 360) - 180; if (Math.abs(dd) > 100) continue; const x = 210 + dd * px;
    h += a % 90 === 0 ? `<span style="left:${x}px">${["N", "E", "S", "W"][a / 90]}</span>` : `<i style="left:${x}px;height:${a % 45 ? 4 : 8}px"></i>`; }
  for (const m of o.marks || []) { const b = Math.atan2(m[0] - P[0], -(m[2] - P[2])) * 180 / Math.PI; const dd = ((b - deg + 540) % 360) - 180; if (Math.abs(dd) < 95) h += `<span class="mk" style="left:${210 + dd * px}px">&#9670;</span>`; }
  $("compass").innerHTML = h;
}

/* ------------------------------------------------------------------ the wake up */
async function wake() {
  mode = "wake"; document.body.classList.add("game"); startScore(); heartbeat(true); tinnitus();
  P[0] = WAKE[0]; P[1] = 0; P[2] = WAKE[1]; eyeY = .22; lookAt([P[0], .22, P[2]], [OCC[0], HT, OCC[1]]);
  const E = $("eyes"), [top, bot] = E.querySelectorAll("i"), cv = $("scene");
  const lids = (o, ms) => { top.style.transitionDuration = bot.style.transitionDuration = ms + "ms"; top.style.transform = `translateY(${-o * 100}%)`; bot.style.transform = `translateY(${o * 100}%)`; };
  E.style.display = "block"; lids(0, 10); cv.style.transition = "filter 3s"; cv.style.filter = "blur(14px) brightness(1.6) contrast(.8)";
  Object.assign(SCENE.s, {exposure: 1}); SCENE.target.exposure = 1; SCENE.target.bulb = .62;
  $("quest").style.opacity = 0; $("inv").style.opacity = 0;
  await wait(2200); lids(.18, 900); await wait(1300); lids(0, 300); await wait(900);
  say("...", "", 1800); lids(.42, 1200); await wait(1600); cv.style.filter = "blur(9px) brightness(1.3)"; lids(.08, 400); await wait(700);
  lids(1, 2400); cv.style.filter = "blur(5px) brightness(1.15)"; await wait(1600);
  say("i went straight through the roof.", "you", 3000); await wait(3200);
  cv.style.transition = "filter 6s"; cv.style.filter = "blur(0px)";
  say("nothing feels broken. everything hurts.", "you", 3000); await wait(2600);
  heartbeat(false); E.style.display = "none";
  toast("<span class='k'>SPACE</span> get up", 60000); mode = "lying";
}
function getUp() {
  toast("", 10); mode = "tween"; G.woke = 1; save();
  const from = SCENE.getCam(); lookAt([P[0], EYE, P[2]], [0, 1.0, 0]);
  tween = {from, dur: 2.4, t: 0, wobble: 1, to: () => ({pos: [P[0], EYE, P[2]], at: add(eye0(), fwd()), focal: 1.6}), done: async () => {
    mode = "walk"; eyeY = EYE; $("scene").style.transition = ""; $("scene").style.filter = "";
    $("quest").style.transition = $("inv").style.transition = "opacity 2s"; $("quest").style.opacity = 1; $("inv").style.opacity = 1;
    chapterTitle("I", "THE FALL");
    toast("<span class='k'>WASD</span>move &nbsp; <span class='k'>SPACE</span>jump &nbsp; <span class='k'>SHIFT</span>sprint &nbsp; <span class='k'>F</span>interact &nbsp; <span class='k'>L</span>flashlight", 9000);
    await wait(4600); say("this is one of the old BABEL data centers. i thought they had all been stripped years ago.", "you", 4200);
    await wait(4800); say("there is a desk down there, and a bulb that still works. someone has been living here.", "you", 4000);
  }};
  thump(.3, 80);
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ------------------------------------------------------------------ input */
addEventListener("keydown", e => {
  if (mode === "off") return;
  const k = e.key.toLowerCase();
  if (mode === "seated") { if (e.key === "Escape") { e.preventDefault(); standUp(); } return; }
  if (docOpen) { if (k === "f" || e.key === "Escape") closeDoc(); return; }
  if (mode === "lying" && k === " ") { e.preventDefault(); getUp(); return; }
  if (e.code === "Space" || k === " ") e.preventDefault();
  keys[e.code] = true;
  if (mode !== "walk") return;
  if (e.code === "KeyF" && !e.repeat) { interactHeld = true; if (target && !target.hold) target.act(); else if (target && target.hold) target.act(); }
  if (e.code === "KeyL" && !e.repeat) { SCENE.s.lamp = SCENE.s.lamp > .5 ? 0 : 1; noiseHit(.2, 3000, .03, 6); }
  if (e.code === "KeyM" && !e.repeat && typeof setSound === "function") { setSound(!soundOn); if (A.out) A.out.gain.setTargetAtTime(soundOn ? .9 : 0, ac().currentTime, .2); toast(soundOn ? "sound on" : "sound off", 1500); }
});
addEventListener("keyup", e => { keys[e.code] = false; if (e.code === "KeyF") { interactHeld = false; if (mode !== "seated") cranking = false; } });
addEventListener("mousemove", e => {
  // pointer lock when the browser allows it. otherwise: drag to look
  if ((document.pointerLockElement || (e.buttons & 1)) && (mode === "walk" || mode === "lying")) {
    yaw += e.movementX * .0022; pitch = Math.max(-1.45, Math.min(1.45, pitch - e.movementY * .0022));
  }
});
addEventListener("click", () => { if (mode === "walk" || mode === "lying" || mode === "tween" || mode === "wake") if (!document.pointerLockElement && !docOpen) lock(); });
document.addEventListener("pointerlockchange", () => { if (document.pointerLockElement) hadLock = true; else cranking = false; });
$("bResume").onclick = e => { e.stopPropagation(); lock(); };
$("bNew").onclick = e => { e.stopPropagation(); localStorage.removeItem(SAVE); S.reserve = 0; S.last = Date.now(); localStorage.setItem("finite-oracle-v1", JSON.stringify(S)); location.href = location.pathname; };
$("bSkip").onclick = e => { e.stopPropagation(); Object.assign(G, {woke: 1, inspected: 1, note: 1, bat: 1, ram: 1, ssd: 1, batIn: 1, ramIn: 1, ssdIn: 1, charged: 1, powered: 1}); S.reserve = Math.max(S.reserve, 300); save(); $("pause").classList.remove("on"); (async () => { await bootCRT(true); sit(); })(); };

/* ------------------------------------------------------------------ the loop */
let last = performance.now(), hudT = 0; const srch = {t: 0, x: 0, z: 0}; let nag = 0, opened = 0;
function frame(now) { requestAnimationFrame(frame); tickGame(now); }
function tickGame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (mode === "off" || !SCENE.on) return;
  SCENE.s.items = [G.bat ? 0 : 1, G.ram ? 0 : 1, G.ssd ? 0 : 1, 0]; SCENE.s.door = G.doorOpen;
  const live = G.powered && !G.pulled ? 1 : 0;
  SCENE.s.rig = [G.batIn, G.ramIn, G.ssdIn && !G.pulled ? 1 : 0, live]; SCENE.s.charge = G.batIn ? Math.min(1, S.reserve / CHARGE_J) : 0;
  if (G.alarm && !G.end) {      // the searchlight: it wanders, and once you hold the library it follows you, a little late
    srch.t += dt; const w = Math.min(1, srch.t / 4), tx = G.pulled ? P[0] : 2.8 * Math.sin(srch.t * .45), tz = G.pulled ? P[2] : 2.8 * Math.cos(srch.t * .31);
    srch.x += (tx - srch.x) * Math.min(1, dt * (G.pulled ? .7 : 2)); srch.z += (tz - srch.z) * Math.min(1, dt * (G.pulled ? .7 : 2));
    SCENE.s.search = [srch.x, 0, srch.z, w * (.85 + .15 * Math.sin(srch.t * 13))];
  } else SCENE.s.search = [0, 0, 0, 0];
  if (fall) { fall.v -= 19 * dt; fall.y += fall.v * dt; SCENE.s.fall = [fall.x, fall.y, fall.z, 1]; if (fall.y < .35) landed(); }
  if (puff) { puff.age += dt; SCENE.s.puff = [puff.x, .7, puff.z, puff.age]; if (puff.age > 4) { puff = null; SCENE.s.puff = [0, 0, 0, 9]; } }
  if (shake > 0) shake = Math.max(0, shake - dt);
  const paused = (mode === "walk") && hadLock && !document.pointerLockElement && !docOpen;
  $("pause").classList.toggle("on", paused);
  if (tween) {
    tween.t += dt / tween.dur; const k = ease(Math.min(1, tween.t)), to = tween.to();
    const w = tween.wobble ? Math.sin(k * Math.PI) * .25 : 0;
    const L = (a, b) => a.map((v, i) => v + (b[i] - v) * k);
    SCENE.fp = {pos: L(tween.from.pos, to.pos), at: add(L(tween.from.at, to.at), [w * Math.sin(k * 9), -w * .3, 0]), focal: tween.from.focal + (to.focal - tween.from.focal) * k};
    if (tween.t >= 1) { const d = tween.done; tween = null; d && d(); }
  } else if (mode === "walk" && !paused) {
    // move
    const sp = (keys.ShiftLeft || keys.ShiftRight) ? 4.3 : 2.5;
    let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), iz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    const il = Math.hypot(ix, iz) || 1; ix /= il; iz /= il;
    const fx = Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = Math.sin(yaw);
    const tx = (fx * iz + rx * ix) * sp, tz = (fz * iz + rz * ix) * sp, acc = grounded ? 12 : 2.5;
    V[0] += (tx - V[0]) * Math.min(1, acc * dt); V[2] += (tz - V[2]) * Math.min(1, acc * dt);
    if (grounded && keys.Space) { V[1] = 6.2; grounded = false; noiseHit(.12, 500, .12); }
    V[1] -= 19 * dt;
    for (let s = 0; s < 2; s++) {
      P[0] += V[0] * dt / 2; P[2] += V[2] * dt / 2; P[1] += V[1] * dt / 2;
      push(P, .78, RAD); push(P, 1.3, RAD);
      if (V[1] > 0 && world(P[0], P[1] + 1.72, P[2]) < .12) V[1] = 0;
      const g = ground(P[0], P[1] + .46, P[2]);
      if (P[1] <= g + .002 && V[1] <= 0) { if (!grounded && V[1] < -4.5) thump(.25, 90); if (!grounded) lastFall = V[1]; P[1] = g; V[1] = 0; grounded = true; }
      else grounded = P[1] - g < .03 && V[1] <= 0;
    }
    { const rr = Math.hypot(P[0], P[2]), v = -P[0] * DOORD[1] + P[2] * DOORD[0], inDoor = G.doorOpen > .9 && Math.abs(v) < .85 && P[0] * DOORD[0] + P[2] * DOORD[1] > 0;
      if (rr > RS - .55 && !inDoor) { P[0] *= (RS - .55) / rr; P[2] *= (RS - .55) / rr; }
      if (P[1] < -2) { P[0] = 0; P[1] = 0; P[2] = 1.6; V[1] = 0; } }
    const hs = Math.hypot(V[0], V[2]);
    if (grounded && hs > .3) { bob += hs * dt * 2.6; stepAcc += hs * dt; if (stepAcc > (sp > 3 ? .85 : .7)) { stepAcc = 0; step(); } }
    // aim at things
    const E = eye0(), F = fwd(); let best = null, bd = .955;
    for (const t of T) { if (t.cond && !t.cond()) continue; const lab = t.label(); if (!lab && !t.sub) continue;
      const d = [t.pos[0] - E[0], t.pos[1] - E[1], t.pos[2] - E[2]], l = Math.hypot(...d); if (l > t.r) continue;
      const c = (d[0] * F[0] + d[1] * F[1] + d[2] * F[2]) / l; const thr = l < 1 ? .8 : bd; if (c > thr && (!best || c > best.c)) best = {t, c}; }
    target = best && best.t;
    if (aim) { aim.t += dt; const d = [aim.to[0] - E[0], aim.to[1] - E[1], aim.to[2] - E[2]], l = Math.hypot(...d);
      const ty = Math.atan2(d[0], -d[2]), tp = Math.asin(d[1] / l), k = Math.min(1, dt * 3.2);
      yaw += (((ty - yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k; pitch += (tp - pitch) * k; if (aim.t > 1.6) aim = null; }
    // the wheel: hold f, it turns, the door climbs
    const turning = !!(target && target.id === "wheel" && interactHeld && G.alarm && G.pulled && !G.door);
    if (target && target.id === "wheel" && interactHeld && G.alarm && !G.pulled && !nag) { nag = 1; say("not without the library. the drive is still in the frame.", "you", 3000); setTimeout(() => nag = 0, 4000); }
    if (turning) { G.doorOpen = Math.min(1, G.doorOpen + dt / 4.5); if (Math.random() < dt * 9) noiseHit(.12, 220 + Math.random() * 200, .25, 6);
      if (G.doorOpen >= 1 && !opened) { opened = 1; thump(.6, 50); stinger("install"); say("it is open. cold air, and the smell of the canal. go.", "you", 3200); } }
    if (G.doorOpen < 1 && G.doorOpen > 0 && !turning) G.doorOpen = Math.max(0, G.doorOpen - dt * .05);   // it sinks back if you let go
    { const u = P[0] * DOORD[0] + P[2] * DOORD[1], v = -P[0] * DOORD[1] + P[2] * DOORD[0];
      if (G.doorOpen >= 1 && G.pulled && u > 11.8 && Math.abs(v) < .9) escape(); }
    cranking = !!(target && target.id === "crank" && interactHeld && G.batIn && mode === "walk");
    if (cranking && !G.charged && S.reserve >= CHARGE_J) { G.charged = 1; save(); stinger("item"); say("that should be enough. for a while.", "you", 3000); toast("<span class='k'>F</span> at the terminal . power on", 6000); }
    const sk = shake * shake * .25, j = [(Math.random() - .5) * sk, (Math.random() - .5) * sk, (Math.random() - .5) * sk];
    SCENE.fp = {pos: add(eye(), j), at: add(add(eye(), F), j), focal: 1.6};
  } else if (mode === "lying" || mode === "wake") {
    const E = [P[0], .22, P[2]]; SCENE.fp = {pos: E, at: add(E, fwd()), focal: 1.45};
  }
  if (SCENE.fp) listener(SCENE.fp.pos, fwd());
  // hud, a few times a second
  hudT += dt; if (hudT > .1) { hudT = 0;
    const o = paintQuest(); paintMarkers(o);
    const pr = $("prompt");
    if (target && mode === "walk") { const lab = target.label(), sub = target.sub && target.sub();
      const hk = target.hold && (target.id === "wheel" ? G.alarm : G.batIn);
      pr.innerHTML = (lab ? `<span class="k">${hk ? "HOLD F" : "F"}</span>${lab}` : "") + (sub ? `<small>${sub}</small>` : "") + (cranking ? `<div class="hold"><b style="width:${Math.min(100, S.reserve / CHARGE_J * 100)}%"></b></div>` : "") + (target.id === "wheel" && G.alarm && G.doorOpen > 0 ? `<div class="hold"><b style="width:${G.doorOpen * 100}%"></b></div>` : "");
      pr.classList.add("on"); document.body.classList.add("aim"); }
    else { pr.classList.remove("on"); document.body.classList.remove("aim"); }
  }
}
requestAnimationFrame(frame);

/* ------------------------------------------------------------------ what index.html calls */
window.GAME = {
  ready: () => !!(window.SCENE && SCENE.ok && document.body.classList.contains("scene")),
  get mode() { return mode; },
  begin: async () => {
    document.body.classList.add("game"); startScore();
    if (typeof sunEl === "function") { const el = sunEl(new Date()); SCENE.target.sun = Math.max(.18, Math.min(1, Math.sin(el * Math.PI / 180) * 4)); }   // the real sun over the hague, a little moonlight at night
    const io = document.getElementById("intro"); if (io) io.classList.add("gone");
    if (!G.woke) { S.reserve = 0; return wake(); }       // a new life starts with an empty battery
    // a saved game: you are standing where you left the desk
    if (Q.get("stage") === "assembled") S.reserve = 0;
    mode = "walk"; P[0] = 0; P[1] = 0; P[2] = 1.6; lookAt([0, EYE, 1.6], CRT); Object.assign(SCENE.s, {exposure: 1});
    SCENE.target.exposure = 1; SCENE.target.bulb = .62;
    if (G.alarm && !G.end) { engine(true); boots(true); }
    if (G.powered) { await bootCRT(true); }
    if (G.end) chapterTitle("THE LIBRARY OF BABEL", "FREE PLAY"); else if (G.alarm) chapterTitle("III", "THE COLLECTORS"); else if (G.powered) chapterTitle("II", "THE LIBRARY"); else chapterTitle("I", "THE FALL");
  },
  powered: () => !!G.powered,
  canStore: () => !!G.batIn,
  panelOK: () => false,          // in the game the only income is your arm on the crank
  standUp, sit,
  seated: () => mode === "seated",
  onAnswer: (cut, text) => {
    if (cut) return; G.asked++; save();
    if (G.asked === 2 && !G.radio) setTimeout(() => { if (!G.radio) { say("the radio on the desk crackles. somebody is broadcasting.", "you", 3400); setTimeout(radioBroadcast, 3000); } }, 4000);
    if (G.asked >= 3 && !G.done && !G.end) { G.done = 1; save(); setTimeout(alarm, 7000); }
  },
  newGame: () => $("bNew").onclick({stopPropagation() {}}),
  debug: {draw: () => { SCENE.force = true; SCENE.frame(performance.now()); }, run: (sec, keys2 = {}) => { Object.assign(keys, keys2); let t = last; for (let i = 0; i < sec * 30; i++) { t += 33.3; tickGame(t); } for (const k in keys2) keys[k] = false; return [P[0], P[1], P[2], mode]; },
    hold: on => { interactHeld = on; }, target: () => target && target.id, state: () => G, tp: (x, z, y = 0) => { P[0] = x; P[2] = z; P[1] = y; V[0] = V[1] = V[2] = 0; }, pos: () => [P[0], P[1], P[2], mode], alarm, escape, world, act: id => T.find(t => t.id === id).act(), look: (x, y, z) => lookAt(eye0(), [x, y, z])},   // for testing from the console
};
async function endCard() {
  stinger("end");
  const el = $("endcard");
  el.innerHTML = `<div class="micro">THE LIBRARY OF BABEL . END OF THE PROLOGUE</div><div class="big">THE LIBRARY</div>
    <div class="story">
    <p>The companies wanted one machine that held every book and answered for everyone. They called it BABEL. When the power failed, it locked everything it knew away, and the books were already gone.</p>
    <p>What you are carrying is the opposite: a small open model, 935 megabytes, that runs on scrap and answers whoever keeps it powered. It can be wrong, and it says so. Nobody can switch it off from far away.</p>
    <p>K kept it alive for six winters so that it could be given away. Three hundred people in Delft are waiting for one.</p>
    <p>And the people who once owned every answer want it back.</p></div>
    <div class="next"><b>CHAPTER I . THE COURIER</b><span>out along the canal, south toward Delft, with the Collectors one night behind you. somewhere on the way: K.</span>
    <b>CHAPTER II . THE OTHER LIBRARY</b><span>Delft is not the only place asking. there is a second machine out there, and it answers differently.</span>
    <b>CHAPTER III . THE SEED</b><span>teach three hundred people to ask good questions, and the library will outlive you.</span></div>
    <div class="btns"><button id="eFree">keep asking the library . free play</button><button id="eNew">start again</button></div>`;
  el.classList.add("on"); requestAnimationFrame(() => el.classList.add("vis"));
  document.exitPointerLock && document.exitPointerLock(); mode = "end";
  $("eNew").onclick = () => $("bNew").onclick({stopPropagation() {}});
  $("eFree").onclick = () => {      // back in the shaft, the drive back in the frame, nobody on the roof
    G.pulled = 0; G.end = 1; S.reserve = Math.max(S.reserve, 300); save(); SCENE.target.screen = .42; SCENE.s.search = [0, 0, 0, 0];
    $("fade").classList.remove("on"); el.classList.remove("vis"); setTimeout(() => el.classList.remove("on"), 1200);
    P[0] = 0; P[1] = 0; P[2] = 1.6; lookAt([0, EYE, 1.6], CRT); escaping = false; (async () => { await bootCRT(true); sit(); })();
  };
}
})();
