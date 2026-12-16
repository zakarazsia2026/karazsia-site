/* The College Readiness Wargame: single-player, digital. Progress is saved to the player's account. */
(function(){
'use strict';
var GAME='college-readiness';
var CATS={1:'Academic',2:'Financial',3:'Health and Wellbeing',4:'Family and Personal',5:'Campus and Social',6:'Career and Opportunities'};
var EV={
11:['Fail or barely pass a required prerequisite course','Negative','You must retake the course next semester; every downstream task that assumed you’d finished it gets pushed back one round.'],
12:['Your major is cut, frozen, or restructured','Negative','You must select a new major/concentration or petition for an exception; some earned credits may not transfer, costing you time.'],
13:['You are placed on academic probation','Negative','You must reduce your course load and add a tutoring/advising tactic, slowing your degree timeline.'],
14:['A required course is cancelled or fills up before you can register','Negative','You must substitute a different course or wait a semester, delaying at least one task.'],
15:['You discover a genuine passion for a new field mid-semester','Mixed','You may add a minor or second major, but it requires extra credits/tasks and possibly an extra semester.'],
16:['A professor invites you to join their research project','Positive','Add a research/publication tactic to your resume; gain an advantage on any future task involving faculty recommendations.'],
21:['Tuition or fees increase unexpectedly','Negative','You must find additional income or aid. Add a tactic (job, loan, budgeting) or cut a discretionary one.'],
22:['You lose a scholarship due to a GPA dip','Negative','You must replace that funding through work or loans, competing with time for other tactics.'],
23:['You receive an unexpected scholarship or grant','Positive','Time you would have spent working is freed up — reinvest it into a tactic like research or an internship search.'],
24:['A financial aid paperwork error delays your disbursement','Negative','You face a short-term cash crunch and must find bridge funds or delay a task (books, housing deposit).'],
25:['Your family can no longer help with expenses','Negative','You must increase work hours, reducing time available for other tactics, including studying.'],
26:['An unexpected expense hits (car repair, medical bill, etc.)','Negative','You must divert savings or pick up extra shifts, delaying a planned task.'],
31:['You experience a mental health crisis','Negative','You must scale back your course load and add a self-care/counseling tactic; some tasks slip a semester.'],
32:['You are sidelined by an injury or illness','Negative','You miss significant class time and must request extensions; reduce your task list for the round.'],
33:['You are diagnosed with a chronic health condition','Mixed','You need accommodations and a restructured schedule, but once in place, your plan can stabilize going forward.'],
34:['You burn out after overcommitting','Negative','You must cut at least one extracurricular or tactic to protect your GPA and wellbeing.'],
35:['You successfully manage a health challenge and regain capacity','Positive','You can add back a tactic you previously had to drop.'],
36:['A family member’s health crisis requires you to help care for them','Negative','You must reduce your hours on campus or shift to more remote/flexible tactics.'],
41:['A family emergency requires you to travel unexpectedly','Negative','You miss a week or more of classes and must negotiate makeup work, delaying a task.'],
42:['You go through a difficult breakup','Negative','Your focus and energy dip for a round — decide whether a tactic/task needs to pause.'],
43:['You start a serious new relationship','Mixed','It’s a source of support, but it also competes for your time; decide which tactic/task gets less attention.'],
44:['A roommate or housing conflict forces you to move','Negative','You lose time and money to the move, disrupting your routine for a round.'],
45:['You become a caregiver for a sibling or parent','Negative','You must significantly reduce your course load or campus involvement.'],
46:['Your family unexpectedly steps up to help you financially or emotionally','Positive','You gain back time or money you can reinvest in a tactic or task.'],
51:['You are elected or selected for a leadership role in a student org','Mixed','Great for your resume, but it costs meaningful time. Decide what you give up to take it.'],
52:['You have a serious conflict with a professor or advisor','Negative','You must find a new mentor or advisor, delaying any research- or recommendation-dependent tasks.'],
53:['A campus disruption (weather closure, protest, safety incident) shuts things down','Negative','You lose class time and must adjust your task timeline.'],
54:['You’re invited into a prestigious campus program (Honors, living-learning community, etc.)','Mixed','A great opportunity, but it adds requirements and a real time commitment.'],
55:['A social media controversy or public conflict affects your campus reputation','Negative','You must spend time and energy managing the fallout, which may cost you an opportunity you were counting on.'],
56:['You form a strong mentoring relationship with a faculty member','Positive','This unlocks a research or networking opportunity — add it as a new tactic and decide what to do.'],
61:['An internship or job offer arrives earlier than planned','Mixed','A great opportunity, but it conflicts with your current course schedule — you must decide what to rearrange.'],
62:['A lucrative job offer tempts you to leave school early','Mixed','You must weigh short-term gain against your long-term goal — does this change your goal, or adjust your timeline?'],
63:['A networking event leads to an unexpected industry connection','Positive','Add a new tactic built around this relationship (informational interview, referral, mentorship).'],
64:['You receive a competing offer/opportunity in a totally different field','Mixed','This may force you to reconsider not just your tactics, but your strategy or even your goal.'],
65:['A promised internship or job offer falls through due to a hiring freeze','Negative','You lose the resume line you were counting on and must rework your career strategy or find an alternative opportunity.'],
66:['A recession or major industry disruption reshapes the job market in your field','Negative','You must reconsider your strategy. Which tactics still work, and which are now dead ends?']
};
var YEARS=['Freshman Year','Sophomore Year','Junior Year','Senior Year','Senior Year #2'];
var SHORT=['Freshman','Sophomore','Junior','Senior','Senior #2'];
var PACES={
 summer:{name:'Every semester, including summer',short:'Semesters with summer',terms:['Fall Semester','Spring Semester','Summer Term'],span:['semester','semester','summer'],desc:'Each turn is one fall semester, spring semester, or summer term. Fifteen turns across five years, so you will face more events and have to keep adjusting your plan.'},
 semester:{name:'Every semester, skipping summer',short:'Semesters, no summer',terms:['Fall Semester','Spring Semester'],span:['semester','semester'],desc:'Each turn is one fall or spring semester, and summers pass without an event. Ten turns across five years.'},
 year:{name:'Every academic year',short:'Academic years',terms:[''],span:['year'],desc:'Each turn is one full academic year. Five turns, one for each year. This is the original pace of the paper wargame.'}
};
function paceOf(r){return PACES[(r&&r.pace)||'year']||PACES.year;}
function turnInfo(r,i){var p=paceOf(r),n=p.terms.length,y=Math.floor(i/n),k=i%n;return {year:y,label:p.terms[k]?SHORT[y]+' \u2014 '+p.terms[k]:YEARS[y],span:p.span[k],term:k};}
var LEVELS=[
 {k:'goals',n:'Goal',pl:'Goals',q:'What do I want to achieve?',t:'3–5 years',rows:2},
 {k:'strategies',n:'Strategy',pl:'Strategies',q:'How will I approach getting there, broadly speaking?',t:'1–2 years',rows:2},
 {k:'tactics',n:'Tactics',pl:'Tactics',q:'What approach will I use in a specific situation?',t:'1–2 semesters',rows:5},
 {k:'tasks',n:'Task',pl:'Tasks',q:'What exact (very specific) action will I take?',t:'1–3 weeks or months',rows:9}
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
var S={name:'',run:null,history:[],view:'home',view_run:null};

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function uid(){return 'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function emptyPlan(){var p={};LEVELS.forEach(function(l){p[l.k]=[];for(var i=0;i<l.rows;i++)p[l.k].push('');});return p;}
function clean(plan){var p={};LEVELS.forEach(function(l){p[l.k]=(plan[l.k]||[]).map(function(x){return String(x).trim();}).filter(Boolean);});return p;}
function clonePlan(plan){return JSON.parse(JSON.stringify(plan));}
function fmtDate(iso){try{return new Date(iso).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});}catch(e){return '';}}
function roll(){var a=new Uint32Array(1),lim=4294967292;do{crypto.getRandomValues(a);}while(a[0]>=lim);return (a[0]%6)+1;}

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
    return fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',keepalive:true,body:JSON.stringify(body)}).then(function(r){return r.json().then(function(j){j._s=r.status;return j;});});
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
function stepper(idx){
  return '<ol class="steps noprint" aria-label="Progress">'+STEPS.map(function(s,i){return '<li class="'+(i<idx?'done':i===idx?'on':'')+'"'+(i===idx?' aria-current="step"':'')+'>'+esc(s)+'</li>';}).join('')+'</ol>';
}
var FUNNEL='<svg class="funnel" viewBox="0 0 260 244" role="img" aria-label="A funnel from Goal at the top, widest, down to Task at the bottom, narrowest"><polygon points="0.0,0 260.0,0 229.2,58 30.8,58" fill="#e0232e" fill-opacity=".95"/><text x="130" y="34" text-anchor="middle" fill="#fff" font-family="Inter,system-ui,sans-serif" font-size="16" font-weight="600">Goal</text><polygon points="27.5,62 232.5,62 204.5,120 55.5,120" fill="#e0232e" fill-opacity=".78"/><text x="130" y="96" text-anchor="middle" fill="#fff" font-family="Inter,system-ui,sans-serif" font-size="16" font-weight="600">Strategy</text><polygon points="52.5,124 207.5,124 182.3,182 77.7,182" fill="#e0232e" fill-opacity=".62"/><text x="130" y="158" text-anchor="middle" fill="#fff" font-family="Inter,system-ui,sans-serif" font-size="16" font-weight="600">Tactics</text><polygon points="75.0,186 185.0,186 163.7,244 96.3,244" fill="#e0232e" fill-opacity=".48"/><text x="130" y="220" text-anchor="middle" fill="#fff" font-family="Inter,system-ui,sans-serif" font-size="14" font-weight="600">Task</text></svg>';
function levelsTable(){
  return '<div class="lvwrap"><table class="levels"><thead><tr><th>Level</th><th>Key question</th><th>Time period</th></tr></thead><tbody>'+LEVELS.map(function(l){return '<tr><td>'+l.n+'</td><td>'+l.q+'</td><td>'+l.t+'</td></tr>';}).join('')+'</tbody></table>'+FUNNEL+'</div>';
}
function viewHome(){
  var cur=S.run,h='';
  h+='<p class="kicker">Wargames and Strategy</p><h1>The College Readiness Wargame</h1>';
  h+='<p class="lead">A single-player simulation of a four-year college experience. You build a plan, then chance, life circumstances, and broader headwinds test it, one turn at a time.</p>';
  if(cur){
    var where=cur.stage==='plan'?'building your plan':cur.stage==='hotwash'?'the hotwash':(cur.rounds&&cur.rounds[cur.round]?turnInfo(cur,cur.round).label:'in progress');
    h+='<div class="card hl"><h2>Continue your game</h2><p class="muted">You have a game in progress ('+esc(where)+'), last saved '+esc(fmtDate(cur.updated))+'.</p><div class="row"><button class="btn" data-act="resume" type="button">Continue</button><button class="btn ghost" data-act="newrun" type="button">Abandon it and start a new game</button></div></div>';
  }
  h+='<div class="card"><h2>Purpose</h2><ul class="plist"><li>Demonstrate that wargames (and simulations) apply to a wide array of contexts.</li><li>Help you distinguish between goals, strategies, tactics, and tasks.</li><li>Start building a personal plan for finishing college and achieving your goals.</li><li>Think through how uncertainty and challenges can affect your career readiness plan in realistic ways.</li></ul></div>';
  h+='<div class="card"><h2>How to play</h2><p class="muted">This is a one-sided simulation: you play against an opposing force, and that force is chance, life circumstances, and broader societal headwinds, not another player. You will:</p><ol class="plist"><li><b>Build your plan</b> for going into your freshman year.</li><li>For each of five years (Freshman, Sophomore, Junior, Senior, and Senior Year #2), <b>state your plan</b>, <b>roll a six-sided die twice</b>, and address the event you draw. The first roll picks the category; the second picks the event inside it. Together they make a two-digit event code.</li><li><b>Adjust your goals, strategy, tactics, or tasks</b> as needed to deal with each challenge or benefit.</li><li>Finish with a <b>hotwash and reflection</b>.</li></ol><h3 style="margin-top:18px">The four levels of a plan</h3>'+levelsTable()+'<h3 style="margin-top:18px">Dice roll key</h3><div class="cats">'+[1,2,3,4,5,6].map(function(n){return '<div><b>'+n+'</b>'+esc(CATS[n])+'</div>';}).join('')+'</div></div>';
  if(!cur)h+='<div class="row" style="margin-top:26px"><button class="btn" data-act="newrun" type="button">Start the wargame</button></div>';
  h+='<p class="hint" style="margin-top:14px">Your progress saves automatically to your account. You can stop at any point and pick up later, and you can play as many times as you like.</p>';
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
      return '<div class="item"><span class="n">'+(i+1)+'.</span><input type="text" maxlength="300" data-plan="'+l.k+'" data-i="'+i+'" value="'+esc(v)+'" aria-label="'+l.n+' '+(i+1)+'"><button class="x" type="button" data-rm="'+l.k+'" data-i="'+i+'" aria-label="Remove '+l.n+' '+(i+1)+'">&times;</button></div>';
    }).join('')+'<button class="btn ghost sm add" type="button" data-add="'+l.k+'">+ Add another '+l.n.toLowerCase()+'</button></div>';
  }).join('');
}
function sampleBox(){
  return '<details class="sample"><summary>See a sample plan</summary><ul><li><b>Goal:</b> Graduate from VSU in four years; secure a job in your chosen field.</li><li><b>Strategy:</b> Choose a major/minor that interests you, that you can complete, and that is employable.</li><li><b>Tactics:</b> Take relevant courses; join extracurricular organizations; obtain an internship.</li><li><b>Tasks:</b> Enroll in specific courses; join specific organizations; apply to specific internships.</li></ul></details>';
}
function viewPace(){
  var h='<p class="kicker">Before you begin</p><h1>Choose your pace</h1><p class="lead">How long should each turn last? You will play five years either way (four years plus a fifth, Senior Year #2). A shorter turn means more events to face.</p>';
  h+='<div class="paces">'+['summer','semester','year'].map(function(k,n){var p=PACES[k],turns=5*p.terms.length;return '<button type="button" class="pace" data-act="pickpace" data-pace="'+k+'"><span class="pl">Option '+'ABC'.charAt(n)+'</span><b>'+esc(p.name)+'</b><span class="pd">'+esc(p.desc)+'</span><span class="pt">'+turns+' turns</span></button>';}).join('')+'</div>';
  h+='<div class="row" style="margin-top:22px"><button class="btn ghost" data-act="home" type="button">Back</button></div>';
  return h;
}
function viewPlan(){
  var r=S.run;
  var h=stepper(0)+'<p class="kicker">Phase 1</p><h1>Build your plan</h1><p class="lead"><b>Pace: '+esc(paceOf(r).name)+'.</b> Think of this as your plan for going into your freshman year of college. Fill in each level. Be specific at the lower levels: tasks are exact actions you could do in a few weeks.</p>'+sampleBox();
  h+='<div class="card">'+planEditor(r.plan)+'</div>';
  h+='<div class="row" style="margin-top:22px"><button class="btn" data-act="planDone" type="button">Start \u2014 '+esc(turnInfo(r,0).label)+'</button><button class="btn ghost" data-act="home" type="button">Save and exit</button></div><p class="err" id="err" role="alert"></p>';
  return h;
}
function die(v,cls){
  var pips={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[v]||[];
  var c='';for(var i=0;i<9;i++)c+='<i class="'+(pips.indexOf(i)>-1?'p':'')+'"></i>';
  return '<div class="die'+(v?'':' empty')+(cls?' '+cls:'')+'" aria-hidden="true">'+(v?c:'')+'</div>';
}
function viewRound(){
  var r=S.run,i=r.round,t=r.rounds[i],h='';
  var ti=turnInfo(r,i);
  h+=stepper(ti.year+1)+'<p class="kicker">Turn '+(i+1)+' of '+r.rounds.length+'</p><h1>'+ti.label+'</h1>';
  h+='<div class="card"><h2>1. State your plan for the '+ti.span+'</h2><label class="f" for="yp">In a sentence or two, what will you focus on this '+ti.span+'? <span class="hint">(your plan is below, and you can edit it)</span></label><textarea id="yp" data-f="yearPlan" maxlength="800">'+esc(t.yearPlan||'')+'</textarea></div>';
  var rolled1=t.roll1,rolled2=t.roll2;
  h+='<div class="card"><h2>2. Roll the dice</h2><p class="muted">Roll the first die for the category, then the second for the specific event. Your rolls are saved the moment you make them.</p><div class="dice"><div class="dieBox"><div class="lab">Roll 1: Category</div><div id="d1">'+die(rolled1)+'</div><button class="btn" id="b1" data-act="roll1" type="button"'+(rolled1?' disabled':'')+'>'+(rolled1?esc(CATS[rolled1]):'Roll the die')+'</button></div><div class="dieBox"><div class="lab">Roll 2: Event</div><div id="d2">'+die(rolled2)+'</div><button class="btn" id="b2" data-act="roll2" type="button"'+((!rolled1||rolled2)?' disabled':'')+'>'+(rolled2?'Event '+rolled2:'Roll the die')+'</button></div>'+((rolled1&&rolled2)?'<div class="dieBox"><div class="lab">Event code</div><div class="code">'+rolled1+rolled2+'</div></div>':'')+'</div>';
  if(rolled1&&rolled2){
    var e=EV[rolled1*10+rolled2];
    h+='<div class="ev '+e[1]+'"><span class="badge '+e[1]+'">'+e[1]+'</span><p class="muted" style="margin:8px 0 0">'+esc(CATS[rolled1])+'</p><h3>'+esc(e[0])+'</h3><p class="cons"><b>Consequence:</b> '+esc(e[2])+'</p></div>';
  }
  h+='</div>';
  if(rolled1&&rolled2){
    var rc=t.reconsider||{};
    h+='<div class="card"><h2>3. Turn sheet</h2>';
    h+='<label class="f" for="imp">Will this event affect your goal or timeline? If so, explain how.</label><textarea id="imp" data-f="impact" maxlength="1500">'+esc(t.impact||'')+'</textarea>';
    h+='<label class="f">This event forces me to reconsider my… <span class="hint">(check all that apply)</span></label><div class="checks">'+[['goal','Goal'],['strategy','Strategy'],['tactics','Tactics'],['tasks','Tasks'],['none','None of these']].map(function(c){return '<label><input type="checkbox" data-rc="'+c[0]+'"'+(rc[c[0]]?' checked':'')+'> '+c[1]+'</label>';}).join('')+'</div>';
    h+='<label class="f" for="chg">Write down what you are adjusting or changing because of the event.</label><textarea id="chg" data-f="change" maxlength="1500">'+esc(t.change||'')+'</textarea></div>';
    h+='<div class="card"><h2>4. Update your plan</h2><p class="muted">Make the changes you just described in your goals, strategy, tactics, and tasks. Leave things alone if nothing needs to change.</p>'+planEditor(r.plan)+'</div>';
    h+='<div class="row" style="margin-top:22px"><button class="btn" data-act="finishYear" type="button">'+(i<r.rounds.length-1?'Finish '+ti.label+' and continue':'Finish '+ti.label+' and go to the hotwash')+'</button><button class="btn ghost" data-act="home" type="button">Save and exit</button></div><p class="err" id="err" role="alert"></p>';
  } else {
    h+='<div class="row" style="margin-top:22px"><button class="btn ghost" data-act="home" type="button">Save and exit</button></div>';
  }
  return h;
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
function viewSummary(r,fromHistory){
  var h=(fromHistory?'':stepper(7))+'<p class="kicker">Summary</p><h1>Your College Readiness game</h1><p class="lead">'+(r.completedAt?'Completed '+esc(fmtDate(r.completedAt))+'. ':'')+'Pace: '+esc(paceOf(r).name)+'. Use the print button to save this summary as a PDF.</p>';
  h+='<div class="row noprint" style="margin-top:16px"><button class="btn" data-act="print" type="button">Print or save as PDF</button><button class="btn ghost" data-act="home" type="button">Back to the start</button>'+(fromHistory?'':'<button class="btn ghost" data-act="newfromsum" type="button">Play again</button>')+'</div>';
  h+='<div class="two"><div class="card"><h2>Your original plan</h2>'+planHtml(r.originalPlan||{})+'</div><div class="card"><h2>Your final plan</h2>'+planHtml((r.rounds[r.rounds.length-1]&&r.rounds[r.rounds.length-1].planAfter)||r.plan||{})+'</div></div>';
  h+='<div class="card"><h2>Turn by turn</h2>'+r.rounds.map(function(t,i){
    if(!t||!t.roll1||!t.roll2)return '';
    var e=EV[t.roll1*10+t.roll2];
    var rc=t.reconsider||{},list=[['goal','Goal'],['strategy','Strategy'],['tactics','Tactics'],['tasks','Tasks'],['none','None']].filter(function(c){return rc[c[0]];}).map(function(c){return c[1];});
    return '<div class="sumRound"><h3>'+turnInfo(r,i).label+' <span class="badge '+e[1]+'">'+e[1]+'</span></h3><p><b>Event '+t.roll1+t.roll2+' ('+esc(CATS[t.roll1])+'):</b> '+esc(e[0])+'</p>'+(t.yearPlan?'<p class="ans"><b style="color:var(--text)">Plan for the turn:</b> '+esc(t.yearPlan)+'</p>':'')+'<p class="ans"><b style="color:var(--text)">Effect on goal or timeline:</b> '+esc(t.impact||'—')+'</p><p class="ans"><b style="color:var(--text)">Reconsidered:</b> '+esc(list.join(', ')||'—')+'</p><p class="ans"><b style="color:var(--text)">Adjustments:</b> '+esc(t.change||'—')+'</p>'+diffHtml(t.planBefore||{},t.planAfter||{})+'</div>';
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
  if(S.view==='home')h+=viewHome();
  else if(S.view==='pace')h+=viewPace();
  else if(S.view==='plan')h+=viewPlan();
  else if(S.view==='round')h+=viewRound();
  else if(S.view==='hotwash')h+=viewHotwash();
  else if(S.view==='summary')h+=viewSummary(S.view_run,S.fromHistory);
  app.innerHTML=h;
  window.scrollTo(0,keep?y0:0);
  sendH();if(!keep)tell({kzcr:'top'});
}
function viewForRun(r){return r.stage==='plan'?'plan':r.stage==='hotwash'?'hotwash':'round';}
function newRun(pace){
  var rounds=[];for(var i=0;i<5*PACES[pace].terms.length;i++)rounds.push({yearPlan:'',roll1:0,roll2:0,impact:'',reconsider:{},change:'',planBefore:null,planAfter:null});
  return {id:uid(),v:2,pace:pace,started:new Date().toISOString(),updated:new Date().toISOString(),stage:'plan',round:0,plan:emptyPlan(),originalPlan:null,rounds:rounds,hotwash:{}};
}
function setErr(m){var e=document.getElementById('err');if(e)e.textContent=m||'';}

/* ---------- events ---------- */
app.addEventListener('input',function(e){
  var t=e.target,r=S.run;if(!r)return;
  if(t.dataset.plan){r.plan[t.dataset.plan][+t.dataset.i]=t.value;queueSave();}
  else if(t.dataset.f){r.rounds[r.round][t.dataset.f]=t.value;queueSave();}
  else if(t.dataset.hw){r.hotwash=r.hotwash||{};r.hotwash[t.dataset.hw]=t.value;queueSave();}
});
app.addEventListener('change',function(e){
  var t=e.target,r=S.run;if(!r||!t.dataset.rc)return;
  var rc=r.rounds[r.round].reconsider=r.rounds[r.round].reconsider||{};
  rc[t.dataset.rc]=t.checked;
  if(t.dataset.rc==='none'&&t.checked){['goal','strategy','tactics','tasks'].forEach(function(k){rc[k]=false;});}
  else if(t.checked){rc.none=false;}
  [].forEach.call(app.querySelectorAll('[data-rc]'),function(c){c.checked=!!rc[c.dataset.rc];});
  queueSave();
});
function rollDie(slot,btn,after){
  var box=document.getElementById(slot);btn.disabled=true;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var final=roll(),n=0;
  box.innerHTML=die(final,'rolling');
  var tm=setInterval(function(){
    n++;box.innerHTML=die(1+Math.floor(Math.random()*6),'rolling');
    if(n>=(reduce?1:6)){clearInterval(tm);box.innerHTML=die(final);after(final);}
  },110);
}
app.addEventListener('click',function(e){
  var t=e.target.closest('[data-act],[data-add],[data-rm]');if(!t)return;
  var r=S.run;
  if(t.dataset.add){var a=r.plan[t.dataset.add];if(a.length<14){a.push('');queueSave();render(true);}return;}
  if(t.dataset.rm){var arr=r.plan[t.dataset.rm];if(arr.length>1){arr.splice(+t.dataset.i,1);queueSave();render(true);}return;}
  var act=t.dataset.act;
  if(act==='newrun'){
    if(S.run&&!confirm('Abandon your game in progress and start a new one? That game will be deleted.'))return;
    S.view='pace';render();
  }
  else if(act==='pickpace'){
    var pace=t.dataset.pace;
    var go=function(){S.run=newRun(pace);pending=true;S.view='plan';flush().then(function(){});render();};
    if(S.run)Store.post({action:'discard'}).then(go);else go();
  }
  else if(act==='resume'){S.view=viewForRun(S.run);render();}
  else if(act==='home'){flush().then(function(){S.view='home';render();});}
  else if(act==='planDone'){
    var cp=clean(r.plan);
    if(!cp.goals.length||!cp.strategies.length||!cp.tactics.length||!cp.tasks.length){setErr('Please enter at least one goal, one strategy, one tactic, and one task before you begin.');return;}
    r.originalPlan=clonePlan(cp);r.rounds[0].planBefore=clonePlan(cp);
    r.plan=clonePlan(cp);LEVELS.forEach(function(l){while(r.plan[l.k].length<l.rows)r.plan[l.k].push('');});
    r.stage='round';r.round=0;
    queueSave();flush().then(function(){S.view='round';render();});
  }
  else if(act==='roll1'){
    rollDie('d1',t,function(v){r.rounds[r.round].roll1=v;queueSave();flush().then(function(){render(true);});});
  }
  else if(act==='roll2'){
    rollDie('d2',t,function(v){r.rounds[r.round].roll2=v;queueSave();flush().then(function(){render(true);});});
  }
  else if(act==='finishYear'){
    var tr=r.rounds[r.round],rc=tr.reconsider||{};
    var any=rc.goal||rc.strategy||rc.tactics||rc.tasks||rc.none;
    if(!String(tr.impact||'').trim()||!String(tr.change||'').trim()||!any){setErr('Please answer the turn sheet: explain the effect, check at least one box (or "None of these"), and describe your adjustment.');return;}
    var after=clean(r.plan);
    if(!after.goals.length||!after.strategies.length||!after.tactics.length||!after.tasks.length){setErr('Your plan needs at least one goal, one strategy, one tactic, and one task.');return;}
    tr.planAfter=after;
    r.plan=clonePlan(after);LEVELS.forEach(function(l){while(r.plan[l.k].length<l.rows)r.plan[l.k].push('');});
    if(r.round<r.rounds.length-1){r.round++;r.rounds[r.round].planBefore=clonePlan(after);}
    else r.stage='hotwash';
    queueSave();flush().then(function(){S.view=viewForRun(r);render();});
  }
  else if(act==='complete'){
    var hw=r.hotwash||{},miss=HOT.slice(0,5).some(function(q){return !String(hw[q[0]]||'').trim();});
    if(miss){setErr('Please answer questions 1–5. Question 6 is optional.');return;}
    r.stage='done';touch();
    t.disabled=true;
    Store.post({action:'complete',run:r}).then(function(res){
      if(res&&res.ok){S.history=[r].concat(S.history.filter(function(x){return x.id!==r.id;}));S.view_run=r;S.fromHistory=false;S.run=null;pending=false;setSaved('Saved ✓');S.view='summary';render();}
      else{t.disabled=false;r.stage='hotwash';setErr('Could not save your finished game. Please check your connection (or sign in again) and try once more.');}
    }).catch(function(){t.disabled=false;r.stage='hotwash';setErr('Could not reach the server. Please try again.');});
  }
  else if(act==='viewrun'){
    var f=S.history.filter(function(x){return x.id===t.dataset.id;})[0];
    if(f){S.view_run=f;S.fromHistory=true;S.view='summary';render();}
  }
  else if(act==='delrun'){
    if(!confirm('Delete this saved game? This cannot be undone.'))return;
    Store.post({action:'delete_run',runId:t.dataset.id}).then(function(res){
      if(res&&res.ok){S.history=S.history.filter(function(x){return x.id!==t.dataset.id;});render();}
    });
  }
  else if(act==='print'){window.print();}
  else if(act==='newfromsum'){S.view='home';render();}
});

/* ---------- start ---------- */
Store.load().then(function(d){
  if(d&&d.ok){
    S.name=d.name||'';S.run=d.current||null;S.history=d.history||[];
    whoEl.textContent=S.name?'Signed in as '+S.name:'';
    S.view='home';render();
  } else if(d&&(d._s===401||d._s===403)){
    app.innerHTML='<h1>Please sign in</h1><p class="lead">This wargame is available to signed-in students who have unlocked it. <a href="../../#student-library">Go to the Wargames Library</a>.</p>';
  } else {
    app.innerHTML='<h1>Not available right now</h1><p class="lead">'+esc((d&&d.error)||'The game could not load.')+' Please try again later.</p>';
  }
}).catch(function(){app.innerHTML='<h1>Could not load</h1><p class="lead">Could not reach the server. Please check your connection and reload.</p>';});
})();
