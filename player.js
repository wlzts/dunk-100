'use strict';
/* 跟练播放器：倒计时、组间休息、提示音、进度保存。与 app.js 共用全局作用域。 */
let plTimer = null, wakeLock = null, P = null, videoIdx = 0, ac = null;
const RING_C = 2 * Math.PI * 88, SND = 'dunk100.sound';
let plSound = (() => { try { return localStorage.getItem(SND) !== '0'; } catch { return true; } })();

function curSteps() { return sessionsFor(DAYS[P.day - 1]).find(s => s.key === P.key)?.steps || []; }
function curStep() { return curSteps()[P.index]; }
function saveP() {
  if (!P) return;
  put('session.' + P.day + '.' + P.key, {index: P.index, round: P.round, phase: P.phase === 'rest' ? 'rest' : 'work', endAt: P.phase === 'rest' ? P.endAt : 0, t0: P.t0, finished: P.phase === 'done'});
}

function openPlayer(key, fresh = false) {
  const d = today();
  if (!canLog(d)) return toast('这一天还没到，先按计划预览');
  const s = sessionsFor(d).find(x => x.key === key);
  if (!s) return;
  const old = sessionState(d.day, key);
  if (!fresh && old && !old.finished && Number.isInteger(old.index) && old.index < s.steps.length) {
    P = {key, day: d.day, index: old.index, round: old.round || 1, phase: old.phase === 'rest' ? 'rest' : 'work', endAt: old.endAt || 0, total: 0, t0: old.t0 || Date.now()};
    if (P.phase === 'rest' && P.endAt <= Date.now()) { P.phase = 'work'; P.endAt = 0; }
  } else {
    P = {key, day: d.day, index: 0, round: 1, phase: 'work', endAt: 0, total: 0, t0: Date.now()};
  }
  stageEl.hidden = false; document.body.style.overflow = 'hidden';
  beepInit(); keepAwake(true);
  window.addEventListener('keydown', plKeys);
  enterStep();
}

function enterStep() {
  if (!P) return;
  const s = curStep();
  P.phase = 'work';
  if (s.secs > 0) { P.total = s.secs; P.endAt = Date.now() + s.secs * 1000; } else { P.total = 0; P.endAt = 0; }
  saveP(); renderPlayer(); startTick();
}

function startTick() {
  clearInterval(plTimer); plTimer = null;
  if (!P || !P.endAt) return;
  const tick = () => {
    if (!P || !P.endAt) return;
    const left = Math.max(0, Math.ceil((P.endAt - Date.now()) / 1000));
    paintTime(left);
    if (left <= 0) { clearInterval(plTimer); plTimer = null; if (P.phase === 'rest') { beep(2); P.phase = 'work'; enterStep(); } else { beep(3); completeRound(); } }
  };
  tick();
  if (P && P.endAt) plTimer = setInterval(tick, 250);
}
function paintTime(left) {
  const t = $('#pl-time'), f = $('#pl-fill');
  if (!t) return;
  t.textContent = Math.floor(left / 60) + ':' + pad(left % 60);
  if (f && P && P.total) f.style.strokeDashoffset = String(RING_C * (1 - Math.min(1, left / P.total)));
}

function completeRound() {
  if (!P) return;
  clearInterval(plTimer); plTimer = null;
  const s = curStep();
  if (P.round < s.rounds) {
    P.round++;
    if (s.rest > 0) {
      P.phase = 'rest'; P.total = s.rest; P.endAt = Date.now() + s.rest * 1000;
      beep(1); saveP(); renderPlayer(); startTick();
    } else enterStep();
  } else nextStep();
}
function nextStep() {
  const steps = curSteps();
  if (P.index + 1 >= steps.length) return finishPlayer();
  P.index++; P.round = 1; enterStep();
}
function prevStep() {
  if (!P) return;
  if (P.index === 0 && P.round === 1) return;
  if (P.round > 1) P.round--; else { P.index = Math.max(0, P.index - 1); P.round = curSteps()[P.index].rounds; }
  enterStep();
}
function skipStep() {
  const steps = curSteps();
  if (P.index + 1 >= steps.length) return finishPlayer();
  P.index++; P.round = 1; enterStep();
}
function finishPlayer() {
  clearInterval(plTimer); plTimer = null;
  P.phase = 'done'; P.endAt = 0;
  saveP();
  beep(4); renderPlayer();
}
function closePlayer(silent = false) {
  clearInterval(plTimer); plTimer = null;
  window.removeEventListener('keydown', plKeys);
  keepAwake(false);
  if (stageEl) { stageEl.hidden = true; stageEl.innerHTML = ''; }
  document.body.style.overflow = '';
  const wasIn = !!P;
  P = null;
  if (!silent && wasIn) render();
}

function renderPlayer() {
  if (!P) return;
  const d = DAYS[P.day - 1], s = sessionsFor(d).find(x => x.key === P.key);
  const steps = s.steps;
  const totalRounds = steps.reduce((a, x) => a + x.rounds, 0);
  let doneRounds = 0;
  for (let i = 0; i < P.index; i++) doneRounds += steps[i].rounds;
  if (P.phase === 'done') doneRounds = totalRounds; else doneRounds += P.round - 1;
  const prog = totalRounds ? Math.round(doneRounds / totalRounds * 100) : 0;
  const top = `<header class="pl-top"><button type="button" class="pl-x" data-p="exit" aria-label="退出跟练">×</button>
      <div class="pl-meta"><span class="pill">跟练中</span><span>${esc(s.label)}</span></div>
      <button type="button" class="pl-sound" data-p="sound" aria-pressed="${plSound}" aria-label="提示音开关">${plSound ? '🔔' : '🔕'}</button></header>
    <div class="pl-bar"><i style="width:${prog}%"></i></div>`;
  let body, actions;

  if (P.phase === 'done') {
    const mins = Math.max(1, Math.round((Date.now() - P.t0) / 60000));
    body = `<div class="pl-main"><div class="pl-doneico">✓</div><h2 class="pl-title" id="pl-title">练完了</h2>
      <div class="pl-stats"><span><b>${steps.length}</b>个动作</span><span><b>${mins}</b>分钟</span><span><b>${totalRounds}</b>组 / 跳</span></div>
      <p class="pl-tip">${esc(s.note || '记得打卡：填一下摸高（如果有测）、RPE 和疼痛情况。')}</p></div>`;
    actions = `<div class="pl-actions"><button type="button" class="pl-btn" data-p="checkin">去打卡</button>
      <button type="button" class="pl-btn ghost" data-p="again">从头再练一遍</button>
      <div class="pl-sub"><button type="button" data-p="exit">返回训练台</button></div></div>`;
  } else if (P.phase === 'rest') {
    const st = steps[P.index];
    const nextTitle = st.title;
    body = `<div class="pl-main"><p class="pl-sess">组间休息</p>
      <h2 class="pl-title" id="pl-title">歇口气</h2>
      <div class="pl-ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="track" cx="100" cy="100" r="88"></circle><circle class="fill" id="pl-fill" cx="100" cy="100" r="88" stroke-dasharray="${RING_C.toFixed(1)}" stroke-dashoffset="0"></circle></svg><b id="pl-time">--:--</b></div>
      <p class="pl-next">接下来　<b>${esc(nextTitle)}</b>　第 ${P.round} / ${st.rounds} 组</p>
      <p class="pl-tip">休息时别刷手机，站起来走两步、深呼吸。倒计时结束会自动开始下一组。</p></div>`;
    actions = `<div class="pl-actions"><button type="button" class="pl-btn" data-p="skipRest">跳过休息，马上开始</button>
      <button type="button" class="pl-btn ghost" data-p="addRest">再歇 30 秒</button>
      <div class="pl-sub"><button type="button" data-p="prev">上一个动作</button><button type="button" data-p="exit">退出（进度已保存）</button></div></div>`;
  } else {
    const st = curStep(), vids = st.videos || [];
    if (videoIdx >= vids.length) videoIdx = 0;
    const v = vids[videoIdx], mv = v ? moveInfo(v) : null;
    const media = mv ? (mv.video ? `<video class="pl-media" muted loop playsinline autoplay preload="metadata" src="videos/${mv.file || v}.mp4" aria-label="${esc(mv.name)}动作示意"></video>` : `<canvas class="pl-media demo-canvas" width="480" height="320" data-demo="${esc(v)}" aria-label="${esc(mv.name)}动作示意"></canvas>`) : '';
    const unit = ['jump', 'runjump', 'drop', 'pogo'].includes(vids[0] || '') ? '跳' : '组';
    const ring = st.secs > 0 ? `<div class="pl-ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="track" cx="100" cy="100" r="88"></circle><circle class="fill" id="pl-fill" cx="100" cy="100" r="88" stroke-dasharray="${RING_C.toFixed(1)}" stroke-dashoffset="0"></circle></svg><b id="pl-time">--:--</b></div>` : '';
    const tabs = vids.length > 1 ? `<div class="pl-sub">${vids.map((id, i) => `<button type="button" data-vid="${i}" ${i === videoIdx ? 'aria-current="true"' : ''}>${esc(MOVES[id].name)}${i === videoIdx ? ' ●' : ''}</button>`).join('')}</div>` : '';
    body = `<div class="pl-main"><p class="pl-sess">${esc(s.label)}　·　第 ${P.index + 1} / ${steps.length} 个动作</p>
      <h2 class="pl-title" id="pl-title">${esc(st.title)}</h2>
      <p class="pl-dose">${esc(st.dose)}${st.rounds > 1 ? `<span class="pl-round">第 ${P.round} / ${st.rounds} ${unit}</span>` : ''}</p>
      ${media}${tabs}
      ${ring}
      <p class="pl-tip">${esc(st.tip)}</p></div>`;
    const mainLabel = st.rounds > 1 ? `完成这一${unit}` : st.secs > 0 ? '完成这一步，进入下一个动作' : '完成这个动作';
    actions = `<div class="pl-actions"><button type="button" class="pl-btn" data-p="done">${mainLabel}</button>
      <div class="pl-sub"><button type="button" data-p="prev">上一个</button><button type="button" data-p="skip">跳过这个动作</button><button type="button" data-p="exit">退出（进度已保存）</button></div></div>`;
  }
  stageEl.innerHTML = top + body + actions;
  ensureDemoLoop();
  if (P.phase === 'work' && curStep().secs > 0 && P.endAt) paintTime(Math.max(0, Math.ceil((P.endAt - Date.now()) / 1000)));
  if (P.phase === 'rest' && P.endAt) paintTime(Math.max(0, Math.ceil((P.endAt - Date.now()) / 1000)));
}

function plKeys(e) {
  if (!P) return;
  if (e.key === 'Escape') { e.preventDefault(); closePlayer(); return; }
  if (e.key === ' ' || e.key === 'Enter') {
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
    e.preventDefault();
    const order = P.phase === 'rest' ? 'skipRest' : P.phase === 'done' ? 'checkin' : 'done';
    playerAct(order);
  }
}
function playerAct(act) {
  if (!P) return;
  if (act === 'exit') return closePlayer();
  if (act === 'sound') { plSound = !plSound; try { localStorage.setItem(SND, plSound ? '1' : '0'); } catch {} if (plSound) beepInit(); toast(plSound ? '提示音已开' : '提示音已关'); return renderPlayer(); }
  if (act === 'done') return completeRound();
  if (act === 'skip') return skipStep();
  if (act === 'prev') return prevStep();
  if (act === 'skipRest') { clearInterval(plTimer); plTimer = null; P.phase = 'work'; return enterStep(); }
  if (act === 'addRest') { if (P.phase === 'rest') { P.endAt += 30000; P.total += 30; saveP(); } return; }
  if (act === 'checkin') { const k = P.key; closePlayer(true); return checkin(k); }
  if (act === 'again') { const k = P.key; closePlayer(true); return openPlayer(k, true); }
}

/* 提示音：计数到 0 / 进入休息 / 练完 各响不同次数 */
function beepInit() {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  } catch {}
}
function beep(n = 1) {
  if (!plSound || !ac) return;
  try {
    for (let i = 0; i < n; i++) {
      const t = ac.currentTime + i * 0.2;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = i === n - 1 ? 1046 : 784;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); g.connect(ac.destination);
      o.start(t); o.stop(t + 0.2);
    }
  } catch {}
}
/* 跟练时屏幕不自动熄灭 */
async function keepAwake(on) {
  try {
    if (on) { if ('wakeLock' in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request('screen'); }
    else if (wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch {}
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && P && P.phase !== 'done' && !wakeLock) keepAwake(true); });

