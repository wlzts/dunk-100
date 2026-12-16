'use strict';

/* 动作库：9 个训练动作 + 1 个测量。全部能在宿舍一张床位的空地上做完，
   不需要球场、不需要器械，只用背包、床沿/椅子、一面墙和一条毛巾。
   video:true 表示 videos/<id>.mp4 有对应的无声示意。 */
const MOVES = {
  squat: {name:'背包深蹲', tag:'力量', video:true,
    cue:'双脚约肩宽，脚掌三点踩稳。背包抱在胸前或背上，下蹲 3 秒到大腿接近平行，再快速站直。起身要快，这是跳的“刹车 + 弹射”。宿舍版：不加背包就是热身重量。'},
  split: {name:'分腿蹲', tag:'力量', video:true,
    cue:'后脚背搭在床沿或椅面上，前脚踩实。身体垂直下沉到前腿大腿接近平行，前腿发力站起。膝盖对准第二脚趾，别内扣。这是单腿起跳和落地的主力动作。'},
  rdl: {name:'背包硬拉', tag:'力量', video:false,
    cue:'双手提背包，膝盖微屈固定，髋部向后推，背包贴腿下滑到膝盖下方，背挺直不弓，再用臀部发力站直。感受大腿后侧被拉长，不是腰在弯。'},
  pogo: {name:'踮脚弹跳', tag:'弹跳', video:false,
    cue:'膝盖几乎不弯，只靠脚踝像弹簧一样连续快速弹起，落地要静音。宿舍版：铺一条毛巾或瑜伽垫，前脚掌落地，晚上十点后改做提踵。'},
  jump: {name:'摸高跳', tag:'弹跳', video:true,
    cue:'墙上贴一条胶带当目标。原地或两步助跑，双臂后摆再向上摆，单手上够，全力跳。落地时脚掌先着地、屈膝缓冲、静音站稳 3 秒。这是全计划的主项，也是唯一需要计数的动作。'},
  runjump: {name:'助跑摸高', tag:'弹跳', video:true, file:'onefoot',
    cue:'走廊或墙边量出 3 步距离。倒数第二步大步、最后一步快速踏地，用惯用脚起跳（也可以双脚），另一侧膝盖上提，同一只手向上够。步点固定，每次都从同一个点出发。'},
  calf: {name:'单脚提踵', tag:'支撑', video:true,
    cue:'一只手扶墙，单脚前脚掌踩在书或台阶边缘，脚跟抬到最高停 1 秒，再用 3 秒慢慢落下。踝关节是弹跳的第一根弹簧，幅度别偷。'},
  deadbug: {name:'死虫', tag:'支撑', video:false,
    cue:'仰卧，腰贴地不留缝，对侧手脚缓慢伸远再收回。呼吸别憋。核心稳，起跳时力量才不会在腰上漏掉。'},
  ball: {name:'持球按压', tag:'技术与测量', video:true,
    cue:'拿 3 号、5 号球或一个枕头，对着墙上的胶带做：起跳、单手把球向上送到标记点上方、手腕向下按。没有筐也能练“手过筐 + 按球”这一下。有球场时换成低筐试扣。'},
  reach: {name:'站立摸高', tag:'技术与测量', video:true,
    cue:'穿同一双鞋，侧对墙站直，脚跟贴地，一只手尽量上伸，让别人量指尖高度。第一次测完记下来，之后每次都在这面墙量，才有可比性。'}
};

const EASY = ['主动恢复', '全休'];
const isEasy = day => EASY.includes(day.kind);

function step(title, dose, tip, videos = [], rounds = 1, rest = 0) {
  return {title, dose, tip, videos, rounds, rest};
}

function warmup(kind) {
  if (kind === 'strength' || kind === 'power') {
    return step('动态热身', '约 6 分钟',
      '原地踏步或快走 2 分钟 → 髋绕环、踝背屈各 10 次 → 徒手深蹲 10 次 → 提踵 15 次。' +
      (kind === 'power' ? '再做 2 组各 15 次踮脚弹跳，把踝关节叫醒。' : '') +
      ' 全程不跳不砸地，别惊动室友。');
  }
  return step('动态热身', '约 6 分钟', '原地踏步 2 分钟 → 踝、髋、胸椎活动 → 徒手深蹲 10 次 → 提踵 15 次。');
}

/* ---------- 白天的微练（只用手上这几个动作，不新增学习成本） ---------- */
function microSession(day) {
  const steps = {
    ankle: [
      step('单脚提踵', '2 组 × 15 次/侧', '扶着工位或墙，抬到最高再慢慢放下。', ['calf'], 2, 30),
      step('踮脚弹跳', '2 组 × 15 次', '前脚掌轻弹，落地无声；办公室就只做提踵，别跳。', [], 2, 30)
    ],
    hip: [
      step('分腿蹲', '2 组 × 6 次/侧', '后脚搭椅子，前腿下沉再站起，手扶桌沿保持平衡。', ['split'], 2, 45),
      step('背包硬拉', '10 次', '徒手做髋铰链：髋向后推，背挺直，感受大腿后侧。')
    ],
    core: [
      step('死虫', '2 组 × 8 次/侧', '腰贴地，对侧手脚缓慢伸展。', [], 2, 30),
      step('背包深蹲', '15 次', '不加负重，蹲到大腿接近平行，起身快一点。', ['squat'])
    ]
  }[day.micro] || [];
  return {key: 'am', label: '工位微练', minutes: 5, note: '白天任意时间，找个没人的角落做完即可（2 个动作，5 分钟）。', steps};
}

/* ---------- 晚间主课：全部是上面那 9 个动作 ---------- */
function strengthA(day) {
  const p = day.params;
  return [
    warmup('strength'),
    step('背包深蹲', `${p.sqS} 组 × ${p.sqR} 次`, `负重：${p.load}。RPE 7～8，组间 120 秒；下蹲 3 秒、起身要快。最后 1 次还能保持速度才算合格。`, ['squat'], p.sqS, 120),
    step('背包硬拉', `${p.accS} 组 × ${p.accR} 次`, `负重同上。膝微屈固定，髋向后推，背别弓，站直时夹臀。组间 120 秒。`, [], p.accS, 120),
    step('分腿蹲', `${p.split[0]} 组 × ${p.split[1]} 次/侧`, '后脚搭床沿或椅面，前腿发力站起，左右都做完算一组。', ['split'], p.split[0], 90),
    step('单脚提踵', `${p.calf[0]} 组 × ${p.calf[1]} 次/侧`, '3 秒下放，抬到最高停 1 秒。这是弹跳的发动机，别省幅度。', ['calf'], p.calf[0], 60),
    step('死虫', `${p.db[0]} 组 × ${p.db[1]} 次/侧`, '腰始终贴地，动作慢。做完拉伸股四头、髋屈肌、小腿各 30 秒。', [], p.db[0], 45)
  ];
}

function strengthB(day) {
  const p = day.params;
  return [
    warmup('strength'),
    step('背包硬拉', `${p.sqS} 组 × ${p.sqR} 次`, `负重：${p.load}。膝微屈固定，髋向后推，背包贴腿，背别弓。RPE 7～8，组间 120 秒。`, [], p.sqS, 120),
    step('背包深蹲', `${p.accS} 组 × ${p.accR} 次`, `负重同上，今天不用蹲到最低，重点是起身那一半要快。组间 120 秒。`, ['squat'], p.accS, 120),
    step('分腿蹲', `${p.split[0]} 组 × ${p.split[1]} 次/侧`, '今天用轻一点的重量，重点是膝盖对准脚尖、身体不晃。', ['split'], p.split[0], 90),
    step('单脚提踵', `${p.calf[0]} 组 × ${p.calf[1]} 次/侧`, '只做小腿，下放 3 秒。跟腱有酸胀就减一组。', ['calf'], p.calf[0], 60),
    step('死虫', `${p.db[0]} 组 × ${p.db[1]} 次/侧`, '呼吸别憋。做完拉伸臀部、大腿后侧各 30 秒。', [], p.db[0], 45)
  ];
}

function power(day) {
  const p = day.params;
  return [
    warmup('power'),
    step('背包深蹲（力量加餐）', `${p.boost[0]} 组 × ${p.boost[1]} 次`, `用 ${p.load} 的七成左右重量，下蹲 2 秒、起身尽可能快；组间 120 秒。腿会有点沉，正常，接下来靠踮脚弹跳把弹性找回来。`, ['squat'], p.boost[0], 120),
    step('踮脚弹跳', `${p.pogo[0]} 组 × ${p.pogo[1]} 次`, '垫毛巾或瑜伽垫，膝盖几乎不弯，脚踝快速弹，落地静音。这一项专门练“触地时间”。', [], p.pogo[0], 60),
    step('摸高跳', `${p.jump[0]} 组 × ${p.jump[1]} 次`, '每组之间休 120 秒。每次全力，落地静音、站稳 3 秒再做下一次；高度掉了或落地晃，立刻结束跳跃部分。', ['jump'], p.jump[0], 120),
    step('单脚提踵', '2 组 × 12 次/侧', '跳完做，用慢速把小腿和跟腱收尾，不是练强度。', ['calf'], 2, 45),
    step('死虫', '2 组 × 10 次/侧', '核心稳定收尾。做完小腿、股四头各拉伸 30 秒。', [], 2, 45)
  ];
}

function speed(day) {
  const p = day.params;
  return [
    step('动态热身', '约 8 分钟', '原地踏步 2 分钟 → 踝髋活动 → 徒手深蹲 10 次 → 2 次七成力摸高跳，把神经叫醒。', ['jump']),
    step('背包硬拉（力量加餐）', `${p.boost[0]} 组 × ${p.boost[1]} 次`, `负重：${p.load}。膝微屈固定，髋后推、背别弓，起身时用臀部把速度带出来；组间 120 秒。`, [], p.boost[0], 120),
    step('摸高跳（原地）', '5 次 × 1', '不助跑，摆臂全力向上够同一条胶带，组间 2 分钟。5 次里取最高。', ['jump'], 5, 120),
    step('助跑摸高', '3 次 × 1', '走廊里 2～3 步助跑，用惯用脚起跳，组间 2 分钟。和原地比，哪个高就用哪个当主练跳法。', ['runjump'], 3, 120),
    step('记录', '1 分钟', '把今天最高的指尖高度记进打卡，和上周同一天比。')
  ];
}

function skill(day) {
  const p = day.params;
  return [
    warmup('power'),
    step('背包深蹲（力量加餐）', `${p.boost[0]} 组 × ${p.boost[1]} 次`, `用 ${p.load} 的七成左右重量，下蹲 2 秒、起身快；组间 120 秒。`, ['squat'], p.boost[0], 120),
    step('助跑摸高', '3 次 × 1', '走熟步点：大步—快踏—起跳，最后一步踏得要重、要快。组间 90 秒。', ['runjump'], 3, 90),
    step('持球按压', '5 次', '对墙把球送到胶带上方再向下按，练“手过筐”那一下。手到不了就先降 2 cm 的标记。', ['ball'], 5, 90),
    step('摸高跳', '2 组 × 2 次', '六成力，找节奏，不再追高度。落地静音。', ['jump'], 2, 90),
    step('死虫', '2 组 × 10 次/侧', '收尾，把腰腹叫回来。')
  ];
}

function test(day, challenge = false) {
  const steps = [
    warmup('power'),
    step('站立摸高', '2 次取高', '同一面墙、同一双鞋、同一只手。记下来，这是所有数字的基准。', ['reach'], 2, 30),
    step('摸高跳（原地）', '3 次', '不助跑，摆臂全力，记录最好值。组间 60 秒。', ['jump'], 3, 60),
    step('助跑摸高', '3 次', '组间 2 分钟，记录最好值和落地稳定性，选出你更高的那种跳法。', ['runjump'], 3, 120)
  ];
  if (challenge) {
    steps.push(step('2.90 m 试扣', '2～3 次', '用低一点的筐把“过筐—按球”做顺。没有球场就用墙面标记 + 持球按压代替。', ['ball'], 3, 120));
    steps.push(step('3.05 m 试扣', '3～5 次', '3 号或 5 号球，先求过筐再求扣进。组间 2 分钟。', ['ball'], 5, 120));
  } else if (day.day >= 54) {
    steps.push(step('持球按压（可选）', '至多 3 次', '腿还轻快再做，否则直接打卡。', ['ball'], 3, 90));
  }
  return steps;
}

function active(day) {
  return [
    step('步行恢复', '15～20 分钟', '能正常说话的强度，不要跑。楼下绕圈或操场都行。'),
    step('踝髋活动度', '8 分钟', '踝背屈靠墙 10 次/侧，髋屈肌拉伸 30 秒/侧，胸椎旋转 8 次/侧，各做 2 轮。'),
    step('提踵等长', '2 组 × 30 秒', '踮到最高点停住，练跟腱耐受。', ['calf'], 2, 45)
  ];
}

function restDay(day) {
  return [
    step('全休', '不安排训练', '只保留日常走路。睡够 7.5 小时，蛋白质按 1.6 g/kg 吃够。'),
    step('自检', '1 分钟', '按压跟腱、膝盖下方、胫骨：有刺痛就把明天的跳跃改成主动恢复。')
  ];
}

function mainSession(day) {
  const map = {strengthA, strengthB, power, speed, skill, active, restDay};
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
  strengthA: ['力量A', '深蹲主导 · 力量 A'],
  strengthB: ['力量B', '髋主导 · 力量 B'],
  power: ['弹跳功率', '弹跳功率 · 含力量加餐'],
  speed: ['最大摸高', '最大摸高 · 含力量加餐'],
  skill: ['持球技术', '持球技术 · 含力量加餐'],
  active: ['主动恢复', '主动恢复'],
  rest: ['全休', '全休'],
  assess: ['基线测试', '基线测试'],
  test: ['摸高复测', '摸高复测'],
  challenge: ['百日挑战', '百日挑战']
};

const DURATION = {
  strengthA: '45～50', strengthB: '45～50', power: '40～45', speed: '35～40',
  skill: '30～35', active: '20～25', rest: '—', assess: '30～35', test: '30～35', challenge: '30～40'
};

const RPE = {
  strengthA: '7～8', strengthB: '7～8', power: '8', speed: '9', skill: '7',
  active: '3', rest: '—', assess: '7', test: '8', challenge: '9'
};

const PLACE = {
  strengthA: '宿舍 · 一张床位的空地',
  strengthB: '宿舍 · 床沿或椅子',
  power: '宿舍 · 垫条毛巾，安静起跳',
  speed: '走廊或墙边 · 贴一条胶带',
  skill: '宿舍 · 对墙按压，有球场更好',
  active: '走廊、操场或楼下',
  rest: '—',
  assess: '宿舍 · 固定一面墙',
  test: '同一面墙、同一双鞋',
  challenge: '球场（3.05 m 标准筐），或用低筐代替'
};

const MICRO = {
  strengthA: 'core', strengthB: 'hip', power: 'ankle', speed: 'ankle',
  skill: 'hip', assess: 'core', test: 'core', active: null, rest: null, challenge: null
};

const MILESTONE = {
  29: '第一道门：摸高 +3～5 cm（约 2.93～2.95 m），落地要能单脚站稳 3 秒。',
  57: '第二道门：摸高 +6～9 cm（约 2.96～2.99 m），原地摸高至少 +4 cm。',
  85: '第三道门：摸高 +10～14 cm（约 3.00～3.04 m），接近摸筐。',
  100: '终点线：先摸到 3.05 m，再按 2.90 m → 3.05 m 的顺序试扣。'
};

/* 每周期的组次。9 个动作共用一张参数表，减量周和收尾日在此基础上减。
   sqS/sqR：力量日主项；accS/accR：力量日第二项；boost：跳跃日的 3 组力量加餐。 */
const PARAMS = {
  1: {sqS:4, sqR:8, accS:3, accR:8, split:[3,10], calf:[3,12], db:[3,8], pogo:[2,15], jump:[4,3], boost:[2,5],
      load:'10～15 kg 背包（书 + 水瓶）'},
  2: {sqS:5, sqR:6, accS:3, accR:6, split:[3,8], calf:[3,15], db:[3,10], pogo:[3,20], jump:[5,3], boost:[3,5],
      load:'15～22 kg 背包（尽量装满）'},
  3: {sqS:5, sqR:5, accS:3, accR:5, split:[3,6], calf:[4,15], db:[3,12], pogo:[3,20], jump:[5,3], boost:[3,4],
      load:'22～30 kg 背包（塞满，抱稳）'},
  4: {sqS:3, sqR:4, accS:2, accR:5, split:[2,6], calf:[2,12], db:[2,8], pogo:[2,15], jump:[3,2], boost:[1,4],
      load:'维持 20 kg 左右，速度优先'}
};

function planFocus(plan, p) {
  const [spS, spR] = p.split, [poS, poR] = p.pogo, [jS, jR] = p.jump, [boS, boR] = p.boost;
  switch (plan) {
    case 'strengthA': return `背包深蹲 ${p.sqS}×${p.sqR} · 背包硬拉 ${p.accS}×${p.accR} · 分腿蹲 ${spS}×${spR} · 单脚提踵 ${p.calf[0]}×${p.calf[1]} · 死虫 ${p.db[0]}×${p.db[1]}`;
    case 'strengthB': return `背包硬拉 ${p.sqS}×${p.sqR} · 背包深蹲 ${p.accS}×${p.accR} · 分腿蹲（轻）${spS}×${spR} · 单脚提踵 ${p.calf[0]}×${p.calf[1]} · 死虫 ${p.db[0]}×${p.db[1]}`;
    case 'power': return `力量加餐 深蹲 ${boS}×${boR} · 踮脚弹跳 ${poS}×${poR} · 摸高跳 ${jS}×${jR} · 单脚提踵 2×12 · 死虫 2×10`;
    case 'speed': return `力量加餐 硬拉 ${boS}×${boR} · 原地摸高跳 5×1 · 助跑摸高 3×1 · 记录`;
    case 'skill': return `力量加餐 深蹲 ${boS}×${boR} · 助跑摸高 3×1 · 持球按压 5 次 · 摸高跳 2×2 · 死虫 2×10`;
    case 'active': return '步行 15～20 分钟 · 踝髋活动度 8 分钟 · 提踵等长 2×30 秒';
    case 'rest': return '全休 · 走路即可 · 睡够 7.5 小时';
    case 'assess': return '站立摸高 · 原地摸高跳 3 次 · 助跑摸高 3 次';
    case 'test': return '站立摸高 · 原地摸高跳 3 次 · 助跑摸高 3 次';
    case 'challenge': return '站立摸高 · 原地摸高 2 次 · 2.90 m 试扣 · 3.05 m 试扣 3～5 次';
  }
  return '';
}

function planCue(plan, day) {
  const p = day.params, s = p.sqS, r = p.sqR, [spS, spR] = p.split, [poS, poR] = p.pogo, [jS, jR] = p.jump, [boS, boR] = p.boost;
  switch (plan) {
    case 'strengthA':
      return `① 动态热身 6 分钟（原地踏步、踝髋活动、徒手深蹲 10 次、提踵 15 次）。` +
        `② 背包深蹲 ${s} 组 × ${r} 次（${p.load}），RPE 7～8，组间 120 秒；下蹲 3 秒、起身要快。` +
        `③ 背包硬拉 ${p.accS} 组 × ${p.accR} 次，髋向后推、背别弓，组间 120 秒。` +
        `④ 分腿蹲 ${spS} 组 × ${spR} 次/侧，后脚搭床沿，组间 90 秒。` +
        `⑤ 单脚提踵 ${p.calf[0]} 组 × ${p.calf[1]} 次/侧，3 秒下放，组间 60 秒。` +
        `⑥ 死虫 ${p.db[0]} 组 × ${p.db[1]} 次/侧，然后拉伸收尾。`;
    case 'strengthB':
      return `① 热身同力量 A。② 背包硬拉 ${s} 组 × ${r} 次：膝微屈、髋后移、背别弓，组间 120 秒。` +
        `③ 背包深蹲 ${p.accS} 组 × ${p.accR} 次，起身那一半要快，组间 120 秒。` +
        `④ 分腿蹲 ${spS} 组 × ${spR} 次/侧（今天轻一点，重点是膝盖不内扣），组间 90 秒。` +
        `⑤ 单脚提踵 ${p.calf[0]} 组 × ${p.calf[1]} 次/侧，组间 60 秒。⑥ 死虫 ${p.db[0]} 组 × ${p.db[1]} 次/侧。`;
    case 'power':
      return `① 热身 6 分钟 + 2 组各 15 次踮脚弹跳。` +
        `② 力量加餐：背包深蹲 ${boS} 组 × ${boR} 次（约七成重量，起身要快），组间 120 秒。` +
        `③ 踮脚弹跳 ${poS} 组 × ${poR} 次，垫毛巾，落地静音，组间 60 秒。` +
        `④ 摸高跳 ${jS} 组 × ${jR} 次，每次全力，组间 120 秒；落地声大或晃，就少做一组。` +
        `⑤ 单脚提踵 2 组 × 12 次/侧收尾，⑥ 死虫 2 组 × 10 次/侧。`;
    case 'speed':
      return `① 热身 8 分钟，加 2 次七成力摸高跳。` +
        `② 力量加餐：背包硬拉 ${boS} 组 × ${boR} 次（${p.load}），起身要用臀带速度，组间 120 秒。` +
        `③ 原地摸高跳 5 次 × 1，全力够同一条胶带，组间 2 分钟，取最高。` +
        `④ 助跑摸高 3 次 × 1（走廊 2～3 步），组间 2 分钟。⑤ 把最高的指尖高度记进打卡。`;
    case 'skill':
      return `① 热身 8 分钟。② 力量加餐：背包深蹲 ${boS} 组 × ${boR} 次（约七成重量），组间 120 秒。` +
        `③ 助跑摸高 3 次 × 1，步点固定：大步—快踏—起跳，组间 90 秒。` +
        `④ 持球按压 5 次：对墙把球送到胶带上方再向下按，练“手过筐”。⑤ 摸高跳 2 组 × 2 次，六成力找节奏。` +
        `⑥ 死虫 2 组 × 10 次/侧收尾。有球场就把 ④ 换成低筐试扣 4～6 次。`;
    case 'active':
      return '① 步行 15～20 分钟，强度以能正常说话为准。② 踝背屈靠墙 10 次/侧、髋屈肌拉伸 30 秒/侧、' +
        '胸椎旋转 8 次/侧，各 2 轮。③ 提踵等长 2 组 × 30 秒。④ 睡够 7.5 小时，蛋白质按 1.6 g/kg 吃够。';
    case 'rest':
      return '全休，只保留日常走路。睡够 7.5 小时，蛋白质 1.6 g/kg，碳水别刻意减。' +
        '如果跟腱、膝盖或胫骨有痛点，把明天的跳跃换成主动恢复。';
    case 'assess':
    case 'test':
      return '同场地、同鞋、同一面墙、同一只手。① 热身 8 分钟。② 站立摸高 2 次取高。' +
        '③ 原地摸高跳 3 次，组间 60 秒。④ 助跑摸高 3 次，组间 2 分钟。' +
        '⑤ 把三个最好成绩填进打卡；腿还轻快再加 3 次持球按压。';
    case 'challenge':
      return '① 完整热身 10 分钟 + 2 次七成力试跳。② 空手摸高 2 次确认状态。' +
        '③ 选筐高：先 2.90 m，再 3.05 m。④ 3 号或 5 号球试扣 3～5 次，组间 2 分钟，先求过筐再求扣进。' +
        '⑤ 状态好再试 7 号球 1～2 次。记录筐高、球号、成功次数，拍下最好的一条视频。';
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
      sqS: src.sqS, sqR: src.sqR, accS: src.accS, accR: src.accR,
      split: [...src.split], calf: [...src.calf], db: [...src.db],
      pogo: [...src.pogo], jump: [...src.jump], boost: [...src.boost], load: src.load
    };
    if (deload) {
      p.sqS = Math.max(2, p.sqS - 1);
      p.accS = Math.max(1, p.accS - 1);
      p.split = [Math.max(2, p.split[0] - 1), p.split[1]];
      p.pogo = [Math.max(2, p.pogo[0] - 1), p.pogo[1]];
      p.jump = [Math.max(2, p.jump[0] - 1), p.jump[1]];
      p.boost = [Math.max(1, p.boost[0] - 1), p.boost[1]];
    }
    if (taper) {
      p.sqS = 2; p.sqR = 4; p.accS = 2; p.accR = 4; p.split = [2, 6]; p.calf = [2, 12]; p.db = [2, 8];
      p.pogo = [1, 10]; p.jump = [2, 2]; p.boost = [1, 3];
    }

    /* 跳跃接触 = 每个落地算一次 */
    let contacts = 0;
    if (plan === 'power') contacts = p.pogo[0] * p.pogo[1] + p.jump[0] * p.jump[1];
    else if (plan === 'speed') contacts = 5 + 3 + 2;
    else if (plan === 'skill') contacts = 3 + 4;
    else if (['assess', 'test'].includes(plan)) contacts = 6;
    else if (plan === 'challenge') contacts = 8;

    const day = {
      day: n,
      date: ISO(date),
      weekday: WEEKDAY_CN[date.getUTCDay()],
      week,
      block,
      kind: TITLES[plan][0],
      title: TITLES[plan][1],
      plan,
      duration: DURATION[plan],
      place: PLACE[plan],
      rpe: RPE[plan],
      contacts,
      deload,
      taper,
      micro: MICRO[plan],
      focus: '',
      cue: '',
      params: p
    };
    day.focus = planFocus(plan, p);
    day.cue = planCue(plan, day);
    if (MILESTONE[n]) day.milestone = MILESTONE[n];
    out.push(day);
  }
  return out;
}

const DAYS = buildDays();