'use strict';

/* 计划的骨架：日期由起始日推算，每天的训练类型按星期排，例外写在 overrides 里。 */
const PLAN_META = {
  start: '2026-12-15',
  end: '2027-03-24',
  rim: 305,
  target: 320,
  cap: 350,
  tests: [1, 29, 57, 85, 100],
  deloadWeeks: [4, 8, 12],
  week: ['comboA', 'active', 'rest', 'comboB', 'active', 'rest', 'rest'],
  overrides: {
    1: 'assess', 29: 'test', 57: 'test', 85: 'test', 100: 'challenge',
    92: 'comboA', 93: 'active', 94: 'rest', 95: 'rest',
    96: 'skill', 97: 'rest', 98: 'rest', 99: 'active'
  },
  blocks: [
    {id: 1, name: '基础与均衡', from: 1, to: 28,
     goal: '按《弹跳圣经》中级“均衡型”第一阶段波浪：连续摸高 2→4×10、节奏弓步跳、30 cm 跳深 3×5→5×4、跳蹲、硬拉、深蹲。背包 10→24 kg，组间 3 分钟。第 4 周次数减、重量不降。'},
    {id: 2, name: '换挡进阶', from: 29, to: 56,
     goal: '换书里第二阶段动作：单腿箱跳、箱式蹲跳、跳深升到 45 cm（18 英寸）、跳蹲加重、深蹲进入 75%→90% 强度区间、硬拉；背包 22→30 kg。第 8 周减量复测。'},
    {id: 3, name: '强化', from: 57, to: 84,
     goal: '回到第一阶段波浪但负重顶到 26～30 kg、跳深 45 cm：深蹲 4×4→3×3 重而快，连续摸高 4×10，节奏弓步跳 3×10/侧。第 12 周减量复测。'},
    {id: 4, name: '峰值与挑战', from: 85, to: 100,
     goal: '第二阶段减量版：跳跃组数砍半、重量维持 22～26 kg，速度优先，把状态留到第 100 天。'}
  ]
};