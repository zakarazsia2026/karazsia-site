/* The College Readiness Assessment: single-player, digital. Progress is saved to the player's account. */
(function(){
'use strict';
var GAME='college-readiness';
var DECK=window.KZCR_DECK||[];
var MAXRE=3;
var LEGACY={};
DECK.forEach(function(c){c.events.forEach(function(e){if(e[3])LEGACY[e[3]]={cat:c.name,type:e[0],text:e[1],cons:e[2]};});});
function evOf(d){var c=DECK.filter(function(x){return x.id===d.c;})[0];if(!c||!c.events[d.i])return null;var e=c.events[d.i];return {cat:c.name,type:e[0],text:e[1],cons:e[2]};}
function turnEvents(t){
  if(t.draws&&t.draws.length)return t.draws.map(evOf).filter(Boolean);
  if(t.roll1&&t.roll2){var l=LEGACY[''+t.roll1+t.roll2];return l?[l]:[];}
  return [];
}
function evCard(e,fresh,n,tot){
  return '<div class="ev '+e.type+(fresh?' fresh':'')+'"><div class="evtop"><i class="vlogo" aria-hidden="true"></i><span>Event card</span></div><span class="badge '+e.type+'">'+e.type+'</span>'+(tot>1?' <span class="hint">Event '+n+' of '+tot+'</span>':'')+'<p class="muted" style="margin:8px 0 0">'+esc(e.cat)+'</p><h3>'+esc(e.text)+'</h3><p class="cons"><b>Consequence:</b> '+esc(e.cons)+'</p></div>';
}
/* Each drawn event carries its own written response. Runs saved by the previous version kept one response per turn: move it onto the last draw. */
function migrate(t){
  if(t&&t.draws&&t.draws.length&&t.accepted&&!t.migrated){
    var d=t.draws[t.draws.length-1];
    if(t.impact||t.change){d.impact=t.impact;d.change=t.change;d.reconsider=t.reconsider||{};d.planBefore=t.planBefore;d.planAfter=t.planAfter;d.done=!!t.planAfter||true;}
    t.migrated=true;
  }
  return t;
}
function respOf(t){return (t.draws&&t.draws.length)?t.draws[t.draws.length-1]:t;}
function turnAccepted(t){return !!(t.accepted||(!(t.draws&&t.draws.length)&&t.roll1&&t.roll2));}
function randInt(n){var a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a);}while(a[0]>=lim);return a[0]%n;}
function seenKeys(r){var m={};r.rounds.forEach(function(t){(t.draws||[]).forEach(function(d){m[d.c+'-'+d.i]=1;});});return m;}
/* One random category, then one random event inside it. Events already drawn earlier in this game are skipped. */
function drawEvent(r){
  var seen=seenKeys(r),cat=DECK[randInt(DECK.length)],pool=[],i;
  cat.events.forEach(function(e,k){if(!seen[cat.id+'-'+k])pool.push(k);});
  if(!pool.length)for(i=0;i<cat.events.length;i++)pool.push(i);
  return {c:cat.id,i:pool[randInt(pool.length)]};
}
var YEARS=['Freshman Year','Sophomore Year','Junior Year','Senior Year','Senior Year #2'];
var SHORT=['Freshman','Sophomore','Junior','Senior','Senior #2'];
var PACES={
 summer:{name:'Every semester, including summer',short:'Semesters with summer',terms:['Fall Semester','Spring Semester','Summer Term'],span:['semester','semester','summer'],desc:'Each turn is one fall semester, spring semester, or summer term. Up to fifteen turns across four to five years, so you will face more events and have to keep adjusting your plan.'},
 semester:{name:'Every semester, skipping summer',short:'Semesters, no summer',terms:['Fall Semester','Spring Semester'],span:['semester','semester'],desc:'Each turn is one fall or spring semester, and summers pass without an event. Up to ten turns across four to five years.'},
 year:{name:'Every academic year',short:'Academic years',terms:[''],span:['year'],desc:'Each turn is one full academic year. Up to five turns, one for each year. This is the original pace of the paper wargame.'}
};
function paceOf(r){return PACES[(r&&r.pace)||'year']||PACES.year;}
var SEMS=['Fall','Spring','Summer'];
/* The term a turn covers, counted from the semester and year the student began. */
function termAt(r,i){
  var st=r&&r.start;if(!st||!st.sem||!st.year)return null;
  var sem=st.sem,yr=+st.year,sum=(r.pace!=='semester'),n;
  if(!sum&&sem==='Summer')sem='Fall';
  var step=function(){if(sem==='Fall'){sem='Spring';yr++;}else if(sem==='Spring'){if(sum)sem='Summer';else sem='Fall';}else{sem='Fall';}};
  if(r.pace==='year'){var y0=(st.sem==='Spring')?yr-1:yr;return {sem:'',year:y0+i,text:(y0+i)+'\u2013'+(y0+i+1)};}
  for(n=0;n<i;n++)step();
  return {sem:sem,year:yr,text:sem+' '+yr};
}
function turnInfo(r,i){
  var p=paceOf(r),n=p.terms.length,y=Math.floor(i/n),k=i%n,t=termAt(r,i);
  if(t){
    var a0=(t.sem==='Fall')?t.year:t.year-1;
    if(r.pace==='year')return {year:y,label:t.text+' academic year ('+SHORT[y]+')',plain:t.text+' academic year',title:t.text+' Academic Year',span:'year',spanName:'year',term:k};
    return {year:y,label:t.text+' ('+SHORT[y]+')',plain:t.text,title:a0+'\u2013'+(a0+1)+' Academic Year',tag:t.text,span:t.sem==='Summer'?'summer':'semester',spanName:t.sem.toLowerCase()+(t.sem==='Summer'?' term':' semester'),term:k};
  }
  var lb=p.terms[k]?SHORT[y]+' \u2014 '+p.terms[k]:YEARS[y];return {year:y,label:lb,plain:lb,title:lb,span:p.span[k],spanName:p.terms[k]?p.terms[k].toLowerCase():'year',term:k};
}
var LEVELS=[
 {k:'goals',n:'Goal',pl:'Goals',q:'What do I want to achieve?',t:'3–5 years',rows:2},
 {k:'strategies',n:'Strategy',pl:'Strategies',q:'How will I approach getting there, broadly speaking?',t:'1–2 years',rows:2},
 {k:'tactics',n:'Tactics',pl:'Tactics',q:'What approach will I use in a specific situation?',t:'1–2 semesters',rows:3},
 {k:'tasks',n:'Task',pl:'Tasks',q:'What exact (very specific) action will I take?',t:'1–3 weeks or months',rows:3}
];
var HOT=[
 ['q1','When and where did your original plan stop matching reality? And, what did you do?'],
 ['q2','Was it easier to adjust your tasks, tactics, or strategy? And, why?'],
 ['q3','Did you ever try to force your original plan to work instead of adjusting it? What happened?'],
 ['q4','Looking back across all rounds, what changed at the task level? The tactical level? The strategic level? Did your goal ever change? And, why or why not?'],
 ['q5','What is one thing you learned about planning as a result of this wargame that you will carry into the rest of this course or your college career?'],
 ['q6','Do you have any additional comments or reflections you want to make?']
];
var STEPS=['Plan','Freshman','Sophomore','Junior','Senior','Senior #2','Hotwash','Summary'];

var PROD=/(^|\.)zacharykarazsia\.com$/.test(location.hostname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
var app=document.getElementById('app'),savedEl=document.getElementById('saved'),whoEl=document.getElementById('who'),banner=document.getElementById('banner');
var S={name:'',run:null,history:[],view:'home',view_run:null,pg:null};

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function uid(){return 'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function emptyPlan(){var p={};LEVELS.forEach(function(l){p[l.k]=[];for(var i=0;i<l.rows;i++)p[l.k].push('');});return p;}
function clean(plan){var p={};LEVELS.forEach(function(l){p[l.k]=(plan[l.k]||[]).map(function(x){return String(x).trim();}).filter(Boolean);});return p;}
function clonePlan(plan){return JSON.parse(JSON.stringify(plan));}
function fmtDate(iso){try{return new Date(iso).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});}catch(e){return '';}}

/* ---------- storage (account in production; this browser only in the preview) ---------- */
var Store={
  demoKey:'kzcr-demo',
  load:function(){
    if(!PROD){
      var d={};try{d=JSON.parse(localStorage.getItem(this.demoKey)||'{}');}catch(e){}
      return Promise.resolve({ok:true,name:'Preview player',current:d.current||null,history:d.history||[]});
    }
    return fetch('/api/game?id='+GAME,{headers:{Accept:'application/json'},credentials:'same-origin'}).then(function(r){return r.json().then(function(j){j._s=r.status;return j;});});
  },
  post:function(body){
    if(!PROD){
      var d={};try{d=JSON.parse(localStorage.getItem(this.demoKey)||'{}');}catch(e){}
      d.history=d.history||[];
      if(body.action==='save')d.current=body.run;
      else if(body.action==='complete'){var r=body.run;r.completedAt=new Date().toISOString();d.history=[r].concat(d.history.filter(function(x){return x.id!==r.id;}));d.current=null;}
      else if(body.action==='discard')d.current=null;
      else if(body.action==='delete_run')d.history=d.history.filter(function(x){return x.id!==body.runId;});
      try{localStorage.setItem(this.demoKey,JSON.stringify(d));}catch(e){}
      return Promise.resolve({ok:true,_s:200});
    }
    body.id=GAME;
    return fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',keepalive:JSON.stringify(body).length<60000,body:JSON.stringify(body)}).then(function(r){return r.json().then(function(j){j._s=r.status;return j;});});
  }
};
var saveTimer=null,pending=false;
function setSaved(msg,err){savedEl.textContent=msg;savedEl.className='saved'+(err?' err':'');}
function showBanner(html){if(!html){banner.hidden=true;banner.innerHTML='';return;}banner.hidden=false;banner.innerHTML=html;}
function touch(){if(S.run)S.run.updated=new Date().toISOString();}
function queueSave(){if(!S.run)return;touch();pending=true;setSaved('Saving…');clearTimeout(saveTimer);saveTimer=setTimeout(flush,700);}
function flush(){
  clearTimeout(saveTimer);
  if(!pending||!S.run)return Promise.resolve();
  pending=false;
  return Store.post({action:'save',run:S.run}).then(function(r){
    if(r&&r.ok){setSaved('Saved ✓');showBanner('');return;}
    pending=true;
    if(r&&r._s===401)showBanner('Your sign-in has expired, so your latest changes are not saved yet. <a href="../../#student-library" target="_blank" rel="noopener">Sign in again in a new tab</a>, then <button class="btn sm" id="retry" type="button">Retry saving</button>');
    else showBanner('Your latest changes could not be saved. <button class="btn sm" id="retry" type="button">Retry saving</button>');
    setSaved('Not saved',true);
  }).catch(function(){
    pending=true;setSaved('Not saved',true);
    showBanner('Could not reach the server, so your latest changes are not saved yet. <button class="btn sm" id="retry" type="button">Retry saving</button>');
  });
}
banner.addEventListener('click',function(e){if(e.target&&e.target.id==='retry')flush();});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'&&pending)flush();});
window.addEventListener('pagehide',function(){if(pending)flush();});
window.addEventListener('beforeunload',function(e){if(pending){e.preventDefault();e.returnValue='';}});

/* ---------- views ---------- */
/* ---------- page navigation (Back / Forward) and progress bars ---------- */
function turnCount(r){var n=paceOf(r).terms.length;return r.seniorChoice?r.rounds.length:Math.min(r.rounds.length,4*n);}
function pageList(r){
  var L=[{k:'sdate',tag:0},{k:'plan',tag:0}],n=turnCount(r);
  PROF.forEach(function(g,j){L.push({k:'prof',g:j,tag:0});});
  for(var i=0;i<n;i++)L.push({k:'turn',i:i,tag:turnInfo(r,i).year+1});
  L.push({k:'hot',tag:6});return L;
}
function startDone(r){return r.startOk===true||(r.startOk===undefined&&!!(r.start&&r.start.year));}
function frontier(r){
  var n=turnCount(r);
  if(r.stage==='plan')return startDone(r)?1:0;if(r.stage==='plan2')return 2+Math.min(r.p2||0,PROF.length-1);
  if(r.stage==='round')return 2+PROF.length+Math.min(r.round,n-1);
  return 2+PROF.length+n;
}
function dispIdx(r){return S.pg!=null?S.pg:frontier(r);}
function tagBar(r,tag,label){
  var L=pageList(r),tot=0,d=dispIdx(r);
  L.forEach(function(p){if(p.tag===tag)tot++;});
  if(tot<2)return '';
  var cur=L[d]?L[d].tag:0,pct=cur>tag?100:cur<tag?0:null;
  if(pct===null)return '';
  return '<span class="pb" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-label="Progress through this step"><i style="width:'+pct+'%"></i></span>';
}
function trackHtml(r){
  var L=pageList(r),d=dispIdx(r),tag=L[d]?L[d].tag:0,pos=0,tot=0,segs='';
  L.forEach(function(p,j){if(p.tag===tag){tot++;if(j===d)pos=tot;}});
  if(tot<2||tag>=1)return '';
  for(var k=1;k<=tot;k++)segs+='<i class="'+(k<pos?'d':k===pos?'c':'')+'"></i>';
  return '<div class="trk noprint" role="progressbar" aria-valuemin="1" aria-valuemax="'+tot+'" aria-valuenow="'+pos+'" aria-label="Progress through '+esc(STEPS[tag])+'"><span class="trk-l">'+esc(STEPS[tag])+' \u00b7 '+(tag===0?'Page ':'Turn ')+pos+' of '+tot+'</span><div class="trk-s">'+segs+'</div></div>';
}
function navBar(r){
  var L=pageList(r),d=dispIdx(r),f=frontier(r);
  return '<div class="pgnav noprint"><button class="btn ghost" data-act="navBack" type="button"'+(d<=0?' disabled':'')+'>\u2190 Back</button><span class="pgn-c">Page '+(d+1)+' of '+L.length+'</span><button class="btn ghost" data-act="navFwd" type="button"'+(d>=f?' disabled title="Finish this page to move ahead"':'')+'>Forward \u2192</button></div>';
}
function viewPlanRO(){
  var r=S.run,h=stepper(0)+'<p class="kicker">Phase 1</p><h1>Build your plan</h1><p class="lead">You are looking back at this page. Your answers are locked once the game begins. Use Forward to return to where you were.</p>';
  h+='<div class="card"><h2>Your original plan</h2>'+planHtml(r.originalPlan||r.plan||{})+'</div>';
  return h;
}
function viewStartRO(){
  var r=S.run,h=stepper(0)+'<p class="kicker">Phase 1</p><h1>Build your plan</h1><p class="lead">You are looking back at this page. Your answers are locked once the game begins. Use Forward to return to where you were.</p>';
  return h+'<div class="card"><h2>When did you begin college?</h2><p class="ans">Began: '+esc((r.start&&r.start.year)?r.start.sem+' '+r.start.year:'Not recorded')+'</p></div>';
}
function viewPlan2RO(g){
  var r=S.run,G=PROF[g],h=stepper(0)+'<h1>Build your plan</h1><p class="lead">You are looking back at this page. Your answers are locked once the game begins. Use Forward to return to where you were.</p>';
  var p=r.profile||{},rows=G.f.filter(function(f){return String(p[f.k]||'').trim();});
  h+='<div class="card"><h2>'+esc(G.g)+'</h2>'+(rows.length?rows.map(function(f){return '<p class="ans"><b style="color:var(--text)">'+esc(f.l)+'</b> '+esc(p[f.k])+'</p>';}).join(''):'<p class="muted">You did not fill in any of these boxes.</p>')+'</div>';
  return h;
}
function viewTurnRO(r,i){
  var t=r.rounds[i];migrate(t);var ti=turnInfo(r,i);
  var h=stepper(ti.year+1)+'<p class="kicker">Turn '+(i+1)+' of '+turnCount(r)+(ti.tag?' &middot; '+esc(ti.tag):'')+'</p><h1>'+esc(ti.title)+'</h1><p class="lead">You are looking back at a finished turn. Your answers are locked. Use Forward to return to where you were.</p>';
  h+='<div class="card"><h2>Your plan for the '+ti.spanName+'</h2><p class="ans">'+esc(t.yearPlan||'\u2014')+'</p></div>';
  var parts=(t.draws&&t.draws.length)?t.draws.map(function(d){return {e:evOf(d),x:d};}):((t.roll1&&t.roll2)?[{e:turnEvents(t)[0],x:t}]:[]);
  parts=parts.filter(function(q){return q.e;});
  h+='<div class="card"><h2>Your event'+(parts.length>1?'s':'')+'</h2>'+(parts.length?parts.map(function(q,k){
    var x=q.x,rc=x.reconsider||{},list=[['goal','Goal'],['strategy','Strategy'],['tactics','Tactics'],['tasks','Tasks'],['none','None']].filter(function(c){return rc[c[0]];}).map(function(c){return c[1];});
    return evCard(q.e,false,k+1,parts.length)+'<p class="ans"><b style="color:var(--text)">Effect:</b> '+esc(x.impact||'\u2014')+'</p><p class="ans"><b style="color:var(--text)">Reconsidered:</b> '+esc(list.join(', ')||'\u2014')+'</p><p class="ans"><b style="color:var(--text)">Adjusted:</b> '+esc(x.change||'\u2014')+'</p>';
  }).join(''):'<p class="muted">No event was recorded for this turn.</p>')+'</div>';
  if(t.planAfter)h+='<div class="card"><h2>Your plan after this turn</h2>'+planHtml(t.planAfter)+'</div>';
  return h;
}
function reviewPage(){
  var r=S.run,pg=pageList(r)[S.pg];if(!pg)return null;
  if(pg.k==='sdate')return (r.stage==='plan'||r.stage==='plan2')?viewSDate():viewStartRO();
  if(pg.k==='plan')return r.stage==='plan2'?viewPlan():viewPlanRO();
  if(pg.k==='prof')return r.stage==='plan2'?viewPlan2(pg.g):viewPlan2RO(pg.g);
  if(pg.k==='turn')return viewTurnRO(r,pg.i);
  return null;
}
/* ---------- corkboard: the player's plan information pinned up in a pop-up ---------- */
function corkHtml(r,ek){
  var cp=clean(r.plan||{}),st=r.start||{},p=r.profile||{},n=0,out='';
  var tone=['y','p','b','g'];
  function note(title,body,key){var t=tone[n%4],rot=[-1.6,1.2,-0.8,1.8,-1.2,0.9][n%6],ed=key&&ek===key;n++;
    var att=key?(ed?' data-ed="1"':' data-edit="'+key+'" role="button" tabindex="0" aria-label="Edit '+esc(title)+'"'):'';
    return '<div class="cbn '+t+(key?' cbe-able':'')+(ed?' editing':'')+'" style="--rot:'+(ed?0:rot)+'deg"'+att+'><i class="pin" aria-hidden="true"></i><h3>'+esc(title)+'</h3>'+body+(key&&!ed?'<span class="cbhint" aria-hidden="true">Click to edit</span>':'')+'</div>';}
  function list(a){a=(a||[]).filter(function(x){return String(x).trim();});return a.length?'<ul>'+a.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>':'<p class="cbe">Not filled in yet.</p>';}
  function lvEdit(l){var arr=r.plan[l.k]=(r.plan[l.k]&&r.plan[l.k].length)?r.plan[l.k]:[''];
    return arr.map(function(v,i){return '<div class="cbi"><textarea class="cbt" rows="1" maxlength="300" data-cbp="'+l.k+'" data-i="'+i+'" aria-label="'+esc(l.n)+' '+(i+1)+'">'+esc(v)+'</textarea><button type="button" class="cbx" data-cbrm="'+l.k+'" data-i="'+i+'" aria-label="Remove '+esc(l.n)+' '+(i+1)+'">&times;</button></div>';}).join('')+
      '<div class="cbrow"><button type="button" class="cbb" data-cbadd="'+l.k+'">+ Add another '+esc(l.n.toLowerCase())+'</button><button type="button" class="cbb done" data-cbdone="1">Done</button></div>';}
  function pfEdit(g){return g.f.map(function(f){return '<label class="cbl">'+esc(f.l)+'<textarea class="cbt" rows="1" maxlength="1500" data-cbf="'+f.k+'">'+esc(p[f.k]||'')+'</textarea></label>';}).join('')+'<div class="cbrow"><button type="button" class="cbb done" data-cbdone="1">Done</button></div>';}
  out+=note('When you began','<p class="cbv">'+esc(st.year?st.sem+' '+st.year:'Not chosen yet')+'</p><p class="cbe">'+esc(paceOf(r).name)+'</p>');
  LEVELS.forEach(function(l){out+=note(l.pl,ek===l.k?lvEdit(l):list(cp[l.k]),l.k);});
  PROF.forEach(function(g,gi){
    var rows=g.f.filter(function(f){return String(p[f.k]||'').trim();}),key='g'+gi;
    out+=note(g.g,ek===key?pfEdit(g):(rows.length?'<ul class="cbq">'+rows.map(function(f){return '<li><b>'+esc(f.l)+'</b> '+esc(p[f.k])+'</li>';}).join('')+'</ul>':'<p class="cbe">Not filled in yet.</p>'),key);
  });
  return out;
}
function openCork(r){
  var old=document.getElementById('kzcb');if(old)old.remove();
  r.plan=r.plan||{};var opener=document.activeElement,ek=null,dirty=false;
  var ov=document.createElement('div');ov.id='kzcb';ov.className='cb-ov noprint';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Your corkboard');
  ov.innerHTML='<div class="cb"><button type="button" class="cb-x" aria-label="Close the corkboard">&times;</button><div class="cb-t"><span>Your corkboard</span></div><p class="cb-h">Click any note to edit it. Your changes save automatically.</p><div class="cb-g"></div></div>';
  var grid=ov.querySelector('.cb-g');
  function fit(){document.body.style.minHeight=ov.offsetHeight+'px';sendH();}
  function growAll(){[].forEach.call(grid.querySelectorAll('textarea'),function(t){t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px';});}
  function paint(focusSel){grid.innerHTML=corkHtml(r,ek);growAll();fit();if(focusSel){var f=grid.querySelector(focusSel);if(f)try{f.focus({preventScroll:true});}catch(e){}}}
  function close(){ov.remove();document.body.style.minHeight='';window.removeEventListener('resize',fit);document.removeEventListener('keydown',key);if(dirty)try{render(true);}catch(e){}if(opener&&opener.focus)try{opener.focus();}catch(e){}}
  function key(e){if(e.key==='Escape'){if(ek){ek=null;paint();}else close();}}
  function startEdit(k,el){ek=k;paint(k?'.cbn[data-ed] textarea':null);}
  ov.addEventListener('click',function(e){
    if(e.target===ov||e.target.closest('.cb-x')){close();return;}
    var b;
    if((b=e.target.closest('[data-cbadd]'))){var a=r.plan[b.dataset.cbadd];if(a.length<14){a.push('');dirty=true;queueSave();paint();var ts=grid.querySelectorAll('.cbn[data-ed] textarea');if(ts.length)ts[ts.length-1].focus({preventScroll:true});}return;}
    if((b=e.target.closest('[data-cbrm]'))){var arr=r.plan[b.dataset.cbrm];if(arr.length>1){arr.splice(+b.dataset.i,1);dirty=true;queueSave();paint();}return;}
    if(e.target.closest('[data-cbdone]')){ek=null;paint();return;}
    var nt=e.target.closest('[data-edit]');if(nt){startEdit(nt.dataset.edit);}
  });
  ov.addEventListener('keydown',function(e){
    if(e.target.classList&&e.target.classList.contains('cbt')&&e.key==='Enter'&&!e.shiftKey&&e.target.dataset.cbp)e.preventDefault();
    var nt=e.target.closest&&e.target.closest('[data-edit]');
    if(nt&&e.target===nt&&(e.key==='Enter'||e.key===' ')){e.preventDefault();startEdit(nt.dataset.edit);}
  });
  ov.addEventListener('input',function(e){
    var t=e.target;if(!t.classList||!t.classList.contains('cbt'))return;
    if(t.dataset.cbp)r.plan[t.dataset.cbp][+t.dataset.i]=t.value;
    else if(t.dataset.cbf){r.profile=r.profile||{};r.profile[t.dataset.cbf]=t.value;}
    dirty=true;queueSave();t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px';fit();
  });
  document.addEventListener('keydown',key);
  document.body.appendChild(ov);paint();window.addEventListener('resize',fit);window.scrollTo(0,0);ov.querySelector('.cb-x').focus({preventScroll:true});tell({kzcr:'top'});
}
function stepper(idx){
  var rr=(S.run&&S.view!=='summary'&&['sdate','plan','plan2','round','hotwash'].indexOf(S.view)>=0)?S.run:null;
  var two2=!!(S.run&&S.run.seniorChoice==='second');
  return '<ol class="steps noprint" aria-label="Progress">'+STEPS.map(function(s,i){var go=false;if(i===5&&!two2)return '';
    if(rr){var fi=-1;pageList(rr).some(function(q,j){if(q.tag===i){fi=j;return true;}return false;});go=fi>=0&&fi<=frontier(rr);}
    return '<li class="'+(i<idx?'done':i===idx?'on':'')+(go?' nv':'')+'"'+(i===idx?' aria-current="step"':'')+'>'+(go?'<button type="button" class="stp" data-act="tagGo" data-tag="'+i+'" aria-label="Go to the start of '+esc(s)+'">'+esc(s)+'</button>':esc(s))+'</li>'+(rr&&i===0?'<li class="cork-li"><button type="button" class="cork" data-act="cork" aria-haspopup="dialog">Corkboard</button></li>':'');}).join('')+'<li class="rst-li"><button type="button" class="rst" data-act="restart">Restart</button></li><li class="rst-li"><button type="button" class="rst" data-act="feedback">Send Feedback</button></li></ol>';
}
var FUNNEL='<svg class="funnel" viewBox="0 0 260 244" role="img" aria-label="A funnel from Goal at the top, widest, down to Tasks at the bottom, narrowest"><polygon points="0.0,0 260.0,0 229.2,58 30.8,58" fill="#e0232e" fill-opacity=".95"/><text x="130" y="34" text-anchor="middle" fill="#fff" font-family="Inter,system-ui,sans-serif" font-size="16" font-weight="600">Goal</text><polygon points="27.5,62 232.5,62 204.5,120 55.5,120" fill="#e0232e" fill-opacity=".78"/><text x="130" y="96" text-anchor="middle" fill="#fff" font-family="Inter,system-ui,sans-serif" font-size="16" font-weight="600">Strategy</text><polygon points="52.5,124 207.5,124 182.3,182 77.7,182" fill="#e0232e" fill-opacity=".62"/><text x="130" y="158" text-anchor="middle" fill="#fff" font-family="Inter,system-ui,sans-serif" font-size="16" font-weight="600">Tactics</text><polygon points="75.0,186 185.0,186 163.7,244 96.3,244" fill="#e0232e" fill-opacity=".48"/><text x="130" y="220" text-anchor="middle" fill="#fff" font-family="Inter,system-ui,sans-serif" font-size="14" font-weight="600">Tasks</text></svg>';
function levelsTable(){
  return '<div class="lvwrap"><table class="levels"><thead><tr><th>Level</th><th>Key question</th><th>Time period</th></tr></thead><tbody>'+LEVELS.map(function(l){return '<tr><td>'+l.n+'</td><td>'+l.q+'</td><td>'+l.t+'</td></tr>';}).join('')+'</tbody></table>'+FUNNEL+'</div>';
}
function heroStart(cur){
  return '<div class="hero"><div class="hero-card"><i class="vlogo big" aria-hidden="true"></i></div><p class="kicker">Single-player game</p><h1 style="font-size:clamp(1.8rem,4vw,2.5rem)">The College Readiness Assessment</h1><div class="row" style="margin-top:22px;justify-content:center">'+(cur?'':'<button class="btn btn-xl" data-act="begin" type="button">Start the game</button>')+'</div></div>';
}
function viewStart(){return heroStart()+'<div class="row" style="margin-top:22px;justify-content:center"><button class="btn ghost" data-act="home" type="button">Back</button></div>';}
function viewHome(){
  var cur=S.run,h='';
  h+=heroStart(cur);
  if(cur){
    var where=(cur.stage==='plan'||cur.stage==='plan2')?'building your plan':cur.stage==='hotwash'?'the hotwash':(cur.rounds&&cur.rounds[cur.round]?turnInfo(cur,cur.round).label:'in progress');
    h+='<div class="card hl"><h2>Continue your game</h2><p class="muted">You have a game in progress ('+esc(where)+'), last saved '+esc(fmtDate(cur.updated))+'.</p><div class="row"><button class="btn" data-act="resume" type="button">Continue</button><button class="btn ghost" data-act="newrun" type="button">Abandon it and start a new game</button></div></div>';
  }
  if(S.history.length){
    h+='<div class="card"><h2>Your previous games</h2><ul class="hist">'+S.history.map(function(r){
      var first=(r.originalPlan&&r.originalPlan.goals&&r.originalPlan.goals[0])||'';
      return '<li><span>'+esc(fmtDate(r.completedAt||r.updated))+' <span class="muted">('+esc(paceOf(r).short)+')</span>'+(first?' — <span class="muted">Goal: '+esc(first.slice(0,80))+'</span>':'')+'</span><span class="row"><button class="btn ghost sm" data-act="viewrun" data-id="'+esc(r.id)+'" type="button">View</button><button class="btn ghost sm" data-act="delrun" data-id="'+esc(r.id)+'" type="button">Delete</button></span></li>';
    }).join('')+'</ul></div>';
  }
  return h;
}
function planEditor(plan){
  return LEVELS.map(function(l){
    var arr=plan[l.k];
    return '<div class="lvl"><h3>'+l.pl+' <span class="q">'+l.q+' ('+l.t+')</span></h3>'+arr.map(function(v,i){
      return '<div class="item"><span class="n">'+(i+1)+'.</span><textarea class="pln" rows="1" maxlength="300" data-plan="'+l.k+'" data-i="'+i+'" aria-label="'+l.n+' '+(i+1)+'">'+esc(v)+'</textarea><button class="x" type="button" data-rm="'+l.k+'" data-i="'+i+'" aria-label="Remove '+l.n+' '+(i+1)+'">&times;</button></div>';
    }).join('')+'<button class="btn ghost sm add" type="button" data-add="'+l.k+'">+ Add another '+l.n.toLowerCase()+'</button></div>';
  }).join('');
}
function sampleBox(){
  return '<details class="sample"><summary>See a sample plan</summary><ul><li><b>Goal:</b> Graduate from VSU in four years; secure a job in your chosen field.</li><li><b>Strategy:</b> Choose a major/minor that interests you, that you can complete, and that is employable.</li><li><b>Tactics:</b> Take relevant courses; join extracurricular organizations; obtain an internship.</li><li><b>Tasks:</b> Enroll in specific courses; join specific organizations; apply to specific internships.</li></ul></details>';
}
function viewPace(){
  var h='<p class="kicker">Before you begin</p><h1>Choose your pace</h1><p class="lead">How long should each turn last? You will play four years. At the end of your first senior year you can graduate, or take a second senior year if life circumstances came up. A shorter turn means more events to face.</p>';
  h+='<div class="paces">'+['summer','semester','year'].map(function(k,n){var p=PACES[k],turns=5*p.terms.length;return '<button type="button" class="pace" data-act="pickpace" data-pace="'+k+'"><span class="ph"><span class="pn">'+['Immersive','Standard','Sprint'][n]+'</span><span class="pchip">'+turns+' turns</span></span><span class="pl">Option '+'ABC'.charAt(n)+'</span><b>'+esc(p.name)+'</b><span class="pd">'+esc(p.desc)+'</span></button>';}).join('')+'</div>';
  h+='<div class="row" style="margin-top:22px"><button class="btn ghost" data-act="home" type="button">Back</button></div>';
  return h;
}
function startNote(r){
  var st=r.start||{};
  if(!st.year)return 'Choose the semester and year you started. Your turns will run from there.';
  var t0=termAt(r,0),lab=turnInfo(r,0).label;
  return 'Your first turn will be '+lab+'.'+((r.pace==='semester'&&st.sem==='Summer')?' Summers are skipped at this pace, so you begin with the fall that follows.':'');
}

var PROF=[
 {g:'Involvement',f:[
  {k:'clubs',l:'Student clubs or organizations',h:'List each one you are in now, and any leadership role you hold. Write "None" if you are not in any.',t:'area'},
  {k:'greek',l:'Fraternity or sorority',h:'Name the chapter and your role, or write "None".',t:'area'},
  {k:'athletics',l:'Athletics',h:'Varsity, club, or intramural teams, and about how many hours per week they take. Write "None" if it does not apply.',t:'area'},
  {k:'honors',l:'Honors societies and programs',h:'Honors college, academic honor societies, or scholars programs. Write "None" if it does not apply.',t:'area'},
  {k:'involveOther',l:'Other',h:'Any other involvement not listed above, such as volunteering, a campus job in student life, religious or cultural groups, or student government. Write "None" if there is nothing else.',t:'area'}]},
 {g:'Work and experience',f:[
  {k:'internships',l:'Internships, research, or other experience',h:'Current or planned internships, co-ops, research positions, or volunteer work. Write "None" if you have none yet.',t:'area'},
  {k:'employment',l:'Employment',h:'Your job or jobs, if any, and your employer.',t:'area'},
  {k:'workHours',l:'Hours you work for pay each week',h:'A number, such as 15. Enter 0 if you do not work.',t:'num'}]},
 {g:'Academics',f:[
  {k:'studyHours',l:'How much time do you spend studying each week?',h:'Hours outside of class, as a number such as 12.',t:'num'},
  {k:'credits',l:'Credit hours you are taking this semester',h:'A number, such as 15.',t:'num'},
  {k:'major',l:'Major and minor',h:'Write "Undecided" if you have not chosen.',t:'text'},
  {k:'gpa',l:'Current grade point average',h:'Your best estimate, such as 3.2. Write "None" if you have none yet.',t:'text'},
  {k:'resources',l:'Campus resources you use',h:'For example advising, tutoring, the writing center, the library, career services, or counseling.',t:'area'}]},
 {g:'Life outside the classroom',f:[
  {k:'housing',l:'Where do you live?',t:'select',o:['','On campus','Off campus, with roommates','Off campus, alone','With family or relatives','Other']},
  {k:'funding',l:'How do you pay for college?',h:'Scholarships, financial aid, loans, family support, your own earnings, or a mix.',t:'area'},
  {k:'family',l:'Family or personal responsibilities',h:'Caring for a family member, children, a long commute, or anything else that takes regular time.',t:'area'},
  {k:'sleep',l:'Hours of sleep on a typical night',h:'A number, such as 7.',t:'num'}]},
 {g:'Looking ahead',f:[
  {k:'worry',l:'What worries you most about finishing college?',h:'A sentence or two is fine.',t:'area'},
  {k:'other',l:'Anything else that affects your plan',h:'Other commitments, strengths, or circumstances your plan should account for. Write "None" if nothing else applies.',t:'area'}]}];
function profField(r,f){
  var v=(r.profile&&r.profile[f.k])||'',id='pf-'+f.k;
  var lab='<label class="f" for="'+id+'">'+esc(f.l)+'</label>'+(f.h?'<p class="hint" style="margin:0 0 6px">'+esc(f.h)+'</p>':'');
  if(f.t==='area')return '<div class="pfld">'+lab+'<textarea id="'+id+'" rows="3" maxlength="600" data-prof="'+f.k+'">'+esc(v)+'</textarea></div>';
  if(f.t==='select')return '<div class="pfld">'+lab+'<select id="'+id+'" data-prof="'+f.k+'">'+f.o.map(function(o){return '<option value="'+esc(o)+'"'+(v===o?' selected':'')+'>'+esc(o||'Choose one')+'</option>';}).join('')+'</select></div>';
  return '<div class="pfld">'+lab+'<input id="'+id+'" type="'+(f.t==='num'?'number':'text')+'"'+(f.t==='num'?' min="0" max="168" step="any" inputmode="decimal"':' maxlength="120"')+' data-prof="'+f.k+'" value="'+esc(v)+'"></div>';
}
function badProf(k){
  var o=[];PROF[k].f.forEach(function(f){var el=document.getElementById('pf-'+f.k);if(el&&!String(el.value).trim())o.push(el);});return o;
}
function profBlocked(k){
  var bp=badProf(k);
  if(!bp.length)return false;
  flagBad(bp);setErr('Please answer '+(bp.length===1?'the highlighted question':'every highlighted question')+' before you continue. Write "None" if one does not apply to you.');return true;
}
function viewPlan2(k){
  var r=S.run;k=k||0;var G=PROF[k],last=k===PROF.length-1;
  var h=stepper(0)+'<h1>Build your plan</h1>'+(k===0?'<p class="lead">Tell the game about your life as a student right now. These answers are the starting conditions for your plan and give the events you draw something real to land on. Nothing here is graded. Answer every box, and write "None" if one does not apply to you.</p>':'');
  h+='<div class="card"><h2>'+esc(G.g)+'</h2>'+G.f.map(function(f){return profField(r,f);}).join('')+'</div>';
  h+='<div class="row" style="margin-top:22px">'+(last?'<button class="btn" data-act="plan2Done" type="button">Start your freshman year</button>':'<button class="btn" data-act="plan2Next" data-k="'+k+'" type="button">Continue</button>')+'<button class="btn ghost" data-act="home" type="button">Save and exit</button></div><p class="err" id="err" role="alert"></p>';
  return h;
}
function profileHtml(r){
  var p=r.profile||{},any=false,h='';
  PROF.forEach(function(g){var rows=g.f.filter(function(f){return String(p[f.k]||'').trim();});if(!rows.length)return;any=true;
    h+='<h3 style="font-size:1.02rem;margin:14px 0 6px">'+esc(g.g)+'</h3>'+rows.map(function(f){return '<p class="ans"><b style="color:var(--text)">'+esc(f.l)+'</b> '+esc(p[f.k])+'</p>';}).join('');});
  return any?'<div class="card"><h2>Where you started</h2>'+h+'</div>':'';
}
function viewSDate(){
  var r=S.run,st=r.start||{};
  var h=stepper(0)+'<p class="kicker">Phase 1</p><h1>Build your plan</h1><p class="lead"><b>Pace: '+esc(paceOf(r).name)+'.</b> Your first step is to tell the game when you began college.</p>';
  h+='<div class="card"><h2>When did you begin college?</h2><label class="f" for="stsem">Semester/Year Began <span class="hint">(Example: Fall 2020)</span></label><div class="row" style="gap:12px;align-items:center"><select id="stsem" data-start="sem" aria-label="Semester began">'+SEMS.map(function(x){return '<option'+((st.sem||'Fall')===x?' selected':'')+'>'+x+'</option>';}).join('')+'</select><select id="styr" data-start="year" aria-label="Year began"><option value="">Year</option>'+(function(){var o='';for(var y=2020;y<=2050;y++)o+='<option'+(+st.year===y?' selected':'')+'>'+y+'</option>';return o;})()+'</select></div><p class="hint" id="stnote" style="margin-top:8px">'+startNote(r)+'</p></div>';
  h+='<div class="row" style="margin-top:22px"><button class="btn" data-act="sdateDone" type="button">Continue</button><button class="btn ghost" data-act="home" type="button">Save and exit</button></div><p class="err" id="err" role="alert"></p>';
  return h;
}
function viewPlan(){
  var r=S.run;
  var h=stepper(0)+'<p class="kicker">Phase 1</p><h1>Build your plan</h1><p class="lead">Think of this as your plan for going into your freshman year of college. Fill in each level. Be specific at the lower levels: tasks are exact actions you could do in a few weeks.</p>'+sampleBox();
  h+='<div class="card">'+planEditor(r.plan)+'</div>';
  h+='<div class="row" style="margin-top:22px"><button class="btn" data-act="planDone" type="button">Continue</button><button class="btn ghost" data-act="home" type="button">Save and exit</button></div><p class="err" id="err" role="alert"></p>';
  return h;
}
var JP_PREV=0;
function journeyFor(r,d){
  var pl=pageList(r),cp=pl[d];if(!cp||cp.tag>5)return '';
  var two=r.seniorChoice==='second',yrs=two?5:4,L=['Planning','Freshman','Sophomore','Junior','Senior'],n=paceOf(r).terms.length,pages=PROF.length+2,to,bub='',aria;
  if(two)L.push('Senior #2');L.push('Blazer Alumni!');
  if(cp.tag===0){to=Math.round(d/pages/(yrs+1)*1000)/10;aria='Journey: planning, page '+(d+1)+' of '+pages;}
  else{var ti=turnInfo(r,cp.i);to=Math.min(100,Math.round((1+cp.i/n)/(yrs+1)*1000)/10);bub=(L[1+ti.year]||'Senior')+', Turn '+(cp.i+1);aria='Journey: '+bub;}
  var h='<div class="jp noprint" data-to="'+to+'" role="img" aria-label="'+aria+'"><div class="jp-t"></div><div class="jp-f" style="width:'+JP_PREV+'%"></div>';
  L.forEach(function(x,k){var pos=Math.round(k*100/(L.length-1)),last=k===L.length-1;h+='<div class="jp-s'+(to>=pos?' on':'')+(last?' g':'')+'" style="left:'+pos+'%"></div><div class="jp-l'+(last?' g':'')+'" style="left:'+pos+'%">'+x+'</div>';});
  return h+'<div class="jp-m" style="left:'+JP_PREV+'%"><svg viewBox="0 0 48 44" width="48" height="44" aria-hidden="true"><path d="M12 19v9q12 7 24 0v-9" fill="#8f0b21" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><polygon points="24,4 46,14 24,24 2,14" fill="#c8102e" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><circle cx="24" cy="14" r="2" fill="#fff"/><g class="tas"><line x1="24" y1="14" x2="42" y2="17" stroke="#f2b84b" stroke-width="1.6"/><line x1="42" y1="17" x2="42" y2="33" stroke="#f2b84b" stroke-width="2"/><rect x="39.5" y="31" width="5" height="9" rx="1.5" fill="#f2b84b"/></g></svg></div></div>';
}
function animJourney(){
  var j=app.querySelector('.jp');if(!j)return;var to=+j.dataset.to,f=j.querySelector('.jp-f'),m=j.querySelector('.jp-m'),bb=j.querySelector('.jp-b');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce){f.style.transition=m.style.transition='none';if(bb)bb.style.transition='none';}
  requestAnimationFrame(function(){requestAnimationFrame(function(){f.style.width=to+'%';m.style.left=to+'%';if(bb)bb.style.left=to+'%';JP_PREV=to;});});
}
function impactStrip(d,e){
  var col={Positive:'good',Negative:'bad',Mixed:'mixed',Neutral:'neu'}[e.type]||'neu',w={Positive:85,Negative:85,Mixed:55,Neutral:35}[e.type]||35;
  var rc=d.reconsider||{},ks=['goal','strategy','tactics','tasks'].filter(function(k){return rc[k];});
  var lab={Positive:'Good news for your plan',Negative:'A setback for your plan',Mixed:'Mixed news for your plan',Neutral:'A decision for your plan'}[e.type]||'Impact';
  return '<div class="impact"><div class="imp-h">'+lab+'</div><div class="imp-bar"><i class="'+col+'" style="--w:'+w+'%"></i></div><div class="imp-chips">'+(ks.length?ks.map(function(k,x){return '<span style="animation-delay:'+(.9+x*.18)+'s">Reconsidered: '+k+'</span>';}).join(''):'<span style="animation-delay:.9s">Plan stays the course</span>')+'</div></div>';
}
function viewRound(){
  var r=S.run,i=r.round,t=r.rounds[i],h='';
  var ti=turnInfo(r,i);
  h+=stepper(ti.year+1)+'<p class="kicker">Turn '+(i+1)+' of '+r.rounds.length+(ti.tag?' &middot; '+esc(ti.tag):'')+'</p><h1>'+esc(ti.title)+'</h1>';
  h+='<div class="card"><h2>1. State your plan for the '+ti.spanName+'</h2><label class="f" for="yp">In a sentence or two, what will you focus on this '+ti.spanName+'? <span class="hint">(your plan is on your corkboard, and you can edit it there)</span></label><textarea id="yp" data-f="yearPlan" maxlength="800">'+esc(t.yearPlan||'')+'</textarea></div>';
  migrate(t);
  var ds=t.draws||[],legacy=!ds.length&&t.roll1&&t.roll2,last=ds.length?ds[ds.length-1]:null;
  var lastDone=legacy||(last&&last.done),used=Math.max(0,ds.length-1),left=MAXRE-used;
  h+='<div class="card"><h2>2. Your event'+(ds.length>1?'s':'')+'</h2><div id="drawarea">';
  if(!ds.length&&!legacy){
    h+='<p class="muted">The game picks a category at random, then an event inside it. It could be good news, bad news, or something neutral that calls for a decision. You must respond to each event, in writing, before you can draw another. Your draw is saved the moment you make it.</p><div class="row"><button class="btn" data-act="draw" type="button">Draw an event</button></div>';
  } else if(legacy){
    h+=evCard(turnEvents(t)[0],false,1,1);
  } else {
    h+=ds.map(function(d,k){
      var e=evOf(d);if(!e)return '';
      var c=evCard(e,S.fresh&&k===ds.length-1,k+1,ds.length);
      if(d.done&&k<ds.length-1)c+='<p class="ans done">Responded to. '+esc(d.impact||'')+'</p>';
      return c;
    }).join('');
    S.fresh=false;
    if(lastDone&&last&&evOf(last))h+=impactStrip(last,evOf(last));
    if(lastDone){
      h+='<p class="muted" style="margin-top:16px">'+(left>0?'You may roll again to <b>add another event</b> to this turn. Nothing is replaced: your earlier events and responses stay, and you must respond to the new event before you can go on. The new event could be good, bad, or neutral. You can roll again '+left+' more time'+(left===1?'':'s')+' this turn.':'You have used all '+MAXRE+' re-rolls this turn.')+'</p><div class="row">'+(left>0?'<button class="btn ghost" data-act="reroll" type="button">Roll again to add an event ('+left+' of '+MAXRE+' left)</button>':'')+'</div>';
    }
  }
  h+='</div></div>';
  if(!lastDone&&last){
    var rc=last.reconsider||{};
    h+='<div class="card"><h2>3. Respond to this event</h2>';
    h+='<label class="f" for="imp">Will this event affect your goal or timeline? If so, explain how.</label><textarea id="imp" data-f="impact" maxlength="1500">'+esc(last.impact||'')+'</textarea>';
    h+='<label class="f">This event forces me to reconsider my… <span class="hint">(check all that apply)</span></label><div class="checks">'+[['goal','Goal'],['strategy','Strategy'],['tactics','Tactics'],['tasks','Tasks'],['none','None of these']].map(function(c){return '<label><input type="checkbox" data-rc="'+c[0]+'"'+(rc[c[0]]?' checked':'')+'> '+c[1]+'</label>';}).join('')+'</div>';
    h+='<label class="f" for="chg">Write down what you are adjusting or changing because of the event.</label><textarea id="chg" data-f="change" maxlength="1500">'+esc(last.change||'')+'</textarea></div>';
    h+='<div class="card"><h2>4. Update your plan</h2><p class="muted">Make the changes you just described in your goals, strategy, tactics, and tasks. Leave things alone if nothing needs to change.</p>'+planEditor(r.plan)+'</div>';
    h+='<div class="row" style="margin-top:22px"><button class="btn" data-act="submitEvent" type="button">Submit my response</button><button class="btn ghost" data-act="home" type="button">Save and exit</button></div><p class="err" id="err" role="alert"></p>';
  } else if(lastDone&&!legacy){
    h+='<div class="row" style="margin-top:22px"><button class="btn" data-act="finishYear" type="button">'+finishLabel(r,i,ti)+'</button><button class="btn ghost" data-act="home" type="button">Save and exit</button></div>';
  } else if(legacy){
    var rl=t.reconsider||{};
    h+='<div class="card"><h2>3. Turn sheet</h2><label class="f" for="imp">Will this event affect your goal or timeline? If so, explain how.</label><textarea id="imp" data-f="impact" maxlength="1500">'+esc(t.impact||'')+'</textarea>';
    h+='<label class="f">This event forces me to reconsider my… <span class="hint">(check all that apply)</span></label><div class="checks">'+[['goal','Goal'],['strategy','Strategy'],['tactics','Tactics'],['tasks','Tasks'],['none','None of these']].map(function(c){return '<label><input type="checkbox" data-rc="'+c[0]+'"'+(rl[c[0]]?' checked':'')+'> '+c[1]+'</label>';}).join('')+'</div>';
    h+='<label class="f" for="chg">Write down what you are adjusting or changing because of the event.</label><textarea id="chg" data-f="change" maxlength="1500">'+esc(t.change||'')+'</textarea></div>';
    h+='<div class="card"><h2>4. Update your plan</h2>'+planEditor(r.plan)+'</div>';
    h+='<div class="row" style="margin-top:22px"><button class="btn" data-act="finishYear" type="button">'+finishLabel(r,i,ti)+'</button><button class="btn ghost" data-act="home" type="button">Save and exit</button></div><p class="err" id="err" role="alert"></p>';
  }
  if(!ds.length&&!legacy)h+='<div class="row" style="margin-top:22px"><button class="btn ghost" data-act="home" type="button">Save and exit</button></div>';
  return h;
}
function finishLabel(r,i,ti){
  var n=paceOf(r).terms.length;
  if(i===4*n-1&&r.rounds.length>4*n&&!r.seniorChoice)return 'Finish '+ti.plain+' and decide what is next';
  return i<r.rounds.length-1?'Continue':'Finish '+ti.plain+' and go to the hotwash';
}
function showModal(title,body,buttons,cls){
  var old=document.getElementById('kzm');if(old)old.remove();
  var ov=document.createElement('div');ov.id='kzm';ov.className='kzm-ov noprint';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','kzm-t');
  ov.innerHTML='<div class="kzm'+(cls?' '+cls:'')+'"><h2 id="kzm-t">'+title+'</h2>'+body+'<div class="row kzm-btns"></div></div>';
  var row=ov.querySelector('.kzm-btns');
  buttons.forEach(function(b){var el=document.createElement('button');el.type='button';el.className='btn'+(b.ghost?' ghost':'');el.textContent=b.label;el.addEventListener('click',function(){ov.remove();b.fn();});row.appendChild(el);});
  document.body.appendChild(ov);tell({kzcr:'top'});var f=row.querySelector('button');if(f)f.focus();
}
/* ---------- start of freshman year: holographic student ID (shown after the planning stage) ---------- */
var PHOTO_RE=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
function photoOf(r){return r&&typeof r.photo==='string'&&r.photo.length<60000&&PHOTO_RE.test(r.photo)?r.photo:'';}
/* Crops whatever the camera or file gives us to a small 4:5 portrait and returns a compact JPEG data URL (about 12 KB). */
function shrinkPhoto(src,w,h){
  var W=200,H=250,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
  var sw=w,sh=h,tr=W/H;if(sw/sh>tr){sw=sh*tr;}else{sh=sw/tr;}
  x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(src,(w-sw)/2,(h-sh)/2,sw,sh,0,0,W,H);
  return c.toDataURL('image/jpeg',.72);
}
function idCeremony(r,cb){
  var old=document.getElementById('kzid');if(old)old.remove();
  var nm=(S.name||'').trim()||'Student',st=r&&r.start&&r.start.year?r.start.sem+' '+r.start.year:'';
  var ov=document.createElement('div');ov.id='kzid';ov.className='kzid-ov noprint';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Your student ID');
  ov.innerHTML='<div class="kzid-panel"><div class="kzid-k">You are officially a student</div><div class="kzid-wrap"><div class="kzid"><div class="kzid-h">Campus Student ID</div><div class="kzid-stamp">ENROLLED</div><div class="kzid-b"><div class="kzid-ph"><span>\u{1F9D1}\u200D\u{1F393}</span></div><div><b>'+esc(nm)+'</b>'+(st?'<em>Began '+esc(st)+'</em>':'')+'<em>Plan: complete</em><div class="kzid-yr">Freshman</div></div></div><i class="kzid-holo"></i><div class="kzid-bc"></div><i class="kzid-shine"></i></div></div><div class="kzid-tools"><p class="kzid-note">Optional: put your own photo on your ID and in your final report. It stays in your saved game and is never shown to anyone else.</p><div class="kzid-pb"><button class="btn ghost" type="button" data-p="cam">Take my photo</button><button class="btn ghost" type="button" data-p="up">Upload a photo</button><button class="btn ghost" type="button" data-p="rm" hidden>Remove photo</button></div><p class="kzid-msg" role="status"></p></div><div class="kzid-cam" hidden><video autoplay playsinline muted></video><div class="kzid-pb"><button class="btn" type="button" data-p="snap">Capture</button><button class="btn ghost" type="button" data-p="cancel">Cancel</button></div></div><input class="kzid-file" type="file" accept="image/*" capture="user" hidden><button class="btn kzid-go" type="button">Begin freshman year</button></div>';
  var cols=['#e0232e','#f2c14e','#ffffff','#4a7bd0','#ff6b73'],calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!calm)setTimeout(function(){if(!ov.isConnected)return;for(var i=0;i<60;i++){var c=document.createElement('i');c.className='kzid-cf';c.style.left=(Math.random()*100)+'%';c.style.background=cols[i%5];c.style.animationDuration=(2+Math.random()*2)+'s';c.style.animationDelay=(Math.random()*.8)+'s';ov.appendChild(c);}},1150);
  var ph=ov.querySelector('.kzid-ph'),msg=ov.querySelector('.kzid-msg'),tools=ov.querySelector('.kzid-tools'),camBox=ov.querySelector('.kzid-cam'),vid=ov.querySelector('video'),fileIn=ov.querySelector('.kzid-file'),rmBtn=ov.querySelector('[data-p=rm]'),stream=null;
  function showPhoto(){var u=photoOf(r);if(u){var im=new Image();im.alt='Your photo';im.src=u;ph.innerHTML='';ph.appendChild(im);}else ph.innerHTML='<span>\u{1F9D1}\u200D\u{1F393}</span>';rmBtn.hidden=!u;}
  function stopCam(){if(stream){stream.getTracks().forEach(function(t){t.stop();});stream=null;}vid.srcObject=null;camBox.hidden=true;tools.hidden=false;}
  function setPhoto(u){if(u)r.photo=u;else delete r.photo;showPhoto();queueSave();msg.textContent=u?'Photo added.':'';}
  ov.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-p]');if(!b)return;var a=b.getAttribute('data-p');msg.textContent='';
    if(a==='up'){fileIn.value='';fileIn.click();}
    else if(a==='rm'){setPhoto('');}
    else if(a==='cam'){
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){msg.textContent='A camera is not available here. Use Upload a photo instead. On a phone it opens the camera.';return;}
      navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:800}},audio:false}).then(function(s){
        if(!ov.isConnected){s.getTracks().forEach(function(t){t.stop();});return;}
        stream=s;vid.srcObject=s;tools.hidden=true;camBox.hidden=false;var pl=vid.play();if(pl&&pl.catch)pl.catch(function(){});
      }).catch(function(){msg.textContent='The camera could not be opened. Allow camera access, or use Upload a photo instead.';});
    }
    else if(a==='snap'){
      if(!vid.videoWidth){msg.textContent='The camera is still starting. Try again in a moment.';return;}
      var u=shrinkPhoto(vid,vid.videoWidth,vid.videoHeight);stopCam();setPhoto(u);
    }
    else if(a==='cancel'){stopCam();}
  });
  fileIn.addEventListener('change',function(){
    var f=fileIn.files&&fileIn.files[0];if(!f)return;
    if(!/^image\//.test(f.type)){msg.textContent='Please choose an image file.';return;}
    var url=URL.createObjectURL(f),im=new Image();
    im.onload=function(){try{setPhoto(shrinkPhoto(im,im.naturalWidth,im.naturalHeight));}catch(e){msg.textContent='That photo could not be used. Try another.';}URL.revokeObjectURL(url);};
    im.onerror=function(){msg.textContent='That photo could not be used. Try another.';URL.revokeObjectURL(url);};
    im.src=url;
  });
  ov.querySelector('.kzid-go').addEventListener('click',function(){stopCam();ov.remove();cb();});
  showPhoto();
  document.body.appendChild(ov);var b=ov.querySelector('.kzid-go');if(b)b.focus();
}
/* ---------- graduation celebration: fireworks with sound (sound engine adapted from the site's intro pop-up) ---------- */
var KZSND=(function(){
  /* The fireworks sound is a small pre-rendered audio file (fireworks.mp3: 6 burst sounds + 3 launch sounds) played back as plain samples.
     It used to be synthesised live (noise, filters and reverb for every burst), which overloaded some computers and caused crackling and sticking.
     Playing samples is very light on the audio thread, so it stays smooth. */
  var ac=null,master=null,muted=false,buf=null,loading=false,lastB=-9,lastL=-9,GAIN=.26;
  var BI=[0,3,6,9,12,15],LI=[18,19,20];
  function mkMaster(){var m=ac.createGain(),lim=ac.createDynamicsCompressor();lim.threshold.value=-3;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.15;m.connect(lim);lim.connect(ac.destination);return m;}
  function load(){if(buf||loading||!ac)return;loading=true;
    try{fetch('fireworks.mp3').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}).then(function(a){return new Promise(function(res,rej){var p=ac.decodeAudioData(a,res,rej);if(p&&p.catch)p.catch(rej);});}).then(function(b){buf=b;}).catch(function(){loading=false;});}catch(e){loading=false;}}
  function play(off,dur,pan,gain,rate){var s=ac.createBufferSource();s.buffer=buf;s.playbackRate.value=rate;var g=ac.createGain();g.gain.value=gain;s.connect(g);
    if(ac.createStereoPanner){var p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(master);}else g.connect(master);s.start(0,off,dur);}
  function start(){
    try{if(!ac||ac.state==='closed'){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;try{ac=new AC({latencyHint:'playback'});}catch(e){ac=new AC();}master=mkMaster();buf=null;loading=false;}
      master.gain.value=muted?0:GAIN;lastB=-9;lastL=-9;if(ac.state!=='running')ac.resume();load();return true;}catch(e){return false;}
  }
  function stop(){try{if(ac&&ac.state==='running')ac.suspend();}catch(e){}}
  function ok(){return ac&&ac.state==='running'&&buf;}
  function wake(){try{if(ac&&!muted&&ac.state!=='running'&&ac.state!=='closed')ac.resume();}catch(e){}}
  return {
    start:start,stop:stop,
    launch:function(pan){if(!ok()||Math.random()<.5)return;var t=ac.currentTime;if(t-lastL<.5)return;lastL=t;try{play(LI[Math.floor(Math.random()*3)],1,pan||0,.7,.95+Math.random()*.1);}catch(e){}},
    burst:function(pan){wake();if(!ok())return;var t=ac.currentTime;if(t-lastB<.28)return;lastB=t;try{play(BI[Math.floor(Math.random()*6)],3,pan||0,1,.95+Math.random()*.1);}catch(e){}},
    mute:function(m){muted=m;if(master)master.gain.value=m?0:GAIN;return muted;},
    isMuted:function(){return muted;}
  };
})();
function congrats(r,graduated){
  var old=document.getElementById('kzgrad');if(old)old.remove();
  var nm=(S.name||'').trim(),calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  var ov=document.createElement('div');ov.id='kzgrad';ov.className='ky-ov kg-ov noprint';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Congratulations, you graduated');
  ov.innerHTML='<div class="kg-stage" id="kgst"><canvas class="kg-fx" id="kgfx" width="1000" height="562"></canvas><div class="kg-txt"><h2 class="kg-h kg-p" id="kgh">Congratulations,<br><span>Blazer Alumni!</span></h2><p class="kg-s kg-p" id="kgs">You graduated'+(nm?', '+esc(nm):'')+'. Your College Readiness game is complete.</p><button type="button" class="btn kg-go kg-p" id="kggo">Continue to the hotwash</button></div>'+(calm?'':'<div class="kg-bar" aria-hidden="true"><i id="kgfill"></i></div>')+(calm?'':'<button type="button" class="kg-snd" id="kgsnd" aria-label="Turn sound off">Sound on</button>')+'</div>';
  document.body.appendChild(ov);tell({kzcr:'top'});
  var st=ov.querySelector('#kgst'),cv=ov.querySelector('#kgfx'),cx=cv.getContext('2d'),tm=[],raf=0,fin=false,prev=0,clock=0,parts=[],rockets=[],loopUntil=0;
  function fit(){var vh=innerHeight-24;if(EMBED){try{vh=Math.min(vh,parent.innerHeight-120);}catch(e){}}var s=Math.max(.4,Math.min(innerWidth*.97/1000,vh/562));st.style.transform='scale('+s+')';}
  if(EMBED){ov.classList.add('emb');st.style.transformOrigin='top center';}
  fit();addEventListener('resize',fit);
  function T(f,ms){tm.push(setTimeout(f,ms));}
  function show(id,ms){T(function(){var e=ov.querySelector(id);if(e)e.classList.add('in');},ms);}
  function end(){if(fin)return;fin=true;tm.forEach(clearTimeout);cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('keydown',key);KZSND.stop();ov.remove();}
  function key(e){if(e.key==='Escape')end();}
  addEventListener('keydown',key);
  ov.querySelector('#kggo').addEventListener('click',end);
  var sb=ov.querySelector('#kgsnd');
  if(sb)sb.addEventListener('click',function(){var m=!KZSND.isMuted();KZSND.mute(m);if(!m)KZSND.start();sb.textContent=m?'Sound off':'Sound on';sb.setAttribute('aria-label',m?'Turn sound on':'Turn sound off');});
  if(calm){ov.querySelectorAll('.kg-p').forEach(function(e){e.classList.add('in');});ov.querySelector('#kggo').focus();return;}
  KZSND.start();
  var fillEl=ov.querySelector('#kgfill');if(fillEl){fillEl.style.transition='width 27s linear';requestAnimationFrame(function(){requestAnimationFrame(function(){fillEl.style.width='100%';});});}
  var COL=['#ff6b73','#ffd36b','#ffffff','#a9c0ea','#ff9ec0','#7fe3c0'];
  function pick(){return COL[Math.floor(Math.random()*COL.length)];}
  function launch(x,ty,big){KZSND.launch(x/1000*2-1);rockets.push({x:x,y:566,ty:ty,vx:(Math.random()-.5)*.4,vy:-Math.sqrt(2*.09*(566-ty)),col:pick(),big:big});}
  function burst(r){KZSND.burst(r.x/1000*2-1);var n=r.big?120:70,c2=pick();for(var i=0;i<n;i++){var a=i/n*Math.PI*2,sp=(r.big?1.8:1.3)+Math.random()*(r.big?2.8:2.1);parts.push({x:r.x,y:r.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,col:i%3===0?c2:r.col});}}
  var bld=[[0,30,70],[70,50,110],[130,36,80],[560,40,90],[610,60,130],[680,34,70],[730,50,100],[800,70,80],[880,40,120],[930,60,70]];
  function sky(){cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.fillStyle='rgba(5,14,30,.92)';cx.fillRect(0,550,1000,12);bld.forEach(function(b){cx.fillStyle='rgba(5,14,30,.92)';cx.fillRect(b[0],550-b[2],b[1],b[2]);cx.fillStyle='rgba(242,184,75,.5)';for(var k=0;k<5;k++)cx.fillRect(b[0]+6,546-b[2]+k*16+b[2]-b[2],3,5);});}
  /* the sky fills straight away: bursts already going off in the first half second, a barrage of fast rockets, then a steady stream until about 27 seconds */
  [[0,200,150,0],[60,800,120,0],[140,500,90,1],[240,330,190,0],[340,670,170,0],[460,150,240,0],[560,860,220,0]].forEach(function(b){T(function(){burst({x:b[1],y:b[2],col:pick(),big:!!b[3]});},b[0]);});
  for(var q=0;q<14;q++){(function(q){T(function(){launch(70+Math.random()*860,90+Math.random()*200,q%5===4);},q*140);})(q);}
  loopUntil=27000;
  show('#kgh',300);show('#kgs',800);T(function(){var b=ov.querySelector('#kggo');b.classList.add('in');b.focus();},1300);
  var nextL=2100;
  function frame(now){
    if(fin)return;
    var dt=prev?Math.min((now-prev)/16.667,2.5):1;prev=now;clock+=dt*16.667;
    /* soft fading trails instead of redrawing hard streaks every frame: smoother, glowing sparks */
    cx.globalCompositeOperation='destination-out';cx.globalAlpha=1-Math.pow(.8,dt);cx.fillStyle='#000';cx.fillRect(0,0,1000,562);cx.globalAlpha=1;sky();cx.globalCompositeOperation='lighter';
    if(clock>nextL&&clock<loopUntil){nextL+=150+Math.random()*170;launch(70+Math.random()*860,90+Math.random()*240,Math.random()<.25);}
    var i,r,p;
    for(i=rockets.length-1;i>=0;i--){r=rockets[i];r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy+=.09*dt;
      cx.globalAlpha=.55;cx.strokeStyle=r.col;cx.lineWidth=2;cx.beginPath();cx.moveTo(r.x-r.vx*7,r.y-r.vy*7);cx.lineTo(r.x,r.y);cx.stroke();
      cx.globalAlpha=1;cx.fillStyle='#fff';cx.beginPath();cx.arc(r.x,r.y,2.2,0,6.3);cx.fill();
      if(r.vy>-.6){burst(r);rockets.splice(i,1);}}
    var f=Math.pow(.985,dt);
    cx.lineCap='round';
    for(i=parts.length-1;i>=0;i--){p=parts[i];cx.globalAlpha=Math.max(p.life,0)*.9;cx.fillStyle=p.col;cx.beginPath();cx.arc(p.x,p.y,1.1+p.life*1.7,0,6.283);cx.fill();
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=f;p.vy=p.vy*f+.035*dt;p.life-=.013*dt;if(p.life<=0)parts.splice(i,1);}
    cx.globalAlpha=1;raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
}
/* Pop-up shown when a player finishes freshman, sophomore, junior or senior year: the cap travels the journey bar, a marker drops for each event faced, then the plan fills in with this year's changes marked NEW. Built only from the saved run. */
function yearPopup(r,yi,done){
  var old=document.getElementById('kzyr');if(old)old.remove();
  var p=paceOf(r),n=p.terms.length,rounds=r.rounds.slice(yi*n,(yi+1)*n);
  var aft=clean((rounds[rounds.length-1]||{}).planAfter||r.plan),bef=clean((rounds[0]||{}).planBefore||aft);
  var evs=[];
  rounds.forEach(function(t,k){migrate(t);(t.draws||[]).forEach(function(d){if(!d.done)return;var e=evOf(d);if(e)evs.push({type:e.type,term:(p.terms[k]||'Year').split(' ')[0]});});});
  var diff=LEVELS.map(function(l){var a=bef[l.k],b=aft[l.k];return {l:l,added:b.filter(function(x){return a.indexOf(x)<0;}),dropped:a.filter(function(x){return b.indexOf(x)<0;}),kept:b};});
  var nAdd=0,nDrop=0;diff.forEach(function(d){nAdd+=d.added.length;nDrop+=d.dropped.length;});
  var L=['Planning','Freshman','Sophomore','Junior','Senior','Blazer Alumni!'],pos=[2,20,38,56,74,93],last=(yi>=3);
  var h='<div class="ky-top"><div class="ky-k">'+esc(SHORT[yi])+' year complete &middot; '+nAdd+' added, '+nDrop+' dropped in your plan</div></div><div class="ky-bar"><div class="ky-rail"></div><div class="ky-fill" id="kyf"></div>';
  L.forEach(function(s,k){h+='<div class="ky-st'+(k<=yi+1?' d':'')+'" id="kys'+k+'" style="left:'+pos[k]+'%"></div><div class="ky-sl'+(k===5?' g':'')+'" style="left:'+pos[k]+'%">'+s+'</div>';});
  evs.forEach(function(e,j){var x=pos[yi+1]+(pos[yi+2]-pos[yi+1])*(j+1)/(evs.length+1);h+='<div class="ky-mk '+e.type+'" id="kym'+j+'" style="left:'+x+'%"></div><div class="ky-ml" id="kyl'+j+'" style="left:'+x+'%">'+esc(e.term)+'</div>';});
  h+='<div class="ky-cap" id="kyc" style="left:'+pos[yi+1]+'%">\ud83c\udf93</div></div><div class="ky-tiers">';
  diff.forEach(function(d,k){
    var its=d.kept.slice(0,4).map(function(x){var nw=d.added.indexOf(x)>=0;return '<div class="ky-it'+(nw?' new':'')+'">'+esc(x)+(nw?'<span class="ky-nw">NEW</span>':'')+'</div>';}).join('');
    if(d.kept.length>4)its+='<div class="ky-it more">+ '+(d.kept.length-4)+' more</div>';
    h+='<div class="ky-tier" id="kyt'+k+'"><div class="ky-lab ky-l'+k+'"><b>'+esc(d.l.pl)+'</b><small>'+esc(d.l.t)+'</small></div><div class="ky-its">'+its+'</div></div>';});
  h+='</div>';
  var ov=document.createElement('div');ov.id='kzyr';ov.className='ky-ov noprint';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',SHORT[yi]+' year complete');
  ov.innerHTML='<div class="ky-stage" id="kyst">'+h+'<canvas class="ky-fx" id="kyfx"></canvas><button type="button" class="btn ky-go" id="kygo">'+(last?'Continue':'Continue to '+esc(SHORT[yi+1])+' year')+' &rarr;</button></div>';
  document.body.appendChild(ov);tell({kzcr:'top'});
  var st=ov.querySelector('#kyst'),fx=ov.querySelector('#kyfx'),cx=fx.getContext('2d'),tm=[],raf=0,fin=false;
  fx.width=1000;fx.height=562;
  function fit(){var vh=innerHeight-24;if(EMBED){try{vh=Math.min(vh,parent.innerHeight-120);}catch(e){}}var s=Math.max(.4,Math.min(innerWidth*.97/1000,vh/562));st.style.transform='scale('+s+')';}
  if(EMBED){ov.classList.add('emb');st.style.transformOrigin='top center';}
  fit();addEventListener('resize',fit);
  function T(f,ms){tm.push(setTimeout(f,ms));}
  function end(){if(fin)return;fin=true;tm.forEach(clearTimeout);cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('keydown',key);ov.remove();done();}
  function key(e){if(e.key==='Escape')end();}
  addEventListener('keydown',key);
  var go=ov.querySelector('#kygo');go.addEventListener('click',end);
  function confetti(){var P=[],cs=['#e0232e','#f2b84b','#4f7fe0','#fff','#4cc38a'],i;for(i=0;i<(last?150:55);i++)P.push({x:500,y:300,vx:(Math.random()-.5)*14,vy:-Math.random()*13-4,r:3+Math.random()*4,c:cs[i%5],a:Math.random()*6,l:1});
    (function f(){cx.clearRect(0,0,1000,562);var al=0;P.forEach(function(q){q.x+=q.vx;q.y+=q.vy;q.vy+=.35;q.vx*=.99;q.a+=.2;q.l-=.007;if(q.l>0){al++;cx.save();cx.globalAlpha=Math.max(0,q.l);cx.translate(q.x,q.y);cx.rotate(q.a);cx.fillStyle=q.c;cx.fillRect(-q.r,-q.r/2,q.r*2,q.r);cx.restore();}});if(al)raf=requestAnimationFrame(f);})();}
  var cap=ov.querySelector('#kyc'),fl=ov.querySelector('#kyf');fl.style.width=(pos[yi+1]-2)+'%';
  var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  function showAll(){cap.style.left=pos[yi+2]+'%';fl.style.width=(pos[yi+2]-2)+'%';evs.forEach(function(e,j){ov.querySelector('#kym'+j).style.opacity=1;ov.querySelector('#kyl'+j).style.opacity=1;});ov.querySelector('#kys'+(yi+2)).classList.add('d');ov.querySelectorAll('.ky-tier').forEach(function(t){t.style.opacity=1;t.style.transform='none';});go.classList.add('on');}
  if(calm){st.classList.add('calm');showAll();}
  else{
    T(function(){cap.style.left=pos[yi+2]+'%';fl.style.width=(pos[yi+2]-2)+'%';},500);
    evs.forEach(function(e,j){T(function(){ov.querySelector('#kym'+j).style.opacity=1;ov.querySelector('#kyl'+j).style.opacity=1;},500+2200*(j+1)/(evs.length+1));});
    T(function(){ov.querySelector('#kys'+(yi+2)).classList.add('d');confetti();},2800);
    diff.forEach(function(d,k){T(function(){var t=ov.querySelector('#kyt'+k);t.style.opacity=1;t.style.transform='none';},3000+k*650);});
    T(function(){go.classList.add('on');},5800);
  }
  go.focus();
}
function askGraduate(r){
  var n=paceOf(r).terms.length;
  showModal('You finished your senior year',
    '<p>Are you ready to <b>graduate</b>, or did life circumstances come up that mean you need a <b>second senior year</b>?</p><p class="muted">If you graduate, you go straight to the hotwash. A second senior year adds another round of events and adjustments to your plan.</p>',
    [{label:'Continue to second senior year',ghost:true,fn:function(){
        r.seniorChoice='second';r.round=4*n;r.rounds[r.round].planBefore=clonePlan(r.plan);
        queueSave();flush().then(function(){S.view=viewForRun(r);render();});}},
    {label:'Graduate and go to the hotwash',fn:function(){
        r.seniorChoice='graduate';r.graduated=true;r.rounds=r.rounds.slice(0,4*n);r.stage='hotwash';
        queueSave();flush().then(function(){S.view=viewForRun(r);render();congrats(r,true);});}}],'choice');
}
function viewHotwash(){
  var r=S.run,hw=r.hotwash||{};
  var h=stepper(6)+'<p class="kicker">Hotwash and reflection</p><h1>Look back at your game</h1><p class="lead">Answer these questions about the game you just played. The last one is optional.</p>';
  h+='<div class="card">'+HOT.map(function(q,n){return '<label class="f" for="hw'+n+'">'+(n+1)+'. '+esc(q[1])+'</label><textarea id="hw'+n+'" data-hw="'+q[0]+'" maxlength="3000">'+esc(hw[q[0]]||'')+'</textarea>';}).join('')+'</div>';
  h+='<div class="row" style="margin-top:22px"><button class="btn" data-act="complete" type="button">Finish and see my summary</button><button class="btn ghost" data-act="home" type="button">Save and exit</button></div><p class="err" id="err" role="alert"></p>';
  return h;
}
function listHtml(arr){return arr.length?'<ul class="plist">'+arr.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>':'<p class="muted">—</p>';}
function planHtml(plan){plan=clean(plan||{});return LEVELS.map(function(l){return '<h3 style="margin-top:12px">'+l.pl+'</h3>'+listHtml(plan[l.k]||[]);}).join('');}
function diffHtml(a,b){
  a=clean(a||{});b=clean(b||{});var out=[];
  LEVELS.forEach(function(l){
    var A=a[l.k]||[],B=b[l.k]||[];
    B.filter(function(x){return A.indexOf(x)<0;}).forEach(function(x){out.push('<b class="a">+ '+l.n+':</b> '+esc(x));});
    A.filter(function(x){return B.indexOf(x)<0;}).forEach(function(x){out.push('<b class="r">− '+l.n+':</b> '+esc(x));});
  });
  return out.length?'<p class="diff"><b>Plan changes:</b><br>'+out.join('<br>')+'</p>':'<p class="diff">No changes to the written plan this year.</p>';
}

/* ---------- performance report (downloadable PDF) ---------- */
function turnParts(t){
  migrate(t);
  if(t.draws&&t.draws.length)return t.draws.map(function(d){return {e:evOf(d),x:d};}).filter(function(p){return p.e;});
  if(t.roll1&&t.roll2){var l=LEGACY[''+t.roll1+t.roll2];return l?[{e:l,x:t}]:[];}
  return [];
}
function planDiffCount(a,b){
  a=clean(a||{});b=clean(b||{});var out={};
  LEVELS.forEach(function(l){var A=a[l.k]||[],B=b[l.k]||[];out[l.k]={add:B.filter(function(x){return A.indexOf(x)<0;}).length,rem:A.filter(function(x){return B.indexOf(x)<0;}).length};});
  return out;
}
function reportStats(r){
  var st={turns:r.rounds.length,events:0,type:{Positive:0,Negative:0,Neutral:0,Mixed:0},cat:{},rerolls:0,rec:{goal:0,strategy:0,tactics:0,tasks:0,none:0},chg:{},responses:0};
  LEVELS.forEach(function(l){st.chg[l.k]={add:0,rem:0};});
  r.rounds.forEach(function(t){
    var ps=turnParts(t);st.events+=ps.length;if(t.draws&&t.draws.length>1)st.rerolls+=t.draws.length-1;
    ps.forEach(function(p){
      st.type[p.e.type]=(st.type[p.e.type]||0)+1;st.cat[p.e.cat]=(st.cat[p.e.cat]||0)+1;
      var x=p.x;if(x.impact||x.change)st.responses++;
      var rc=x.reconsider||{};['goal','strategy','tactics','tasks','none'].forEach(function(k){if(rc[k])st.rec[k]++;});
      if(x.planBefore&&x.planAfter){var d=planDiffCount(x.planBefore,x.planAfter);LEVELS.forEach(function(l){st.chg[l.k].add+=d[l.k].add;st.chg[l.k].rem+=d[l.k].rem;});}
    });
  });
  var lastP=(r.rounds[r.rounds.length-1]||{}).planAfter||r.plan||{};
  st.finalPlan=clean(lastP);st.origPlan=clean(r.originalPlan||{});
  st.goalChanged=JSON.stringify(st.origPlan.goals||[])!==JSON.stringify(st.finalPlan.goals||[]);
  return st;
}
function buildReport(r,name){
  var st=reportStats(r),p=paceOf(r),n=r.rounds.length;
  var first=turnInfo(r,0).label,last=turnInfo(r,n-1).label;
  var E=esc,tdS='style="border:1px solid #999;padding:5px 8px;vertical-align:top"',thS='style="border:1px solid #999;padding:5px 8px;background:#e6ebf5;text-align:left"';
  var pct=function(x){return st.events?Math.round(100*x/st.events)+'%':'0%';};
  function ul(a){return a.length?'<ul style="margin:2px 0 0 18px">'+a.map(function(x){return '<li>'+E(x)+'</li>';}).join('')+'</ul>':'<p>—</p>';}
  var h='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>The College Readiness Assessment: Performance Report</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#111}h1{font-size:20pt;margin:0 0 4pt}h2{font-size:14pt;color:#1f3a6b;border-bottom:1px solid #1f3a6b;margin:18pt 0 6pt}h3{font-size:12pt;margin:10pt 0 2pt}table{border-collapse:collapse;width:100%}p{margin:3pt 0}</style></head><body>';
  var phH=photoOf(r);
  h+=(phH?'<img src="'+phH+'" width="90" height="113" alt="Student photo" style="float:right;border:1px solid #999;margin:0 0 8px 12px">':'')+'<h1>The College Readiness Assessment</h1><p style="font-size:13pt"><b>Performance Report</b></p>';
  h+='<table width="100%"><tr><td '+tdS+'><b>Student</b></td><td '+tdS+'>'+E(name||'')+'</td><td '+tdS+' width="16%"><b>Completed</b></td><td '+tdS+'>'+E(r.completedAt?fmtDate(r.completedAt):fmtDate(new Date().toISOString()))+'</td></tr>';
  h+='<tr><td '+tdS+'><b>Pace</b></td><td '+tdS+'>'+E(p.name)+' ('+n+' turns)</td><td '+tdS+'><b>Began</b></td><td '+tdS+'>'+E(r.start&&r.start.year?r.start.sem+' '+r.start.year:'Not recorded')+'</td></tr>';
  h+='<tr><td '+tdS+'><b>First turn</b></td><td '+tdS+'>'+E(first)+'</td><td '+tdS+'><b>Last turn</b></td><td '+tdS+'>'+E(last)+'</td></tr></table>';
  h+='<h2>1. The game and your situation</h2><p>The College Readiness Assessment is a one-sided wargame. The opposing force is chance, life circumstances, and broader societal headwinds. You built a plan for finishing college, then responded to randomly drawn events one turn at a time, adjusting your goals, strategies, tactics, and tasks as circumstances changed.</p>';
  h+='<p>Across <b>'+n+' turns</b> you faced <b>'+st.events+' events</b> ('+st.rerolls+' re-roll'+(st.rerolls===1?'':'s')+' taken, each adding an event) and wrote <b>'+st.responses+' written responses</b>.</p>';
  h+='<h2>2. Performance at a glance</h2><table><tr><th '+thS+'>Measure</th><th '+thS+'>Result</th></tr>';
  var row=function(a,b){h+='<tr><td '+tdS+'>'+a+'</td><td '+tdS+'>'+b+'</td></tr>';};
  row('Events faced',st.events);
  row('Positive events',st.type.Positive+' ('+pct(st.type.Positive)+')');
  row('Negative events',st.type.Negative+' ('+pct(st.type.Negative)+')');
  row('Neutral (decision) events',(st.type.Neutral+(st.type.Mixed||0))+' ('+pct(st.type.Neutral+(st.type.Mixed||0))+')');
  row('Re-rolls taken (events added by choice)',st.rerolls);
  row('Times you reconsidered your goal',st.rec.goal);
  row('Times you reconsidered your strategy',st.rec.strategy);
  row('Times you reconsidered your tactics',st.rec.tactics);
  row('Times you reconsidered your tasks',st.rec.tasks);
  row('Events where you kept the plan as it was',st.rec.none);
  LEVELS.forEach(function(l){row('Plan changes at the '+l.n.toLowerCase()+' level','+'+st.chg[l.k].add+' added, −'+st.chg[l.k].rem+' removed');});
  row('Did your goal change from start to finish?',st.goalChanged?'Yes':'No');
  h+='</table>';
  var cats=Object.keys(st.cat).sort(function(a,b){return st.cat[b]-st.cat[a];});
  if(cats.length)h+='<h3>Events by category</h3><p>'+cats.map(function(c){return E(c)+': '+st.cat[c];}).join('; ')+'.</p>';
  var obs=[];
  var lv=['tasks','tactics','strategy','goal'].map(function(k){return [k,st.rec[k]];}).sort(function(a,b){return b[1]-a[1];});
  if(st.events){obs.push('You most often reconsidered your '+lv[0][0]+' ('+lv[0][1]+' time'+(lv[0][1]===1?'':'s')+').');
    obs.push(st.rec.goal===0?'You kept your original goal through every event.':'You reconsidered your goal '+st.rec.goal+' time'+(st.rec.goal===1?'':'s')+'.');
    if(st.rerolls>0)obs.push('You chose to roll again '+st.rerolls+' time'+(st.rerolls===1?'':'s')+', taking extra chances on positive, negative, or neutral events.');}
  if(obs.length)h+='<h3>Observations</h3>'+ul(obs);
  h+='<h2>3. Your plan: start and finish</h2><table><tr><th '+thS+'>Original plan</th><th '+thS+'>Final plan</th></tr><tr><td '+tdS+'>';
  LEVELS.forEach(function(l){h+='<h3>'+l.pl+'</h3>'+ul(st.origPlan[l.k]||[]);});
  h+='</td><td '+tdS+'>';
  LEVELS.forEach(function(l){h+='<h3>'+l.pl+'</h3>'+ul(st.finalPlan[l.k]||[]);});
  h+='</td></tr></table>';
  h+='<h2>4. Turn by turn</h2>';
  r.rounds.forEach(function(t,i){
    var ps=turnParts(t);if(!ps.length)return;
    h+='<h3>Turn '+(i+1)+' of '+n+': '+E(turnInfo(r,i).label)+'</h3>';
    if(t.yearPlan)h+='<p><b>Plan for the turn:</b> '+E(t.yearPlan)+'</p>';
    ps.forEach(function(q,k){
      var x=q.x,rc=x.reconsider||{},list=[['goal','Goal'],['strategy','Strategy'],['tactics','Tactics'],['tasks','Tasks'],['none','None']].filter(function(c){return rc[c[0]];}).map(function(c){return c[1];});
      h+='<table width="100%" style="margin-top:4pt"><tr><td '+tdS+' colspan="2"><b>'+(ps.length>1?'Event '+(k+1)+' of '+ps.length+(k>0?' (added by rolling again)':'')+': ':'Event: ')+E(q.e.type==='Mixed'?'Neutral':q.e.type)+' · '+E(q.e.cat)+'</b><br>'+E(q.e.text)+'<br><i>Consequence: '+E(q.e.cons)+'</i></td></tr>';
      h+='<tr><td '+tdS+' width="28%"><b>Effect on goal or timeline</b></td><td '+tdS+'>'+E(x.impact||'—')+'</td></tr>';
      h+='<tr><td '+tdS+'><b>Reconsidered</b></td><td '+tdS+'>'+E(list.join(', ')||'—')+'</td></tr>';
      h+='<tr><td '+tdS+'><b>Adjustment</b></td><td '+tdS+'>'+E(x.change||'—')+'</td></tr>';
      if(x.planBefore&&x.planAfter){var a=clean(x.planBefore),b=clean(x.planAfter),ch=[];LEVELS.forEach(function(l){(b[l.k]||[]).filter(function(v){return (a[l.k]||[]).indexOf(v)<0;}).forEach(function(v){ch.push('+ '+l.n+': '+v);});(a[l.k]||[]).filter(function(v){return (b[l.k]||[]).indexOf(v)<0;}).forEach(function(v){ch.push('− '+l.n+': '+v);});});
        h+='<tr><td '+tdS+'><b>Plan changes</b></td><td '+tdS+'>'+(ch.length?ch.map(E).join('<br>'):'No changes to the written plan.')+'</td></tr>';}
      h+='</table>';
    });
  });
  h+='<h2>5. Hotwash and reflection</h2>';
  HOT.forEach(function(q,i){var a=(r.hotwash||{})[q[0]];h+='<p><b>'+(i+1)+'. '+E(q[1])+'</b></p><p>'+E(a||'—').replace(/\n/g,'<br>')+'</p>';});
  h+='<p style="margin-top:18pt;color:#555;font-size:9pt">Generated by The College Readiness Assessment, zacharykarazsia.com. This report describes the game you played. It is not a grade.</p></body></html>';
  return h;
}
function pdfSafe(x){
  return String(x==null?'':x).replace(/[\u2212\u2010\u2011]/g,'-').replace(/\u00b7/g,'|').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\u2026/g,'...').replace(/\u00a0/g,' ').replace(/[^\x09\x0a\x20-\x7e\xa1-\xff\u2013\u2014\u2022]/g,'');
}
function buildReportPdf(r,name,imgs){
  var J=(window.jspdf&&window.jspdf.jsPDF);if(!J)return null;imgs=imgs||{};
  var doc=new J({unit:'pt',format:'letter'}),W=612,H=792,M=46,CW=W-2*M,y=0,page=0;
  var st=reportStats(r),p=paceOf(r),n=r.rounds.length;
  var T=pdfSafe,NAVY=[10,27,61],RED=[200,16,46],PINK=[255,90,100],GREY=[90,106,140],LIGHT=[244,246,251],RULE=[207,216,234];
  var GREEN=[31,157,106],AMBER=[217,154,28],DOT=String.fromCharCode(183);
  var fill=function(c){doc.setFillColor(c[0],c[1],c[2]);},ink=function(c){doc.setTextColor(c[0],c[1],c[2]);},stroke=function(c){doc.setDrawColor(c[0],c[1],c[2]);};
  var first=turnInfo(r,0).label,last=turnInfo(r,n-1).label;
  var completed=r.completedAt?fmtDate(r.completedAt):fmtDate(new Date().toISOString());
  var began=r.start&&r.start.year?r.start.sem+' '+r.start.year:'Not recorded';
  /* ---- cover ---- */
  fill([6,20,46]);doc.rect(0,0,W,H,'F');page=1;
  if(imgs.cover){try{doc.addImage(imgs.cover,'JPEG',0,0,W,W*906/900);}catch(e){}}
  fill([6,20,46]);doc.rect(0,H*.47,W,H*.53+1,'F');doc.triangle(0,H*.47,W,H*.47,W,H*.385,'F');
  if(imgs.emblem){try{doc.addImage(imgs.emblem,'PNG',44,36,40,40);}catch(e){}}
  ink([255,255,255]);doc.setFont('helvetica','bolditalic');doc.setFontSize(41);
  doc.text('THE COLLEGE',44,448);doc.text('READINESS',44,488);ink(PINK);doc.text('ASSESSMENT',44,528);
  ink([231,236,247]);doc.setFont('times','italic');doc.setFontSize(19);doc.text('Performance Report',44,566);
  doc.setFont('helvetica','normal');doc.setFontSize(10);var my=606;
  [['Student',name||''],['Pace',p.name+' ('+n+' turns)'],['Began',began],['Completed',completed]].forEach(function(m){
    ink([150,168,205]);doc.setFont('helvetica','normal');doc.text(m[0],44,my);ink([255,255,255]);doc.setFont('helvetica','bold');doc.text(T(m[1]),110,my);my+=17;});
  fill(RED);doc.rect(0,H-46,W,46,'F');ink([255,255,255]);doc.setFont('times','normal');doc.setFontSize(10.5);doc.text('Prepared for ',44,H-19);
  var pw=doc.getTextWidth('Prepared for ');doc.setFont('helvetica','bold');doc.text(T(name||'the student'),44+pw,H-19);
  doc.setFont('times','normal');doc.text('Plan '+DOT+' Play '+DOT+' Reflect',W-44,H-19,{align:'right'});
  /* ---- inner pages ---- */
  function foot(){ink(GREY);doc.setFont('helvetica','normal');doc.setFontSize(6.5);doc.text(T('THE COLLEGE READINESS ASSESSMENT '+DOT+' PERFORMANCE REPORT '+DOT+' '+(name||'').toUpperCase()),M,H-26,{charSpace:.6});doc.text(''+(page-1),W-M,H-26,{align:'right'});ink([0,0,0]);}
  function newPage(){doc.addPage();page++;fill(NAVY);doc.rect(0,0,W,26,'F');fill(RED);doc.rect(0,26,W,2.2,'F');
    doc.setFont('helvetica','bolditalic');doc.setFontSize(9);ink([255,255,255]);doc.text('COLLEGE READINESS ',M,17);var w2=doc.getTextWidth('COLLEGE READINESS ');ink(PINK);doc.text('ASSESSMENT',M+w2,17);
    ink([201,212,234]);doc.setFont('helvetica','normal');doc.setFontSize(6);doc.text('PERFORMANCE REPORT',W-M,16.5,{align:'right',charSpace:1.4});ink([0,0,0]);y=54;}
  function brk(){foot();newPage();}
  function need(h){if(y+h>H-46)brk();}
  function L(t,w,size,font){doc.setFont(font&&font[0]||'helvetica',font&&font[1]||'normal');doc.setFontSize(size);return doc.splitTextToSize(T(t),w);}
  function para(t,o){o=o||{};var size=o.size||10,lh=size*1.36,x=M+(o.indent||0),Ls=L(t,(o.w||CW)-(o.indent||0),size,o.font||['times',o.bold?'bold':'normal']);
    ink(o.color||[20,33,61]);doc.setFont(o.font?o.font[0]:'times',o.font?o.font[1]:(o.italic?'italic':(o.bold?'bold':'normal')));doc.setFontSize(size);
    Ls.forEach(function(l){need(lh);doc.text(l,x,y+size);y+=lh;});y+=o.after==null?3:o.after;ink([0,0,0]);}
  function kicker(t){need(60);ink(RED);doc.setFont('helvetica','bold');doc.setFontSize(7);doc.text(T(t.toUpperCase()),M,y+7,{charSpace:1.6});y+=14;ink([0,0,0]);}
  function h2(t){ink(NAVY);doc.setFont('times','bold');doc.setFontSize(22);doc.text(T(t),M,y+20);y+=30;ink([0,0,0]);}
  function h4(t){need(26);ink(RED);doc.setFont('helvetica','bold');doc.setFontSize(7.5);doc.text(T(t.toUpperCase()),M,y+8,{charSpace:1.3});y+=14;ink([0,0,0]);}
  function bulletsAt(a,x,w,size){size=size||9.2;var lh=size*1.3,h=0;(a&&a.length?a:['-']).forEach(function(t){var Ls=L(t,w-12,size,['times','normal']);h+=Ls.length*lh+1.5;});return h;}
  function drawBullets(a,x,w,size){size=size||9.2;var lh=size*1.3;ink([20,33,61]);(a&&a.length?a:['-']).forEach(function(t){var Ls=L(t,w-12,size,['times','normal']);doc.setFont('times','normal');doc.setFontSize(size);
    Ls.forEach(function(l,i){if(i===0){fill(RED);doc.circle(x+3,y+size*.62,1.1,'F');}doc.text(l,x+11,y+size);y+=lh;});y+=1.5;});ink([0,0,0]);}
  function bullets(a,indent){var x=M+(indent||0);(a&&a.length?a:['-']).forEach(function(t){var Ls=L(t,CW-(indent||0)-12,10,['times','normal']);Ls.forEach(function(l,i){need(14);if(i===0){fill(RED);doc.circle(x+3,y+6.4,1.2,'F');}ink([20,33,61]);doc.setFont('times','normal');doc.setFontSize(10);doc.text(l,x+11,y+10);y+=13.4;});y+=1.5;});ink([0,0,0]);}
  var pct=function(x){return st.events?Math.round(100*x/st.events)+'%':'0%';};
  var neu=(st.type.Neutral||0)+(st.type.Mixed||0);
  /* student ID card (with the player's photo) on the first inside page */
  function idCard(){
    var phU=photoOf(r);if(!phU)return;
    var h=128,x0=M,y0=y,mix=function(a,b,t){return [Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t)];};
    need(h+16);y0=y;
    fill([255,255,255]);doc.roundedRect(x0,y0,CW,h,5,5,'F');
    fill(NAVY);doc.roundedRect(x0,y0,14,22,5,5,'F');doc.rect(x0+7,y0,7,22,'F');
    fill(RED);doc.roundedRect(x0+CW-14,y0,14,22,5,5,'F');doc.rect(x0+CW-14,y0,7,22,'F');
    var N=36,sw=(CW-28)/N;for(var i=0;i<N;i++){fill(mix(NAVY,RED,i/(N-1)));doc.rect(x0+14+i*sw,y0,sw+.6,22,'F');}
    ink([255,255,255]);doc.setFont('helvetica','bold');doc.setFontSize(7);doc.text('CAMPUS STUDENT ID  '+DOT+'  COLLEGE READINESS ASSESSMENT',x0+14,y0+14,{charSpace:1.3});
    if(imgs.emblem){try{doc.addImage(imgs.emblem,'PNG',x0+CW-30,y0+3,16,16);}catch(e){}}
    var px=x0+14,py=y0+32,pw2=62,ph2=78;
    try{doc.addImage(phU,'JPEG',px,py,pw2,ph2);}catch(e){fill(LIGHT);doc.rect(px,py,pw2,ph2,'F');}
    stroke(RULE);doc.setLineWidth(.8);doc.rect(px,py,pw2,ph2,'S');
    var tx=px+pw2+16;
    ink(NAVY);doc.setFont('times','bold');doc.setFontSize(19);doc.text(T(name||'Student'),tx,y0+50);
    var rowsI=[['Pace',p.name+' ('+n+' turns)'],['Began',began],['Completed',completed]],ry=y0+68;
    rowsI.forEach(function(m){ink(GREY);doc.setFont('helvetica','bold');doc.setFontSize(8);doc.text(m[0],tx,ry);ink([20,33,61]);doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.text(T(m[1]),tx+44,ry);ry+=13;});
    function badge(t,col,by){doc.setFont('helvetica','bold');doc.setFontSize(6.8);var bw=doc.getTextWidth(t)+18+t.length*.9;fill(col);doc.roundedRect(x0+CW-14-bw,by,bw,15,3,3,'F');ink([255,255,255]);doc.text(t,x0+CW-14-bw/2,by+10.2,{align:'center',charSpace:.9});}
    badge('FRESHMAN',RED,y0+34);if(r.graduated)badge('GRADUATED',GREEN,y0+54);
    var cx=x0+CW-52,cy=y0+h-36,cols=[[242,193,78],[255,107,115],[156,194,255],[76,195,138],[242,193,78],[255,107,115]];
    for(var k=0;k<6;k++){var a1=k*Math.PI/3,a2=(k+1)*Math.PI/3;fill(cols[k]);doc.triangle(cx,cy,cx+12*Math.cos(a1),cy+12*Math.sin(a1),cx+12*Math.cos(a2),cy+12*Math.sin(a2),'F');}
    fill([255,255,255]);doc.circle(cx,cy,3.5,'F');
    fill([20,33,61]);var bx=x0+14,bw2=CW-28,i2=0;while(bx<x0+14+bw2-60){var w2=(i2%3===0)?2:1;doc.rect(bx,y0+h-14,w2,8,'F');bx+=w2+(i2%2?2.2:1.4);i2++;}
    stroke(RULE);doc.setLineWidth(.8);doc.roundedRect(x0,y0,CW,h,5,5,'S');
    ink([0,0,0]);y=y0+h+14;
  }
  /* summary page */
  newPage();kicker('Performance report');h2('The game and your situation');
  idCard();
  para('The College Readiness Assessment is a one-sided wargame. The opposing force is chance, life circumstances, and broader societal headwinds. You built a plan for finishing college, then responded to randomly drawn events one turn at a time, adjusting your goals, strategies, tactics, and tasks as circumstances changed.');
  para((r.graduated?'You graduated after your senior year. ':(r.seniorChoice==='second'?'You took a second senior year. ':''))+'Across '+n+' turns you faced '+st.events+' events ('+st.rerolls+' re-roll'+(st.rerolls===1?'':'s')+' taken, each adding an event) and wrote '+st.responses+' written responses.',{after:8});
  var tiles=[[st.events,'EVENTS FACED'],[st.type.Positive||0,'POSITIVE'],[st.type.Negative||0,'NEGATIVE'],[neu,'NEUTRAL'],[st.rerolls,'RE-ROLLS']],tw=(CW-4*7)/5;
  tiles.forEach(function(t,i){var x=M+i*(tw+7);fill(NAVY);doc.roundedRect(x,y,tw,52,2,2,'F');fill(RED);doc.rect(x,y+49,tw,3,'F');ink([255,255,255]);doc.setFont('helvetica','bold');doc.setFontSize(22);doc.text(''+t[0],x+tw/2,y+28,{align:'center'});doc.setFontSize(6);ink([201,212,234]);doc.text(t[1],x+tw/2,y+42,{align:'center',charSpace:1});});
  y+=66;kicker('Performance at a glance');
  var rows=[['Times you reconsidered your goal',''+st.rec.goal],['Times you reconsidered your strategy',''+st.rec.strategy],['Times you reconsidered your tactics',''+st.rec.tactics],['Times you reconsidered your tasks',''+st.rec.tasks],['Events where you kept the plan as it was',''+st.rec.none]];
  LEVELS.forEach(function(l){rows.push(['Plan changes at the '+l.n.toLowerCase()+' level','+'+st.chg[l.k].add+' added, -'+st.chg[l.k].rem+' removed']);});
  rows.push(['Did your goal change from start to finish?',st.goalChanged?'Yes':'No']);
  fill(NAVY);doc.rect(M,y,CW,17,'F');ink([255,255,255]);doc.setFont('helvetica','bold');doc.setFontSize(7);doc.text('MEASURE',M+7,y+11.5,{charSpace:1.2});doc.text('RESULT',W-M-7,y+11.5,{align:'right',charSpace:1.2});y+=17;
  rows.forEach(function(rw,i){need(17);if(i%2===0){fill(LIGHT);doc.rect(M,y,CW,16,'F');}ink([20,33,61]);doc.setFont('times','normal');doc.setFontSize(9.8);doc.text(T(rw[0]),M+7,y+11);doc.setFont('helvetica','bold');doc.setFontSize(8.6);doc.text(T(rw[1]),W-M-7,y+11,{align:'right'});stroke(RULE);doc.setLineWidth(.4);doc.line(M,y+16,W-M,y+16);y+=16;});
  y+=14;
  var cats=Object.keys(st.cat).sort(function(a,b){return st.cat[b]-st.cat[a];});
  if(cats.length){h4('Events by category');var mx=st.cat[cats[0]];cats.forEach(function(c){need(15);ink([20,33,61]);doc.setFont('helvetica','normal');doc.setFontSize(8.4);doc.text(T(c),M,y+8);var bx=M+175,bw=CW-175-24;fill([230,235,245]);doc.rect(bx,y+1,bw,8,'F');fill(RED);doc.rect(bx,y+1,Math.max(2,bw*st.cat[c]/mx),8,'F');doc.setFont('helvetica','bold');doc.text(''+st.cat[c],W-M,y+8,{align:'right'});y+=14;});y+=6;}
  var obs=[],lv=['tasks','tactics','strategy','goal'].map(function(k){return [k,st.rec[k]];}).sort(function(a,b){return b[1]-a[1];});
  if(st.events){obs.push('You most often reconsidered your '+lv[0][0]+' ('+lv[0][1]+' time'+(lv[0][1]===1?'':'s')+').');
    obs.push(st.rec.goal===0?'You kept your original goal through every event.':'You reconsidered your goal '+st.rec.goal+' time'+(st.rec.goal===1?'':'s')+'.');
    if(st.rerolls>0)obs.push('You chose to roll again '+st.rerolls+' time'+(st.rerolls===1?'':'s')+', taking extra chances on positive, negative, or neutral events.');
    if(r.seniorChoice==='second')obs.push('You took a second senior year.');else if(r.graduated)obs.push('You graduated after your senior year.');}
  if(obs.length){var oh=bulletsAt(obs,M+12,CW-24,9.6)+30;need(oh);fill(LIGHT);doc.rect(M,y,CW,oh,'F');fill(RED);doc.rect(M,y,3.5,oh,'F');ink(RED);doc.setFont('helvetica','bold');doc.setFontSize(7.5);doc.text('OBSERVATIONS',M+14,y+14,{charSpace:1.3});y+=22;drawBullets(obs,M+14,CW-28,9.6);y+=6;}
  /* plan page */
  foot();newPage();kicker('Your plan');h2('Start and finish');para('The plan you built before the first turn, and the plan you ended with after every event.',{after:10});
  var cw2=(CW-16)/2;
  function colH(pl){var h=22;LEVELS.forEach(function(l){h+=16+bulletsAt(pl[l.k],0,cw2-20,9.2);});return h+8;}
  var oh2=colH(st.origPlan),fh2=colH(st.finalPlan),mh=Math.max(oh2,fh2);need(Math.min(mh,H-120));
  function drawCol(x,title,pl,color,h){fill(LIGHT);fill([251,252,254]);doc.rect(x,y,cw2,h,'F');stroke(RULE);doc.setLineWidth(.5);doc.rect(x,y,cw2,h,'S');fill(color);doc.rect(x,y,cw2,3,'F');
    var sy=y;ink(NAVY);doc.setFont('helvetica','bold');doc.setFontSize(8);doc.text(title,x+10,y+18,{charSpace:1.3});y+=26;
    LEVELS.forEach(function(l){ink(RED);doc.setFont('helvetica','bold');doc.setFontSize(7);doc.text(l.pl.toUpperCase(),x+10,y+7,{charSpace:1.2});y+=13;drawBullets(pl[l.k],x+10,cw2-20,9.2);y+=3;});y=sy;}
  drawCol(M,'ORIGINAL PLAN',st.origPlan,NAVY,mh);drawCol(M+cw2+16,'FINAL PLAN',st.finalPlan,RED,mh);y+=mh+10;
  /* turns */
  foot();newPage();kicker('Turn by turn');h2('What happened and how you responded');
  r.rounds.forEach(function(t,i){
    var ps=turnParts(t);if(!ps.length)return;
    need(210);y+=6;var lab='TURN '+(i+1)+' OF '+n;doc.setFont('helvetica','bold');doc.setFontSize(7);var lw=doc.getTextWidth(lab)+16+lab.length*.6;
    fill(NAVY);doc.rect(M,y,lw,16,'F');ink([255,255,255]);doc.text(lab,M+8,y+11,{charSpace:.6});ink(NAVY);doc.setFont('helvetica','bold');doc.setFontSize(11.5);doc.text(T(turnInfo(r,i).label),M+lw+9,y+12);
    fill(RED);doc.rect(M,y+19,CW,1.6,'F');y+=26;
    if(t.yearPlan)para('Plan for the turn: '+t.yearPlan,{size:9.6,italic:true,color:GREY,after:4});
    ps.forEach(function(q,k){
      var x=q.x,rc=x.reconsider||{},list=[['goal','Goal'],['strategy','Strategy'],['tactics','Tactics'],['tasks','Tasks'],['none','None']].filter(function(c){return rc[c[0]];}).map(function(c){return c[1];});
      var typ=q.e.type==='Mixed'?'Neutral':q.e.type,col=typ==='Positive'?GREEN:(typ==='Negative'?RED:AMBER),IN=CW-20;
      var ch=[];if(x.planBefore&&x.planAfter){var a=clean(x.planBefore),b=clean(x.planAfter);LEVELS.forEach(function(l){(b[l.k]||[]).filter(function(v){return (a[l.k]||[]).indexOf(v)<0;}).forEach(function(v){ch.push('+ '+l.n+': '+v);});(a[l.k]||[]).filter(function(v){return (b[l.k]||[]).indexOf(v)<0;}).forEach(function(v){ch.push('- '+l.n+': '+v);});});}
      var KV=[['EFFECT ON GOAL OR TIMELINE',x.impact||'-'],['RECONSIDERED',list.join(', ')||'-'],['ADJUSTMENT',x.change||'-'],['PLAN CHANGES',ch.length?ch.join('\n'):'No changes to the written plan.']];
      var LW=96,TL=L(q.e.text,IN-2,10.4,['times','bold']),CL=L('Consequence: '+q.e.cons,IN-2,9,['times','italic']);
      var kvL=KV.map(function(kv){return {k:kv[0],kl:L(kv[0],LW-10,6,['helvetica','bold']),v:L(kv[1],CW-20-LW-12,9,['times','normal'])};});
      var h=26+TL.length*13.4+CL.length*11.8+8;kvL.forEach(function(kv){h+=Math.max(kv.v.length*11.6,kv.kl.length*8+2,12)+6;});h+=8;
      need(Math.min(h,H-110));
      fill([255,255,255]);stroke(RULE);doc.setLineWidth(.5);doc.rect(M,y,CW,h,'S');fill(col);doc.rect(M,y,4,h,'F');
      var cy=y+8,bx=M+14;doc.setFont('helvetica','bold');doc.setFontSize(6.6);var bw=doc.getTextWidth(typ.toUpperCase())+14+typ.length*.9;
      fill(col);doc.roundedRect(bx,cy,bw,11,5.5,5.5,'F');ink([255,255,255]);doc.text(typ.toUpperCase(),bx+7,cy+7.8,{charSpace:.9});
      ink(GREY);doc.setFont('helvetica','bold');doc.setFontSize(8);doc.text(T(q.e.cat),bx+bw+8,cy+8);
      doc.setFont('helvetica','normal');doc.text(T(ps.length>1?'Event '+(k+1)+' of '+ps.length+(k>0?' (rolled again)':''):'Event'),W-M-8,cy+8,{align:'right'});
      var ty=y+26;ink(NAVY);doc.setFont('times','bold');doc.setFontSize(10.4);TL.forEach(function(l){doc.text(l,M+14,ty+10);ty+=13.4;});
      ink([58,74,108]);doc.setFont('times','italic');doc.setFontSize(9);CL.forEach(function(l){doc.text(l,M+14,ty+9);ty+=11.8;});ty+=8;
      kvL.forEach(function(kv,i){var rh=Math.max(kv.v.length*11.6,kv.kl.length*8+2,12)+6;fill([238,241,248]);doc.rect(M+14,ty,LW,rh,'F');ink(NAVY);doc.setFont('helvetica','bold');doc.setFontSize(6);kv.kl.forEach(function(l,j){doc.text(l,M+19,ty+10+j*8);});
        ink([20,33,61]);doc.setFont('times','normal');doc.setFontSize(9);kv.v.forEach(function(l,j){doc.text(l,M+14+LW+7,ty+10+j*11.6);});stroke([255,255,255]);doc.setLineWidth(1);doc.line(M+14,ty+rh,W-M-6,ty+rh);ty+=rh;});
      y+=h+7;
    });
  });
  /* hotwash */
  foot();newPage();kicker('Reflection');h2('Hotwash');
  HOT.forEach(function(q,i){var a=(r.hotwash||{})[q[0]]||'-',QL=L((i+1)+'. '+q[1],CW,9.6,['helvetica','bold']),AL=L(a,CW-24,10,['times','normal']),h=QL.length*12.4+AL.length*13.6+22;need(Math.min(h,H-100));
    ink(NAVY);doc.setFont('helvetica','bold');doc.setFontSize(9.6);QL.forEach(function(l){doc.text(l,M,y+10);y+=12.4;});y+=3;
    fill(LIGHT);doc.rect(M,y,CW,AL.length*13.6+10,'F');fill(RED);doc.rect(M,y,3,AL.length*13.6+10,'F');ink([20,33,61]);doc.setFont('times','normal');doc.setFontSize(10);AL.forEach(function(l,j){doc.text(l,M+13,y+14+j*13.6);});y+=AL.length*13.6+10+12;});
  y+=4;para('Generated by The College Readiness Assessment, zacharykarazsia.com. This report describes the game you played. It is not a grade.',{size:8.2,italic:true,color:GREY});
  foot();return doc;
}
function loadDataUrl(url){return fetch(url,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error('x');return r.blob();}).then(function(b){return new Promise(function(res,rej){var fr=new FileReader();fr.onload=function(){res(fr.result);};fr.onerror=rej;fr.readAsDataURL(b);});});}
var pdfLoading=null;
function ensurePdf(){
  if(window.jspdf&&window.jspdf.jsPDF)return Promise.resolve();
  if(pdfLoading)return pdfLoading;
  pdfLoading=new Promise(function(res,rej){var s=document.createElement('script');s.src='jspdf.min.js?v=1';s.onload=res;s.onerror=function(){pdfLoading=null;rej();};document.head.appendChild(s);});
  return pdfLoading;
}
function downloadReport(r){
  var safe=function(x){return String(x||'').replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'');};
  var d=(r.completedAt?new Date(r.completedAt):new Date()).toISOString().slice(0,10);
  var fn='College_Readiness_Assessment_Report'+(S.name?'_'+safe(S.name):'')+'_'+d+'.pdf';
  var im={};
  Promise.all([ensurePdf().catch(function(){}),loadDataUrl('report-cover.jpg?v=2').then(function(u){im.cover=u;}).catch(function(){}),loadDataUrl('report-emblem.png?v=1').then(function(u){im.emblem=u;}).catch(function(){})]).then(function(){
    var doc=buildReportPdf(r,S.name,im);
    if(!doc){alert('The PDF tool did not load. Please refresh the page and try again, or use Print this page.');return;}
    doc.save(fn);
  });
}
function viewFeedback(){
  var h='<p class="kicker">Feedback</p><h1>Share your feedback</h1><p class="lead">Your feedback on the simulation helps improve its playability and the user experience. Type your comments below and submit them here. They will be sent to Dr. Zachary Karazsia for review.</p>';
  if(S.fbDone){
    h+='<div class="card"><h2>Thank you!</h2><p>Your comments were sent to Dr. Karazsia. They will be used to improve the simulation.</p><div class="row" style="margin-top:12px"><button class="btn" data-act="fbback" type="button">'+(S.fbFrom&&S.fbFrom!=='summary'?'Back to my game':'Back to my summary')+'</button></div></div>';
    return h;
  }
  h+='<div class="card"><label for="fbText"><b>Your comments</b></label><p class="muted" style="margin:4px 0 8px">What worked well? What was confusing? What would make the game easier to play or more useful for learning?</p><textarea id="fbText" maxlength="4000" rows="8" placeholder="Type your comments here" style="min-height:160px">'+esc(S.fbDraft||'')+'</textarea><p class="muted" style="margin:6px 0 0" id="fbCount"></p><p class="err" id="err" role="alert"></p><div class="row" style="margin-top:12px"><button class="btn" data-act="fbsend" type="button"'+(S.fbBusy?' disabled':'')+'>Send Feedback</button><button class="btn ghost" data-act="fbback" type="button">'+(S.fbFrom&&S.fbFrom!=='summary'?'Back to my game':'Back to my summary')+'</button></div></div>';
  return h;
}
function sendFeedback(){
  var ta=document.getElementById('fbText');var t=ta?ta.value.trim():'';
  S.fbDraft=ta?ta.value:'';
  if(t.length<3){flagBad([ta]);setErr('Please type your comments before sending.');return;}
  clearBad();setErr('');S.fbBusy=true;
  var btn=app.querySelector('[data-act=fbsend]');if(btn){btn.disabled=true;btn.textContent='Sending…';}
  var done=function(ok,msg){S.fbBusy=false;if(ok){S.fbDone=true;S.fbDraft='';render();}else{if(btn){btn.disabled=false;btn.textContent='Send Feedback';}setErr(msg||'Your comments could not be sent. Please try again.');}};
  if(!PROD){setTimeout(function(){done(true);},300);return;}
  fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({id:GAME,text:t})}).then(function(r){return r.json().then(function(j){return {ok:r.ok&&j&&j.ok,j:j};});}).then(function(x){done(x.ok,x.j&&x.j.error);}).catch(function(){done(false);});
}
function viewSummary(r,fromHistory){
  var h=(fromHistory?'':stepper(7))+'<p class="kicker">Summary</p><h1>Your College Readiness game</h1><p class="lead">'+(r.completedAt?'Completed '+esc(fmtDate(r.completedAt))+'. ':'')+'Pace: '+esc(paceOf(r).name)+'.'+(r.start&&r.start.year?' Began: '+esc(r.start.sem+' '+r.start.year)+'.':'')+' Download your performance report as a PDF.</p>';
  h+='<div class="row noprint" style="margin-top:16px"><button class="btn" data-act="report" type="button">Download my report (PDF)</button><button class="btn ghost" data-act="print" type="button">Print this page</button><button class="btn ghost" data-act="home" type="button">Back to the start</button>'+(fromHistory?'':'<button class="btn ghost" data-act="newfromsum" type="button">Play again</button>')+'<button class="btn ghost" data-act="feedback" type="button">Send Feedback</button></div>';
  h+=profileHtml(r);
  h+='<div class="two"><div class="card"><h2>Your original plan</h2>'+planHtml(r.originalPlan||{})+'</div><div class="card"><h2>Your final plan</h2>'+planHtml((r.rounds[r.rounds.length-1]&&r.rounds[r.rounds.length-1].planAfter)||r.plan||{})+'</div></div>';
  h+='<div class="card"><h2>Turn by turn</h2>'+r.rounds.map(function(t,i){
    if(!t)return '';migrate(t);
    var parts=(t.draws&&t.draws.length)?t.draws.map(function(d){return {e:evOf(d),x:d};}):((t.roll1&&t.roll2)?[{e:turnEvents(t)[0],x:t}]:[]);
    parts=parts.filter(function(p){return p.e;});if(!parts.length)return '';
    var tx=function(k,l){return '<p class="ans"><b style="color:var(--text)">'+l+'</b> '+esc(k)+'</p>';};
    return '<div class="sumRound"><h3>'+turnInfo(r,i).label+'</h3>'+(t.yearPlan?tx(t.yearPlan,'Plan for the turn:'):'')+parts.map(function(p,n){
      var x=p.x,rc=x.reconsider||{},list=[['goal','Goal'],['strategy','Strategy'],['tactics','Tactics'],['tasks','Tasks'],['none','None']].filter(function(c){return rc[c[0]];}).map(function(c){return c[1];});
      return '<div style="margin-top:14px;padding-left:12px;border-left:3px solid var(--line)"><p><span class="badge '+p.e.type+'">'+p.e.type+'</span> '+(parts.length>1?'<b>Event '+(n+1)+' of '+parts.length+(n>0?' (added by rolling again)':'')+' ':'<b>')+'('+esc(p.e.cat)+'):</b> '+esc(p.e.text)+'</p>'+tx(x.impact||'—','Effect on goal or timeline:')+tx(list.join(', ')||'—','Reconsidered:')+tx(x.change||'—','Adjustments:')+diffHtml(x.planBefore||{},x.planAfter||{})+'</div>';
    }).join('')+'</div>';
  }).join('')+'</div>';
  h+='<div class="card"><h2>Hotwash and reflection</h2>'+HOT.map(function(q,n){var a=(r.hotwash||{})[q[0]];return '<div class="sumRound"><h3 style="font-size:1.02rem">'+(n+1)+'. '+esc(q[1])+'</h3><p class="ans">'+esc(a||'—')+'</p></div>';}).join('')+'</div>';
  return h;
}

var EMBED=window.self!==window.top;
if(EMBED)document.documentElement.classList.add('embed');
function tell(m){if(EMBED)try{parent.postMessage(m,location.origin);}catch(e){}}
function sendH(){tell({kzcr:'h',h:Math.ceil(document.body.getBoundingClientRect().height)+4});}
if(EMBED){if(window.ResizeObserver)new ResizeObserver(sendH).observe(document.body);window.addEventListener('load',sendH);window.addEventListener('resize',sendH);setInterval(sendH,1500);}
function render(keep){
  var y0=window.scrollY,h='';
  if(!PROD)h='<div class="demo">Preview mode: your progress is saved only in this browser. On the live site it saves to your account.</div>';
  var NAVV=['sdate','plan','plan2','round','hotwash'],rv=null;
  if(S.run&&S.pg!=null&&NAVV.indexOf(S.view)>=0){if(S.pg>=frontier(S.run))S.pg=null;else rv=reviewPage();}
  if(rv!==null)h+=rv;
  else if(S.view==='home')h+=viewHome();
  else if(S.view==='pace')h+=viewPace();
  else if(S.view==='start')h+=viewStart();
  else if(S.view==='sdate')h+=viewSDate();
  else if(S.view==='plan')h+=viewPlan();
  else if(S.view==='plan2')h+=viewPlan2(S.run.p2||0);
  else if(S.view==='round')h+=viewRound();
  else if(S.view==='hotwash')h+=viewHotwash();
  else if(S.view==='summary')h+=viewSummary(S.view_run,S.fromHistory);
  else if(S.view==='feedback')h+=viewFeedback();
  if(S.run&&NAVV.indexOf(S.view)>=0&&h.indexOf('class="jp ')<0)h=h.replace('</h1>','</h1>'+journeyFor(S.run,dispIdx(S.run)));
  if(S.run&&NAVV.indexOf(S.view)>=0)h+=navBar(S.run);
  app.innerHTML=h;
  window.scrollTo(0,keep?y0:0);
  animJourney();
  [].forEach.call(app.querySelectorAll('textarea'),grow);
  sendH();if(!keep)tell({kzcr:'top'});
}
function viewForRun(r){return r.stage==='plan'?(startDone(r)?'plan':'sdate'):r.stage==='plan2'?'plan2':r.stage==='hotwash'?'hotwash':'round';}
function newRun(pace){
  var rounds=[];for(var i=0;i<5*PACES[pace].terms.length;i++)rounds.push({yearPlan:'',draws:[],impact:'',reconsider:{},change:'',planBefore:null,planAfter:null});
  return {id:uid(),v:3,pace:pace,started:new Date().toISOString(),updated:new Date().toISOString(),stage:'plan',startOk:false,round:0,plan:emptyPlan(),start:{sem:'Fall',year:''},originalPlan:null,rounds:rounds,hotwash:{}};
}
function setErr(m){var e=document.getElementById('err');if(e)e.textContent=m||'';}
function clearBad(){[].forEach.call(app.querySelectorAll('.miss'),function(x){x.classList.remove('miss');});}
function flagBad(els){clearBad();var first=null;els.forEach(function(x){if(x){x.classList.add('miss');if(!first)first=x;}});if(first){try{first.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){}var f=first.matches&&first.matches('input,textarea,select')?first:first.querySelector&&first.querySelector('input,textarea,select');if(f)setTimeout(function(){f.focus({preventScroll:true});},350);}}
function badPlan(cp){var o=[];LEVELS.forEach(function(l){if(!cp[l.k].length){var inp=app.querySelector('[data-plan='+l.k+']');if(inp)o.push(inp);}});return o;}
function badResp(d,rc){var o=[];if(!String(d.impact||'').trim())o.push(document.getElementById('imp'));if(!String(d.change||'').trim())o.push(document.getElementById('chg'));var any=rc.goal||rc.strategy||rc.tactics||rc.tasks||rc.none;if(!any)o.push(app.querySelector('.checks'));return o;}

/* ---------- events ---------- */
function grow(t){if(!t||t.tagName!=='TEXTAREA')return;t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px';}
app.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('pln'))e.preventDefault();});
app.addEventListener('input',function(e){
  if(e.target.tagName==='TEXTAREA'){grow(e.target);sendH();}
  var t=e.target,r=S.run;if(!r)return;
  if(t.classList&&t.classList.contains('miss')){t.classList.remove('miss');if(t.dataset.plan&&String(t.value).trim())[].forEach.call(app.querySelectorAll('[data-plan='+t.dataset.plan+'].miss'),function(x){x.classList.remove('miss');});}
  if(t.dataset.plan){r.plan[t.dataset.plan][+t.dataset.i]=t.value;queueSave();}
  else if(t.dataset.prof){r.profile=r.profile||{};r.profile[t.dataset.prof]=t.value;queueSave();}
  else if(t.dataset.f){var tt=r.rounds[r.round];(t.dataset.f==='yearPlan'?tt:respOf(tt))[t.dataset.f]=t.value;queueSave();}
  else if(t.dataset.hw){r.hotwash=r.hotwash||{};r.hotwash[t.dataset.hw]=t.value;queueSave();}
});
app.addEventListener('change',function(e){
  var t=e.target,r=S.run;
  if(t.classList&&t.classList.contains('miss'))t.classList.remove('miss');
  var ck=t.closest&&t.closest('.checks.miss');if(ck)ck.classList.remove('miss');
  if(r&&t.dataset.start){
    r.start=r.start||{sem:'Fall',year:''};r.start[t.dataset.start]=t.value;
    var sm=document.getElementById('stsem');if(sm&&!r.start.sem)r.start.sem=sm.value;
    var nt=document.getElementById('stnote');if(nt)nt.textContent=startNote(r);
    
    setErr('');queueSave();return;
  }
  if(!r||!t.dataset.rc)return;
  var rt=respOf(r.rounds[r.round]);var rc=rt.reconsider=rt.reconsider||{};
  rc[t.dataset.rc]=t.checked;
  if(t.dataset.rc==='none'&&t.checked){['goal','strategy','tactics','tasks'].forEach(function(k){rc[k]=false;});}
  else if(t.checked){rc.none=false;}
  [].forEach.call(app.querySelectorAll('[data-rc]'),function(c){c.checked=!!rc[c.dataset.rc];});
  queueSave();
});
var CRA=null;
function craAudio(){
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
  try{
    if(!CRA){var c=new AC(),m=c.createGain();m.gain.value=.3;m.connect(c.destination);var nb=c.createBuffer(1,c.sampleRate,c.sampleRate),d=nb.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;CRA={c:c,m:m,n:nb};}
    if(CRA.c.state==='suspended')CRA.c.resume();return CRA;
  }catch(e){return null;}
}
function craNoise(A,t,dur,f,q,gain){var s=A.c.createBufferSource();s.buffer=A.n;s.loop=true;var fl=A.c.createBiquadFilter();fl.type='highpass';fl.frequency.value=f;fl.Q.value=q;var g=A.c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(A.m);s.start(t,Math.random()*.5);s.stop(t+dur+.02);}
function craTone(A,t,dur,type,f,gain){var o=A.c.createOscillator();o.type=type;o.frequency.value=f;var g=A.c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(A.m);o.start(t);o.stop(t+dur+.02);}
/* Deck shuffle: a quick riffle of card flicks. */
function craShuffle(A){var t=A.c.currentTime+.02;for(var i=0;i<66;i++){var e=Math.sin(Math.PI*i/65);craNoise(A,t+i*.04+Math.random()*.01,.014,2500+Math.random()*2500,1,.18+.3*e);}}
/* Good-news chime, played when the card turns over. */
function craChime(A){var t=A.c.currentTime+.02;[523,659,784].forEach(function(f,i){craTone(A,t+i*.09,.7,'sine',f,.32);craTone(A,t+i*.09,.5,'triangle',f*2,.08);});craTone(A,t+.3,1.1,'sine',1047,.3);craTone(A,t+.3,1,'triangle',2094,.06);}
function craSoundOn(){try{return localStorage.getItem('zk-cr-sound')!=='off';}catch(e){return true;}}
function shuffleThen(after,info){
  var box=document.getElementById('drawarea');
  if(!box){after();return;}
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce){after();return;}
  info=info||{};
  var cv=document.createElement('canvas'),W=960,H=480,DPR=2;cv.width=W*DPR;cv.height=H*DPR;cv.className='dice-table';cv.setAttribute('role','img');cv.setAttribute('aria-label','Rolling dice and drawing a card');
  var wrapEl=document.createElement('div');wrapEl.className='dice-wrap';var sb=document.createElement('button');sb.type='button';sb.className='dice-snd';
  function sbLabel(){sb.textContent='Sound: '+(craSoundOn()?'On':'Off');sb.setAttribute('aria-pressed',craSoundOn()?'true':'false');}sbLabel();
  sb.addEventListener('click',function(e){e.stopPropagation();try{localStorage.setItem('zk-cr-sound',craSoundOn()?'off':'on');}catch(x){}sbLabel();});
  wrapEl.appendChild(cv);wrapEl.appendChild(sb);box.innerHTML='';box.appendChild(wrapEl);
  var AU=craSoundOn()?craAudio():null,sndShuf=false,sndChime=false;
  var g=cv.getContext('2d');if(!g){after();return;}
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  var GL={Positive:'#4cc38a',Negative:'#ff6b73',Mixed:'#f2b84b',Neutral:'#ffd84d'}[info.type]||'#f2b84b';
  var TAG={Positive:'Good news',Negative:'A setback',Mixed:'Mixed news',Neutral:'A decision'}[info.type]||'Your event';
  var N=10,CW=90,CH=128,DK={x:150,y:310},PV={x:480,y:692},R=400,K=.65,t0=Date.now();
  var pick=randInt(N),dv=[randInt(6)+1,randInt(6)+1];
  function clamp(t){return Math.max(0,Math.min(1,t));}
  function ease(t){t=clamp(t);return 1-Math.pow(1-t,3);}
  function eio(t){t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
  function sm(t){t=clamp(t);return t*t*(3-2*t);}
  function hs(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);}
  function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
  function back(){rr(-CW/2,-CH/2,CW,CH,8);g.fillStyle='#173360';g.fill();g.lineWidth=2.5;g.strokeStyle='#e0232e';g.stroke();rr(-CW/2+7,-CH/2+7,CW-14,CH-14,5);g.lineWidth=1.2;g.strokeStyle='#4a6fb0';g.stroke();g.beginPath();g.arc(0,0,21,0,7);g.fillStyle='#e0232e';g.fill();g.fillStyle='#fff';g.font='bold 26px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText('V',0,2);g.textBaseline='alphabetic';}
  function lines(txt,mw,font){g.font=font;var w=String(txt).split(' '),out=[],l='';w.forEach(function(s){var t=l?l+' '+s:s;if(g.measureText(t).width>mw&&l){out.push(l);l=s;}else l=t;});if(l)out.push(l);return out;}
  function front(){rr(-CW/2,-CH/2,CW,CH,8);g.fillStyle='#12294f';g.fill();g.lineWidth=3.5;g.strokeStyle=GL;g.shadowColor=GL;g.shadowBlur=22;g.stroke();g.shadowBlur=0;
    var mw=CW-18,top=-CH/2+13,cat=lines((info.cat||'').toUpperCase(),mw,'bold 7px Arial'),y=top;
    g.textAlign='center';g.fillStyle='#c9d4e8';g.font='bold 7px Arial';cat.forEach(function(l){g.fillText(l,0,y);y+=8.5;});
    g.fillStyle=GL;g.fillText(TAG.toUpperCase(),0,y);y+=5;g.fillStyle='rgba(201,212,232,.35)';g.fillRect(-mw/2,y,mw,.8);y+=6;
    var avail=CH/2-9-y,fs=11,L,lh;
    for(;fs>=6;fs-=.5){lh=fs*1.18;L=lines(info.text||'Your event',mw,'500 '+fs+'px Arial');if(L.length*lh<=avail)break;}
    g.font='500 '+fs+'px Arial';g.fillStyle='#f5f7fb';var yy=y+(avail-L.length*lh)/2+lh*.8;L.forEach(function(l){g.fillText(l,0,yy);yy+=lh;});}
  /* Cards are drawn once into small off-screen images, so each frame only has to place them. This keeps the animation smooth on slower devices. */
  var SPR=4;
  function sprite(fn,pad){var c=document.createElement('canvas'),w=CW+2*pad,h=CH+2*pad;c.width=w*SPR;c.height=h*SPR;var keep=g;g=c.getContext('2d');g.imageSmoothingQuality='high';g.scale(SPR,SPR);g.translate(w/2,h/2);fn();g=keep;return {c:c,w:w,h:h};}
  var BACK=sprite(back,6),FRONT=null;
  function frontSprite(){if(!FRONT)FRONT=sprite(front,30);return FRONT;}
  var BG=document.createElement('canvas');BG.width=W*DPR;BG.height=H*DPR;(function(){var b=BG.getContext('2d');b.scale(DPR,DPR);var gr=b.createRadialGradient(480,260,40,480,260,480);gr.addColorStop(0,'#14396e');gr.addColorStop(1,'#0b1f3f');b.fillStyle=gr;b.fillRect(0,0,W,H);})();
  function card(x,y,a,s,sx,spr){g.save();g.translate(x,y);g.rotate(a);g.scale(s*sx,s);g.drawImage(spr.c,-spr.w/2,-spr.h/2,spr.w,spr.h);g.restore();}
  function pips(v){var P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[v];g.fillStyle='#1b1b1b';P.forEach(function(p){g.beginPath();g.arc(p[0]*11.5,p[1]*11.5,4.2,0,7);g.fill();});}
  function die(x,y,a,v,col){g.save();g.translate(x,y);g.rotate(a);rr(-23,-19,46,46,9);g.fillStyle='rgba(0,0,0,.28)';g.fill();rr(-23,-23,46,46,9);g.fillStyle=col;g.fill();g.lineWidth=1.2;g.strokeStyle='rgba(0,0,0,.35)';g.stroke();pips(v);g.restore();}
  function slot(i){var a=(-38+76*i/(N-1))*Math.PI/180;return {x:PV.x+R*Math.sin(a),y:PV.y-R*Math.cos(a),a:a};}
  var SLOTS=[];for(var q=0;q<N;q++)SLOTS.push(slot(q));
  var T_FLIP=7.4,FLIP_D=.85,T_FACE=T_FLIP+FLIP_D;
  function frame(u){
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.drawImage(BG,0,0);g.setTransform(DPR,0,0,DPR,0,0);
    var dx=[650,715],dy=[170,205];
    for(var k=0;k<2;k++){var s=(u-.6-k*.12)/1.9,vv=dv[k],x,y,a;if(u<.6-k*.12)continue;
      if(s<1){var e=ease(s);x=130+(dx[k]-130)*e;y=dy[k]-170*Math.abs(Math.sin(Math.PI*3*s))*Math.pow(1-s,1.4);a=(1-e)*(10+k*3)+k*.2;if(s<.88)vv=Math.floor(hs(Math.floor(u*30/2)*3+k)*6)+1;}else{x=dx[k];y=dy[k];a=k*.2-.1;}
      g.globalAlpha=clamp(s*8);die(x,y,a,vv,k?'#f5f7fb':'#ffe9e6');g.globalAlpha=1;}
    var sh=clamp((u-3.0)/1.4),fan=eio((u-4.4)/1.1),scan=clamp((u-5.6)/1.1),pk=eio((u-6.7)/.95);
    var env=Math.sin(Math.PI*sh),scanPos=pick*eio(scan);
    for(var j=0;j<N;j++){
      var p=SLOTS[j],stx=DK.x+(j-4.5),sty=DK.y-(j-4.5)*1.2,x,y,a,al=1,sc=1,lift=0;
      /* shuffle: the two halves of the deck slide apart and back in one smooth motion */
      var dir=(j%2?1:-1),w1=Math.sin(sh*Math.PI*4+j*.5);
      var sx0=stx+dir*58*env*(.55+.45*w1),sy0=sty+9*env*Math.sin(sh*Math.PI*6+j),sa0=dir*.2*env*w1;
      x=sx0+(p.x-sx0)*fan;y=sy0+(p.y-sy0)*fan;a=sa0+(p.a-sa0)*fan;
      /* the highlight sweeps along the fan, lifting each card as it passes, and stays on the chosen card */
      if(u>=5.6){lift=Math.max(0,1-Math.abs(j-scanPos)/1.1);lift=lift*lift*(3-2*lift)*26*sm((u-5.6)/.3);}
      if(u>=6.7){if(j===pick){lift*=(1-pk);}else{lift*=(1-pk);al=1-.9*pk;}}
      x+=lift*Math.sin(a);y-=lift*Math.cos(a);
      if(u>=6.7){if(j===pick){x=x+(480-x)*pk;y=y+(238-y)*pk;a=a*(1-pk);sc=1+2.0*pk;}else{y+=50*pk;}}
      g.globalAlpha=al;
      if(j===pick&&u>=T_FLIP){var f=eio((u-T_FLIP)/FLIP_D),sxx=Math.max(.02,Math.abs(Math.cos(Math.PI*f)));card(x,y,a,sc,sxx,f<.5?BACK:frontSprite());}else card(x,y,a,sc,1,BACK);
      g.globalAlpha=1;}
    if(u>=T_FACE+.1){g.globalAlpha=ease((u-T_FACE-.1)/.4)*(.65+.35*Math.sin(u*4));g.fillStyle='#c9d4e8';g.font='13px Arial';g.textAlign='center';g.fillText('Click anywhere to continue',480,462);g.globalAlpha=1;}
  }
  var END=T_FACE+10/K,done=false,cur=0,bar=null;
  frontSprite();
  function loop(){
    if(done)return;
    if(!document.body.contains(cv)){done=true;after();return;}
    var u=(Date.now()-t0)/1000/K;cur=u;
    if(!sndShuf&&u>=1.4){sndShuf=true;if(craSoundOn()){AU=AU||craAudio();if(AU)craShuffle(AU);}}
    if(!sndChime&&u>=T_FLIP+FLIP_D/2){sndChime=true;if(craSoundOn()){AU=AU||craAudio();if(AU)craChime(AU);}}
    if(u>=T_FACE&&!bar){bar=document.createElement('div');bar.className='dice-bar';bar.setAttribute('aria-hidden','true');var bf=document.createElement('i');bf.style.animationDuration=Math.max(.1,(END-u)*K)+'s';bar.appendChild(bf);wrapEl.appendChild(bar);void bar.offsetWidth;bar.classList.add('go');}
    if(u>=END){done=true;frame(END);after();return;}
    frame(u);requestAnimationFrame(loop);
  }
  function skip(){if(done||cur<T_FACE)return;done=true;after();}
  cv.addEventListener('click',skip);cv.tabIndex=0;cv.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();skip();}});
  loop();
}
app.addEventListener('click',function(e){
  var t=e.target.closest('[data-act],[data-add],[data-rm]');if(!t)return;
  var r=S.run;
  if(t.dataset.add){var a=r.plan[t.dataset.add];if(a.length<14){a.push('');queueSave();render(true);}return;}
  if(t.dataset.rm){var arr=r.plan[t.dataset.rm];if(arr.length>1){arr.splice(+t.dataset.i,1);queueSave();render(true);}return;}
  var act=t.dataset.act;
  if(act==='cork'){if(r)openCork(r);return;}
  if(act==='tagGo'){
    if(!r||document.querySelector('canvas.dice-table'))return;
    var tg=+t.dataset.tag,L2=pageList(r),ti2=-1;L2.some(function(q,j){if(q.tag===tg){ti2=j;return true;}return false;});
    var f2=frontier(r);if(ti2<0||ti2>f2)return;
    if(ti2>=f2){S.pg=null;S.view=viewForRun(r);}else S.pg=ti2;
    render();return;
  }
  if(act==='navBack'||act==='navFwd'){
    if(!r||document.querySelector('canvas.dice-table'))return;
    var f=frontier(r),d=dispIdx(r),nx=act==='navBack'?d-1:d+1;
    if(nx<0||nx>f)return;
    if(nx>=f){S.pg=null;S.view=viewForRun(r);}else S.pg=nx;
    render();return;
  }
  S.pg=null;
  if(act==='restart'){
    showModal('Restart the game?','<p>Your current game will be deleted and you will start over by choosing a pace. This cannot be undone.</p>',[{label:'Restart the game',fn:function(){
      var go=function(){S.run=null;pending=false;S.view='pace';render();};
      if(S.run)Store.post({action:'discard'}).then(go);else go();}},{label:'Keep playing',ghost:true,fn:function(){}}]);
  }
  else if(act==='newrun'){
    var goStart=function(){S.view='start';render();};
    if(S.run)showModal('Start a new game?','<p>Your game in progress will be deleted when you pick a pace for the new one.</p>',[{label:'Start a new game',fn:goStart},{label:'Keep my game',ghost:true,fn:function(){}}]);
    else goStart();
  }
  else if(act==='begin'){S.view='pace';render();}
  else if(act==='pickpace'){
    var pace=t.dataset.pace;
    var go=function(){S.run=newRun(pace);pending=true;S.view='sdate';flush().then(function(){});render();};
    if(S.run)Store.post({action:'discard'}).then(go);else go();
  }
  else if(act==='resume'){S.view=viewForRun(S.run);render();}
  else if(act==='home'){flush().then(function(){S.view='home';render();});}
  else if(act==='planDone'){
    var cp=clean(r.plan),noStart=!r.start||!r.start.sem||!r.start.year;
    if(noStart){r.startOk=false;queueSave();S.view='sdate';render();return;}
    if(!cp.goals.length||!cp.strategies.length||!cp.tactics.length||!cp.tasks.length){flagBad(badPlan(cp));setErr('Please enter at least one goal, one strategy, one tactic, and one task before you begin.');return;}
    r.originalPlan=clonePlan(cp);r.rounds[0].planBefore=clonePlan(cp);
    r.plan=clonePlan(cp);LEVELS.forEach(function(l){while(r.plan[l.k].length<l.rows)r.plan[l.k].push('');});
    r.stage='plan2';r.profile=r.profile||{};r.p2=r.p2||0;
    queueSave();flush().then(function(){S.view='plan2';render();tell({kzcr:'top'});});
  }
  else if(act==='sdateDone'){
    if(!r.start||!r.start.sem||!r.start.year){flagBad([(!r.start||!r.start.sem)?document.getElementById('stsem'):null,(!r.start||!r.start.year)?document.getElementById('styr'):null]);setErr('Please choose the semester and year you began college.');return;}
    r.startOk=true;if(r.stage==='plan'){S.pg=null;S.view='plan';}else{S.pg=1;}queueSave();flush().then(function(){render();});
  }
  else if(act==='plan2Next'){
    var k=+t.dataset.k,nx=k+1;if(profBlocked(k))return;if(nx>(r.p2||0))r.p2=nx;
    if(nx===r.p2){S.pg=null;S.view='plan2';}else S.pg=nx+2;
    queueSave();flush().then(function(){render();});
  }
  else if(act==='plan2Done'){
    if(profBlocked(PROF.length-1))return;
    r.stage='round';r.round=0;
    queueSave();flush().then(function(){S.view='round';render();idCeremony(r,function(){});});
  }
  else if(act==='draw'||act==='reroll'){
    var tn=r.rounds[r.round];tn.draws=tn.draws||[];
    if(act==='draw'&&tn.draws.length)return;
    if(act==='reroll'&&(!tn.draws.length||tn.draws.length-1>=MAXRE||!tn.draws[tn.draws.length-1].done))return;
    var nd=drawEvent(r);nd.planBefore=clean(r.plan);nd.reconsider={};nd.impact='';nd.change='';nd.done=false;tn.draws.push(nd);
    queueSave();flush();
    S.fresh=true;
    shuffleThen(function(){render(true);},evOf(nd));
  }
  else if(act==='submitEvent'){
    var tq=r.rounds[r.round],dq=respOf(tq),rq=dq.reconsider||{};
    var anyq=rq.goal||rq.strategy||rq.tactics||rq.tasks||rq.none;
    if(!String(dq.impact||'').trim()||!String(dq.change||'').trim()||!anyq){flagBad(badResp(dq,rq));setErr('Please respond to the event: explain the effect, check at least one box (or "None of these"), and describe your adjustment.');return;}
    var aq=clean(r.plan);
    if(!aq.goals.length||!aq.strategies.length||!aq.tactics.length||!aq.tasks.length){flagBad(badPlan(aq));setErr('Your plan needs at least one goal, one strategy, one tactic, and one task.');return;}
    dq.planAfter=aq;dq.done=true;
    r.plan=clonePlan(aq);LEVELS.forEach(function(l){while(r.plan[l.k].length<l.rows)r.plan[l.k].push('');});
    queueSave();flush().then(function(){render(true);});
  }
  else if(act==='finishYear'){
    var tr=r.rounds[r.round];migrate(tr);
    if(tr.draws&&tr.draws.length){if(!respOf(tr).done){setErr('Please submit your response to the event first.');return;}}
    else{var rc=tr.reconsider||{};var any=rc.goal||rc.strategy||rc.tactics||rc.tasks||rc.none;
    if(!String(tr.impact||'').trim()||!String(tr.change||'').trim()||!any){flagBad(badResp(tr,rc));setErr('Please answer the turn sheet: explain the effect, check at least one box (or "None of these"), and describe your adjustment.');return;}}
    var after=clean(r.plan);
    if(!after.goals.length||!after.strategies.length||!after.tactics.length||!after.tasks.length){flagBad(badPlan(after));setErr('Your plan needs at least one goal, one strategy, one tactic, and one task.');return;}
    tr.planAfter=after;
    r.plan=clonePlan(after);LEVELS.forEach(function(l){while(r.plan[l.k].length<l.rows)r.plan[l.k].push('');});
    var nT=paceOf(r).terms.length,yi=Math.floor(r.round/nT),yEnd=((r.round+1)%nT===0&&yi<4);
    var proceed=function(){
      if(r.round===4*nT-1&&r.rounds.length>4*nT&&!r.seniorChoice){queueSave();flush().then(function(){askGraduate(r);});return;}
      var toHot=false;
      if(r.round<r.rounds.length-1){r.round++;r.rounds[r.round].planBefore=clonePlan(after);}
      else{r.stage='hotwash';toHot=true;}
      queueSave();flush().then(function(){S.view=viewForRun(r);render();if(toHot)congrats(r,!!r.graduated);});
    };
    if(yEnd){queueSave();flush().then(function(){yearPopup(r,yi,proceed);});}else proceed();
  }
  else if(act==='complete'){
    var hw=r.hotwash||{},miss=HOT.slice(0,5).some(function(q){return !String(hw[q[0]]||'').trim();});
    if(miss){flagBad(HOT.slice(0,5).filter(function(q){return !String(hw[q[0]]||'').trim();}).map(function(q){return app.querySelector('[data-hw="'+q[0]+'"]');}));setErr('Please answer questions 1–5. Question 6 is optional.');return;}
    r.stage='done';touch();
    t.disabled=true;
    Store.post({action:'complete',run:r}).then(function(res){
      if(res&&res.ok){S.history=[r].concat(S.history.filter(function(x){return x.id!==r.id;}));S.view_run=r;S.fromHistory=false;S.run=null;pending=false;setSaved('Saved ✓');S.view='summary';render();}
      else{t.disabled=false;r.stage='hotwash';setErr('Could not save your finished game. Please check your connection (or sign in again) and try once more.');}
    }).catch(function(e){t.disabled=false;r.stage='hotwash';setErr('Could not reach the server. Please try again.');});
  }
  else if(act==='viewrun'){
    var f=S.history.filter(function(x){return x.id===t.dataset.id;})[0];
    if(f){S.view_run=f;S.fromHistory=true;S.view='summary';render();}
  }
  else if(act==='delrun'){
    var rid=t.dataset.id;
    showModal('Delete this saved game?','<p>This cannot be undone.</p>',[{label:'Delete',fn:function(){
      Store.post({action:'delete_run',runId:rid}).then(function(res){
        if(res&&res.ok){S.history=S.history.filter(function(x){return x.id!==rid;});render();}
      });}},{label:'Cancel',ghost:true,fn:function(){}}]);
  }
  else if(act==='print'){window.print();}
  else if(act==='report'){if(S.view_run)downloadReport(S.view_run);}
  else if(act==='newfromsum'){S.view='home';render();}
  else if(act==='feedback'){S.fbDone=false;if(S.view!=='feedback')S.fbFrom=S.view;S.view='feedback';render();}
  else if(act==='fbback'){S.view=S.fbFrom||'summary';render();}
  else if(act==='fbsend'){sendFeedback();}
});

/* ---------- start ---------- */
Store.load().then(function(d){
  if(d&&d.ok){
    S.name=d.name||'';S.run=d.current||null;S.history=d.history||[];
    whoEl.textContent=S.name?'Signed in as '+S.name:'';
    S.view='home';render();
  } else if(d&&(d._s===401||d._s===403)){
    app.innerHTML='<h1>Please sign in</h1><p class="lead">This wargame is available to signed-in students who have unlocked it. <a href="../../#student-library">Go to the Wargames &amp; Simulations Library</a>.</p>';
  } else {
    app.innerHTML='<h1>Not available right now</h1><p class="lead">'+esc((d&&d.error)||'The game could not load.')+' Please try again later.</p>';
  }
}).catch(function(){app.innerHTML='<h1>Could not load</h1><p class="lead">Could not reach the server. Please check your connection and reload.</p>';});
})();
