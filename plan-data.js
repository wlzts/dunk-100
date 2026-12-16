'use strict';

/* 计划的骨架：日期由起始日推算，每天的训练类型按星期排，例外写在 overrides 里。 */
const PLAN_META = {
  start: '2026-12-15',
  end: '2027-03-24',
  rim: 305,
  target: 320,
  cap: 180,
  tests: [1, 29, 57, 85, 100],
  deloadWeeks: [4, 8, 12],
  week: ['strengthA', 'power', 'active', 'strengthB', 'speed', 'contrast', 'rest'],
  overrides: {
    1: 'assess', 29: 'test', 57: 'test', 85: 'test', 100: 'challenge',
    92: 'strengthA', 93: 'active', 94: 'active', 95: 'rest',
    96: 'skill', 97: 'rest', 98: 'rest', 99: 'active'
  },
  blocks: [
    {id: 1, name: '基础与落地', from: 1, to: 28,
     goal: '把深蹲、硬拉、单腿力量练对，学会无声落地；跳跃量从低起步。背包 12～16 kg，第 4 周减量。'},
    {id: 2, name: '力量强化', from: 29, to: 56,
     goal: '重力量上到 5 组 × 6 次、背包 16～24 kg；周六开始“重蹲 + 立刻起跳”复合组，把力量转成起跳速度。第 8 周减量。'},
    {id: 3, name: '最大功率', from: 57, to: 84,
     goal: '力量日 5×5 重蹲、背包 22～30 kg；周二加入 30 cm 落地弹起，周五助跑全速起跳，跳跃周负荷到峰值。第 12 周减量。'},
    {id: 4, name: '峰值与挑战', from: 85, to: 100,
     goal: '训练量砍掉一半以上，重量和起跳速度不降，把状态留到第 100 天。'}
  ]
};