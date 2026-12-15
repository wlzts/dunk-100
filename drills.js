'use strict';

/* 动作库。video:true 表示 videos/<id>.mp4 有对应示意动画。 */
const MOVES = {
  squat: {name:'背包深蹲', tag:'力量', video:true, cue:'双脚约肩宽，脚掌踩稳。屈髋屈膝下蹲到大腿接近平行，再站直。负重时把装书的背包抱在胸前或背上，下蹲 3 秒、起身要快。'},
  split: {name:'保加利亚分腿蹲', tag:'力量', video:true, cue:'后脚搭在椅面，前脚站稳。身体垂直下沉到前腿大腿接近平行，再站起。重量放在前腿，膝盖别内扣。'},
  bridge: {name:'单腿臀推', tag:'力量', video:true, cue:'肩靠沙发，单脚踩地，另一腿抬起。抬髋到肩、髋、膝一条线，停 1 秒再放下。'},
  calf: {name:'单脚提踵', tag:'力量', video:true, cue:'扶墙保持平衡，单脚站，脚跟抬到最高，再用 3 秒慢慢放下。这是弹跳最直接的部位，别偷幅度。'},
  bentcalf: {name:'屈膝提踵', tag:'力量', video:true, cue:'轻扶墙，双膝保持微弯，抬起并慢慢放下脚跟，全程保持膝盖角度不变。'},
  rdl: {name:'背包罗马尼亚硬拉', tag:'力量', video:false, cue:'双手提背包，膝微屈固定，髋向后推，背包贴腿下滑到膝下，背挺直，再用臀发力站起。'},
  stepup: {name:'台阶分腿蹲', tag:'力量', video:false, cue:'前脚踩 15～20 cm 台阶或一摞书，后脚在地。下沉到前腿大腿接近平行，前脚发力站起。'},
  nordic: {name:'北欧挺', tag:'力量', video:false, cue:'跪姿，脚踝压住沙发或毛巾，身体像直板一样缓慢前倒，用大腿后侧刹住，手在身前保护。做 5～8 次就够，别硬撑。'},
  copenhagen: {name:'哥本哈根侧桥', tag:'力量', video:false, cue:'侧卧，上方腿搭在椅面，肘撑地，抬起髋部成一条线。练大腿内侧和抗内扣能力。'},
  deadbug: {name:'死虫', tag:'核心', video:false, cue:'仰卧，腰贴地，对侧手脚缓慢伸展再收回，全程腰不离地。'},
  pogo: {name:'踝弹跳', tag:'弹跳', video:false, cue:'脚踝像弹簧，膝盖几乎不弯，前脚掌连续快速弹起，落地无声。手扶墙保持平衡。'},
  jump: {name:'摆臂纵跳', tag:'弹跳', video:true, cue:'双脚约肩宽，轻屈髋膝，双臂后摆再向上摆，全力起跳。落地屈膝缓冲，站稳再做下一次。'},
  depth: {name:'跳深', tag:'弹跳', video:false, cue:'从台阶走下（不是跳下），落地瞬间立刻向上跳，追求触地时间短。高度宁低勿高，落地不稳就降 5 cm。'},
  broad: {name:'立定跳远', tag:'弹跳', video:false, cue:'双脚起跳向前，双臂摆动带动，落地屈膝稳住。每次全力，量距离记录。'},
  landing: {name:'单脚落地控制', tag:'弹跳', video:false, cue:'轻跳起，单脚落地，膝盖对准脚尖，站稳 3 秒不晃。这是保护膝盖的关键练习。'},
  quickfeet: {name:'原地快频跑', tag:'速度', video:false, cue:'小步幅、高步频，前脚掌着地，8 秒内把步频拉到最快，然后完全放松。'},
  walk: {name:'步行恢复', tag:'恢复', video:false, cue:'15～20 分钟，强度以能正常说话为准。目的是血流和恢复，不是消耗。'},
  mobility: {name:'踝髋活动度', tag:'恢复', video:false, cue:'踝背屈靠墙 10 次/侧，髋屈肌拉伸 30 秒/侧，胸椎旋转 8 次/侧。踝背屈不够，跳起来膝盖就会内扣。'},
  iso: {name:'提踵等长', tag:'恢复', video:false, cue:'踮到最高点停住 30 秒，练跟腱的耐受。两组即可。'},
  reach: {name:'站立摸高', tag:'测量', video:true, cue:'穿打球的鞋，靠墙站直，脚跟贴地，一只手尽量上伸，量指尖高度。复测沿用同一面墙、同一双鞋。'},
  wallreach: {name:'墙上标记摸高', tag:'测量', video:false, cue:'在墙上贴一条胶带作为目标，助跑或原地起跳用同一只手摸。每次记录指尖是否过线，居家也能量化进步。'},
  onefoot: {name:'单脚助跑起跳', tag:'起跳', video:true, cue:'从固定点跑 3 步，倒数第二步大步、最后一步快速踏地，用惯用脚起跳，另一侧膝盖上提，同一只手向上伸。'},
  twofoot: {name:'双脚助跑起跳', tag:'起跳', video:true, cue:'从同一位置助跑，最后两步依次踏地，双脚同时起跳，双臂向上摆，用同一只手摸高，稳稳落地。'},
  ball: {name:'持球起跳', tag:'持球', video:true, cue:'沿熟悉步点收球起跳，把球向上送。先在够得到的高度练，空中保持控球，落地留出空间。'},
  lowdunk: {name:'低筐试扣', tag:'持球', video:false, cue:'把筐降到 2.80～2.95 m，持小球从侧面助跑，手过筐沿把球往下按。先求过筐，再求扣进。没有低筐就对墙练按压动作。'}
};

const EASY = ['主动恢复', '全休'];
const isEasy = day => EASY.includes(day.kind);

function step(title, dose, tip, videos = [], rounds = 1, rest = 0) {
  return {title, dose, tip, videos, rounds, rest};
}

function warmup(kind) {
  if (kind === 'strength' || kind === 'power') {
    return step('动态热身', '约 8 分钟',
      '快走或开合跳 2 分钟 → 髋绕环、踝背屈各 10 次 → 徒手深蹲 10 次 → 提踵 15 次。' +
      (kind === 'power' ? '再做 2 组 pogo，每组 15 次，把踝关节叫醒。' : ''),
      ['squat', 'calf']);
  }
  return step('动态热身', '约 8 分钟', '快走 2 分钟 → 踝、髋、胸椎活动 → 深蹲 10 次 → 提踵 15 次。');
}

/* ---------- 工位微练 ---------- */
function microSession(day) {
  const type = day.micro;
  const steps = {
    ankle: [
      step('单脚提踵', '2 组 × 15 次/侧', '扶着工位或墙，抬到最高再慢慢放下。', ['calf'], 2, 30),
      step('踝背屈靠墙', '10 次/侧', '脚尖离墙一拳，膝盖向前顶到墙，脚跟不离地。'),
      step('原地快频', '3 组 × 15 秒', '小步幅高步频，前脚掌着地，别影响同事。', [], 3, 30)
    ],
    hip: [
      step('靠墙静蹲', '2 组 × 40 秒', '背贴墙，大腿接近平行，膝盖对准脚尖。', ['squat'], 2, 45),
      step('椅子臀桥', '2 组 × 15 次', '肩靠椅子，脚踩地，抬髋夹臀，停 1 秒。', ['bridge'], 2, 30),
      step('髋铰链', '12 次', '手扶桌沿，髋向后推，感受大腿后侧拉长。')
    ],
    core: [
      step('死虫', '2 组 × 8 次/侧', '腰贴地，对侧手脚缓慢伸展。', [], 2, 30),
      step('侧桥', '2 组 × 30 秒/侧', '肘撑，髋抬起成一条线，别塌腰。', [], 2, 30),
      step('肩胛俯卧撑', '10 次', '手撑桌沿，只动肩胛，练上肢稳定。')
    ]
  }[type] || [];
  return {key: 'am', label: '工位微练', minutes: 6, note: '白天任意时间，找个没人的角落做完即可。', steps};
}

/* ---------- 晚间主课 ---------- */
function strengthA(day) {
  const p = day.params;
  return [
    warmup('strength'),
    step('背包深蹲', `${p.sets} 组 × ${p.reps} 次`, `负重：${p.load}。RPE 7～8，组间 120 秒；下蹲 3 秒、起身要快。最后 1 次还能保持速度才算合格。`, ['squat'], p.sets, 120),
    step('保加利亚分腿蹲', `${p.acc[0]} 组 × ${p.acc[1]} 次/侧`, '后脚搭椅面，前腿发力站起。左右都做完算一组。', ['split'], p.acc[0], 90),
    step('北欧挺', `${p.nordic[0]} 组 × ${p.nordic[1]} 次`, '脚踝压住沙发或毛巾，身体缓慢前倒，用大腿后侧刹住；控制不住就用手撑。', [], p.nordic[0], 90),
    step('单脚提踵', '3 组 × 12 次/侧', '3 秒下放，抬到最高停 1 秒。这是弹跳的发动机，别省幅度。', ['calf'], 3, 60),
    step('死虫', '3 组 × 8 次/侧', '腰始终贴地，动作慢。', [], 3, 45),
    step('放松', '5 分钟', '股四头、髋屈肌、小腿各拉伸 30 秒，再做 5 次深呼吸。')
  ];
}

function strengthB(day) {
  const p = day.params;
  return [
    warmup('strength'),
    step('背包罗马尼亚硬拉', `${p.sets} 组 × ${p.reps} 次`, `负重：${p.load}。膝微屈固定，髋向后推，背包贴腿，背别弓。组间 120 秒。`, ['bridge'], p.sets, 120),
    step('单腿臀推', `${p.acc[0]} 组 × ${p.acc[1]} 次/侧`, '肩靠沙发，单脚踩地，抬髋到一条线，停 1 秒。', ['bridge'], p.acc[0], 90),
    step('台阶分腿蹲', `${p.acc[0]} 组 × ${p.acc[1]} 次/侧`, '前脚踩 15～20 cm 台阶或一摞书，下沉要慢。', ['split'], p.acc[0], 90),
    step('屈膝提踵', '3 组 × 15 次', '膝盖保持微弯，脚跟抬到最高再慢慢放下。', ['bentcalf'], 3, 60),
    step('哥本哈根侧桥', '3 组 × 20 秒/侧', '上方腿搭椅面，髋抬起成一条线。', [], 3, 45),
    step('放松', '5 分钟', '大腿后侧、臀部、小腿各拉伸 30 秒。')
  ];
}

function power(day) {
  const p = day.params;
  const box = p.box;
  const depth = box >= 25
    ? step('跳深', `4 组 × 3 次（${box} cm）`, `从 ${box} cm 台阶走下，落地瞬间立刻向上跳，追求触地时间短，不追求跳多高。落地不稳就把高度降到 20 cm。`, [], 4, 120)
    : step('低台阶落地跳', '3 组 × 3 次（15 cm）', '从 15 cm 台阶走下，落地即起，重点是无声落地和快速离地。', [], 3, 120);
  return [
    warmup('power'),
    step('踝弹跳', '2 组 × 20 次', '膝盖几乎不弯，脚踝像弹簧，落地要静音。', [], 2, 45),
    step('摆臂纵跳', `${p.jump[0]} 组 × ${p.jump[1]} 次`, '每次全力，组间 120 秒。落地缓冲、站稳再下一次；高度掉了就停。', ['jump'], p.jump[0], 120),
    depth,
    step('立定跳远', '3 组 × 3 次', '全力向前跳，量距离。组间 90 秒。', [], 3, 90),
    step('单脚落地控制', '3 组 × 3 次/侧', '跳起后单脚落地站稳 3 秒，膝盖别内扣。', ['onefoot'], 3, 60),
    step('放松', '5 分钟', '小腿、股四头拉伸，重点是小腿和跟腱。')
  ];
}

function speed(day) {
  return [
    warmup('power'),
    step('原地快频跑', '3 组 × 8 秒', '步频拉到最快，然后完全放松。组间 60 秒。', [], 3, 60),
    step('2 步助跑摸高', '5 次 × 1', '两次助跑步点固定，全力摸同一块标记，组间 2 分钟。', ['wallreach'], 5, 120),
    step('单脚助跑摸高', '3 次 × 1', '用惯用脚起跳，另一侧膝盖上提，同一只手摸高。', ['onefoot'], 3, 120),
    step('轻摆臂纵跳', '2 组 × 2 次', '七成力，找起跳节奏，不再追高度。', ['jump'], 2, 90),
    step('记录', '1 分钟', '把今天摸到的最高点记进打卡，和上周比。')
  ];
}

function skill(day) {
  return [
    warmup('power'),
    step('无球步点', '6 次', '3 步节奏：大步—快踏—起跳。最后一步踏得要重、要快。', ['onefoot'], 6, 45),
    step('墙上标记摸高', '4 次', '目标比上周高 1～2 cm，用同一只手。', ['wallreach'], 4, 90),
    step('持球举球', '4 次', '球贴墙向上送，手到标记点，练“手过筐”的高度。', ['ball'], 4, 90),
    step('低筐试扣', '4～6 次', '有 2.80～2.95 m 的筐就试扣；没有就对墙把球按到标记点上方 30 次。', ['lowdunk'], 5, 120),
    step('单脚落地控制', '3 组 × 3 次/侧', '每次落地站稳 3 秒。', ['onefoot'], 3, 60)
  ];
}

function test(day, challenge = false) {
  const steps = [
    warmup('power'),
    step('站立摸高', '2 次取高', '同场地、同鞋、同一面墙。', ['reach'], 2, 30),
    step('原地纵跳摸高', '3 次', '不助跑，摆臂起跳，记录最好值。组间 60 秒。', ['jump'], 3, 60),
    step('单脚助跑摸高', '3 次', '组间 2 分钟，记录最好值和落地稳定性。', ['onefoot'], 3, 120),
    step('双脚助跑摸高', '3 次', '组间 2 分钟，和单脚比较，选更高的那种当主练跳法。', ['twofoot'], 3, 120)
  ];
  if (challenge) {
    steps.push(step('2.90 m 试扣', '2～3 次', '先用低一点的筐把“过筐—按球”的动作做顺。', ['ball'], 3, 120));
    steps.push(step('3.05 m 试扣', '3～5 次', '3 号或 5 号球，先求过筐再求扣进。组间 2 分钟。', ['ball'], 5, 120));
  } else if (day.day >= 54) {
    steps.push(step('持球试跳（可选）', '至多 2 次', '腿还轻快再做，否则直接打卡。', ['ball'], 2, 120));
  }
  return steps;
}

function active(day) {
  return [
    step('步行恢复', '15～20 分钟', '能正常说话的强度，不要跑。', ['walk'], 1),
    step('踝髋活动度', '8 分钟', '踝背屈、髋屈肌、胸椎各做 2 轮。', ['mobility']),
    step('提踵等长', '2 组 × 30 秒', '踮到最高点停住，练跟腱耐受。', ['calf'], 2, 45)
  ];
}

function rest(day) {
  return [
    step('全休', '不安排训练', '只保留日常走路。睡够 7.5 小时，蛋白质按 1.6 g/kg 吃够。'),
    step('自检', '1 分钟', '按压跟腱、膝盖下方、胫骨：有刺痛就把明天的跳跃改成主动恢复。')
  ];
}

function mainSession(day, takeoff) {
  const map = {strengthA, strengthB, power, speed, skill, active, rest};
  let steps;
  if (day.plan === 'test') steps = test(day);
  else if (day.plan === 'assess') steps = test(day);
  else if (day.plan === 'challenge') steps = test(day, true);
  else steps = (map[day.plan] || rest)(day);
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
  power: ['弹跳功率', '弹跳功率 · 落地与起跳'],
  speed: ['最大摸高', '最大摸高'],
  skill: ['持球技术', '助跑与持球'],
  active: ['主动恢复', '主动恢复'],
  rest: ['全休', '全休'],
  assess: ['起跳测试', '基线测试'],
  test: ['摸高复测', '摸高复测'],
  challenge: ['百日挑战', '百日挑战']
};

const DURATION = {
  strengthA: '50～60', strengthB: '50～60', power: '40～45', speed: '35～40',
  skill: '40～45', active: '20～25', rest: '—', assess: '35～40', test: '30～35', challenge: '35～45'
};

const RPE = {
  strengthA: '7～8', strengthB: '7～8', power: '8', speed: '9', skill: '7',
  active: '3', rest: '—', assess: '7', test: '8', challenge: '9'
};

const PLACE = {
  strengthA: '居家 · 客厅或阳台', strengthB: '居家 · 需要椅子和台阶',
  power: '居家 · 需要台阶或厚书', speed: '居家 · 墙上贴标记',
  skill: '球场优先，无球场用墙面标记', active: '户外或室内走动',
  rest: '—', assess: '墙上标记或球场', test: '同第一次测试的场地',
  challenge: '球场（3.05 m 标准筐）'
};

const MICRO = {
  strengthA: 'core', strengthB: 'hip', power: 'ankle', speed: 'ankle',
  skill: 'hip', assess: 'core', test: 'core', active: null, rest: null, challenge: null
};

const MILESTONE = {
  29: '第一道门：摸高 +3～5 cm（约 2.93～2.95 m），落地要能单脚站稳 3 秒。',
  57: '第二道门：摸高 +6～9 cm（约 2.96～2.99 m），原地纵跳至少 +4 cm。',
  85: '第三道门：摸高 +10～14 cm（约 3.00～3.04 m），接近摸筐。',
  100: '终点线：先摸到 3.05 m，再按 2.90 m → 3.05 m 的顺序试扣。'
};

const PARAMS = {
  1: {sets: 3, reps: 8, acc: [3, 10], nordic: [3, 6], jump: [4, 3], box: 15, contacts: 60,
      load: '自重，或 5～8 kg 背包'},
  2: {sets: 4, reps: 6, acc: [3, 8], nordic: [3, 8], jump: [5, 3], box: 30, contacts: 75,
      load: '8～14 kg 背包（书或水瓶）'},
  3: {sets: 4, reps: 5, acc: [3, 6], nordic: [3, 8], jump: [5, 3], box: 40, contacts: 85,
      load: '14～20 kg 背包；单腿动作放到主项'},
  4: {sets: 2, reps: 4, acc: [2, 6], nordic: [2, 5], jump: [3, 2], box: 30, contacts: 40,
      load: '维持重量，速度优先'}
};

function planFocus(plan, p) {
  const [accS, accR] = p.acc, [jumpS, jumpR] = p.jump;
  switch (plan) {
    case 'strengthA': return `背包深蹲 ${p.sets}×${p.reps} · 保加利亚分腿蹲 ${accS}×${accR} · 北欧挺 ${p.nordic[0]}×${p.nordic[1]} · 单脚提踵 3×12`;
    case 'strengthB': return `背包硬拉 ${p.sets}×${p.reps} · 单腿臀推 ${accS}×${accR} · 台阶分腿蹲 ${accS}×${accR} · 屈膝提踵 3×15`;
    case 'power': return `pogo 2×20 · 摆臂纵跳 ${jumpS}×${jumpR} · 跳深 ${p.box} cm 4×3 · 立定跳远 3×3`;
    case 'speed': return '快频跑 3×8 秒 · 2 步助跑摸高 5×1 · 单脚助跑摸高 3×1';
    case 'skill': return '步点 6 次 · 墙上摸高 4 次 · 持球举球 4 次 · 低筐试扣 4～6 次';
    case 'active': return '步行 15～20 分钟 · 踝髋活动度 8 分钟 · 提踵等长 2×30 秒';
    case 'rest': return '全休 · 走路即可 · 睡够 7.5 小时';
    case 'assess': return '站立摸高 · 原地纵跳 3 次 · 单脚/双脚助跑各 3 次';
    case 'test': return '站立摸高 · 原地纵跳 3 次 · 助跑摸高各 3 次';
    case 'challenge': return '空手摸高 2 次 · 2.90 m 试扣 · 3.05 m 试扣 3～5 次';
  }
  return '';
}

function planCue(plan, day) {
  const p = day.params, s = p.sets, r = p.reps, [aS, aR] = p.acc;
  switch (plan) {
    case 'strengthA':
      return `① 动态热身 8 分钟：快走或开合跳 2 分钟 → 髋绕环、踝背屈各 10 次 → 徒手深蹲 10 次、提踵 15 次。` +
        `② 背包深蹲 ${s} 组 × ${r} 次（${p.load}），RPE 7～8，组间 120 秒；下蹲 3 秒、起身要快。` +
        `③ 保加利亚分腿蹲 ${aS} 组 × ${aR} 次/侧，后脚搭椅面，组间 90 秒。` +
        `④ 北欧挺 ${p.nordic[0]} 组 × ${p.nordic[1]} 次，脚踝压住沙发或毛巾，组间 90 秒。` +
        `⑤ 单脚提踵 3 组 × 12 次/侧，3 秒下放，组间 60 秒。⑥ 死虫 3 组 × 8 次/侧。`;
    case 'strengthB':
      return `① 热身同力量 A。② 背包罗马尼亚硬拉 ${s} 组 × ${r} 次：膝微屈、髋后移、背别弓，RPE 7～8，组间 120 秒。` +
        `③ 单腿臀推 ${aS} 组 × ${aR} 次/侧，肩靠沙发，组间 90 秒。` +
        `④ 台阶分腿蹲 ${aS} 组 × ${aR} 次/侧，前脚踩 15～20 cm 台阶或一摞书，组间 90 秒。` +
        `⑤ 屈膝提踵 3 组 × 15 次，组间 60 秒。⑥ 哥本哈根侧桥 3 组 × 20 秒/侧。`;
    case 'power': {
      const depth = p.box >= 25
        ? `跳深 ${p.box} cm 台阶 4 组 × 3 次（落地即起，追求触地时间短，不追求跳多高），组间 120 秒`
        : '低台阶落地跳 15 cm 3 组 × 3 次（重点是无声落地、落地即起），组间 120 秒';
      return `① 热身 8 分钟 + pogo 2 组 × 20 次（踝关节像弹簧，膝盖几乎不弯）。` +
        `② 摆臂纵跳 ${p.jump[0]} 组 × ${p.jump[1]} 次，每次全力，组间 120 秒；落地声音越小越好。` +
        `③ ${depth}。④ 立定跳远 3 组 × 3 次，组间 90 秒。⑤ 单腿落地控制 3 组 × 3 次/侧：跳起后单脚站稳 3 秒。`;
    }
    case 'speed':
      return '① 热身 8 分钟，再做 3 次 70% 力试跳。② 原地快频跑 3 组 × 8 秒，步频拉到最快，组间 60 秒。' +
        '③ 2 步助跑摸高 5 次 × 1，全力，组间 2 分钟，每次摸同一块标记。' +
        '④ 单脚助跑摸高 3 次 × 1，组间 2 分钟。⑤ 轻摆臂纵跳 2 组 × 2。每次摸到的高度都记下来。';
    case 'skill':
      return '① 热身 8 分钟。② 无球步点 6 次：3 步节奏，最后一步踏得要重、要快。' +
        '③ 墙上标记摸高 4 次，目标比上周高 1～2 cm。④ 持球举球 4 次：球贴墙向上送，手到标记点。' +
        '⑤ 低筐或矮筐试扣 4～6 次；没有筐就对墙“扣”30 次，把球按到标记点上方。⑥ 单脚落地控制 3 组 × 3。';
    case 'active':
      return '① 步行 15～20 分钟，强度以能正常说话为准。② 踝背屈靠墙 10 次/侧、髋屈肌拉伸 30 秒/侧、' +
        '胸椎旋转 8 次/侧。③ 提踵等长 2 组 × 30 秒。④ 睡够 7.5 小时，蛋白质按 1.6 g/kg 吃够。';
    case 'rest':
      return '全休，只保留日常走路。睡够 7.5 小时，蛋白质 1.6 g/kg，碳水别刻意减。' +
        '如果跟腱、膝盖或胫骨有痛点，把明天的跳跃换成主动恢复。';
    case 'assess':
      return '① 热身 8 分钟。② 靠墙站直，手尽量上伸，量指尖高度（站立摸高），量 2 次取高。' +
        '③ 原地纵跳摸高 3 次，组间 60 秒。④ 单脚助跑摸高 3 次，组间 2 分钟。' +
        '⑤ 双脚助跑摸高 3 次，组间 2 分钟。⑥ 记录：站立摸高、三种跳法的最好成绩、哪种落地更稳。';
    case 'test':
      return '同场地、同鞋、同一只手。① 热身 8 分钟。② 站立摸高 2 次取高。③ 原地纵跳摸高 3 次，组间 60 秒。' +
        '④ 单脚助跑摸高 3 次，组间 2 分钟。⑤ 双脚助跑摸高 3 次，组间 2 分钟。' +
        '⑥ 把最好成绩填进打卡；如果腿还轻快，加 2 次持球试跳。';
    case 'challenge':
      return '① 完整热身 10 分钟 + 2 次 70% 试跳。② 空手摸高 2 次确认状态。' +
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
      sets: src.sets, reps: src.reps, acc: [...src.acc], nordic: [...src.nordic],
      jump: [...src.jump], box: src.box, load: src.load, rest: 120
    };
    if (deload) {
      p.sets = Math.max(2, p.sets - 1);
      p.acc = [Math.max(2, p.acc[0] - 1), p.acc[1]];
      p.jump = [Math.max(2, p.jump[0] - 1), p.jump[1]];
    }
    if (taper) {
      p.sets = 2; p.reps = 4; p.acc = [2, 6]; p.nordic = [2, 5]; p.jump = [2, 2]; p.box = 0;
    }

    let contacts = 0;
    if (plan === 'power') contacts = deload ? 40 : taper ? 25 : src.contacts;
    else if (plan === 'speed') contacts = taper ? 10 : 12;
    else if (plan === 'skill') contacts = taper ? 12 : 22;
    else if (['assess', 'test', 'challenge'].includes(plan)) contacts = 12;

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