'use strict';

/* 动作库：10 个训练动作 + 1 个测量。全部在宿舍一张床位空地 + 走廊完成。
   video:true 表示 videos/<id>.mp4 有对应的无声示意。 */
const MOVES = {
  squat: {name:'背包深蹲', tag:'力量', video:true,
    cue:'双脚约肩宽，脚掌三点踩稳。背包抱在胸前或背上，下蹲 2～3 秒到大腿接近平行，再快速站直。起身要快——这是跳的“刹车 + 弹射”。'},
  rdl: {name:'背包硬拉', tag:'力量', video:false,
    cue:'双手提背包，膝盖微屈固定，髋部向后推，背包贴腿下滑到膝盖下方，背挺直不弓，再用臀部发力站直。感受大腿后侧被拉长，不是腰在弯。'},
  split: {name:'分腿蹲', tag:'力量', video:true,
    cue:'后脚背搭在床沿或椅面上，前脚踩实。身体垂直下沉到前腿大腿接近平行，前腿发力站起。膝盖对准第二脚趾，别内扣。这是单腿起跳和落地的主力动作。'},
  calf: {name:'单脚提踵', tag:'支撑', video:true,
    cue:'一只手扶墙，单脚前脚掌踩在书或台阶边缘，脚跟抬到最高停 1 秒，再用 3 秒慢慢落下。踝关节是弹跳的第一根弹簧，幅度别偷。'},
  deadbug: {name:'死虫', tag:'支撑', video:false,
    cue:'仰卧，腰贴地不留缝，对侧手脚缓慢伸远再收回。呼吸别憋。核心稳，起跳时力量才不会在腰上漏掉。'},
  pogo: {name:'踮脚弹跳', tag:'弹跳', video:false,
    cue:'膝盖几乎不弯，只靠脚踝像弹簧一样连续快速弹起，落地要静音。铺一条毛巾或瑜伽垫，前脚掌落地；晚上十点后改做提踵。'},
  drop: {name:'落地弹起', tag:'弹跳', video:false,
    cue:'站在一个结实的台阶或矮凳上（周期说明里写着高度：20 → 25 → 30 cm），一只脚向前迈出自然落下，双脚同时落地，触地瞬间像弹簧一样向上弹起。落地要轻，膝盖对准脚尖；如果落地后停住不动，先练“落下站稳”再练“落下就弹”。'},
  jump: {name:'摸高跳', tag:'弹跳', video:true,
    cue:'墙上贴一条胶带当目标。原地或两步助跑，双臂后摆再向上摆，单手上够，全力跳。落地脚掌先着地、屈膝缓冲、静音站稳 3 秒。这是全计划的主项。'},
  runjump: {name:'助跑摸高', tag:'弹跳', video:true, file:'onefoot',
    cue:'走廊或墙边量出 3 步距离。倒数第二步要大步、放低重心，最后一步短而快地踏地，用惯用脚起跳，另一侧膝盖上提，同一只手向上够。步点固定，每次都从同一个点出发。'},
  ball: {name:'持球按压', tag:'技术', video:true,
    cue:'拿 3 号、5 号球或一个枕头，对着墙上的胶带做：起跳、单手把球向上送到标记点上方、手腕向下按。没有筐也能练“手过筐 + 按球”这一下。有球场时换成低筐试扣。'},
  reach: {name:'站立摸高', tag:'测量', video:true,
    cue:'穿同一双鞋，侧对墙站直，脚跟贴地，一只手尽量上伸，让别人量指尖高度。第一次测完记下来，之后每次都在这面墙量，才有可比性。'}
};

const EASY = ['主动恢复', '全休'];
const isEasy = day => EASY.includes(day.kind);

/* rounds：重复几组/几跳；rest：两组之间休息秒数；secs：本步是纯计时（如热身 6 分钟） */
function step(title, dose, tip, videos = [], rounds = 1, rest = 0, secs = 0) {
  return {title, dose, tip, videos, rounds, rest, secs};
}

function warmup(min = 6, extra = '') {
  return step('动态热身', `约 ${min} 分钟`,
    '原地踏步或快走 2 分钟 → 髋绕环、踝背屈各 10 次 → 徒手深蹲 10 次 → 提踵 15 次。' + extra +
    ' 全程不跳不砸地，别惊动室友。计时结束会自动进入下一个动作。', [], 1, 0, min * 60);
}

/* ---------- 白天的微练（只用已有动作，不新增学习成本） ---------- */
function microSession(day) {
  const steps = {
    ankle: [
      step('单脚提踵', '2 组 × 15 次/侧', '扶着工位或墙，抬到最高再慢慢放下。', ['calf'], 2, 30),
      step('踮脚弹跳', '2 组 × 15 次', '前脚掌轻弹，落地无声；办公室就只做提踵，别跳。', [], 2, 30)
    ],
    hip: [
      step('分腿蹲', '2 组 × 6 次/侧', '后脚搭椅子，前腿下沉再站起，手扶桌沿保持平衡。', ['split'], 2, 45),
      step('背包硬拉', '10 次', '徒手做髖铰链：髖向后推，背挺直，感受大腿后侧。')
    ],
    core: [
      step('死虫', '2 组 × 8 次/侧', '腰贴地，对侧手脚缓慢伸展。', [], 2, 30),
      step('背包深蹲', '15 次', '不加负重，蹲到大腿接近平行，起身快一点。', ['squat'])
    ]
  }[day.micro] || [];
  return {key: 'am', label: '工位微练', minutes: 5, note: '白天任意时间，找个没人的角落做完即可（2 个动作，5 分钟）。', steps};
}

/* ---------- 周一：力量 A · 重腿日（深蹲主项） ---------- */
function strengthA(day) {
  const p = day.params;
  return [
    warmup(6),
    step('背包深蹲', `${p.sq[0]} 组 × ${p.sq[1]} 次`, `负重：${p.load}，${p.pct}。组间 3 分钟，坐下来歇够再加下一组。下蹲 2～3 秒、起身要快；最后一组最后 1 次还能保持速度才算合格。`, ['squat'], p.sq[0], 180),
    step('背包硬拉', `${p.rdl[0]} 组 × ${p.rdl[1]} 次`, '负重同上。膝微屈固定，髖向后推，背别弓，站直时夹臀。组间 2～3 分钟。', [], p.rdl[0], 150),
    step('分腿蹲', `${p.split[0]} 组 × ${p.split[1]} 次/侧`, '后脚搭床沿或椅面，前腿发力站起，左右都做完算一组。组间 90 秒。', ['split'], p.split[0], 90),
    step('单脚提踵', `${p.calf[0]} 组 × ${p.calf[1]} 次/侧`, '3 秒下放，抬到最高停 1 秒。这是弹跳的发动机，别省幅度。', ['calf'], p.calf[0], 60),
    step('死虫', `${p.db[0]} 组 × ${p.db[1]} 次/侧`, '腰始终贴地，动作慢。做完拉伸股四头、髖屈肌、小腿各 30 秒。', [], p.db[0], 45)
  ];
}

/* ---------- 周四：力量 B · 单腿日（分腿蹲主项） ---------- */
function strengthB(day) {
  const p = day.params;
  return [
    warmup(6),
    step('分腿蹲', `${p.bss[0]} 组 × ${p.bss[1]} 次/侧`, `后脚搭床沿，负重：${p.load}，${p.pct}。前腿发力站起，膝盖对准脚尖。左右都做完算一组，组间 2 分钟。`, ['split'], p.bss[0], 120),
    step('背包硬拉', `${p.rdl[0]} 组 × ${p.rdl[1]} 次`, '负重同上，髖向后推、背别弓，起身夹臀。组间 2～3 分钟。', [], p.rdl[0], 150),
    step('背包深蹲（速度型）', `${p.acc[0]} 组 × ${p.acc[1]} 次`, `用 ${p.load} 的六成左右重量：下蹲 2 秒，起身用最快的速度，像要把背包甩出去。这是给周六复合组练的“起爆”。组间 2 分钟。`, ['squat'], p.acc[0], 120),
    step('单脚提踵', `${p.calf[0]} 组 × ${p.calf[1]} 次/侧`, '只做小腿，下放 3 秒。跟腱有酸胀就减一组。', ['calf'], p.calf[0], 60),
    step('死虫', `${p.db[0]} 组 × ${p.db[1]} 次/侧`, '呼吸别憋。做完拉伸臀部、大腿后侧各 30 秒。', [], p.db[0], 45)
  ];
}

/* ---------- 周二：弹性与最大摸高 ---------- */
function power(day) {
  const p = day.params;
  return [
    warmup(6, '热身末尾再做 2 组各 15 次踮脚弹跳，把踝关节叫醒。'),
    step('踮脚弹跳', `${p.pogo[0]} 组 × ${p.pogo[1]} 次`, '垫毛巾或瑜伽垫，膝盖几乎不弯，脚踝快速弹，落地静音。这一项练“触地时间”，连续做完一组再歇。', [], p.pogo[0], 60),
    step('摸高跳', `${p.jump[0]} 组 × ${p.jump[1]} 次`, '每次全力够最高的胶带，组间 2 分半，别急着跳下一组。高度掉了、落地晃或声音大，立刻结束跳跃部分。', ['jump'], p.jump[0], 150),
    step('落地弹起', `${p.drop[0]} 组 × ${p.drop[1]} 次`, `台阶/矮凳高度：${p.dropH}。迈下、双脚落地、触地瞬间向上弹起；先保证每个落地都静音、膝盖不内扣。组间 2 分钟。`, [], p.drop[0], 120),
    step('单脚提踵', '2 组 × 12 次/侧', '跳完做，用慢速把小腿和跟腱收尾，不是练强度。', ['calf'], 2, 45),
    step('死虫', '2 组 × 10 次/侧', '核心稳定收尾。做完小腿、股四头各拉伸 30 秒。', [], 2, 45)
  ];
}

/* ---------- 周五：助跑起跳 · 全速少次 ---------- */
function speed(day) {
  const p = day.params;
  return [
    step('动态热身', '约 8 分钟',
      '原地踏步 2 分钟 → 踝髖活动 → 徒手深蹲 10 次 → 2 次七成力摸高跳，把神经叫醒。计时结束自动进入下一动作。', ['jump'], 1, 0, 480),
    step('助跑摸高', `${p.approach[0]} 次 × ${p.approach[1]}`, '走廊里 3 步助跑：大步（倒数第二步放低重心）— 短快踏地 — 全力向上够胶带。每跳之间歇 2 分半，步点固定。', ['runjump'], p.approach[0], 150),
    step('摸高跳（原地）', '3 次 × 1', '不助跑，摆臂全力向上够同一条胶带，组间 2 分半。和助跑比，哪个高就把哪个当主练跳法。', ['jump'], 3, 150),
    step('持球按压', `${p.ball} 次`, '对墙把球送到胶带上方再向下按，练“手过筐 + 按球”。组间 90 秒。有球场就换成低筐试扣。', ['ball'], p.ball, 90),
    step('记录', '1 分钟', '把今天最高的指尖高度记进打卡，和上周同一天比。', [], 1, 0, 60)
  ];
}

/* ---------- 周六：复合组 · 重蹲 + 立刻起跳 ---------- */
function contrast(day) {
  const p = day.params, c = p.con;
  return [
    warmup(6),
    step('复合组：深蹲 → 摸高跳', `${c[0]} 轮：深蹲 ${c[1]} 次 + 立刻摸高跳 ${c[2]} 次`,
      `先用 ${p.load} 做 ${c[1]} 次背包深蹲（起身要快），放下背包不休息，立刻到墙边做 ${c[2]} 次全力摸高跳。这一“重 + 快”的对比是练起跳功率最有效的一招。一轮结束歇 3 分钟再做下一轮。`, ['squat', 'jump'], c[0], 180),
    step('踮脚弹跳', '2 组 × 20 次', '脚踝快速弹，落地静音，组间 45 秒。', [], 2, 45),
    step('单脚提踵', '2 组 × 12 次/侧', '慢速收尾，3 秒下放。', ['calf'], 2, 45),
    step('死虫', '2 组 × 10 次/侧', '核心收尾。', [], 2, 45)
  ];
}

function skill(day) {
  return [
    warmup(6),
    step('持球按压', '5 次', '对墙把球送到胶带上方再向下按，轻量找手感。', ['ball'], 5, 90),
    step('助跑摸高', '3 次 × 1', '步点固定，七成力，不要追高度。', ['runjump'], 3, 120),
    step('摸高跳', '2 组 × 2 次', '轻松找节奏，落地静音。', ['jump'], 2, 90),
    step('死虫', '2 组 × 10 次/侧', '收尾。', [], 2, 45)
  ];
}

function test(day, challenge = false) {
  const steps = [
    warmup(8),
    step('站立摸高', '2 次取高', '同一面墙、同一双鞋、同一只手。记下来，这是所有数字的基准。', ['reach'], 2, 30),
    step('摸高跳（原地）', '3 次 × 1', '不助跑，摆臂全力，记录最好值。组间 90 秒。', ['jump'], 3, 90),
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
    step('步行恢复', '20 分钟', '能正常说话的强度，不要跑。楼下绕圈或操场都行，可以边听歌边倒计时。', [], 1, 0, 1200),
    step('踝髖活动度', '8 分钟', '踝背屈靠墙 10 次/侧，髖屈肌拉伸 30 秒/侧，胸椎旋转 8 次/侧，各做 2 轮。', [], 1, 0, 480),
    step('提踵等长', '2 组 × 30 秒', '踮到最高点停住，练跟腱耐受。', ['calf'], 2, 45, 30)
  ];
}

function restDay(day) {
  return [
    step('全休', '不安排训练', '只保留日常走路。睡够 7.5 小时，蛋白质按 1.6 g/kg 吃够。'),
    step('自检', '1 分钟', '按压跟腱、膝盖下方、胫骨：有刺痛就把明天的跳跃改成主动恢复。')
  ];
}

function mainSession(day) {
  const map = {strengthA, strengthB, power, speed, contrast, skill, active, restDay};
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
  strengthA: ['力量A', '重腿日 · 背包深蹲主项'],
  strengthB: ['力量B', '单腿日 · 分腿蹲主项'],
  power: ['弹跳', '弹性与最大摸高'],
  speed: ['助跑', '助跑起跳 · 全速少次'],
  contrast: ['复合', '重蹲 + 立刻起跳'],
  skill: ['持球', '持球与低筐'],
  active: ['恢复', '主动恢复'],
  rest: ['全休', '全休'],
  assess: ['基线', '基线测试'],
  test: ['复测', '摸高复测'],
  challenge: ['挑战', '百日挑战']
};

const DURATION = {
  strengthA: '55～60', strengthB: '45～50', power: '45～50', speed: '35～40',
  contrast: '50～55', skill: '30～35', active: '30', rest: '—', assess: '30～35', test: '30～35', challenge: '35～45'
};

const RPE = {
  strengthA: '8', strengthB: '8', power: '9', speed: '9', contrast: '9', skill: '7',
  active: '3', rest: '—', assess: '7', test: '8', challenge: '9'
};

const PLACE = {
  strengthA: '宿舍 · 一张床位的空地',
  strengthB: '宿舍 · 床沿或椅子',
  power: '宿舍 · 垫毛巾 + 一个台阶或矮凳',
  speed: '走廊或墙边 · 贴一条胶带',
  contrast: '宿舍 · 床沿/椅子 + 墙上的胶带',
  skill: '宿舍 · 对墙 + 走廊',
  active: '楼下或操场',
  rest: '—',
  assess: '宿舍 · 固定一面墙',
  test: '同一面墙、同一双鞋',
  challenge: '球场（3.05 m 标准筐），或用低筐代替'
};

const MICRO = {
  strengthA: 'core', power: 'ankle', strengthB: 'hip', speed: 'ankle', contrast: 'core',
  skill: 'hip', assess: null, test: null, active: null, rest: null, challenge: null
};

const MILESTONE = {
  29: '第一道门：弹跳 +5 cm（摸高约 2.95 m）。到了扣篮节奏，没到就按“差距补救”加点力量。',
  57: '第二道门：弹跳 +10 cm（摸高约 3.00 m）。没到就把背包加重 2 kg、睡眠补到 7.5 小时。',
  85: '第三道门：弹跳 +16 cm（摸高约 3.06 m，摸到筐）。到了就去球场试低筐扣。',
  100: '终点线：先摸到 3.05 m，再按 2.90 m → 3.05 m 的顺序试扣。'
};

/* 每周期参数：
   sq 力量A深蹲 [组,次]；rdl 硬拉 [组,次]；split 力量A分腿蹲；bss 力量B主项；acc 力量B速度型深蹲；
   calf 提踵 [组,次]；db 死虫；pogo 踮脚弹跳；jump 摸高跳；drop 落地弹起 + 高度；approach 助跑摸高 [次数,1]；
   ball 持球按压次数；con 复合组 [轮, 深蹲次, 摸高跳次] */
const PARAMS = {
  1: {sq:[4,8], rdl:[3,8], split:[3,8], bss:[4,8], acc:[3,8], calf:[4,10], db:[2,10], pogo:[3,20], jump:[4,3], drop:[3,3],
      dropH:'20 cm', approach:[4,1], ball:4, con:[3,8,3], load:'12～16 kg 背包（书 + 水瓶）', pct:'RPE 7'},
  2: {sq:[5,6], rdl:[3,6], split:[3,8], bss:[4,8], acc:[3,8], calf:[4,12], db:[2,12], pogo:[3,20], jump:[4,3], drop:[3,3],
      dropH:'25 cm', approach:[4,1], ball:5, con:[4,6,3], load:'16～24 kg 背包（尽量装满）', pct:'RPE 7～8'},
  3: {sq:[5,5], rdl:[3,5], split:[3,6], bss:[4,6], acc:[3,6], calf:[4,12], db:[2,12], pogo:[3,25], jump:[5,3], drop:[4,4],
      dropH:'30 cm', approach:[5,2], ball:5, con:[5,5,3], load:'22～30 kg 背包（塞满，抱稳）', pct:'RPE 8'},
  4: {sq:[3,4], rdl:[2,5], split:[2,6], bss:[3,5], acc:[2,6], calf:[2,10], db:[2,8], pogo:[2,15], jump:[3,2], drop:[2,3],
      dropH:'30 cm', approach:[3,2], ball:4, con:[2,5,2], load:'维持 20～25 kg，速度优先', pct:'RPE 8'}
};

function planFocus(plan, p) {
  switch (plan) {
    case 'strengthA': return `深蹲 ${p.sq[0]}×${p.sq[1]} · 硬拉 ${p.rdl[0]}×${p.rdl[1]} · 分腿蹲 ${p.split[0]}×${p.split[1]} · 提踵 ${p.calf[0]}×${p.calf[1]} · 死虫 ${p.db[0]}×${p.db[1]}`;
    case 'strengthB': return `分腿蹲 ${p.bss[0]}×${p.bss[1]} · 硬拉 ${p.rdl[0]}×${p.rdl[1]} · 速度深蹲 ${p.acc[0]}×${p.acc[1]} · 提踵 ${p.calf[0]}×${p.calf[1]} · 死虫`;
    case 'power': return `踮脚弹跳 ${p.pogo[0]}×${p.pogo[1]} · 摸高跳 ${p.jump[0]}×${p.jump[1]} · 落地弹起 ${p.drop[0]}×${p.drop[1]}（${p.dropH}）· 提踵 · 死虫`;
    case 'speed': return `助跑摸高 ${p.approach[0]} 次 · 原地摸高 3 次 · 持球按压 ${p.ball} 次 · 记录`;
    case 'contrast': return `复合组 ${p.con[0]} 轮（深蹲 ${p.con[1]} + 摸高跳 ${p.con[2]}）· 踮脚弹跳 2×20 · 提踵 · 死虫`;
    case 'skill': return '持球按压 5 次 · 助跑摸高 3 次 · 摸高跳 2×2 · 死虫';
    case 'active': return '步行 20 分钟 · 踝髖活动度 8 分钟 · 提踵等长 2×30 秒';
    case 'rest': return '全休 · 走路即可 · 睡够 7.5 小时';
    case 'assess': case 'test': return '站立摸高 · 原地摸高跳 3 次 · 助跑摸高 3 次';
    case 'challenge': return '站立摸高 · 原地摸高 2 次 · 2.90 m 试扣 · 3.05 m 试扣 3～5 次';
  }
  return '';
}

function planCue(plan, day) {
  const p = day.params;
  switch (plan) {
    case 'strengthA':
      return `① 动态热身 6 分钟。② 背包深蹲 ${p.sq[0]} 组 × ${p.sq[1]} 次（${p.load}，${p.pct}），组间 3 分钟，起身要快。` +
        `③ 背包硬拉 ${p.rdl[0]} 组 × ${p.rdl[1]} 次，髖向后推、背别弓。④ 分腿蹲 ${p.split[0]} 组 × ${p.split[1]} 次/侧，组间 90 秒。` +
        `⑤ 单脚提踵 ${p.calf[0]} 组 × ${p.calf[1]} 次/侧，3 秒下放。⑥ 死虫 ${p.db[0]} 组 × ${p.db[1]} 次/侧，拉伸收尾。`;
    case 'strengthB':
      return `① 动态热身 6 分钟。② 分腿蹲 ${p.bss[0]} 组 × ${p.bss[1]} 次/侧（${p.load}，${p.pct}），左右都做完算一组，组间 2 分钟。` +
        `③ 背包硬拉 ${p.rdl[0]} 组 × ${p.rdl[1]} 次。④ 速度型背包深蹲 ${p.acc[0]} 组 × ${p.acc[1]} 次：六成重量、起身最快，组间 2 分钟。` +
        `⑤ 单脚提踵 ${p.calf[0]} 组 × ${p.calf[1]} 次/侧。⑥ 死虫 ${p.db[0]} 组 × ${p.db[1]} 次/侧。`;
    case 'power':
      return `① 热身 6 分钟 + 2 组各 15 次踮脚弹跳。② 踮脚弹跳 ${p.pogo[0]} 组 × ${p.pogo[1]} 次，组间 60 秒。` +
        `③ 摸高跳 ${p.jump[0]} 组 × ${p.jump[1]} 次，每次全力、组间 2 分半；高度掉了就停。④ 落地弹起 ${p.drop[0]} 组 × ${p.drop[1]} 次，台阶 ${p.dropH}，落地静音、触地就弹，组间 2 分钟。` +
        `⑤ 单脚提踵 2×12/侧，⑥ 死虫 2×10/侧。`;
    case 'speed':
      return `① 热身 8 分钟，含 2 次七成力摸高跳。② 助跑摸高 ${p.approach[0]} 次 × ${p.approach[1]}：大步—短快踏地—全力起跳，组间 2 分半。` +
        `③ 原地摸高 3 次 × 1，组间 2 分半。④ 持球按压 ${p.ball} 次对墙练“手过筐 + 按球”。⑤ 把最高的指尖高度记进打卡。`;
    case 'contrast':
      return `① 热身 6 分钟。② 复合组 ${p.con[0]} 轮：背包深蹲 ${p.con[1]} 次（${p.load}，起身要快）→ 放下背包立刻摸高跳 ${p.con[2]} 次，一轮结束歇 3 分钟。` +
        `③ 踮脚弹跳 2 组 × 20 次。④ 单脚提踵 2 组 × 12 次/侧。⑤ 死虫 2 组 × 10 次/侧。`;
    case 'active':
      return '① 步行 20 分钟，强度以能正常说话为准。② 踝背屈靠墙 10 次/侧、髖屈肌拉伸 30 秒/侧、胸椎旋转 8 次/侧，各 2 轮。③ 提踵等长 2 组 × 30 秒。④ 睡够 7.5 小时，蛋白质按 1.6 g/kg 吃够。';
    case 'rest':
      return '全休，只保留日常走路。睡够 7.5 小时，蛋白质 1.6 g/kg，碳水别刻意减。如果跟腱、膝盖或胫骨有痛点，把明天的跳跃换成主动恢复。';
    case 'assess': case 'test':
      return '同场地、同鞋、同一面墙、同一只手。① 热身 8 分钟。② 站立摸高 2 次取高。③ 原地摸高跳 3 次，组间 90 秒。④ 助跑摸高 3 次，组间 2 分半。⑤ 把三个最好成绩填进打卡。';
    case 'challenge':
      return '① 完整热身 8 分钟 + 2 次七成力试跳。② 空手摸高 2 次确认状态。③ 选筐高：先 2.90 m，再 3.05 m。④ 3 号或 5 号球试扣 3～5 次，组间 2 分钟，先求过筐再求扣进。⑤ 状态好再试 7 号球 1～2 次。记录筐高、球号、成功次数，拍下最好的一条视频。';
  }
  return '';
}

const WEEKDAY_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const ISO = d => d.toISOString().slice(0, 10);

function buildDays() {
  const base = Date.UTC(2026, 11, 15);
  const out = [];
  for (let i = 0; i < 100; i++) {
    const n = i + 1;
    const date = new Date(base + i * 86400000);
    const week = Math.floor(i / 7) + 1;
    const block = n <= 28 ? 1 : n <= 56 ? 2 : n <= 84 ? 3 : 4;
    const deload = PLAN_META.deloadWeeks.includes(week);
    const taper = n >= 92 && n <= 99;
    const plan = PLAN_META.overrides[n] || PLAN_META.week[(date.getUTCDay() + 6) % 7];

    const src = PARAMS[block];
    const p = {
      sq: [...src.sq], rdl: [...src.rdl], split: [...src.split], bss: [...src.bss], acc: [...src.acc],
      calf: [...src.calf], db: [...src.db], pogo: [...src.pogo], jump: [...src.jump], drop: [...src.drop],
      dropH: src.dropH, approach: [...src.approach], ball: src.ball, con: [...src.con],
      load: src.load, pct: src.pct
    };
    if (deload) {
      for (const k of ['sq', 'rdl', 'split', 'bss', 'acc', 'calf', 'pogo', 'jump', 'drop']) p[k][0] = Math.max(2, p[k][0] - 1);
      p.con[0] = Math.max(1, p.con[0] - 1);
    }
    if (taper) {
      p.sq = [2, 4]; p.rdl = [2, 4]; p.split = [2, 5]; p.bss = [2, 5]; p.acc = [2, 5]; p.calf = [2, 10];
      p.db = [2, 8]; p.pogo = [1, 12]; p.jump = [2, 2]; p.drop = [1, 3]; p.dropH = '30 cm';
      p.approach = [2, 1]; p.ball = 3; p.con = [1, 4, 2];
    }

    /* 跳跃接触 = 每个落地算一次 */
    let contacts = 0;
    if (plan === 'power') contacts = p.pogo[0] * p.pogo[1] + p.jump[0] * p.jump[1] + p.drop[0] * p.drop[1];
    else if (plan === 'speed') contacts = p.approach[0] + 3 + p.ball;
    else if (plan === 'contrast') contacts = p.con[0] * p.con[2] + 40;
    else if (plan === 'skill') contacts = 3 + 5 + 4;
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