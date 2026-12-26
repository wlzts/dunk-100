'use strict';

/* 动作库：按《弹跳圣经》(Vertical Jump Development Bible, Kelly Baggett) 中级“均衡型”计划改编为宿舍版。
   弹性（plyometric）动作部分参考子章老师《零基础逆袭弹跳，无器械弹跳爆发力训练（完整跟练）》
   （BV1Cr4y1P7hj，29:06）的动作清单与节奏：垫步跳 / 箱式深蹲跳 / 跳深 / 深蹲跳 / 弓步跳 / 登山跑。
   video:true 表示 videos/<id>.mp4 有对应的无声示意。 */
const MOVES = {
  squat: {name:'背包深蹲', tag:'力量', video:true,
    cue:'书里的 Full Squat。负重背包抱胸前或背上，下蹲到髋低于膝盖（大腿平行或略低），起身用最快速度。每组留 1～2 次余力，动作变形就停。组间休 3 分钟。'},
  rdl: {name:'背包硬拉', tag:'力量', video:false,
    cue:'书里的罗马尼亚硬拉 (RDL)。双手提背包，膝微屈固定，髋向后推，背包贴腿下滑到膝下，背挺直不弓，臀部发力站直。大腿后侧有拉伸感，不是腰在弯。'},
  split: {name:'分腿蹲', tag:'力量', video:true,
    cue:'后脚背搭床沿或椅面，前脚踩实，身体垂直下沉到前腿大腿接近平行再站起。书里的杠铃弓步蹲 (lunge) 的宿舍版，膝盖对准第二脚趾。'},
  calf: {name:'单脚提踵', tag:'力量', video:true,
    cue:'扶墙单脚前脚掌踩台阶边缘，脚跟抬到最高停 1 秒，3 秒慢放。书里专门有一章讲小腿对弹跳的作用，别省幅度。'},
  deadbug: {name:'死虫', tag:'稳定', video:false,
    cue:'仰卧腰贴地，对侧手脚缓慢伸远再收回。书里 10 项素质第一条是“控制与稳定”，起跳力量才不会从腰上漏掉。'},
  rimjump: {name:'连续摸高跳', tag:'弹跳', video:true, file:'jump',
    cue:'书里的 High Object / Rim Jumps。墙上贴胶带，原地连续起跳，落地后马上再跳，一组 10 次尽量每次都摸到同一高度；不追求触地速度，追求连续保持高度。组间走 2 分钟。'},
  lungejump: {name:'节奏弓步跳', tag:'弹跳', video:false,
    cue:'参考子章老师跟练里的弓步跳：弓步姿势起跳，在空中换腿，落地成弓步缓冲，不僵直停顿，保持节奏连续跳。左右各做指定次数，组间 1 分钟。'},
  depth: {name:'跳深', tag:'弹跳', video:false,
    cue:'书里的 Depth Jump，全书最看重的一项。站在结实台阶/矮凳上，向前迈步自然落下，双脚同时落地、脚跟不沾地，触地瞬间用最短时间向上跳起够胶带：触地 0.5 秒以内，越接近 0.2 秒越好。跳完走回台阶再跳下一次。子章老师版本：落地轻、膝盖对准脚尖，不追求蹲得深。'},
  jsquat: {name:'背包跳蹲', tag:'弹跳', video:true, file:'squat',
    cue:'书里的 Jump Squat。抱轻背包（重量见说明）或徒手，四分之一蹲位连续节奏跳蹲，落地轻、不停顿。书里用杠铃 10%～25% 最大深蹲重量，宿舍用轻背包近似。'},
  boxsj: {name:'箱式深蹲跳', tag:'弹跳', video:false,
    cue:'参考子章老师跟练里的箱式深蹲跳：坐在椅子或箱子边缘成四分之一蹲位，上身前倾、双臂后摆，全力向上跳到最高（够头顶胶带），落地缓冲。膝盖对准第二脚趾，落地静音。'},
  legbox: {name:'单腿箱跳', tag:'弹跳', video:false,
    cue:'书里的 One-Leg Box Jumps。矮凳或台阶（略低于膝盖）靠墙放稳，单脚跳上箱子，触地瞬间轻弹下来，触地时间越短越好；熟练后连续弹上弹下，一侧做完再换另一侧。'},
  stepjump: {name:'垫步跳', tag:'弹性', video:false,
    cue:'参考子章老师跟练（爆发力训练开场动作）：小幅助跑，脚尖适度勾起，速度要快，主动挺胯，手臂快速下落后上扬，借垫步的惯性把自己向上送。落地轻、马上进入下一次，不追求跳太高，追求触地时间短。'},
  squatjump: {name:'徒手深蹲跳', tag:'弹性', video:false,
    cue:'参考子章老师跟练：徒手下蹲到大腿接近平行，起身同时全力向上纵跳，摆臂带动身体，落地屈髋屈膝缓冲、不停顿。幅度比背包跳蹲大，空手追求高度与速度；落地站不稳就降次数。'},
  mtnclimber: {name:'登山跑', tag:'弹性', video:false,
    cue:'参考子章老师跟练（一般训练段）：俯卧撑姿势，手在肩正下方，腰背一条直线，双膝交替快速向胸口提，节奏快、不塌腰。用来收尾心肺与核心，不摆胯、不踮脚乱晃。'},
  runjump: {name:'助跑摸高', tag:'技术', video:true, file:'onefoot',
    cue:'走廊量 3 步。倒数第二步大步、放低重心，最后一步短而快踏地，单脚起跳另一侧膝盖上提，同侧手向上够胶带。书里的跳跃技术章节：步点固定，每次都从同一点出发。'},
  ball: {name:'持球按压', tag:'技术', video:true,
    cue:'3 号、5 号球或枕头，对墙上的胶带做：起跳、单手把球送到标记点上方、手腕向下按。练“手过筐 + 按球”，有球场换低筐试扣。'},
  reach: {name:'站立摸高', tag:'测量', video:true,
    cue:'穿同一双鞋，侧对墙站直，脚跟贴地，单手上伸到极限，量指尖高度。第一次记下来，之后都在同一面墙量。'}
};

const EASY = ['主动恢复', '全休'];
const isEasy = day => EASY.includes(day.kind);

/* rounds：重复几组/几跳；rest：两组之间休息秒数；secs：本步是纯计时（如热身 6 分钟） */
function step(title, dose, tip, videos = [], rounds = 1, rest = 0, secs = 0) {
  return {title, dose, tip, videos, rounds, rest, secs};
}

/* 书里的热身：用当天第一项动作做递增组，拉对抗肌（髋屈肌），不做长时间慢跑 */
function warmup(min = 6) {
  return step('动态热身（含递增组）', `约 ${min} 分钟`,
    '原地快走或踏步 1 分钟 → 髋绕环、踝背屈各 10 次 → 弓步拉伸髋屈肌 30 秒/侧（书：练前静态拉对抗肌）→ 用今天第一项动作做 2～3 组递增热身组（每组 6 次以内，由轻到重，不做到累）。计时结束自动进入第一项。', ['warmup'], 1, 0, min * 60);
}

/* ---------- 白天的微练：上班只做一点力量，不跳不吵 ---------- */
function microSession(day) {
  const t = day.micro;
  const map = {
    calf: step('单脚提踵', '2 组 × 15 次/侧', '扶着工位或墙，脚跟抬到最高停 1 秒，再 3 秒慢慢放下。', ['calf'], 2, 30),
    squat: step('徒手深蹲', '2 组 × 15 次', '慢下 2 秒、起身稍快，膝盖对准脚尖。不做到腿软，别影响晚上的主课。', ['squat'], 2, 40),
    single: step('分腿蹲', '2 组 × 8 次/侧', '后脚搭椅子，前腿下沉再站起，手扶桌沿保持平衡。', ['split'], 2, 45)
  };
  const steps = map[t] ? [map[t]] : [];
  return {key: 'am', label: '工位力量微练', minutes: 5, note: '上班间隙找个角落做一项力量，5 分钟以内，不跳不吵。', steps};
}

/* ---------- 书里中级“均衡型”第一阶段 (Phase I) 的每周波浪 ---------- */
const PHASE1 = {
  rim:    [[2, 10], [3, 10], [4, 10], [2, 10]],
  lunge:  [[1, 10], [2, 10], [3, 10], [1, 10]],
  depth:  [[3, 5],  [4, 4],  [5, 4],  [2, 4]],
  js:     [[3, 12], [4, 10], [4, 8],  [2, 6]],
  rdl:    [[2, 6],  [3, 5],  [4, 4],  [3, 3]],
  sq:     [[2, 6],  [3, 5],  [4, 4],  [3, 3]]
};
/* ---------- 第二阶段 (Phase II) ---------- */
const PHASE2 = {
  legbox: [[2, 12], [3, 12], [4, 12], [2, 12]],
  boxsj:  [[3, 6],  [4, 6],  [4, 6],  [2, 6]],
  depth:  [[2, 5],  [3, 5],  [3, 5],  [2, 5]],
  js:     [[2, 12], [3, 10], [4, 8],  [2, 5]],
  rdl:    [[2, 6],  [3, 5],  [3, 4],  [2, 3]],
  sq:     [[3, 6],  [4, 5],  [2, 4],  [2, 3]],
  dl:     [[2, 6],  [3, 5],  [2, 4],  [2, 3]]
};

/* ---------- 综合 A：跳在前，力量在后（Phase I） ---------- */
function comboA(day) {
  const p = day.params;
  const warm = warmup(6);
  if (p.phase === 1) return [warm,
    step('垫步跳', `${p.step[0]} 组 × ${p.step[1]} 次`, '小幅助跑、脚尖勾起，主动挺胯、手臂快速下落后上扬，借垫步惯性向上送，落地轻、马上进入下一次。组间 1 分钟。', ['stepjump'], p.step[0], 60),
    step('连续摸高跳', `${p.rim[0]} 组 × ${p.rim[1]} 次`, `墙上贴胶带。原地连续起跳，落地后马上再跳，每组 ${p.rim[1]} 次尽量每次都摸到同一高度。不追触地速度，追连续高度。组间走 2 分钟。`, ['rimjump'], p.rim[0], 120),
    step('节奏弓步跳', `${p.lunge[0]} 组 × ${p.lunge[1]} 次/侧`, '弓步起跳，空中换腿，落地成弓步缓冲不僵直，保持节奏连续跳。左右各做完算一组，组间 1 分钟。', ['lungejump'], p.lunge[0], 60),
    step('跳深', `${p.depth[0]} 组 × ${p.depth[1]} 次`, `站在 ${p.dropH} 的结实台阶/矮凳上，一只脚向前迈出自然落下，双脚落地脚跟不沾地，触地瞬间向上跳到最高够胶带：触地 0.5 秒以内，越接近 0.2 秒越好。跳完走回台阶再跳下一次，组间 2 分钟。台面找不到 45 cm 就用 30 cm 继续。`, ['depth'], p.depth[0], 120),
    step('背包跳蹲', `${p.js[0]} 组 × ${p.js[1]} 次`, `抱轻背包（${p.jsLoad}）或徒手，四分之一蹲位连续节奏跳蹲，落地轻、不停顿。组间 2 分钟。`, ['jsquat'], p.js[0], 120),
    step('背包硬拉', `${p.rdl[0]} 组 × ${p.rdl[1]} 次`, `负重：${p.load}，${p.pct}。膝微屈固定，髋向后推、背别弓，起身夹臀。书里的罗马尼亚硬拉，组间 3 分钟。`, ['rdl'], p.rdl[0], 180),
    step('背包深蹲', `${p.sq[0]} 组 × ${p.sq[1]} 次`, `负重：${p.load}，${p.pct}。下蹲到髋低于膝，起身用最快速度，组间 3 分钟。每组留 1～2 次余力，动作变形就停。`, ['squat'], p.sq[0], 180)
  ];
  return [warm,
    step('单腿箱跳', `${p.legbox[0]} 组 × ${p.legbox[1]} 次/侧`, '矮凳或台阶（略低于膝盖）靠墙放稳。单脚跳上箱子，触地瞬间轻弹下来，触地时间越短越好；先跳上站稳再下来，熟练后连续弹上弹下。一侧做完再换另一侧，组间 1 分钟。', ['legbox'], p.legbox[0], 60),
    step('箱式深蹲跳', `${p.boxsj[0]} 组 × ${p.boxsj[1]} 次`, '坐在椅子或箱子边缘成四分之一蹲位，上身略前倾、双臂后摆，全力向上跳到最高够头顶胶带，落地缓冲。组间 2 分钟。', ['boxsj'], p.boxsj[0], 120),
    step('跳深', `${p.depth[0]} 组 × ${p.depth[1]} 次`, `站在 ${p.dropH} 的结实台阶/矮凳上，向前迈下，双脚落地脚跟不沾地，触地瞬间向上跳到最高，触地 0.2～0.5 秒。跳完走回台阶，组间 2 分钟。`, ['depth'], p.depth[0], 120),
    step('背包跳蹲', `${p.js[0]} 组 × ${p.js[1]} 次`, `抱轻背包（${p.jsLoad}）或徒手，四分之一蹲位节奏跳蹲，组间 2 分钟。`, ['jsquat'], p.js[0], 120),
    step('背包硬拉', `${p.rdl[0]} 组 × ${p.rdl[1]} 次`, `负重：${p.load}，${p.pct}。罗马尼亚硬拉，髋向后推、背别弓，组间 3 分钟。`, ['rdl'], p.rdl[0], 180),
    step('背包深蹲', `${p.sq[0]} 组 × ${p.sq[1]} 次`, `负重：${p.load}，${p.pct}。下蹲到髋低于膝，起身最快，组间 3 分钟。`, ['squat'], p.sq[0], 180)
  ];
}

/* ---------- 综合 B：力量在前，跳在后（书里把 A 的顺序倒过来） ---------- */
function comboB(day) {
  const p = day.params;
  const warm = warmup(6);
  if (p.phase === 1) return [warm,
    step('背包深蹲', `${p.sq[0]} 组 × ${p.sq[1]} 次`, `负重：${p.load}，${p.pct}。下蹲到髋低于膝，起身用最快速度，组间 3 分钟。每组留 1～2 次余力。`, ['squat'], p.sq[0], 180),
    step('背包硬拉', `${p.rdl[0]} 组 × ${p.rdl[1]} 次`, `负重：${p.load}，${p.pct}。膝微屈固定，髋向后推、背别弓，起身夹臀，组间 3 分钟。`, ['rdl'], p.rdl[0], 180),
    step('背包跳蹲', `${p.js[0]} 组 × ${p.js[1]} 次`, `抱轻背包（${p.jsLoad}）或徒手，四分之一蹲位连续节奏跳蹲，组间 2 分钟。`, ['jsquat'], p.js[0], 120),
    step('跳深', `${p.depth[0]} 组 × ${p.depth[1]} 次`, `站在 ${p.dropH} 的台阶/矮凳上迈步落下，双脚落地脚跟不沾地，触地瞬间向上跳到最高够胶带：触地 0.5 秒内越短越好。组间 2 分钟。`, ['depth'], p.depth[0], 120),
    step('节奏弓步跳', `${p.lunge[0]} 组 × ${p.lunge[1]} 次/侧`, '弓步起跳空中换腿，落地缓冲保持节奏。组间 1 分钟。', ['lungejump'], p.lunge[0], 60),
    step('徒手深蹲跳', `${p.sqj[0]} 组 × ${p.sqj[1]} 次`, '徒手蹲到大腿接近平行，起身全力纵跳、摆臂带动，落地缓冲不停顿。空手追求高度与速度，组间 1 分钟。', ['squatjump'], p.sqj[0], 60),
    step('连续摸高跳', `${p.rim[0]} 组 × ${p.rim[1]} 次`, `原地连续起跳摸墙上的胶带，每次落地马上再跳，保持高度。组间走 2 分钟。`, ['rimjump'], p.rim[0], 120)
  ];
  return [warm,
    step('背包深蹲', `${p.sq[0]} 组 × ${p.sq[1]} 次`, `负重：${p.load}，${p.pct}。下蹲到髋低于膝，起身最快，组间 3 分钟。`, ['squat'], p.sq[0], 180),
    step('背包硬拉（常规硬拉）', `${p.dl[0]} 组 × ${p.dl[1]} 次`, `负重：${p.load}，${p.pct}。书里 B 课换常规硬拉：膝盖比罗马尼亚硬拉屈得多一点，从地面把背包提起来，背挺直，站直夹臀。组间 3 分钟。`, ['dl'], p.dl[0], 180),
    step('背包跳蹲', `${p.js[0]} 组 × ${p.js[1]} 次`, `抱轻背包（${p.jsLoad}）或徒手，节奏跳蹲，组间 2 分钟。`, ['jsquat'], p.js[0], 120),
    step('跳深', `${p.depth[0]} 组 × ${p.depth[1]} 次`, `站在 ${p.dropH} 的台阶/矮凳上迈步落下，双脚落地脚跟不沾地，触地瞬间向上跳到最高。组间 2 分钟。`, ['depth'], p.depth[0], 120),
    step('箱式深蹲跳', `${p.boxsj[0]} 组 × ${p.boxsj[1]} 次`, '坐在椅子/箱子边缘，全力向上跳到最高，落地缓冲。组间 2 分钟。', ['boxsj'], p.boxsj[0], 120),
    step('单腿箱跳', `${p.legbox[0]} 组 × ${p.legbox[1]} 次/侧`, '单脚跳上矮凳，触地瞬间轻弹下来，触地时间越短越好，一侧做完换另一侧。组间 1 分钟。', ['legbox'], p.legbox[0], 60),
    step('登山跑', `${p.mc[0]} 组 × ${p.mc[1]} 秒`, '俯卧撑姿势，腰背一条直线，双膝交替快速向胸口提，节奏快、不塌腰不摆胯。收尾心肺与核心，组间 45 秒。', ['mtnclimber'], p.mc[0], 45)
  ];
}

function skill(day) {
  return [
    warmup(6),
    step('持球按压', '5 次', '对墙把球送到胶带上方再向下按，轻量找手感。', ['ball'], 5, 90),
    step('助跑摸高', '3 次 × 1', '3 步步点固定，七成力，不要追高度。', ['runjump'], 3, 120),
    step('垫步跳', '2 组 × 8 次', '小幅垫步向上送，落地轻、触地时间短，找弹性节奏。', ['stepjump'], 2, 60),
    step('连续摸高跳', '1 组 × 6 次', '原地轻跳找连续起跳的节奏，落地静音。', ['rimjump'], 1, 90),
    step('死虫', '2 组 × 10 次/侧', '腰贴地、慢慢伸远再收回——起跳时核心不把力量漏掉。', ['deadbug'], 2, 45)
  ];
}

function test(day, challenge = false) {
  const steps = [
    warmup(8),
    step('站立摸高', '2 次取高', '同一面墙、同一双鞋、同一只手。记下来，这是所有数字的基准。', ['reach'], 2, 30),
    step('摸高跳（原地）', '3 次 × 1', '不助跑，摆臂全力，记录最好值。组间 90 秒。', ['rimjump'], 3, 90),
    step('助跑摸高', '3 次 × 1', '组间 2 分半，记录最好值和落地稳定性，选出你更高的那种跳法。', ['runjump'], 3, 150)
  ];
  if (challenge) {
    steps.push(step('2.90 m 试扣', '2～3 次', '用低一点的筐把“过筐—按球”做顺。没有球场就用墙面标记 + 持球按压代替。', ['ball'], 3, 120));
    steps.push(step('3.05 m 试扣', '3～5 次', '3 号或 5 号球，先求过筐再求扣进。组间 2 分钟。', ['ball'], 5, 120));
  } else if (day.day >= 54) {
    steps.push(step('持球按压（可选）', '至多 3 次', '腿还轻快再做，否则直接跳过。', ['ball'], 3, 90));
  }
  return steps;
}

function active(day) {
  return [
    step('步行恢复', '20 分钟', '能正常说话的强度，不要跑。书里建议体脂偏高时用 60% 最大心率（约 220 减年龄再乘 0.6）的低强度有氧 20～30 分钟，避免练出耐力化适应。', [], 1, 0, 1200),
    step('踝髋活动度', '8 分钟', '踝背屈靠墙 10 次/侧，髋屈肌拉伸 30 秒/侧，胸椎旋转 8 次/侧，各做 2 轮。', [], 1, 0, 480),
    step('提踵等长', '2 组 × 30 秒', '踮到最高点停住，练跟腱耐受。', ['calf'], 2, 45, 30)
  ];
}

function restDay(day) {
  return [
    step('全休', '不安排训练', '只保留日常走路。睡够 7.5 小时，蛋白质按 1.6 g/kg 吃够。书里说中枢神经恢复比肌肉慢约 5 倍，休息也是训练。'),
    step('自检', '1 分钟', '按压跟腱、膝盖下方、胫骨：有刺痛就把下一次课的跳深和连续摸高改成主动恢复。')
  ];
}

function mainSession(day) {
  const map = {comboA, comboB, skill, active, restDay};
  let steps;
  if (day.plan === 'test' || day.plan === 'assess') steps = test(day);
  else if (day.plan === 'challenge') steps = test(day, true);
  else steps = (map[day.plan] || restDay)(day);
  return {
    key: 'pm',
    label: day.plan === 'rest' ? '今日安排' : '晚间主课',
    minutes: day.duration,
    note: day.milestone || '',
    steps
  };
}

function sessionsFor(day) {
  const list = [];
  if (day.micro) list.push(microSession(day));
  list.push(mainSession(day));
  return list;
}

function stage(day) {
  const b = PLAN_META.blocks.find(x => day >= x.from && day <= x.to) || PLAN_META.blocks[0];
  return `第 ${b.id} 周期 · ${b.name}`;
}

function weekLoad(week) {
  return DAYS.filter(d => d.week === week).reduce((sum, d) => sum + d.contacts, 0);
}

/* ---------- 由骨架生成 100 天 ---------- */
const TITLES = {
  comboA: ['综合A', '均衡型 · 跳在前，力量在后'],
  comboB: ['综合B', '均衡型 · 力量在前，跳在后'],
  skill: ['持球', '持球与助跑'],
  active: ['恢复', '主动恢复'],
  rest: ['全休', '全休'],
  assess: ['基线', '基线测试'],
  test: ['复测', '摸高复测'],
  challenge: ['挑战', '百日挑战']
};

const DURATION = {
  comboA: '50～60', comboB: '50～55', skill: '30～35', active: '30', rest: '—',
  assess: '30～35', test: '30～35', challenge: '35～45'
};

const RPE = {
  comboA: '8～9', comboB: '8～9', skill: '7', active: '3', rest: '—',
  assess: '7', test: '8', challenge: '9'
};

const PLACE = {
  comboA: '宿舍 · 墙边胶带 + 台阶/矮凳 + 一张床位空地',
  comboB: '宿舍 · 墙边胶带 + 台阶/矮凳 + 一张床位空地',
  skill: '宿舍 · 对墙 + 走廊',
  active: '楼下或操场',
  rest: '—',
  assess: '宿舍 · 固定一面墙',
  test: '同一面墙、同一双鞋',
  challenge: '球场（3.05 m 标准筐），或用低筐代替'
};

const MICRO = {
  comboA: 'calf', active: 'squat', comboB: 'single', rest: null,
  skill: null, assess: null, test: null, challenge: null
};

const MILESTONE = {
  29: '第一道门：弹跳 +5 cm（摸高约 2.95 m）。到了扣篮节奏，没到就按“差距补救”加重背包、睡够。',
  57: '第二道门：弹跳 +10 cm（摸高约 3.00 m）。没到就把背包加 2 kg、睡眠补到 7.5 小时。',
  85: '第三道门：弹跳 +16 cm（摸高约 3.06 m，摸到筐）。到了就去球场试低筐扣。',
  100: '终点线：先摸到 3.05 m，再按 2.90 m → 3.05 m 的顺序试扣。'
};

/* 负重：按周期和组内第几周（1→4）递增，第 4 周次数减、重量不降 */
const LOADS = {
  1: ['10～14 kg', '14～18 kg', '18～22 kg', '20～24 kg'],
  2: ['22～26 kg', '24～28 kg', '26～30 kg', '28～30 kg'],
  3: ['24～28 kg', '26～30 kg', '28～30 kg（塞满）', '28～30 kg'],
  4: ['24～28 kg', '22～26 kg', '20～24 kg', '20～24 kg']
};
const PCTS = {
  1: ['RPE 7（留 2～3 次）', 'RPE 7～8', 'RPE 8（留 1～2 次）', 'RPE 8 · 次数少、重量不降'],
  2: ['RPE 8（留 1～2 次）', 'RPE 8', 'RPE 8～9', 'RPE 8～9 · 峰值重量、次数少']
};
/* 跳蹲的轻负重：书里是杠铃 10%～30% 最大深蹲重量，宿舍用轻背包近似 */
const JSLOADS = {
  1: ['徒手', '3～5 kg', '5～8 kg', '8～10 kg'],
  2: ['5～8 kg', '6～8 kg', '8～10 kg', '10～12 kg']
};

function planFocus(plan, p) {
  if (plan === 'comboA' || plan === 'comboB') {
    const front = p.phase === 1
      ? `垫步跳 ${p.step[0]}×${p.step[1]} · 连续摸高 ${p.rim[0]}×${p.rim[1]} · 节奏弓步跳 ${p.lunge[0]}×${p.lunge[1]}/侧 · 跳深 ${p.depth[0]}×${p.depth[1]}（${p.dropH}）`
      : `单腿箱跳 ${p.legbox[0]}×${p.legbox[1]}/侧 · 箱式深蹲跳 ${p.boxsj[0]}×${p.boxsj[1]} · 跳深 ${p.depth[0]}×${p.depth[1]}（${p.dropH}）`;
    const back = `跳蹲 ${p.js[0]}×${p.js[1]} · 硬拉 ${p.rdl[0]}×${p.rdl[1]} · 深蹲 ${p.sq[0]}×${p.sq[1]}（${p.load}）`;
    return plan === 'comboA' ? `${front} · ${back}` : `深蹲 ${p.sq[0]}×${p.sq[1]} · 硬拉 · 跳蹲 ${p.js[0]}×${p.js[1]} · 跳深 ${p.depth[0]}×${p.depth[1]} · 摸高/弓步跳/单腿箱跳`;
  }
  switch (plan) {
    case 'skill': return '持球按压 5 次 · 助跑摸高 3 次 · 垫步跳 2×8 · 连续摸高 1×6 · 死虫';
    case 'active': return '步行 20 分钟 · 踝髋活动度 8 分钟 · 提踵等长 2×30 秒';
    case 'rest': return '全休 · 走路即可 · 睡够 7.5 小时';
    case 'assess': case 'test': return '站立摸高 · 原地摸高跳 3 次 · 助跑摸高 3 次';
    case 'challenge': return '站立摸高 · 原地摸高 2 次 · 2.90 m 试扣 · 3.05 m 试扣 3～5 次';
  }
  return '';
}

function planCue(plan, day) {
  const p = day.params;
  if (plan === 'comboA' || plan === 'comboB') {
    const wu = `① 动态热身 6 分钟（含髋屈肌拉伸 + 第一项动作 2～3 组递增热身组，每组 ≤6 次）。`;
    if (p.phase === 1) {
      return wu + `② 垫步跳 ${p.step[0]}×${p.step[1]}：小幅助跑、脚尖勾起、主动挺胯、手臂快速下落后上扬，落地轻，组间 1 分钟。③ 连续摸高跳 ${p.rim[0]}×${p.rim[1]}，连续跳、落地马上再起，组间 2 分钟。④ 节奏弓步跳 ${p.lunge[0]}×${p.lunge[1]}/侧，组间 1 分钟。` +
        `⑤ 跳深 ${p.depth[0]}×${p.depth[1]}（${p.dropH}）：落地脚跟不沾地，触地 0.2～0.5 秒内向上跳，组间 2 分钟。⑥ 背包跳蹲 ${p.js[0]}×${p.js[1]}（${p.jsLoad}），组间 2 分钟。` +
        `⑦ 背包硬拉 ${p.rdl[0]}×${p.rdl[1]}（${p.load}，${p.pct}），组间 3 分钟。⑧ 背包深蹲 ${p.sq[0]}×${p.sq[1]}（${p.load}，${p.pct}），组间 3 分钟。` +
        (plan === 'comboB' ? '（B 课把深蹲/硬拉放前面，跳类放后面，顺序见动作清单。）' : '（A 课跳在前、力量在后；下一次 B 课顺序反过来。）');
    }
    return wu + `② 单腿箱跳 ${p.legbox[0]}×${p.legbox[1]}/侧，组间 1 分钟。③ 箱式深蹲跳 ${p.boxsj[0]}×${p.boxsj[1]}，组间 2 分钟。④ 跳深 ${p.depth[0]}×${p.depth[1]}（${p.dropH}），触地 0.2～0.5 秒，组间 2 分钟。` +
      `⑤ 背包跳蹲 ${p.js[0]}×${p.js[1]}（${p.jsLoad}），组间 2 分钟。⑥ 硬拉 ${p.rdl[0]}×${p.rdl[1]}（${p.load}，${p.pct}），组间 3 分钟。⑦ 背包深蹲 ${p.sq[0]}×${p.sq[1]}（${p.load}，${p.pct}），组间 3 分钟。` +
      (plan === 'comboB' ? '（B 课：深蹲 → 常规硬拉 → 跳蹲 → 跳深 → 箱式深蹲跳 → 单腿箱跳 → 登山跑。）' : '（A 课跳在前、力量在后。）');
  }
  switch (plan) {
    case 'skill':
      return '轻量找感觉：动态热身 6 分钟 → 持球按压 5 次 → 助跑摸高 3 次（七成力）→ 垫步跳 2×8 → 连续摸高跳 1×6 → 死虫 2×10/侧。';
    case 'active':
      return '① 步行 20 分钟，强度以能正常说话为准（约 60% 最大心率）。② 踝背屈靠墙 10 次/侧、髋屈肌拉伸 30 秒/侧、胸椎旋转 8 次/侧，各 2 轮。③ 提踵等长 2 组 × 30 秒。④ 睡够 7.5 小时，蛋白质 1.6 g/kg。';
    case 'rest':
      return '全休，只保留日常走路。睡够 7.5 小时，蛋白质 1.6 g/kg。如果跟腱、膝盖或胫骨有痛点，把下一次课改成主动恢复。书里：中枢神经恢复比肌肉慢约 5 倍，休息日别加练。';
    case 'assess': case 'test':
      return '同场地、同鞋、同一面墙、同一只手。① 热身 8 分钟。② 站立摸高 2 次取高。③ 原地摸高跳 3 次，组间 90 秒。④ 助跑摸高 3 次，组间 2 分半。⑤ 把三个最好成绩填进打卡。';
    case 'challenge':
      return '① 完整热身 8 分钟 + 2 次七成力试跳。② 空手摸高 2 次确认状态。③ 选筐高：先 2.90 m，再 3.05 m。④ 3 号或 5 号球试扣 3～5 次，组间 2 分钟，先求过筐再求扣进。⑤ 状态好再试 7 号球 1～2 次。记录筐高、球号、成功次数，拍下最好的一条视频。';
  }
  return '';
}

const WEEKDAY_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const ISO = d => d.toISOString().slice(0, 10);
const copyPairs = arr => arr.map(x => [...x]);

function buildDays() {
  const base = Date.UTC(2026, 11, 15);
  const out = [];
  for (let i = 0; i < 100; i++) {
    const n = i + 1;
    const date = new Date(base + i * 86400000);
    const week = Math.floor(i / 7) + 1;
    const block = n <= 28 ? 1 : n <= 56 ? 2 : n <= 84 ? 3 : 4;
    const phase = (block === 1 || block === 3) ? 1 : 2;
    const w = ((week - 1) % 4) + 1;
    const deload = w === 4 && block !== 4;
    const taper = n >= 92 && n <= 99;
    const plan = PLAN_META.overrides[n] || PLAN_META.week[(date.getUTCDay() + 6) % 7];

    const src = phase === 1 ? PHASE1 : PHASE2;
    const p = {phase, w, dropH: block === 1 ? '30 cm' : '45 cm', load: LOADS[block][w - 1], pct: PCTS[phase][w - 1], jsLoad: JSLOADS[phase][w - 1]};
    for (const k of Object.keys(src)) p[k] = copyPairs(src[k])[w - 1];
    p.step = [2, 8];
    p.sqj = [2, 10];
    p.mc = [2, 20];
    if (taper) for (const k of ['rim', 'lunge', 'depth', 'js', 'rdl', 'sq', 'legbox', 'boxsj', 'dl', 'step', 'sqj', 'mc']) {
      if (p[k]) p[k] = [Math.max(1, Math.ceil(p[k][0] / 2)), p[k][1]];
    }

    /* 跳跃接触：每个落地算一次（含垫步跳、连续摸高、弓步跳、单腿箱跳、箱式深蹲跳、跳深、跳蹲、徒手深蹲跳；登山跑按秒数计） */
    let contacts = 0;
    if (plan === 'comboA' || plan === 'comboB') {
      contacts = phase === 1
        ? p.step[0] * p.step[1] + p.rim[0] * p.rim[1] + p.lunge[0] * p.lunge[1] * 2 + p.depth[0] * p.depth[1] + p.js[0] * p.js[1] + p.sqj[0] * p.sqj[1]
        : p.legbox[0] * p.legbox[1] * 2 + p.boxsj[0] * p.boxsj[1] + p.depth[0] * p.depth[1] + p.js[0] * p.js[1] + p.mc[0] * p.mc[1];
    }
    else if (plan === 'skill') contacts = 8 + 6 + 3 + 6;
    else if (['assess', 'test'].includes(plan)) contacts = 6;
    else if (plan === 'challenge') contacts = 14;

    const day = {
      day: n, date: ISO(date), weekday: WEEKDAY_CN[date.getUTCDay()], week, block,
      kind: TITLES[plan][0], title: TITLES[plan][1], plan,
      duration: DURATION[plan], place: PLACE[plan], rpe: RPE[plan], contacts,
      deload, taper, micro: MICRO[plan], focus: '', cue: '', params: p
    };
    day.focus = planFocus(plan, p);
    day.cue = planCue(plan, day);
    if (MILESTONE[n]) day.milestone = MILESTONE[n];
    out.push(day);
  }
  return out;
}

const DAYS = buildDays();
