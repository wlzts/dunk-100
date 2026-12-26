'use strict';
/* 动作动画示意：给没有实拍视频的动作画循环动画（Canvas 2D，480×320 逻辑坐标，随页面缩放）。 */

const EXTRA_MOVES = {
  warmup: {name: '动态热身', cue: '原地快走 → 髋绕环、踝背屈 → 弓步拉伸髋屈肌 → 第一项动作递增热身组。'},
  dl: {name: '常规硬拉', cue: '背包放地上，屈膝俯身握紧，背挺直，用腿和臀把背包提起来站直。'}
};
function moveInfo(id) { return MOVES[id] || EXTRA_MOVES[id] || {name: id, cue: ''}; }

const lerp = (a, b, s) => a + (b - a) * s;
const clamp01 = x => Math.max(0, Math.min(1, x));
const ease = s => s * s * (3 - 2 * s);
function lerpPose(a, b, s) {
  const o = {};
  for (const k of Object.keys(a)) {
    if (Array.isArray(a[k])) o[k] = [lerp(a[k][0], b[k][0], s), lerp(a[k][1], b[k][1], s)];
    else o[k] = lerp(a[k], b[k], s);
  }
  return o;
}
function mirrorPose(p, cx = 240) {
  const o = {};
  for (const k of Object.keys(p)) {
    if (Array.isArray(p[k])) o[k] = [2 * cx - p[k][0], p[k][1]];
    else o[k] = p[k];
  }
  return o;
}
function swapLegs(p) {
  return Object.assign({}, p, {
    k1: p.k2, a1: p.a2, t1: p.t2, k2: p.k1, a2: p.a1, t2: p.t1,
    e1: p.e2, h1: p.h2, e2: p.e1, h2: p.h1
  });
}

function bag(ctx, x, y, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#ff743e';
  ctx.beginPath(); ctx.roundRect(-15, -19, 30, 38, 8); ctx.fill();
  ctx.strokeStyle = '#c4501f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -18); ctx.quadraticCurveTo(0, -36, 8, -18); ctx.stroke();
  ctx.fillStyle = '#ffb08c'; ctx.beginPath(); ctx.roundRect(-9, 4, 18, 9, 4); ctx.fill();
  ctx.restore();
}

function stick(ctx, P) {
  const fg = '#f2eee4', bg = '#8f897c';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const seg = (a, b, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
  if (P.e2 && P.h2) { seg(P.sh, P.e2, bg, 9); seg(P.e2, P.h2, bg, 9); }
  if (P.k2 && P.a2) { seg(P.hip, P.k2, bg, 11); seg(P.k2, P.a2, bg, 11); seg(P.a2, P.t2, bg, 10); }
  if (P.hip && P.sh) seg(P.sh, P.hip, fg, 17);
  if (P.head) { ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(P.head[0], P.head[1], 15, 0, 7); ctx.fill(); }
  if (P.e1 && P.h1) { seg(P.sh, P.e1, fg, 10); seg(P.e1, P.h1, fg, 10); }
  if (P.k1 && P.a1) { seg(P.hip, P.k1, fg, 12); seg(P.k1, P.a1, fg, 12); seg(P.a1, P.t1, fg, 11); }
  if (P.bag) bag(ctx, P.bag[0], P.bag[1], P.bagRot || 0);
}

function scene(ctx, draw, accentLabel) {
  ctx.clearRect(0, 0, 480, 320);
  const g = ctx.createLinearGradient(0, 0, 0, 320);
  g.addColorStop(0, '#1d2630'); g.addColorStop(1, '#141a20');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 320);
  // 地面
  ctx.strokeStyle = '#33414e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(20, 270); ctx.lineTo(460, 270); ctx.stroke();
  ctx.fillStyle = '#2a3540';
  for (let x = 30; x < 460; x += 30) ctx.fillRect(x, 272, 2, 6);
  draw();
  if (accentLabel) {
    ctx.fillStyle = 'rgba(255,116,62,.92)';
    ctx.font = 'bold 15px "DM Sans","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'left'; ctx.fillText(accentLabel, 22, 306);
  }
}

function boxRect(ctx, x, y, w) {
  ctx.fillStyle = '#3c4b59'; ctx.strokeStyle = '#5d7182'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(x, y, w, 270 - y, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#2c3843'; ctx.lineWidth = 2;
  for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + 6, y + (270 - y) * i / 3); ctx.lineTo(x + w - 6, y + (270 - y) * i / 3); ctx.stroke(); }
}
function tapeLine(ctx, y = 34) {
  ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(255,116,62,.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(300, y); ctx.lineTo(456, y); ctx.stroke(); ctx.restore();
  ctx.fillStyle = 'rgba(255,116,62,.9)'; ctx.font = 'bold 13px "DM Sans","Microsoft YaHei",sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('墙上胶带', 456, y - 8);
}
function arrow(ctx, x1, y1, x2, y2, color = '#ffb08c') {
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath(); ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 10 * Math.cos(a - .45), y2 - 10 * Math.sin(a - .45));
  ctx.lineTo(x2 - 10 * Math.cos(a + .45), y2 - 10 * Math.sin(a + .45));
  ctx.closePath(); ctx.fill();
}

/* ---------- 各动作 ---------- */
const P_RDL_UP = {head:[218,30], sh:[218,58], hip:[215,140], k1:[222,205], a1:[226,266], t1:[252,270], k2:[208,205], a2:[206,266], t2:[206,270], e1:[222,100], h1:[226,146], e2:[210,100], h2:[210,150], bag:[228,164]};
const P_RDL_DOWN = {head:[290,116], sh:[268,134], hip:[190,140], k1:[220,205], a1:[228,266], t1:[252,270], k2:[206,207], a2:[208,266], t2:[206,270], e1:[268,186], h1:[276,236], e2:[256,188], h2:[262,238], bag:[270,254], bagRot:.1};

function demoRDL(ctx, t) {
  scene(ctx, () => {
    const s = ease(clamp01(0.5 - 0.5 * Math.cos(t * Math.PI * 2)));
    stick(ctx, lerpPose(P_RDL_UP, P_RDL_DOWN, s));
    if (s > .72) arrow(ctx, 190, 120, 148, 128);
  }, '髋向后推 · 背挺直');
}

function demoDL(ctx, t) {
  const down = {head:[286,126], sh:[260,146], hip:[196,170], k1:[232,207], a1:[236,266], t1:[258,270], k2:[220,208], a2:[218,266], t2:[216,270], e1:[268,200], h1:[278,238], e2:[258,198], h2:[264,242], bag:[280,256], bagRot:.12};
  scene(ctx, () => {
    const s = ease(clamp01(0.5 - 0.5 * Math.cos(t * Math.PI * 2)));
    stick(ctx, lerpPose(P_RDL_UP, down, s));
    arrow(ctx, 300, 150, 300, 232);
  }, '从地面提起 · 背挺直');
}

const P_DEADBUG_BENT = {k1:[318,182], a1:[375,180], t1:[390,180]};
function demoDeadbug(ctx, t) {
  const u1 = ease(clamp01(0.5 - 0.5 * Math.cos(t * Math.PI * 2)));
  const u2 = 1 - u1;
  scene(ctx, () => {
    const hip = [310,236], sh = [182,236], head = [156,228];
    stick(ctx, {head, sh, hip,
      e1:[(sh[0] + lerp(110, 158, u2)) / 2, lerp(232, 186, u2) - 5], h1:[lerp(110, 158, u2), lerp(226, 148, u2)],
      e2:[(sh[0] + lerp(158, 110, u2)) / 2, lerp(228, 232, u2) - 5], h2:[lerp(158, 110, u2), lerp(228, 226, u2)],
      k1:[lerp(400, 316, u1), lerp(240, 182, u1)], a1:[lerp(445, 372, u1), lerp(244, 180, u1)], t1:[lerp(456, 390, u1), lerp(244, 180, u1)],
      k2:[lerp(316, 400, u1), lerp(182, 238, u1)], a2:[lerp(372, 445, u1), lerp(180, 242, u1)], t2:[lerp(390, 456, u1), lerp(180, 242, u1)]
    });
    ctx.strokeStyle = '#33414e'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(120, 258); ctx.lineTo(400, 258); ctx.stroke();
    arrow(ctx, 396, 214, 438, 220);
  }, '腰贴地 · 对侧手脚交替伸远');
}

const P_LUNGE_L = {head:[250,76], sh:[250,102], hip:[250,168], k1:[293,204], a1:[298,266], t1:[318,270], k2:[212,224], a2:[176,256], t2:[166,262], e1:[276,126], h1:[290,100], e2:[222,128], h2:[208,150]};
const P_LUNGE_AIR = {head:[240,42], sh:[240,68], hip:[240,124], k1:[282,158], a1:[270,204], t1:[284,212], k2:[198,158], a2:[210,204], t2:[196,212], e1:[268,90], h1:[286,66], e2:[212,90], h2:[194,66]};
function demoLungejump(ctx, t) {
  const R = swapLegs(mirrorPose(P_LUNGE_L, 250)); R.head[0] = 240; R.sh[0] = 240; R.hip[0] = 240;
  scene(ctx, () => {
    const h = (t % 0.5) / 0.5, a = P_LUNGE_L, b = R;
    let p;
    if (h < .25) p = lerpPose(a, P_LUNGE_AIR, ease(h / .25));
    else if (h < .5) p = lerpPose(P_LUNGE_AIR, b, ease((h - .25) / .25));
    else if (h < .75) p = lerpPose(b, P_LUNGE_AIR, ease((h - .5) / .25));
    else p = lerpPose(P_LUNGE_AIR, a, ease((h - .75) / .25));
    const lift = Math.sin(Math.PI * (h % .5 > .25 ? (h - .25) / .25 : h / .25)) * 0;
    stick(ctx, p);
    arrow(ctx, 168, 150, 196, 112);
    arrow(ctx, 312, 150, 284, 112);
  }, '空中换腿 · 落地成弓步缓冲');
}

const P_DEPTH_BOX = {head:[125,30], sh:[125,54], hip:[125,124], k1:[128,170], a1:[131,205], t1:[151,207], k2:[118,170], a2:[116,205], t2:[116,207], e1:[126,94], h1:[130,126], e2:[120,94], h2:[122,126]};
const P_DEPTH_LAND = {head:[226,130], sh:[218,156], hip:[208,196], k1:[242,230], a1:[232,266], t1:[256,270], k2:[224,232], a2:[212,266], t2:[192,268], e1:[190,176], h1:[162,190], e2:[180,178], h2:[160,180]};
const P_DEPTH_AIR = {head:[218,64], sh:[216,90], hip:[216,150], k1:[236,204], a1:[226,244], t1:[240,250], k2:[208,204], a2:[204,244], t2:[196,248], e1:[196,58], h1:[180,26], e2:[236,58], h2:[252,26]};
function demoDepth(ctx, t) {
  scene(ctx, () => {
    boxRect(ctx, 78, 205, 92);
    tapeLine(ctx, 30);
    let p;
    if (t < .2) p = P_DEPTH_BOX;
    else if (t < .38) p = lerpPose(P_DEPTH_BOX, P_DEPTH_LAND, ease((t - .2) / .18));
    else if (t < .48) p = P_DEPTH_LAND;
    else if (t < .68) p = lerpPose(P_DEPTH_LAND, P_DEPTH_AIR, ease((t - .48) / .2));
    else if (t < .8) p = lerpPose(P_DEPTH_AIR, P_DEPTH_LAND, ease((t - .68) / .12));
    else p = lerpPose(P_DEPTH_LAND, P_DEPTH_BOX, ease((t - .8) / .2));
    stick(ctx, p);
    if (t >= .2 && t < .5) {
      ctx.strokeStyle = 'rgba(255,116,62,.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(222, 268, 26 + 20 * clamp01(t * 4 % 1), 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,116,62,.95)'; ctx.font = 'bold 14px "DM Sans","Microsoft YaHei",sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('脚跟不沾地 · 马上起跳', 250, 250);
    }
    arrow(ctx, 150, 190, 196, 210);
  }, '从台阶落下 → 触地瞬间向上跳');
}

const P_BOX_SIT = {head:[222,106], sh:[206,130], hip:[172,184], k1:[242,196], a1:[240,266], t1:[262,270], k2:[230,198], a2:[230,266], t2:[230,270], e1:[186,154], h1:[164,170], e2:[178,154], h2:[158,174]};
const P_BOX_AIR = {head:[190,44], sh:[192,70], hip:[196,132], k1:[216,190], a1:[210,236], t1:[224,242], k2:[186,190], a2:[182,236], t2:[174,240], e1:[170,46], h1:[154,20], e2:[216,46], h2:[232,20]};
function demoBoxsj(ctx, t) {
  scene(ctx, () => {
    boxRect(ctx, 72, 190, 96);
    tapeLine(ctx, 30);
    let p;
    if (t < .16) p = P_BOX_SIT;
    else if (t < .46) p = lerpPose(P_BOX_SIT, P_BOX_AIR, ease((t - .16) / .30));
    else if (t < .72) p = lerpPose(P_BOX_AIR, P_BOX_SIT, ease((t - .46) / .26));
    else p = P_BOX_SIT;
    stick(ctx, p);
    arrow(ctx, 250, 150, 250, 86);
  }, '坐成四分之一蹲 → 全力向上跳');
}

function singlePose(fx, fy, crouch = 0, armUp = 0, lift = 0) {
  const hipY = fy - 88 + crouch * 15;
  const shY = hipY - 50;
  return {
    head: [fx, shY - 19], sh: [fx, shY], hip: [fx - 2, hipY],
    k1: [fx + 12, (hipY + fy) / 2 + crouch * 18], a1: [fx, fy], t1: [fx + 24, fy + 3],
    k2: [fx + 34, hipY + 24 - lift * 12], a2: [fx + 22, hipY + 54 - lift * 14], t2: [fx + 36, hipY + 58 - lift * 14],
    e1: [fx - 14, lerp(shY + 28, shY - 4, armUp)], h1: [fx - 6, lerp(shY + 52, shY - 26, armUp)],
    e2: [fx + 16, lerp(shY + 28, shY - 4, armUp)], h2: [fx + 24, lerp(shY + 52, shY - 26, armUp)]
  };
}
function demoLegbox(ctx, t) {
  scene(ctx, () => {
    boxRect(ctx, 300, 195, 140);
    let p, fy;
    if (t < .08) { p = singlePose(192, 266, .35 * (1 - t / .08)); fy = 266; }
    else if (t < .44) {
      const u = (t - .08) / .36;
      fy = 266 + (195 - 266) * ease(u) - 16 * Math.sin(Math.PI * u);
      p = singlePose(192 + (350 - 192) * ease(u), fy, .15 * Math.sin(Math.PI * u), Math.sin(Math.PI * u), Math.sin(Math.PI * u));
    } else if (t < .55) p = singlePose(350, 195, .35 * Math.sin(Math.PI * (t - .44) / .11));
    else if (t < .92) {
      const u = (t - .55) / .37;
      fy = 195 + (266 - 195) * ease(u) - 14 * Math.sin(Math.PI * u);
      p = singlePose(350 + (192 - 350) * ease(u), fy, .2 * Math.sin(Math.PI * u), Math.sin(Math.PI * u), Math.sin(Math.PI * u));
    } else p = singlePose(192, 266, .3 * (1 - (t - .92) / .08));
    stick(ctx, p);
    ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,176,140,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(192, 150); ctx.quadraticCurveTo(271, 70, 350, 125); ctx.stroke(); ctx.restore();
    arrow(ctx, 220, 240, 268, 205);
  }, '单脚跳上 → 触地轻弹下来');
}

/* 垫步跳：小幅助跑 → 脚尖勾起 → 主动挺胯 → 手臂下落后上扬，轻落地马上再起 */
function demoStepjump(ctx, t) {
  const cycle = t % 0.6;
  const air = Math.sin(Math.PI * clamp01(cycle / 0.3));
  const footX = 240 + Math.sin(cycle * Math.PI) * 40;
  const lift = 26 * air;
  const p = {
    head: [footX, 120 - lift], sh: [footX, 146 - lift], hip: [footX - 2, 200 - lift],
    k1: [footX + 10, 234], a1: [footX, 266], t1: [footX + 22, 270],
    k2: [footX - 26, 224], a2: [footX - 18, 250], t2: [footX - 30, 254],
    e1: [footX - 16, 172], h1: [footX - 12, 120 - lift],
    e2: [footX + 16, 172], h2: [footX + 20, 120 - lift]
  };
  scene(ctx, () => {
    stick(ctx, p);
    arrow(ctx, 180, 200, 214, 170);
    arrow(ctx, 300, 130, 330, 100);
  }, '小幅垫步 → 挺胯摆臂 → 轻落地');
}

/* 徒手深蹲跳：下蹲 → 全力纵跳 → 落地缓冲 */
function demoSquatjump(ctx, t) {
  const s = ease(clamp01(0.5 - 0.5 * Math.cos(t * Math.PI * 2)));
  const crouch = 1 - s;
  const hipY = 200 - 44 * crouch;
  const shY = hipY - 50;
  const p = {
    head: [240, shY - 19], sh: [240, shY], hip: [238, hipY],
    k1: [252, (hipY + 266) / 2 + crouch * 18], a1: [246, 266], t1: [270, 270],
    k2: [226, (hipY + 266) / 2 + crouch * 18], a2: [234, 266], t2: [210, 270],
    e1: [220, shY + 18], h1: [206, shY - 24 + 14 * s],
    e2: [260, shY + 18], h2: [274, shY - 24 + 14 * s]
  };
  scene(ctx, () => {
    stick(ctx, p);
    arrow(ctx, 240, 190, 240, 110);
  }, '蹲到平行 → 全力向上纵跳');
}

/* 登山跑：俯卧撑姿势，双膝交替向胸口提 */
function demoMtnclimber(ctx, t) {
  const h = (t % 0.5) / 0.5;
  const a = h < .25, k1up = a ? ease(clamp01(h / .25)) : ease(clamp01((.5 - h) / .25));
  const k2up = 1 - k1up;
  scene(ctx, () => {
    const sh = [180, 236], hip = [300, 236];
    const leg = (up, kx, ax) => ({
      k: [kx, 250 - 44 * up], a: [ax, 252 - 52 * up], t: [ax + 14, 254 - 52 * up]
    });
    const l1 = leg(k1up, hip[0] + 18, hip[0] + 46);
    const l2 = leg(k2up, hip[0] - 18, hip[0] - 46);
    stick(ctx, {
      head: [156, 228], sh, hip,
      e1: [150, 240], h1: [132, 250], e2: [210, 240], h2: [226, 250],
      k1: l1.k, a1: l1.a, t1: l1.t, k2: l2.k, a2: l2.a, t2: l2.t
    });
    ctx.strokeStyle = '#33414e'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(120, 258); ctx.lineTo(400, 258); ctx.stroke();
  }, '俯卧撑姿势 · 双膝交替快速提膝');
}

function demoWarmup(ctx, t) {
  const r = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
  const p = Object.assign({}, P_RDL_UP, {
    e1: [lerp(238, 244, r), lerp(96, 30, r)], h1: [lerp(262, 226, r), lerp(70, 8, r)],
    e2: [lerp(200, 194, r), lerp(96, 30, r)], h2: [lerp(172, 210, r), lerp(70, 8, r)],
    k1: [lerp(222, 224, r), lerp(205, 198, r)], a1: [226, 266], t1: [252, 270]
  });
  scene(ctx, () => {
    stick(ctx, p);
    ctx.strokeStyle = 'rgba(255,176,140,.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(220, 86, 74, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
  }, '原地快走 → 髋绕环 → 拉伸髋屈肌 → 递增组');
}

const DEMOS = {rdl: demoRDL, dl: demoDL, deadbug: demoDeadbug, lungejump: demoLungejump, depth: demoDepth, boxsj: demoBoxsj, legbox: demoLegbox, warmup: demoWarmup, stepjump: demoStepjump, squatjump: demoSquatjump, mtnclimber: demoMtnclimber};

function drawDemoFrame(canvas, id) {
  const fn = DEMOS[id];
  if (!fn) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = 480, H = 320;
  if (canvas.width !== W * dpr) { canvas.width = W * dpr; canvas.height = H * dpr; }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  fn(ctx, (performance.now() / 1000) % 3.2 / 3.2);
}

let demoRaf = 0;
function demoTick() {
  const list = document.querySelectorAll('canvas[data-demo]');
  let active = false;
  list.forEach(c => {
    if (c.offsetParent === null) return;
    active = true;
    drawDemoFrame(c, c.dataset.demo);
  });
  demoRaf = active ? requestAnimationFrame(demoTick) : 0;
}
function ensureDemoLoop() {
  if (!demoRaf) demoRaf = requestAnimationFrame(demoTick);
}
