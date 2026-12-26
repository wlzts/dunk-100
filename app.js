'use strict';
const $ = s => document.querySelector(s);
const main = $('#main'), dialog = $('#panel'), box = $('#dialog-inside'), stageEl = $('#stage');
const KEY = 'dunk100.v2.', LEGACY = 'airtime100.20261215.';
let selected, tab, toastTimer, canSave = true;
const memory = new Map();

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const round1 = n => Math.round(n * 10) / 10;

function todayISO() {
  return new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
}
function dayNow() {
  const date = todayISO();
  return DAYS.find(x => x.date === date)?.day ?? (date < DAYS[0].date ? 1 : 100);
}
function get(key) {
  try { const raw = localStorage.getItem(KEY + key); return raw === null ? (memory.get(key) ?? null) : JSON.parse(raw); }
  catch { return memory.get(key) ?? null; }
}
function put(key, val) {
  memory.set(key, val);
  try { if (val === null) localStorage.removeItem(KEY + key); else localStorage.setItem(KEY + key, JSON.stringify(val)); canSave = true; }
  catch { canSave = false; }
}
function toast(text) {
  const el = $('#notice'); el.textContent = text; clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.textContent = '', 4200);
}
function logFor(n) { return get('log.' + n); }
function loggedDays() { return DAYS.filter(d => logFor(d.day)?.status); }
function doneDays() { return loggedDays().filter(d => logFor(d.day).status !== '跳过'); }
function canLog(d) { return d.date <= todayISO(); }

const DEFAULT_PROFILE = {standing:235, rim:305, ball:'3号', takeoff:'onefoot'};
function profile() { return Object.assign({}, DEFAULT_PROFILE, get('profile') || {}); }
function saveProfile(patch) { put('profile', Object.assign(profile(), patch)); }
function bestHeight() {
  const values = DAYS.map(d => Number(logFor(d.day)?.height)).filter(h => h > 0);
  return values.length ? Math.max(...values) : null;
}
function jumpOf() { const best = bestHeight(), p = profile(); return best ? round1(best - p.standing) : null; }
function targetHand() { return profile().rim + 15; }
function toTarget() { const best = bestHeight(); return best ? round1(targetHand() - best) : null; }

function btn(action, title, cls = 'secondary', extra = '') {
  return `<button type="button" class="${cls}" data-action="${action}" ${extra}>${title}</button>`;
}
function hide() { if (dialog.open) dialog.close(); }
function modal(title, body) {
  box.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2>${btn('close','×','close','aria-label="关闭"')}</div>${body}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.addEventListener('close', () => { box.innerHTML = ''; });

function today() { return DAYS[selected - 1]; }
function watch(id, autoplay = false) {
  const m = moveInfo(id);
  if (m.video) return `<video class="player" controls loop muted playsinline ${autoplay ? 'autoplay' : ''} preload="metadata" aria-label="${esc(m.name)}动作示意"><source src="videos/${m.file || id}.mp4" type="video/mp4"></video>`;
  return `<canvas class="player demo-canvas" width="480" height="320" data-demo="${esc(id)}" aria-label="${esc(m.name)}动作示意"></canvas>`;
}
function showVideo(id) {
  const m = moveInfo(id);
  const tag = m.tag ? `<p class="dose">${esc(m.tag)}</p>` : '';
  modal(m.name, watch(id, true) + tag + `<p class="cue">${esc(m.cue)}</p>` + (m.video ? '<p class="sub">无声视频示意，可循环观看。</p>' : '<p class="sub">循环动画示意：看清动作轨迹和节奏，再按要点做。</p>'));
  ensureDemoLoop();
}
function pageHead(title, caption) {
  return `<div class="pagehead"><h1>${esc(title)}</h1><span class="date">${esc(caption)}</span></div>`;
}
function sessionState(day, key) { return get('session.' + day + '.' + key); }

/* ---------- 路由 ---------- */
function route() {
  if (dialog.open) hide();
  if (P) closePlayer(true);
  const hash = location.hash.slice(1);
  tab = ['calendar','library','goals'].includes(hash) ? hash : 'today';
  selected = /^day-(\d{1,3})$/.test(hash) ? Math.min(100, Math.max(1, Number(hash.slice(4)))) : dayNow();
  document.querySelectorAll('[data-tab]').forEach(a => {
    if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  render();
}
function render() {
  if (tab === 'calendar') return calendar();
  if (tab === 'library') return library();
  if (tab === 'goals') return goalsPage();
  return dayView();
}

/* ---------- 训练台 ---------- */
function targetSession(d, log) {
  const ss = sessionsFor(d);
  const pm = ss.find(s => s.key === 'pm'), am = ss.find(s => s.key === 'am');
  if (pm && !log?.sessions?.pm) return {s: pm, fresh: false};
  if (am && !log?.sessions?.am) return {s: am, fresh: false};
  return {s: pm || ss[0], fresh: true};
}
function goLabel(s, fresh) {
  if (fresh) return '再练一遍';
  const st = sessionState(s.day || selected, s.key);
  if (st && !st.finished && Number.isInteger(st.index)) return `继续跟练 · 第 ${st.index + 1} 步`;
  return `▶　开始跟练 · ${s.label}`;
}

function dayView() {
  const d = today(), log = logFor(d.day), isToday = d.date === todayISO();
  const future = d.date > todayISO();
  const sessions = sessionsFor(d);
  const week = d.week;
  const weekDays = DAYS.filter(x => x.week === week);
  const total = doneDays().length;
  const best = bestHeight(), diff = toTarget();
  const plannedLoad = weekLoad(week);
  const doneLoad = weekDays.reduce((sum, x) => sum + (logFor(x.day)?.status && logFor(x.day).status !== '跳过' ? x.contacts : 0), 0);
  const minutes = sessions.reduce((sum, s) => sum + (parseInt(s.minutes) || 0), 0);
  const tg = targetSession(d, log);
  const allDone = sessions.every(s => log?.sessions?.[s.key]);
  const cta = future ? btn('go', '到当天才能跟练', 'primary big', 'disabled')
    : allDone ? btn('go', '✓ 今日已完成 · 再练一遍', 'secondary big', `data-key="${tg.s.key}" data-fresh="1"`)
    : `<button type="button" class="primary big" data-action="go" data-key="${tg.s.key}" data-fresh="${tg.fresh ? 1 : 0}">${emptyStart(tg, d)}</button>`;

  main.innerHTML = pageHead(isToday ? '今日训练' : '训练详情', `${d.date.replaceAll('-','.')}　${d.weekday}　第 ${d.week} 周`)
  + `<div class="topgrid"><section class="hero"><div>
      <div class="hero-meta"><span class="pill">DAY ${pad(d.day)}</span><span>${esc(stage(d.day))}</span>${d.deload ? '<span class="flag">减量周</span>' : ''}${d.taper ? '<span class="flag">收尾周</span>' : ''}</div>
      <h2>${esc(d.title)}</h2>
      <p class="info">${esc(d.place)}　/　${sessions.length > 1 ? '两段共' : ''}约 ${minutes} 分钟</p>
      <div class="chips">
        <span class="chip"><b>RPE ${esc(d.rpe)}</b> 强度</span>
        <span class="chip"><b>${d.contacts}</b> 跳跃接触</span>
        <span class="chip"><b>${sessions.length}</b> 训练段</span>
      </div>
      <p class="track">${best ? `当前摸高 <b>${best} cm</b>　·　弹跳约 <b>${jumpOf()} cm</b>${diff > 0 ? `　·　距扣篮还差 <b>${diff} cm</b>` : '　·　<em>已够到扣篮高度，去试</em>'}` : '还没测基线：第 1 天先量站立摸高和两种起跳。'}</p>
    </div>
    <div class="actions">${cta}${btn('checkin', allDone ? '修改今日打卡' : '直接打卡', 'secondary', future ? 'disabled' : '')}
    ${!isToday ? '<a class="text-btn" href="#today">回到今天</a>' : ''}
    ${future ? '<span class="sub">未来日期可预览，到当天开放跟练和打卡</span>' : '<span class="sub">点开练后按提示做，计时到了会自动切到下一个动作</span>'}</div></section>
    <aside class="progressbox"><div><h2>我的百日进度</h2><div class="progressnum">${total}<small> / 100 天</small></div>
    <div class="progbar"><i style="width:${total}%"></i></div><p class="sub">已完成训练与恢复打卡</p></div>
    <div class="loadbox"><div class="weekhead"><b>本周负荷</b><span>${doneLoad} / ${plannedLoad} 次接触</span></div>
    <div class="progbar small"><i style="width:${plannedLoad ? Math.min(100, doneLoad / plannedLoad * 100) : 0}%"></i></div>
    <p class="sub">周跳跃触地上限 ${PLAN_META.cap} 次（含低强度连续摸高、弓步跳、垫步跳）；跳深单列：每次课 10～20 次，书里中级每周 15～24 次</p></div>
    <div><div class="weekhead"><b>第 ${week} 周</b><a href="#calendar">全部日历 ↗</a></div><div class="week-grid">${weekDays.map(x => `<button data-day="${x.day}" class="${x.day === d.day ? 'selected ' : ''}${logFor(x.day) ? 'logged' : ''}" aria-label="${x.date} ${x.kind}">${x.weekday.slice(1)}<b>${x.date.slice(-2)}</b></button>`).join('')}</div></div></aside></div>`

  + `<div class="sectionhead"><h2>今天怎么练</h2><span class="sub">${sessions.map(s => s.label).join(' + ')}</span></div>`
  + sessions.map(s => sessionCard(d, s, log, future)).join('')

  + `${log ? `<section class="recordbox"><div class="recordhead"><b>本日记录 · ${esc(log.status)}</b><span class="sub">${log.sessions?.am ? '微练✓ ' : ''}${log.sessions?.pm ? '主课✓' : ''}</span></div>
      ${log.height ? `<div class="recordnums"><span>摸高 <b>${esc(log.height)} cm</b></span>${log.rpe ? `<span>RPE ${esc(log.rpe)}</span>` : ''}${log.pain ? `<span>疼痛：${esc(log.pain)}</span>` : ''}</div>` : ''}
      ${log.note ? `<p>${esc(log.note)}</p>` : ''}</section>` : ''}`

  + `<details class="safety" ${isToday ? 'open' : ''}><summary>当日要点、加量规则与安全线</summary>
      <p>${esc(d.cue)}</p>
      ${d.milestone ? `<p class="milestone">${esc(d.milestone)}</p>` : ''}
      <p><b>加量：</b>一组做完还能再做 1～2 次（留 1～2 次余力），才加重量或加次数。背包一次加 1～2 kg，别一次加 5 kg。</p>
      <p><b>减量：</b>连续两天起床时小腿发紧、跟腱按压有酸胀，就把跳跃日改成主动恢复，力量日照做。</p>
      <p><b>停：</b>落地站不稳、连续两跳明显变低、跟腱或膝盖下方刺痛——当天跳跃立刻结束。疼痛持续 3 天、肿胀或影响走路，找运动医学或康复科评估，别自己扛。</p>
    </details>`;
}

/* CTA 文案：先算一次，避免在模板里写复杂表达式 */
function emptyStart(tg) {
  if (tg.fresh) return '再练一遍';
  const st = sessionState(selected, tg.s.key);
  if (st && !st.finished && Number.isInteger(st.index)) return `继续跟练 · 第 ${st.index + 1} 步`;
  return `▶　开始跟练 · ${tg.s.label}`;
}

function sessionCard(d, s, log, future) {
  const done = !!log?.sessions?.[s.key];
  const state = sessionState(d.day, s.key);
  const started = state && !state.finished;
  const label = done ? '已完成' : started ? '▶　继续' : '▶　开始';
  return `<article class="session ${done ? 'is-done' : ''}">
    <header><div><h3>${esc(s.label)}<small>${s.minutes === '—' ? '休息' : '约 ' + s.minutes + ' 分钟'}</small></h3>
    <p class="sub">${esc(s.note || (s.key === 'am' ? '上班间隙 5 分钟做完' : '热身、主项、收尾按顺序做，组间按提示休息'))}</p></div>
    <div class="session-act">${done ? '<span class="badge">✓ 完成</span>' : future ? '<span class="sub">预览日</span>' : btn('go', label, 'primary', `data-key="${s.key}" data-fresh="0"`)}</div></header>
    <details ${s.key === 'pm' ? 'open' : ''}><summary>动作清单 · ${s.steps.length} 个${done ? '（已记录）' : ''}</summary>
      <div class="exercise-list flat">${s.steps.map((x, i) => `<div class="exercise-row"><span class="stepnum">${pad(i + 1)}</span>
        <div class="stepcopy"><b>${esc(x.title)}</b><p>${esc(x.dose)}</p></div>
        ${x.videos.length ? btn('stepvideo', '▷ 示范', 'smallbtn', `data-key="${s.key}" data-index="${i}" aria-label="观看${esc(x.title)}示范"`) : ''}</div>`).join('')}</div>
    </details></article>`;
}

/* ---------- 日历 ---------- */
function calendar() {
  const current = Math.floor((dayNow() - 1) / 7);
  main.innerHTML = pageHead('百日日历', `${PLAN_META.start.replaceAll('-','.')} — ${PLAN_META.end.replaceAll('-','.')}`)
  + `<div class="blockgrid">${PLAN_META.blocks.map(b => `<div class="blockcard"><span>第 ${b.id} 周期</span><b>${esc(b.name)}</b><small>D${b.from}–D${b.to}</small><p>${esc(b.goal)}</p></div>`).join('')}</div>`
  + Array.from({length:15}, (_, i) => {
    const ds = DAYS.filter(x => x.week === i + 1);
    const contacts = weekLoad(i + 1);
    return `<details class="calendar-week" ${i === current ? 'open' : ''}><summary>第 ${i + 1} 周 <small>${ds[0].date.slice(5)} 至 ${ds.at(-1).date.slice(5)}　${esc(stage(ds[0].day))}　接触 ${contacts} 次</small></summary>
    ${ds.map(d => `<button class="calendar-item" data-day="${d.day}"><span class="calendar-day">D${pad(d.day)}</span><small>${d.date.slice(5)}</small><strong>${esc(d.kind)}${d.deload ? ' · 减量' : ''}</strong><span class="sub">${esc(logFor(d.day)?.status || d.weekday)} ›</span></button>`).join('')}</details>`;
  }).join('');
}

/* ---------- 动作库 ---------- */
function library() {
  const tags = [...new Set(Object.values(MOVES).map(m => m.tag))];
  const videoCount = Object.values(MOVES).filter(m => m.video).length;
  const animCount = Object.keys(MOVES).length - videoCount;
  main.innerHTML = pageHead('动作库', `${Object.keys(MOVES).length} 个动作 · 全部带示意（${videoCount} 视频 + ${animCount} 动画）`)
  + tags.map(tag => `<div class="sectionhead"><h2>${esc(tag)}</h2><span class="sub">${Object.values(MOVES).filter(m => m.tag === tag).length} 个</span></div>
    <div class="library">${Object.entries(MOVES).filter(([,m]) => m.tag === tag).map(([id, m]) => `<button class="tile" data-video="${id}"><span class="tag">${m.video ? '视频示意' : '动画示意'}</span><b>${esc(m.name)}</b><small>${esc(m.cue.slice(0, 42))}…</small><span class="play">${m.video ? '▷　播放示范' : '▷　播放动画'}</span></button>`).join('')}</div>`).join('');
}

/* ---------- 目标页 ---------- */
const GATES = [[29, 5], [57, 10], [85, 16], [100, 25]];
function gatesHTML() {
  const p = profile(), best = bestHeight();
  const gain = best ? round1(best - p.standing) : null;
  return GATES.map(([d, g]) => {
    const date = DAYS[d - 1].date.slice(5).replace('-', '.');
    let cls = 'wait', txt = '待测试';
    if (gain !== null) {
      if (gain >= g) { cls = 'ok'; txt = '✓ 过关'; }
      else { cls = 'miss'; txt = `差 ${round1(g - gain)} cm`; }
    }
    const passed = DAYS[d - 1].date <= todayISO();
    if (!passed && gain === null) txt = '未到';
    return `<div class="gate"><b>D${d}</b><span>${date}　弹跳要 +${g} cm（摸高 ${round1(p.standing + g)}）</span><span class="${cls}">${txt}</span></div>`;
  }).join('');
}

function goalsPage() {
  const p = profile(), best = bestHeight(), jump = jumpOf(), diff = toTarget();
  const showDiff = p.rim + 15;
  main.innerHTML = pageHead('目标与预期', '先把话说清楚，再谈训练')
  + `<div class="goal-hero"><div><span class="pill">终点</span><h2>3.05 m 标准筐扣篮</h2>
      <p>按你 180 cm、站立摸高约 ${p.standing} cm 估算：现在摸到 ${best ? best + ' cm' : '篮板下沿（约 290 cm）'}，也就是弹跳约 ${jump ?? 55} cm。要手过筐 15 cm，摸高得到 ${showDiff} cm，弹跳约 ${showDiff - p.standing} cm。</p></div>
      <div class="goalnum"><b>${diff === null ? '待测' : diff > 0 ? '+' + diff : '0'}</b>${diff === null ? '' : '<small>cm</small>'}<p>${diff === null ? '先做第 1 天基线测试' : diff > 0 ? '还差多少摸高' : '已够到扣篮高度'}</p></div></div>`

  + `<div class="sectionhead"><h2>三级别目标</h2><span class="sub">按难度排序，达成一个算一个</span></div>
    <div class="tiergrid">
      <div class="tier"><span>① 摸筐</span><b>摸高 305 cm</b><p>弹跳约 ${305 - p.standing} cm。多数人 8～12 周能摸到，算“能跳”的门槛。</p></div>
      <div class="tier"><span>② 小球扣</span><b>摸高 315～320 cm</b><p>弹跳约 ${315 - p.standing}～${320 - p.standing} cm。3 号或 5 号球从侧面按进，100 天主目标。</p></div>
      <div class="tier"><span>③ 标准球扣</span><b>摸高 325 cm 以上</b><p>弹跳约 ${325 - p.standing} cm。7 号球要抓得住、举得稳，通常需要更长时间。</p></div>
    </div>`

  + `<div class="sectionhead"><h2>进度门槛 · 是否在扣篮节奏上</h2><span class="sub">每次测试日填了摸高，这里自动更新</span></div>
    <div class="gates">${gatesHTML()}</div>
    <p class="sub" style="margin-top:8px">门槛按“100 天能扣篮”的节奏设：D29 +5、D57 +10、D85 +16、D100 +25 cm。差 3 cm 以内：背包加 2 kg、睡够 7.5 小时、跳深加 1 组。差 6 cm 以上：把目标改成摸筐（+10～12 cm），周期拉长到 5～6 个月，别硬上标准筐伤肩伤膝。</p>`

  + `<div class="sectionhead"><h2>现实预期</h2><span class="sub">这句不能省</span></div>
    <div class="notebox"><p>100 天、每周 2 次综合课 + 白天力量微练，多数 20～35 岁、有运动基础的人能涨 <b>10～18 cm</b> 弹跳；少数对训练反应好的人能到 20 cm 上下。从 55 cm 到扣篮需要的 80～85 cm，是 <b>25～30 cm</b> 的跨度——<b>没有任何训练计划能保证你扣篮</b>，谁保证谁是在骗你。</p>
    <p>这份计划能做的是把概率拉到最高：按《弹跳圣经》中级“均衡型”路线排——深蹲、硬拉做 6→3 次的每周递增波浪，跳蹲用轻负重（深蹲的 10%～30%），跳深从 30 cm 起、第 2 周期升到 45 cm（18 英寸），连续摸高、节奏弓步跳与垫步跳保证连续起跳与弹性反应，A/B 两节课跳与力量的先后顺序对调。弹性动作清单参照子章老师《零基础逆袭弹跳，无器械弹跳爆发力训练（完整跟练）》（BV1Cr4y1P7hj）。计划的目标顺序是：<b>先稳定摸到 3.05 m 筐，再用 3 号球在 3.05 m 上扣进，最后才谈 7 号球。</b></p></div>`

  + `<div class="sectionhead"><h2>我的数据</h2><span class="sub">改了自动重算</span></div>
    <form class="form profile" id="profile-form">
      <div class="choice"><label>站立摸高（cm）<input id="p-standing" type="number" min="150" max="280" step="0.5" value="${esc(p.standing)}"></label>
      <label>目标筐高（cm）<input id="p-rim" type="number" min="250" max="350" step="5" value="${esc(p.rim)}"></label></div>
      <div class="choice"><label>计划用球<select id="p-ball"><option ${p.ball === '3号' ? 'selected' : ''}>3号</option><option ${p.ball === '5号' ? 'selected' : ''}>5号</option><option ${p.ball === '7号' ? 'selected' : ''}>7号</option></select></label>
      <label>主练起跳<select id="p-takeoff"><option value="onefoot" ${p.takeoff === 'onefoot' ? 'selected' : ''}>单脚</option><option value="twofoot" ${p.takeoff === 'twofoot' ? 'selected' : ''}>双脚</option></select></label></div>
      <p class="sub">站立摸高：靠墙站直、手尽量上伸的指尖高度。没有量过就先用 235 cm，第 1 天务必实测。</p>
      <div class="dialog-actions"><button class="primary">保存个人数据</button></div>
    </form>`

  + `<div class="sectionhead"><h2>摸高曲线</h2><span class="sub">每次打卡填了摸高，这里就多一个点</span></div>
    <div class="chartbox">${chart()}</div>`

  + `<div class="sectionhead"><h2>执行规则</h2><span class="sub">比计划表更重要</span></div>
    <div class="rules"><ul>
      <li><b>每周 2 次综合课（周一综合 A、周四综合 B）+ 上班只做一项力量微练 5 分钟。</b>其余天主动恢复或全休；两次综合课之间至少隔 1 个全休日（书里中级每周 2 练、间隔至少 2 天）。第 4、8、12 周自动减次数、重量不降，并在复测日测试。</li>
      <li><b>A 课跳在前、力量在后；B 课把力量放前面、跳放后面</b>（书里均衡型中级计划的做法）。</li>
      <li><b>力量：</b>深蹲 2×6 → 4×4 → 第二阶段 3×6 → 2×3（强度区间从 70% 推到 90%），背包 10 → 30 kg、RPE 7 → 8～9，组间休 3 分钟；配硬拉 2×6 → 3×3，再做背包跳蹲（轻负重，书里是杠铃 10%～30% 最大深蹲重量）。</li>
      <li><b>弹性（plyometric）：</b>参照子章老师跟练清单——垫步跳（短助跑弹性）、节奏弓步跳、箱式深蹲跳、徒手深蹲跳、连续摸高跳、单腿箱跳、跳深；登山跑收尾心肺与核心。跳深每次课只做 10～20 次：站在 30→45 cm 台阶上迈下，脚跟不沾地，触地 0.2～0.5 秒内向上跳，宁可少做。</li>
      <li><b>热身不能省：</b>动态热身 + 髋屈肌拉伸（对抗肌）+ 第一项动作的 2～3 组递增热身组，每组 ≤6 次（书：别慢跑十分钟当热身）。</li>
      <li><b>书里的门槛：</b>深蹲不到 1.5 倍体重的人先补力量；宿舍背包顶到 30 kg 就是上限，所以这一版把“重”和“快”压在同一节课里。睡 7.5 小时，蛋白 1.6 g/kg；体脂超 10% 用 60% 最大心率步行 20～30 分钟，不做长时间慢跑。</li>
      <li><b>疼痛规则：</b>跟腱、膝盖下方、胫骨刺痛就停跳跃；持续 3 天或影响走路，去看运动医学。</li>
    </ul></div>`

  + `<div class="sectionhead"><h2>宿舍装备</h2><span class="sub">一个背包 + 一个台阶（30 cm 起，进阶 45 cm）</span></div>
    <div class="equip"><span>结实的背包（书 + 水瓶，可加到 25～30 kg）</span><span>床沿或一把结实椅子</span><span>一个结实的台阶或矮凳（30 cm 高起步，第 2 周期起 45 cm≈18 英寸，找不到 45 cm 就继续用 30 cm）</span><span>一条毛巾或瑜伽垫（减噪 + 垫脚）</span><span>胶带一卷（墙上贴摸高线）</span><span>3 号 / 5 号球，或一个枕头</span><span>走廊 3 步的助跑空间（约 3 米）</span></div>
    <p class="sub">17 个动作（含测量）全部在宿舍和走廊完成，动作名按《弹跳圣经》中级“均衡型”计划改编，弹性部分参考子章老师跟练：垫步跳、连续摸高跳、节奏弓步跳、跳深、箱式深蹲跳、徒手深蹲跳、单腿箱跳、背包跳蹲、背包深蹲、背包硬拉、分腿蹲、单脚提踵、登山跑、死虫、助跑摸高、持球按压、站立摸高。晚上十点后把连续摸高、跳深、箱式深蹲跳、单腿箱跳换成提踵与核心，别吵室友。</p>`;

  $('#profile-form').onsubmit = e => {
    e.preventDefault();
    const standing = Number($('#p-standing').value), rim = Number($('#p-rim').value);
    if (!(standing >= 150 && standing <= 280) || !(rim >= 250 && rim <= 350)) return toast('数值超出范围，检查一下');
    saveProfile({standing: round1(standing), rim, ball: $('#p-ball').value, takeoff: $('#p-takeoff').value});
    toast('已保存，目标差已重算'); render();
  };
}

function chart() {
  const pts = DAYS.map(d => ({day:d.day, h:Number(logFor(d.day)?.height)})).filter(p => p.h > 0);
  if (pts.length < 2) return '<p class="sub">至少两次打卡填了摸高，曲线才会出来。第 1、29、57、85、100 天都是测试日。</p>';
  const W = 560, H = 200, L = 38, R = 16, T = 16, B = 28;
  const hs = pts.map(p => p.h);
  const target = targetHand();
  const min = Math.min(...hs, target) - 3, max = Math.max(...hs, target) + 3;
  const x = d => L + (d - 1) / 99 * (W - L - R);
  const y = h => T + (max - h) / (max - min) * (H - T - B);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.day).toFixed(1)} ${y(p.h).toFixed(1)}`).join(' ');
  const dots = pts.map(p => `<circle cx="${x(p.day).toFixed(1)}" cy="${y(p.h).toFixed(1)}" r="4"></circle>`).join('');
  const labels = pts.map((p, i) => (i === pts.length - 1 || pts.length <= 4) ? `<text x="${x(p.day).toFixed(1)}" y="${(y(p.h) - 9).toFixed(1)}" text-anchor="middle">${p.h}</text>` : '').join('');
  const grid = [0, .5, 1].map(k => {
    const h = min + (max - min) * k;
    return `<line x1="${L}" x2="${W - R}" y1="${y(h).toFixed(1)}" y2="${y(h).toFixed(1)}"></line><text x="${L - 6}" y="${(y(h) + 4).toFixed(1)}" text-anchor="end">${Math.round(h)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="摸高变化曲线">
    <g class="grid">${grid}</g>
    <line class="target" x1="${L}" x2="${W - R}" y1="${y(target).toFixed(1)}" y2="${y(target).toFixed(1)}"></line>
    <text class="targetlabel" x="${W - R}" y="${(y(target) - 6).toFixed(1)}" text-anchor="end">扣篮线 ${target}</text>
    <path class="curve" d="${line}"></path>${dots}${labels}
    <text x="${L}" y="${H - 8}">D1</text><text x="${W - R}" y="${H - 8}" text-anchor="end">D100</text>
  </svg>`;
}

/* ---------- 打卡 ---------- */
const PAIN = ['无', '轻微', '明显'];
function checkin(finishedKey) {
  const d = today();
  if (!canLog(d)) return toast('这一天还没到，先按计划预览');
  const old = logFor(d.day) || {};
  const testing = PLAN_META.tests.includes(d.day);
  const sessions = sessionsFor(d);
  const doneBits = sessions.map(s => old.sessions?.[s.key] ? `${s.label}✓` : '').filter(Boolean).join('　');
  modal('第 ' + d.day + ' 天打卡', `<form class="form" id="check-form"><p class="sub">${esc(d.date)}　${esc(d.kind)}${doneBits ? '　·　' + esc(doneBits) : ''}</p>
    <label for="status">今天的执行情况</label><select id="status">${['完成','调整','跳过'].map(x => `<option ${x === (old.status || '完成') ? 'selected' : ''}>${x}</option>`).join('')}</select>
    <div class="choice"><label>摸高（cm，选填）<input id="height" type="number" min="150" max="400" step="0.5" value="${esc(old.height || '')}" placeholder="${testing ? '今天必须测' : '有测试就填'}"></label>
    <label>用力程度 RPE<select id="rpe">${['','5','6','7','8','9','10'].map(x => `<option value="${x}" ${String(old.rpe || '') === x ? 'selected' : ''}>${x || '—'}</option>`).join('')}</select></label></div>
    <div class="choice"><label>疼痛（跟腱/膝/胫骨）<select id="pain">${PAIN.map(x => `<option ${x === (old.pain || '无') ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <label>完成情况<select id="which"><option value="">未分时段</option>${sessions.map(s => `<option value="${s.key}" ${finishedKey === s.key ? 'selected' : ''}>${s.label}${old.sessions?.[s.key] ? '（已完成）' : ''}</option>`).join('')}</select></label></div>
    <label for="note">${testing ? '测试成绩与感受' : '训练记录（选填）'}</label>
    <textarea id="note" maxlength="600" placeholder="${testing ? '例如：单脚 296，双脚 292，落地都稳' : '例如：深蹲 16 kg 4×8，最后一组还快'}">${esc(old.note || '')}</textarea>
    <p class="sub">记录只存在这台电脑的浏览器里。换设备前在页底导出备份。</p>
    <div class="dialog-actions"><button class="primary">保存打卡</button></div></form>`);
  box.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const heightRaw = box.querySelector('#height').value;
    const height = heightRaw === '' ? '' : round1(Number(heightRaw));
    if (height && !(height > 150 && height < 400)) return toast('摸高填 150～400 cm 之间');
    const which = box.querySelector('#which').value;
    if (testing && !height && which !== 'am' && box.querySelector('#status').value !== '跳过') return toast('测试日请填摸高；只做了微练就把“完成情况”选成微练');
    const sessionsDone = Object.assign({}, old.sessions);
    if (which) sessionsDone[which] = true;
    put('log.' + d.day, {
      status: box.querySelector('#status').value,
      height: height || '',
      rpe: box.querySelector('#rpe').value,
      pain: box.querySelector('#pain').value,
      note: box.querySelector('#note').value.trim(),
      sessions: sessionsDone
    });
    if (which) put('session.' + d.day + '.' + which, null);
    hide(); render();
    toast(canSave ? '已保存第 ' + d.day + ' 天' : '浏览器存不了，先导出备份');
  };
}

/* ---------- 记录管理 ---------- */
function manage() {
  modal('管理打卡记录', `<div class="manage"><p>记录存在当前浏览器。换设备前导出 JSON，在新设备导入即可。导入只补当前设备缺的记录。</p>
    <div>${btn('export', '导出打卡备份', 'primary')}</div><label>导入备份 <input id="import" type="file" accept=".json,application/json"></label>
    <p class="sub">当前记录 ${loggedDays().length} 天，含个人数据与主练跳法。</p></div>`);
  document.querySelector('#import').onchange = async e => {
    try {
      const file = e.target.files[0];
      if (!file || file.size > 500000) throw Error();
      const data = JSON.parse(await file.text());
      const legacy = data.format === 'airtime100-v1';
      if (!legacy && data.format !== 'dunk100-v2') throw Error();
      if (!Array.isArray(data.records) || data.records.length > 100) throw Error();
      let added = 0;
      for (const x of data.records) {
        if (!Number.isInteger(x.day) || x.day < 1 || x.day > 100) throw Error();
        if (!['完成','调整','跳过'].includes(x.status)) throw Error();
        const day = DAYS[x.day - 1];
        if (!canLog(day) || logFor(x.day)) continue;
        const height = x.height === '' || x.height == null ? '' : round1(Number(x.height));
        if (height && !(height > 150 && height < 400)) throw Error();
        put('log.' + x.day, {status:x.status, height: height || '', rpe:x.rpe || '', pain:x.pain || '无', note:String(x.note || '').slice(0, 600), sessions:x.sessions || {}});
        added++;
      }
      if (data.profile) put('profile', Object.assign(profile(), data.profile));
      else if (legacy && data.takeoff) saveProfile({takeoff: data.takeoff});
      hide(); render(); toast('已补入 ' + added + ' 天记录');
    } catch { toast('导入失败，请选本网页导出的备份'); }
  };
}
function backup() {
  const data = {format: 'dunk100-v2', profile: profile(), records: loggedDays().map(d => ({day:d.day, ...logFor(d.day)}))};
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type:'application/json'}));
  const a = document.createElement('a');
  a.href = url; a.download = '起跳日记-' + todayISO() + '.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- 旧版记录迁移 ---------- */
function migrate() {
  if (get('migrated')) return;
  try {
    const takeoff = localStorage.getItem(LEGACY + 'takeoff');
    if (takeoff === 'onefoot' || takeoff === 'twofoot') saveProfile({takeoff});
    let moved = 0;
    for (let n = 1; n <= 100; n++) {
      const raw = localStorage.getItem(LEGACY + 'log.' + n);
      if (!raw) continue;
      const old = JSON.parse(raw);
      if (!old || !old.status || logFor(n)) continue;
      put('log.' + n, {status:old.status, height:old.height ? round1(Number(old.height)) : '', rpe:'', pain:'无', note:String(old.note || ''), sessions:{pm:true}});
      moved++;
    }
    put('migrated', true);
    if (moved) setTimeout(() => toast('已把旧版 ' + moved + ' 天记录迁到新版'), 600);
  } catch {}
}

/* ---------- 事件 ---------- */
document.addEventListener('click', e => {
  const pb = e.target.closest('[data-p]');
  if (pb && stageEl.contains(pb)) { playerAct(pb.dataset.p); return; }
  const vb = e.target.closest('[data-vid]');
  if (vb && stageEl.contains(vb)) { videoIdx = Number(vb.dataset.vid); return renderPlayer(); }
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.day) { location.hash = 'day-' + b.dataset.day; return; }
  if (b.dataset.video) { showVideo(b.dataset.video); return; }
  switch (b.dataset.action) {
    case 'go': if (!b.disabled) openPlayer(b.dataset.key, b.dataset.fresh === '1'); break;
    case 'stepvideo': {
      const s = sessionsFor(today()).find(x => x.key === b.dataset.key)?.steps[Number(b.dataset.index)];
      if (s && s.videos.length) showVideo(s.videos[0]); break;
    }
    case 'checkin': checkin(b.dataset.key); break;
    case 'close': hide(); break;
    case 'export': backup(); break;
  }
});
$('#records').onclick = manage;
window.addEventListener('hashchange', () => route());
window.addEventListener('storage', () => { if (!dialog.open && !P) render(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !dialog.open && !P && ['','#today'].includes(location.hash)) route(); });

migrate();
route();
