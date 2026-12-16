'use strict';

/* 计划的骨架：日期由起始日推算，每天的训练类型按星期排，例外写在 overrides 里。 */
const PLAN_META = {
  start: '2026-12-15',
  end: '2027-03-24',
  rim: 305,
  target: 320,
  cap: 130,
  tests: [1, 29, 57, 85, 100],
  deloadWeeks: [4, 8, 12],
  week: ['strengthA', 'power', 'active', 'strengthB', 'speed', 'skill', 'rest'],
  overrides: {
    1: 'assess', 29: 'test', 57: 'test', 85: 'test', 100: 'challenge',
    92: 'strengthA', 93: 'active', 94: 'active', 95: 'rest',
    96: 'skill', 97: 'rest', 98: 'rest', 99: 'active'
  },
  blocks: [
    {id: 1, name: '基础与落地', from: 1, to: 28,
     goal: '把深蹲、髋主导力量和单脚稳定性练到能承受后续弹跳量；学会无声落地。第 4 周减量。'},
    {id: 2, name: '力量与转化', from: 29, to: 56,
     goal: '力量上强度（背包加到 15～22 kg），摸高跳开始追求落地静音和触地时间，把力量转成起跳速度。第 8 周减量。'},
    {id: 3, name: '最大功率', from: 57, to: 84,
     goal: '重力量（背包 22～30 kg）与最大努力摸高交替推进，跳跃日也带力量加餐，接触次数到峰值。第 12 周减量。'},
    {id: 4, name: '峰值与挑战', from: 85, to: 100,
     goal: '砍掉一半以上训练量，只保留高质量少次数，把状态留到第 100 天。'}
  ]
};