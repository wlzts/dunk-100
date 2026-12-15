'use strict';
const main=document.querySelector('#main'), dialog=document.querySelector('#panel'), box=document.querySelector('#dialog-inside');
const KEY='airtime100.20261215.';
let selected, tab, session, interval, endsAt, toastTimer, canSave=true;
const memory=new Map();
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
function todayISO(){ return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()); }
function dayNow(){const date=todayISO();return DAYS.find(x=>x.date===date)?.day ?? (date<DAYS[0].date?1:100);}
function get(key){
  try{const raw=localStorage.getItem(KEY+key);return raw===null?(memory.get(key)??null):JSON.parse(raw);}
  catch{return memory.get(key)??null;}
}
function put(key,val){
  memory.set(key,val);
  try{if(val===null)localStorage.removeItem(KEY+key);else localStorage.setItem(KEY+key,JSON.stringify(val));canSave=true;}
  catch{canSave=false;}
}
function toast(text){const el=document.querySelector('#notice');el.textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.textContent='',4200);}
function record(n){return get('log.'+n);}
function logged(){return DAYS.filter(d=>record(d.day)?.status);}
function canLog(d){return d.date<=todayISO();}
function btn(action,title,cls='secondary',extra=''){return `<button type="button" class="${cls}" data-action="${action}" ${extra}>${title}</button>`;}
function cleanup(){clearInterval(interval);interval=null;}
function hide(){if(dialog.open)dialog.close();}
function modal(title,body){
  box.innerHTML=`<div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2>${btn('close','×','close','aria-label="关闭"')}</div>${body}`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
dialog.addEventListener('close',()=>{cleanup();session=null;box.innerHTML='';});
function today(){return DAYS[selected-1];}
function approach(){return get('takeoff')==='twofoot'?'twofoot':'onefoot';}
function watch(id,autoplay=false){
  return `<video class="player" controls loop muted playsinline ${autoplay?'autoplay':''} preload="metadata" aria-label="${esc(MOVES[id][0])}动作示意"><source src="videos/${id}.mp4" type="video/mp4"></video>`;
}
function dayHeader(title,caption){return `<div class="pagehead"><h1>${esc(title)}</h1><span class="date">${esc(caption)}</span></div>`;}
function route(){
  if(dialog.open)hide();
  const hash=location.hash.slice(1);
  tab=['calendar','library'].includes(hash)?hash:'today';
  selected=/^day-(\d{1,3})$/.test(hash)?Math.min(100,Math.max(1,Number(hash.slice(4)))):dayNow();
  document.querySelectorAll('[data-tab]').forEach(a=>{if(a.dataset.tab===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  render();
}
function render(){
  if(tab==='calendar')return calendar();
  if(tab==='library')return library();
  const d=today(), steps=workout(d,approach()), log=record(d.day), future=!canLog(d), isToday=d.date===todayISO();
  const week=Math.floor((d.day-1)/7), weekDays=DAYS.slice(week*7,week*7+7);
  const total=logged().filter(x=>record(x.day).status!=='跳过').length;
  const place=isEasy(d)?'自由安排':d.kind==='居家力量'?'居家':d.kind==='弹跳＋力量'||d.kind==='减量训练'?'空地或球场':'篮球场';
  const hasResume=get('session.'+d.day);
  main.innerHTML=dayHeader(isToday?'今日训练':'训练详情',`${d.date.replaceAll('-','.')}　${d.weekday}`)+`
  <div class="topgrid"><section class="hero"><div>
  <div class="hero-meta"><span class="pill">DAY ${pad(d.day)}</span><span>${stage(d.day)}</span></div>
  <h2>${esc(d.kind)}</h2><p class="info">${place}　/　${isEasy(d)?'恢复日':d.duration+' 分钟'}</p></div>
  <div class="actions">${btn(log||isEasy(d)?'checkin':'start',log?'查看打卡':isEasy(d)?'记录恢复日':hasResume?'▶　继续跟练':'▶　开始跟练','primary',future?'disabled':'')}
  ${!isEasy(d)&&!log&&!future?btn('checkin','直接打卡','text-btn'):''}
  ${!isToday?'<a class="text-btn" href="#today">回到今天</a>':''}
  ${future?'<span>可预览，到当天开放打卡</span>':''}</div></section>
  <aside class="progressbox"><div><h2>我的百日进度</h2><div class="progressnum">${total}<small> / 100 天</small></div>
  <div class="progbar"><i style="width:${total}%"></i></div><p class="sub">训练与恢复打卡</p></div>
  <div><div class="weekhead"><b>第 ${week+1} 周</b><a href="#calendar">全部日历 ↗</a></div><div class="week-grid">${weekDays.map(x=>`<button data-day="${x.day}" class="${x.day===d.day?'selected ':''}${record(x.day)?'logged':''}" aria-label="${x.date} ${x.kind}">${x.weekday.slice(1)}<b>${x.date.slice(-2)}</b></button>`).join('')}</div></div></aside></div>
  <div class="sectionhead"><h2>${isEasy(d)?'恢复安排':'跟练步骤'}</h2><span class="sub">${isEasy(d)?'按当天体感调整':steps.length+' 个步骤'}</span></div>
  <section class="exercise-list">${steps.map((s,i)=>`<div class="exercise-row"><span class="stepnum">${pad(i+1)}</span><div class="stepcopy"><b>${esc(s.title)}</b><p>${esc(s.dose)}</p></div>${s.videos.length?btn('stepvideo','▷ 示范','smallbtn',`data-index="${i}" aria-label="观看${esc(s.title)}示范"`):''}</div>`).join('')}</section>
  ${log?`<section class="recordbox"><b>本日记录 · ${esc(log.status)}</b><p>${esc(log.note||'')}</p>${log.height?`<div>最好摸高 ${esc(log.height)} 厘米</div>`:''}</section>`:''}
  <details class="safety"><summary>当天要点与训练调整</summary><p>${esc(d.drill)}</p><p>跳跃前确认地面防滑，膝、踝、跟腱无痛。连续两跳明显变低或落地踉跄时，结束当天跳跃。周末打了激烈全场球，可以记录为调整训练。</p><p>完成百日计划后的挑战高度，以实测为准。</p></details>`;
}
function calendar(){
  const block=Math.floor((dayNow()-1)/7);
  main.innerHTML=dayHeader('百日日历','2026.12.15 — 2027.03.24')+Array.from({length:15},(_,i)=>{
    const ds=DAYS.slice(i*7,i*7+7);
    return `<details class="calendar-week" ${i===block?'open':''}><summary>第 ${i+1} 周 <small>${ds[0].date.slice(5)} 至 ${ds.at(-1).date.slice(5)}　${stage(ds[0].day)}</small></summary>
    ${ds.map(d=>`<button class="calendar-item" data-day="${d.day}"><span class="calendar-day">D${pad(d.day)}</span><small>${d.date.slice(5)}</small><strong>${esc(d.kind)}</strong><span class="sub">${esc(record(d.day)?.status||d.weekday)} ›</span></button>`).join('')}</details>`;
  }).join('');
}
function library(){
  main.innerHTML=dayHeader('动作示范库','10 段动作示意')+`<div class="library">${Object.entries(MOVES).map(([id,[name,tip,category]])=>`<button class="tile" data-video="${id}"><span class="tag">${category}</span><b>${esc(name)}</b><small>${esc(tip)}</small><span class="play">▷　播放示范</span></button>`).join('')}</div>`;
}
function showVideo(ids,title,index=0){
  const id=ids[index];
  modal(title,watch(id,true)+`<p class="dose">${esc(MOVES[id][0])}</p><p class="cue">${esc(MOVES[id][1])}</p>${videoTabs(ids,index)}<p class="sub">无声动作示意，可循环观看。</p>`);
  wireVideos(ids,i=>showVideo(ids,title,i));
}
function videoTabs(ids,active){return ids.length>1?`<div class="vidtabs">${ids.map((id,i)=>`<button class="smallbtn" data-vidindex="${i}" aria-pressed="${i===active}">${esc(MOVES[id][0])}</button>`).join('')}</div>`:'';}
function wireVideos(ids,cb){box.querySelectorAll('[data-vidindex]').forEach(b=>b.onclick=()=>cb(Number(b.dataset.vidindex)));}
function activeSteps(){return workout(today(),session.takeoff);}
function saveSession(){put('session.'+selected,session);}
function start(){
  if(!canLog(today()))return;
  const old=get('session.'+selected);
  if(old?.finished){checkin();return;}
  session=old&&Number.isInteger(old.index)&&Number.isInteger(old.round)?{...old}:{index:0,round:1,takeoff:approach()};
  if(!activeSteps()[session.index]){session.index=0;session.round=1;}
  if(session.until>Date.now()) rest(); else {delete session.until;showStep();}
}
function showStep(vid=0){
  cleanup();
  const steps=activeSteps(), s=steps[session.index];
  saveSession();
  const id=s.videos[vid];
  const unit=['onefoot','twofoot','ball'].includes(s.videos[0])?'跳':'组';
  modal(s.title,`<p class="sub">第 ${session.index+1} / ${steps.length} 步${s.rounds>1?`　·　第 ${session.round} / ${s.rounds} ${unit}`:''}</p>
  ${id?watch(id,true)+videoTabs(s.videos,vid):''}
  <p class="dose">${esc(s.dose)}</p><p class="cue">${esc(s.tip)}</p>
  <div class="dialog-actions">${btn('advance',s.rounds>1?`完成这一${unit}`:'完成这一步','primary')}${btn('checkin','按实际情况结束','linkbtn')}</div>`);
  wireVideos(s.videos,i=>showStep(i));
}
function advance(){
  const steps=activeSteps(),s=steps[session.index];
  if(session.round<s.rounds)session.round++;
  else {session.index++;session.round=1;}
  if(session.index>=steps.length){session.index=steps.length-1;session.finished=true;saveSession();checkin();return;}
  if(s.rest){session.until=Date.now()+s.rest*1000;saveSession();rest();}else showStep();
}
function rest(){
  cleanup();endsAt=session.until;
  modal('组间休息',`<div class="timer" id="clock"></div><p>下一步　${esc(activeSteps()[session.index].title)}</p>
  <div class="dialog-actions">${btn('continue','已休息好，继续','primary')}${btn('checkin','结束本次训练','linkbtn')}</div>`);
  const tick=()=>{const seconds=Math.max(0,Math.ceil((endsAt-Date.now())/1000));document.querySelector('#clock').textContent=Math.floor(seconds/60)+':'+pad(seconds%60);if(!seconds){cleanup();document.querySelector('#clock').textContent='休息结束';}};
  tick();if(endsAt>Date.now())interval=setInterval(tick,250);
}
function checkin(){
  if(!canLog(today()))return;
  cleanup();
  const d=today(),old=record(selected)||{};
  const options=['完成','调整','跳过'];
  const testing=[1,26,54,82,100].includes(selected);
  modal('第 '+d.day+' 天打卡',`<form class="form" id="check-form"><p class="sub">${esc(d.date)}　${esc(d.kind)}</p>
  <label for="status">今天的执行情况</label><select id="status">${options.map(s=>`<option ${s===(old.status||'完成')?'selected':''}>${s}</option>`).join('')}</select>
  ${testing?`<div class="choice"><label>最好摸高（厘米）<input id="height" type="number" min="1" max="500" step="0.1" value="${esc(old.height||'')}" placeholder="选填"></label><label>主练起跳<select id="takeoff"><option value="onefoot">单脚</option><option value="twofoot" ${approach()==='twofoot'?'selected':''}>双脚</option></select></label></div>`:''}
  <label for="note">${testing?'测试成绩与感受':'训练记录（选填）'}</label><textarea id="note" maxlength="600" placeholder="${testing?'例如：单脚比双脚高，3 跳摸筐 1 次':'例如：完成两组，落地稳定'}">${esc(old.note||'')}</textarea>
  <p class="sub">记录保存在当前浏览器，可在页底导出备份。</p><div class="dialog-actions"><button class="primary">保存打卡</button></div></form>`);
  box.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const choice=box.querySelector('#takeoff');if(choice)put('takeoff',choice.value);
    put('log.'+selected,{status:box.querySelector('#status').value,height:box.querySelector('#height')?.value||'',note:box.querySelector('#note').value.trim()});
    put('session.'+selected,null);hide();render();toast(canSave?'已保存第 '+selected+' 天的打卡':'仅本次页面可用，请从页底导出记录');
  };
}
function manage(){
  modal('管理打卡记录',`<div class="manage"><p>打卡保存在当前浏览器。换设备前导出文件，在新设备导入即可。导入会补齐当前设备缺少的记录。</p>
  <div>${btn('export','导出打卡备份')}</div><label>导入备份 <input id="import" type="file" accept=".json,application/json"></label>
  <p class="sub">当前记录 ${logged().length} 天</p></div>`);
  document.querySelector('#import').onchange=async e=>{
    try{
      const file=e.target.files[0];if(!file)return;
      if(file.size>350000)throw Error();
      const data=JSON.parse(await file.text());
      if(data.format!=='airtime100-v1'||!Array.isArray(data.records)||data.records.length>100)throw Error();
      const items=data.records.map(x=>{
        if(!Number.isInteger(x.day)||x.day<1||x.day>100||!['完成','调整','跳过'].includes(x.status)||typeof x.note!=='string'||x.note.length>600)throw Error();
        const height=String(x.height??'');
        if(height&&!(Number(height)>0&&Number(height)<=500))throw Error();
        return {day:x.day,status:x.status,note:x.note,height};
      });
      let added=0;for(const x of items){if(!record(x.day)&&canLog(DAYS[x.day-1])){put('log.'+x.day,{status:x.status,note:x.note,height:x.height});added++;}}
      if(!get('takeoff')&&['onefoot','twofoot'].includes(data.takeoff))put('takeoff',data.takeoff);
      hide();render();toast(canSave?'已补入 '+added+' 天记录':'记录仅本次页面可用，请导出备份');
    }catch{toast('无法导入，请选择本网页导出的备份文件');}
  };
}
function backup(){
  const data={format:'airtime100-v1',takeoff:approach(),records:logged().map(d=>({day:d.day,...record(d.day)}))};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='起跳日记-'+todayISO()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.day){location.hash='day-'+b.dataset.day;return;}
  if(b.dataset.video){showVideo([b.dataset.video],MOVES[b.dataset.video][0]);return;}
  switch(b.dataset.action){
    case 'start':start();break;
    case 'stepvideo':{const s=workout(today(),approach())[Number(b.dataset.index)];showVideo(s.videos,s.title);break;}
    case 'checkin':checkin();break;
    case 'advance':advance();break;
    case 'continue':delete session.until;showStep();break;
    case 'close':hide();break;
    case 'export':backup();break;
  }
});
document.querySelector('#records').onclick=manage;
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0);});
window.addEventListener('storage',()=>{if(!dialog.open)render();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!dialog.open&&['','#today'].includes(location.hash))route();});
route();
