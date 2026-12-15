const MOVES = {
  squat: ['深蹲', '双脚约肩宽，脚掌踩稳。屈髋屈膝下蹲，再站直。负重时把装书的背包抱在胸前。', '力量'],
  split: ['分腿蹲', '前后脚分开站稳，前脚全掌着地。垂直下蹲再站起，左右侧都要做。', '力量'],
  bridge: ['臀桥', '仰卧屈膝，脚跟踩稳。抬髋至肩、髋、膝大致成一条线，再缓慢放下。', '力量'],
  calf: ['提踵', '扶墙保持平衡，抬起脚跟，缓慢放下。单脚版把另一脚略抬起，左右侧交替。', '力量'],
  bentcalf: ['屈膝提踵', '轻扶墙，双膝保持微弯。抬起并慢慢放下脚跟，过程中保持膝盖角度。', '力量'],
  jump: ['摆臂纵跳', '双脚约肩宽，轻屈髋膝，双臂向后再向上摆。落地屈膝缓冲，站稳后再做下一次。', '弹跳'],
  onefoot: ['单脚助跑起跳', '从熟悉的位置跑 3～5 步，用惯用起跳脚蹬地，另侧膝盖上提，同一只手向上伸。留出落地空间。', '球场'],
  twofoot: ['双脚助跑起跳', '从同一位置助跑，最后两脚依次踏下，双臂向上摆，用测试的同一只手摸高，稳稳落地。', '球场'],
  reach: ['站立摸高', '穿打球的鞋，脚跟贴地，用一只手尽量上伸，记下指尖高度。复测沿用相同场地、鞋和机位。', '测量'],
  ball: ['持球起跳', '沿熟悉步点收球起跳，把球向上送。先在够得到的高度练，空中保持控球，落地留有空间。', '球场']
};
const EASY_KINDS = ['恢复','休息','赛前休息'];
function isEasy(day) { return EASY_KINDS.includes(day.kind); }
function stage(day) {
  if (day <= 14) return '基础与测试';
  if (day <= 42) return '力量与摸高';
  if (day <= 70) return '起跳与控球';
  if (day <= 91) return '扣篮专项';
  return '减量与挑战';
}
function step(title, dose, tip, videos = [], rounds = 1, rest = 0) {
  return {title, dose, tip, videos, rounds, rest};
}
function workout(day, takeoff) {
  const n = day.day, d = day.kind;
  const approach = takeoff === 'twofoot' ? 'twofoot' : 'onefoot';
  if (isEasy(day)) return [step(d === '恢复' ? '轻松走一走' : '让双腿恢复', d === '恢复' ? '按需 10～20 分钟' : '照常活动',day.drill)];
  const court = !['居家力量','弹跳＋力量','减量训练'].includes(d);
  const warm = step('动态热身', '约 8 分钟', '快走或慢跑 3 分钟，深蹲和提踵各 10 次。'+(d === '居家力量' ? '' : '再做 3 次由轻到重的试跳。'), ['squat','calf']);
  const approachStep = (quantity, note, count, id=approach) =>
    step(MOVES[id][0],quantity,note+' 每跳休约 2 分钟。',[id],count,120);
  if (d === '起跳测试') return [warm,
    step('量站立摸高','1 次测量',MOVES.reach[1],['reach']),
    approachStep('2 跳','每次用同一只手摸高，记最好值。',2,'onefoot'),
    approachStep('2 跳','用刚才那只手摸高。比较两种跳法的高度和落地稳定性。',2,'twofoot')];
  if (d === '摸高复测') {
    const steps=[warm,approachStep('3 跳','沿用相同机位、步点和摸高手，记录最好高度和摸筐次数。',3)];
    if(n>=54) steps.push(step('持球试跳（可选）','至多 2 跳','腿轻快、落地稳定时再做。也可直接结束并按实际情况打卡。',['ball'],2,120));
    return steps;
  }
  if (d === '百日挑战') return [warm,approachStep('2 跳','空手确认当天高度和步点。',2),
    step('挑战当前高度','3 跳，可增加到 5 跳','先选择适合自己的筐高和球。试跳之间休息约 2 分钟。记录筐高、球号与成功次数。',['ball'],3,120)];
  if (d === '试跑找节奏') return [warm,approachStep('3 跳，可增加到 4 跳','用七成力，找回熟悉的步点。',3)];
  if (d === '助跑起跳') return [warm,approachStep('4 跳，可增加到 6 跳','前两次慢一点，固定起跑位置和摸高手。',4)];
  if (d === '助跑摸高') return [warm,approachStep('6 跳，可增加到 8 跳','前两次找步点，其余瞄准同一目标。',6)];
  if (court) {
    const early=d === '摸高＋持球';
    return [warm,approachStep(early?'4 跳':'2 跳','空手助跑摸高，观察高度与落地。',early?4:2),
      step(early?'持小球起跳':'持球试扣',early?'2 跳，可增加到 4 跳':'4 跳，可增加到 6 跳','先在低筐练收球。空手三跳至少两次摸筐后可试标准筐小球；小球能扣进、手掌部分越筐再试 7 号球。只有标准筐时，选够得到的目标向上送球。',['ball'],early?2:4,120)];
  }
  const easyWeek=[4,8,12].includes(Math.ceil(n/7));
  const strength=(id,name,sets,reps,tip=MOVES[id][1]) => step(name,sets+' 组 × '+reps,tip,[id],sets,75);
  if (d === '居家力量') {
    const sets=n<=14 || easyWeek ? 2 : 3;
    return [warm,strength('squat',n<=14?'徒手深蹲':easyWeek?'轻负重深蹲':'背包深蹲',sets,'8 次'),
      strength('bridge','臀桥',sets,'10 次'),strength('bentcalf','屈膝提踵',2,'12 次')];
  }
  const taper=d === '减量训练', sets=easyWeek || taper ? 1 : 2;
  const reps=n>14 && n<=42 && !easyWeek ? 3 : 2;
  return [warm,step('摆臂纵跳',(taper?2:3)+' 组 × '+reps+' 次',MOVES.jump[1]+(n<=14?' 今天用七八成力。':''),['jump'],taper?2:3,120),
    strength('split','分腿蹲',sets,'每侧 '+(taper?6:8)+' 次'),
    strength('calf','单脚提踵',sets,'每侧 '+(taper?10:12)+' 次')];
}
