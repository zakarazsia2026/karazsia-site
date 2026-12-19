/* Upcoming list (Study Programs tab): conferences and University of New Haven virtual simulations, sorted by date. The virtual-conference total goes up by one each time a simulation begins (data-base + sims already begun). Edit data-sims (virtual) or #upcoming-trips (destinations) in index.html; times carry their ET offset. Past items drop off automatically. */
(function(){
  var v=document.getElementById('virtual-conf');if(!v)return;
  var sims=(v.getAttribute('data-sims')||'').split(',').map(function(t){return t.trim();}).filter(Boolean).map(function(t){return Date.parse(t);}).filter(function(n){return !isNaN(n);}).sort(function(a,b){return a-b;});
  var now=Date.now(),base=parseInt(v.getAttribute('data-base'),10)||parseInt(v.getAttribute('data-count'),10)||0,done=sims.filter(function(n){return n<=now;}).length;
  v.setAttribute('data-count',String(base+done));
  var box=document.getElementById('vsim');if(!box)return;
  var trips=[];try{trips=JSON.parse((document.getElementById('upcoming-trips')||{getAttribute:function(){return '[]';}}).getAttribute('data-trips')||'[]');}catch(_){}
  var ev=sims.filter(function(n){return n>now;}).map(function(n){return {s:n,e:n,kind:'virtual'};});
  trips.forEach(function(t){var s=Date.parse(t.start),e=Date.parse(t.end);if(!isNaN(s)&&!isNaN(e)&&e>now)ev.push({s:s,e:e,kind:'trip',title:t.title,note:t.note});});
  ev.sort(function(a,b){return a.s-b.s;});
  if(!ev.length)return;
  var F=function(o,n){return new Intl.DateTimeFormat('en-US',Object.assign({timeZone:'America/New_York'},o)).format(n);};
  var key=function(n){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(n);};
  var today=key(now);
  function days(n){return Math.round((Date.parse(key(n)+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/864e5);}
  function when(x){var d=days(x.s);if(d<=0)return x.e>=now&&x.kind==='trip'?'Happening now':'Today';return d===1?'Tomorrow':'In '+d+' days';}
  var h='<div class="vsim-h mono">Upcoming Conferences &amp; Virtual Simulations</div><ul>';
  ev.forEach(function(x,i){
    var date,mid,tag;
    if(x.kind==='virtual'){date=F({month:'long',day:'numeric',year:'numeric'},x.s);mid=F({hour:'numeric',minute:'2-digit'},x.s)+' ET &middot; University of New Haven';tag='<span class="vsim-k vk-v">Virtual</span>';}
    else{var a=F({month:'long',day:'numeric'},x.s),b=F({month:'long',day:'numeric',year:'numeric'},x.e);date=(F({month:'long'},x.s)===F({month:'long'},x.e)?a+' &ndash; '+F({day:'numeric',year:'numeric'},x.e):a+' &ndash; '+b);mid=(x.note||'').replace(/&/g,'&amp;');tag='<span class="vsim-k vk-d">'+(x.title||'').replace(/&/g,'&amp;')+'</span>';}
    h+='<li class="'+(i===0?'next ':'')+x.kind+'"><span class="vsim-d">'+date+'</span><span class="vsim-t">'+mid+'</span>'+tag+'<span class="vsim-w mono">'+(i===0&&when(x)!=='Happening now'?'Next &middot; ':'')+when(x)+'</span></li>';
  });
  box.innerHTML=h+'</ul>';box.hidden=false;
})();
(function(){
  var root=document.documentElement;

  /* Always dark: clear any saved light-mode choice from earlier versions */
  try{localStorage.removeItem('zk-theme');}catch(e){}
  root.setAttribute('data-theme','dark');

  /* Mobile menu */
  var burger=document.getElementById('burger'),menu=document.getElementById('menu-list');
  burger.addEventListener('click',function(){
    var open=menu.classList.toggle('open');burger.setAttribute('aria-expanded',open);
  });

  /* Drop-downs: on touch / small screens the parent link toggles its panel */
  document.querySelectorAll('.dd > .top').forEach(function(t){
    t.addEventListener('click',function(e){
      if(window.matchMedia('(max-width:900px)').matches){
        var dd=t.parentElement;
        if(!dd.classList.contains('open')){e.preventDefault();
          document.querySelectorAll('.dd.open').forEach(function(o){o.classList.remove('open');});
          dd.classList.add('open');}
      }
    });
  });

  /* Close a dropdown after choosing an item; it reopens once the mouse leaves and hovers again */
  document.querySelectorAll('.dd').forEach(function(dd){
    dd.querySelectorAll('.panel a, a.top').forEach(function(a){
      a.addEventListener('click',function(){dd.classList.add('closed');if(document.activeElement)document.activeElement.blur();});
    });
  });
  /* Reopen only after the pointer has really moved off the menu (ignores the synthetic events some browsers fire after a page change) */
  document.addEventListener('mousemove',function(e){
    document.querySelectorAll('.dd.closed').forEach(function(dd){if(!dd.contains(e.target))dd.classList.remove('closed');});
  },{passive:true});

  /* Pages: one view per hash, e.g. #research, #publications */
  var views={};
  document.querySelectorAll('.view').forEach(function(v){views[v.id.replace('v-','')]=v;});
  var rootOf={home:'home',about:'about',research:'research',publications:'research','working-papers':'research',talks:'research','model-un':'model-un',wargames:'wargames','taiwan-invasion':'wargames',maro:'wargames','student-library':'wargames',cyberwar:'wargames',counterinsurgency:'wargames',countdown:'wargames','college-readiness':'wargames',teaching:'teaching',courses:'teaching',philosophy:'teaching',service:'teaching',consulting:'consulting',news:'news'};
  var nav=document.getElementById('nav');

  /* Sub-tabs: About Me, Teaching, Research, Service, Model UN and News show a row of sub-tabs at the top; only the chosen sub-tab's content is displayed */
  var alias={courses:['teaching','courses'],'current-courses':['teaching','current-courses'],'all-courses':['teaching','all-courses'],philosophy:['teaching','philosophy'],appointments:['about','appointments'],cv:['about','cv'],contact:['about','contact'],'research-themes':['research','themes'],publications:['research','publications'],'working-papers':['research','working-papers'],talks:['research','talks'],grants:['research','grants'],'professional-service':['service','professional'],'vsu-service':['service','vsu'],'gsu-service':['service','gsu'],memberships:['service','memberships'],'mun-partners':['model-un','partners'],'news-upcoming':['news','overview'],'news-sources':['news','news-sources'],'news-genocide':['news','news-genocide'],'news-un':['news','news-un'],'news-archive':['news','news-archive'],'mun-program':['model-un','overview'],'mun-awards':['model-un','awards'],'mun-trips':['model-un','trips'],'mun-learning-lab':['model-un','learning-lab'],'mun-member-states':['model-un','member-states'],'mun-management':['model-un','management'],'play-wargames':['wargames','play']};
  var subs={};
  ['about','teaching','research','service','model-un','news'].forEach(function(v){
    var view=views[v],wrap=view&&view.querySelector('.wrap');if(!wrap)return;
    var kids=[].slice.call(wrap.children),panes={},order=[],cur=null;
    function mk(key,label){var p=document.createElement('div');p.className='subpane';p.dataset.key=key;p.dataset.label=label||'';panes[key]=p;order.push(key);return p;}
    cur=mk('overview','Overview');
    var pend=[];
    kids.forEach(function(k){
      if(k.dataset&&k.dataset.for){pend.push(k);return;}
      if(k.matches&&k.matches('h3.sp')&&k.id&&k.id.indexOf('sec-')===0){cur=mk(k.id.slice(4),k.textContent.trim());}
      cur.appendChild(k);
    });
    pend.forEach(function(k){k.dataset.for.split(',').forEach(function(key,i){var el=k;if(i){el=k.cloneNode(true);[].slice.call(el.querySelectorAll('[id]')).forEach(function(n){n.removeAttribute('id');});}el.removeAttribute('data-for');if(panes[key])panes[key].insertBefore(el,panes[key].firstChild);});});
    var bar=document.createElement('nav');bar.className='subtabs';bar.setAttribute('aria-label',(view.dataset.title||v)+' sections');
    var tabs={};
    var hashFor={};Object.keys(alias).forEach(function(h){if(alias[h][0]===v&&!hashFor[alias[h][1]])hashFor[alias[h][1]]=h;});
    order.forEach(function(key){
      var h=key==='overview'?v:(hashFor[key]||(v+'-'+key));
      if(key!=='overview'&&!hashFor[key])alias[h]=[v,key];
      var link=document.querySelector('.menu .panel a[href="#'+h+'"]');
      var a=document.createElement('a');a.href='#'+h;a.textContent=link?link.textContent:panes[key].dataset.label;a.dataset.key=key;
      bar.appendChild(a);tabs[key]=a;wrap.appendChild(panes[key]);
    });
    wrap.insertBefore(bar,wrap.firstChild);
    /* Teaching and Service share one top tab; this switch moves between the two pages (each keeps all of its own content and sub-tabs) */
    if(v==='teaching'||v==='service'){
      var tg=document.createElement('nav');tg.className='ts-seg';tg.setAttribute('aria-label','Teaching or Service');
      tg.innerHTML='<a href="#teaching"'+(v==='teaching'?' class="active" aria-current="page"':'')+'>Teaching</a><a href="#service"'+(v==='service'?' class="active" aria-current="page"':'')+'>Service</a>';
      wrap.insertBefore(tg,wrap.firstChild);
    }
    subs[v]={panes:panes,tabs:tabs};
  });

  function wgLocked(id){return !!document.querySelector('.menu .panel a.wg[data-wg="'+id+'"]');}
  var wgBusy=false;
  function wgSet(v){window.__wgIn=v;try{window.dispatchEvent(new CustomEvent('wgauth'));}catch(e){}}
  function wgCheck(){
    if(wgBusy||!window.fetch)return;wgBusy=true;
    fetch('/api/me',{credentials:'same-origin',headers:{Accept:'application/json'}}).then(function(r){return r.json().catch(function(){return {};}).then(function(d){return r.status===200&&d&&d.ok;});}).catch(function(){return false;}).then(function(ok){wgBusy=false;wgSet(!!ok);route();});
  }
  window.addEventListener('wgsignin',function(e){wgSet(!!(e.detail&&e.detail.in));});
  wgCheck();
  function route(){
    var h=(location.hash||'#home').slice(1);
    var secId=null;
    if(alias[h]){secId='sec-'+alias[h][1];h=alias[h][0];}
    if(['maro','cyberwar','counterinsurgency','countdown'].indexOf(h)>-1){location.replace('#wargames');return;}
    /* WARGAME LOCK (standing rule): every wargame that has a dropdown link (a.wg[data-wg]) is locked; nobody sees its page until they have signed in on the Play the Wargames page */
    if(wgLocked(h)&&window.__wgIn!==true){
      if(window.__wgIn===false){location.replace('#play-wargames');return;}
      wgCheck();h='wargames';secId=null;
    }
    if(!views[h])h='home';
    Object.keys(views).forEach(function(k){views[k].classList.toggle('active',k===h);});
    document.querySelectorAll('.menu .top').forEach(function(a){a.classList.toggle('active',a.dataset.root===rootOf[h]);});
    var t=views[h].dataset.title||'';
    var tmp=document.createElement('div');tmp.innerHTML=t;
    document.title=(h==='home'?'':tmp.textContent+' · ')+'Zachary Karazsia';
    menu.classList.remove('open');burger.setAttribute('aria-expanded',false);
    document.querySelectorAll('.dd.open').forEach(function(o){o.classList.remove('open');});
    document.body.classList.toggle('on-home',h==='home');
    var sec=secId&&document.getElementById(secId);
    if(subs[h]){
      var key='overview',S=subs[h];
      if(sec){var pk=secId.slice(4);if(S.panes[pk]){key=pk;sec=null;}else{var pn=sec.closest('.subpane');if(pn)key=pn.dataset.key;}}
      Object.keys(S.panes).forEach(function(k){S.panes[k].classList.toggle('active',k===key);S.tabs[k].classList.toggle('active',k===key);S.tabs[k].setAttribute('aria-current',k===key?'page':'false');});
    }
    if(sec){var y=sec.getBoundingClientRect().top+window.scrollY-90;window.scrollTo(0,y);}else window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',route);
  window.addEventListener('scroll',function(){nav.classList.toggle('scrolled',window.scrollY>10);},{passive:true});
  document.getElementById('year').textContent=new Date().getFullYear();
  route();

  /* Image viewer: click a screenshot to enlarge it on the page */
  (function(){
    var links=[].slice.call(document.querySelectorAll('a[data-lightbox]'));
    if(!links.length)return;
    var box=document.createElement('div');
    box.className='lb';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Enlarged image');box.hidden=true;
    box.innerHTML='<button class="lb-close" type="button" aria-label="Close">&times;</button>'+
      '<button class="lb-nav lb-prev" type="button" aria-label="Previous image">&#8249;</button>'+
      '<figure class="lb-stage"><div class="lb-scroll"><img alt=""></div><figcaption></figcaption></figure>'+
      '<button class="lb-nav lb-next" type="button" aria-label="Next image">&#8250;</button>';
    document.body.appendChild(box);
    var img=box.querySelector('img'),cap=box.querySelector('figcaption'),scroller=box.querySelector('.lb-scroll');
    var idx=0,opener=null,all=links,group=links;
    function show(i){
      idx=(i+group.length)%group.length;
      var a=group[idx],thumb=a.querySelector('img');
      img.classList.remove('zoom');scroller.scrollTop=0;scroller.scrollLeft=0;
      img.src=a.getAttribute('href');
      img.alt=thumb?thumb.alt:'';
      cap.textContent=(a.dataset.caption||'')+(group.length>1?'  ('+(idx+1)+' of '+group.length+')':'');
      box.classList.toggle('single',group.length<2);
    }
    function open(i,from){opener=from;var g=from.getAttribute('data-lightbox');group=all.filter(function(x){return x.getAttribute('data-lightbox')===g;});show(group.indexOf(from));box.hidden=false;document.body.classList.add('lb-open');box.querySelector('.lb-close').focus();}
    function close(){box.hidden=true;document.body.classList.remove('lb-open');img.removeAttribute('src');if(opener)opener.focus();}
    links.forEach(function(a,i){a.addEventListener('click',function(e){e.preventDefault();open(i,a);});});
    box.querySelector('.lb-close').addEventListener('click',close);
    box.querySelector('.lb-prev').addEventListener('click',function(){show(idx-1);});
    box.querySelector('.lb-next').addEventListener('click',function(){show(idx+1);});
    img.addEventListener('click',function(){img.classList.toggle('zoom');});
    box.addEventListener('click',function(e){if(e.target===box||e.target===scroller)close();});
    document.addEventListener('keydown',function(e){
      if(box.hidden)return;
      if(e.key==='Escape')close();
      else if(e.key==='ArrowLeft')show(idx-1);
      else if(e.key==='ArrowRight')show(idx+1);
      else if(e.key==='Tab'){var f=[].slice.call(box.querySelectorAll('button:not([hidden])')).filter(function(b){return b.offsetParent!==null;});
        if(!f.length)return;var first=f[0],last=f[f.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
    });
  })();
})();

/* Model UN award summary: counts are computed from #award-list, so adding an <li> there updates the summary automatically */
(function(){
  var list=document.getElementById('award-list'),box=document.getElementById('award-summary');
  if(!list||!box)return;
  var cats=[
    {re:/outstanding delegation/i,label:'Outstanding Delegation Awards',note:'1st place'},
    {re:/distinguished delegation/i,label:'Distinguished Delegation Awards',note:'2nd place'},
    {re:/honorable mention delegation/i,label:'Honorable Mention Delegation Awards',note:'3rd place'},
    {re:/position paper/i,label:'Position Paper Awards',note:'Individual writing'},
    {re:/outstanding delegates?\b/i,label:'Outstanding Delegate Awards',note:'Individual performance'}
  ];
  var items=[].slice.call(list.querySelectorAll('li')),counts=cats.map(function(){return 0}),other=0,min=9999,max=0;
  items.forEach(function(li){
    var t=li.textContent,y=li.querySelector('.mono'),yr=y&&parseInt(y.textContent,10);
    if(yr){min=Math.min(min,yr);max=Math.max(max,yr);}
    var hit=false;
    for(var i=0;i<cats.length;i++){if(cats[i].re.test(t)){counts[i]++;hit=true;break;}}
    if(!hit)other++;
  });
  [].forEach.call(document.querySelectorAll('.award-count'),function(e){e.textContent=items.length;});
  var h='<div class="as-top"><div><h4>VSU Model UN Award Summary</h4><p>National Model United Nations and Florida Model UN conferences'+(max?', '+min+'\u2013'+(max>=new Date().getFullYear()?'present':max):'')+'</p></div><div class="as-total"><b>'+items.length+'</b><span>Total awards</span></div></div><div class="as-grid">';
  cats.forEach(function(c,i){h+='<div class="as-tile"><b>'+counts[i]+'</b><i></i><span>'+c.label+'</span><em>'+c.note+'</em></div>';});
  if(other)h+='<div class="as-tile"><b>'+other+'</b><i></i><span>Other Awards</span><em>Additional recognition</em></div>';
  h+='</div>';
  /* Travel reach: computed from #trip-list ("City, ST" = United States; "City, Country" = that country) */
  var tl=document.getElementById('trip-list'),mapNode=null,th='',vc=document.getElementById('virtual-conf');
  if(tl){
    var cities=[],ctry=[],hostedC=[];
    [].slice.call(tl.querySelectorAll('li')).forEach(function(li){
      var m=li.querySelector('.mono'),t=li.textContent.replace(m?m.textContent:'','').trim();
      if(!t)return;
      var parts=t.split(','),last=(parts[parts.length-1]||'').trim(),c=/^([A-Z]{2}|D\.C\.)$/.test(last)?'United States':last;
      if(cities.indexOf(t)<0)cities.push(t);
      if(li.classList.contains('hosted')&&hostedC.indexOf(t)<0)hostedC.push(t);
      if(ctry.indexOf(c)<0)ctry.push(c);
    });
    /* Conferences before my tenure (faculty advisers before 2021): parsed from the Member States timeline; virtual meetings are not travel */
    var pcities=[],pctry=[],CMAP={'New York City':'New York City, NY','Atlanta, Georgia':'Atlanta, GA'};
    [].slice.call(document.querySelectorAll('.ms-timeline .ms-item.ms-prev .ms-conf')).forEach(function(e){
      var cl=e.cloneNode(true);[].slice.call(cl.querySelectorAll('em')).forEach(function(x){x.remove();});var t=cl.textContent.replace(/^[^\u00b7]*\u00b7\s*/,'').trim();
      if(!t||/virtual/i.test(t))return;
      t=CMAP[t]||t;
      var parts=t.split(','),last=(parts[parts.length-1]||'').trim(),c=/^([A-Z]{2}|D\.C\.)$/.test(last)?'United States':last;
      if(pcities.indexOf(t)<0)pcities.push(t);
      if(pctry.indexOf(c)<0)pctry.push(c);
    });
    /* Pre-2021 faculty-adviser travel that is not in the Member States timeline */
    ['Quito, Ecuador','Galápagos Islands, Ecuador','Songdo, South Korea','Rome, Italy','Lille, France'].forEach(function(c){if(pcities.indexOf(c)<0)pcities.push(c);});
    ['Ecuador','France','South Korea','Italy'].forEach(function(c){if(pctry.indexOf(c)<0)pctry.push(c);});
    var allCities=cities.slice(),allCtry=ctry.slice();
    pcities.forEach(function(c){if(allCities.indexOf(c)<0)allCities.push(c);});
    pctry.forEach(function(c){if(allCtry.indexOf(c)<0)allCtry.push(c);});
    /* Map: land shapes are cloned from the hidden #world-land group; dots are placed from the lat/lon lookup below */
    var geo={'New York City, NY':[40.71,-74.01],'Valdosta, GA':[30.83,-83.28],'Washington, D.C.':[38.91,-77.04],'Tallahassee, FL':[30.44,-84.28],'Kobe, Japan':[34.69,135.19],'Banff, Canada':[51.18,-115.57],'Gainesville, FL':[29.65,-82.32],'Atlanta, GA':[33.75,-84.39],'Xi\u2019an, China':[34.34,108.94],'Olomouc, Czech Republic':[49.59,17.25],'Erfurt, Germany':[50.98,11.03],'Quito, Ecuador':[-0.18,-78.47],'Galápagos Islands, Ecuador':[-0.74,-90.31],'Songdo, South Korea':[37.39,126.64],'Rome, Italy':[41.90,12.50],'Lille, France':[50.63,3.06]};
    var land=document.getElementById('world-land'),K=4;
    function px(ll){return [(ll[1]+180)*K,(90-ll[0])*K];}
    function nm(c){return c==='United States'?'United States of America':c==='Czech Republic'?'Czechia':c;}
    function mapSvg(vb,label,inset){
      var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox',vb);svg.setAttribute('role','img');svg.setAttribute('aria-label',label);svg.setAttribute('class','tm-svg');
      var g=land.cloneNode(true);g.removeAttribute('id');g.setAttribute('class','tm-land');
      [].slice.call(g.querySelectorAll('path')).forEach(function(p){var n=p.getAttribute('data-n');if(ctry.map(nm).indexOf(n)>-1)p.setAttribute('class','v');else if(pctry.map(nm).indexOf(n)>-1)p.setAttribute('class','pv');});
      svg.appendChild(g);
      var box=vb.split(' ').map(Number),sc=box[2]/(inset?100:1440);
      allCities.forEach(function(c){
        var ll=geo[c];if(!ll)return;var p=px(ll);
        var inInset=p[0]>=356&&p[0]<=456&&p[1]>=180&&p[1]<=256;
        if(inset&&!inInset)return;
        var d=document.createElementNS('http://www.w3.org/2000/svg','g');d.setAttribute('class','tm-pin'+(cities.indexOf(c)<0?' pv':''));
        var ring=document.createElementNS('http://www.w3.org/2000/svg','circle');ring.setAttribute('cx',p[0]);ring.setAttribute('cy',p[1]);ring.setAttribute('r',(inset?2.2:13));ring.setAttribute('class','tm-halo');
        var dot=document.createElementNS('http://www.w3.org/2000/svg','circle');dot.setAttribute('cx',p[0]);dot.setAttribute('cy',p[1]);dot.setAttribute('r',inset?1.1:6);dot.setAttribute('class','tm-dot');
        var tt=document.createElementNS('http://www.w3.org/2000/svg','title');tt.textContent=c;
        d.appendChild(ring);d.appendChild(dot);d.appendChild(tt);svg.appendChild(d);
        if(inset||!inInset){
          var t=document.createElementNS('http://www.w3.org/2000/svg','text');
          t.textContent=c.split(',')[0];t.setAttribute('class','tm-lbl');
          var right=!(c.indexOf('Erfurt')===0||c.indexOf('Xi')===0||c.indexOf('Gal')===0);
          t.setAttribute('x',p[0]+(inset?(c.indexOf('Tallahassee')===0?-3:3):(right?20:-20)));
          t.setAttribute('y',p[1]+(inset?(c.indexOf('New York')===0?3.4:1.2):-16));
          if(inset&&(c.indexOf('Tallahassee')===0))t.setAttribute('text-anchor','end');
          else if(!inset&&!right)t.setAttribute('text-anchor','end');
          if(!inset&&c.indexOf('Lille')===0){t.setAttribute('x',p[0]-20);t.setAttribute('y',p[1]+16);t.setAttribute('text-anchor','end');}
          if(!inset&&(c.indexOf('Quito')===0||c.indexOf('Songdo')===0||c.indexOf('Rome')===0)){t.setAttribute('x',p[0]);t.setAttribute('y',p[1]+44);t.setAttribute('text-anchor','middle');}
          if(inset)t.setAttribute('style','font-size:3.6px');
          svg.appendChild(t);
        }
      });
      if(vc){
        var vp=px([parseFloat(vc.getAttribute('data-lat')),parseFloat(vc.getAttribute('data-lon'))]);
        var vr=document.createElementNS('http://www.w3.org/2000/svg','circle');vr.setAttribute('cx',vp[0]);vr.setAttribute('cy',vp[1]);vr.setAttribute('r',inset?1.1:6);vr.setAttribute('class','tm-vpin');
        var vt=document.createElementNS('http://www.w3.org/2000/svg','title');vt.textContent=vc.getAttribute('data-name')+' (virtual conferences hosted by '+vc.getAttribute('data-host')+')';vr.appendChild(vt);svg.appendChild(vr);
        if(inset){var vl=document.createElementNS('http://www.w3.org/2000/svg','text');vl.textContent=vc.getAttribute('data-name')+' (virtual)';vl.setAttribute('class','tm-lbl tm-vlbl');vl.setAttribute('x',vp[0]-2.6);vl.setAttribute('y',vp[1]-2.2);vl.setAttribute('text-anchor','end');vl.setAttribute('style','font-size:3.6px');svg.appendChild(vl);}
      }
      if(!inset){
        var r=document.createElementNS('http://www.w3.org/2000/svg','rect');r.setAttribute('x',356);r.setAttribute('y',180);r.setAttribute('width',100);r.setAttribute('height',76);r.setAttribute('class','tm-frame');svg.appendChild(r);
      }
      return svg;
    }
    if(land&&allCities.length){
      var wrap=document.createElement('div');wrap.className='tm';
      var a=document.createElement('figure');a.className='tm-world';a.appendChild(mapSvg('0 40 1440 560','World map of conference cities traveled to',false));
      var b2=document.createElement('figure');b2.className='tm-inset';b2.appendChild(mapSvg('356 180 100 76','Map of conference cities in the eastern United States',true));
      var cap=document.createElement('figcaption');cap.textContent='Eastern United States';b2.appendChild(cap);
      wrap.appendChild(a);wrap.appendChild(b2);
      var lg=document.createElement('div');lg.className='tm-legend';lg.innerHTML='<span><i class="k-me"></i>Under my leadership (2021\u2013present)</span><span><i class="k-pv"></i>Previous faculty advisers, before 2021 (incomplete record)</span>'+(vc?'<span><i class="k-vr"></i>Virtual conferences hosted by '+vc.getAttribute('data-host')+' ('+vc.getAttribute('data-per-semester')+' per semester since '+vc.getAttribute('data-since')+')</span>':'');wrap.appendChild(lg);mapNode=wrap;
    }
    /* Illustrations at the bottom of the three travel tiles: passport stamps (one per country), boarding passes from Valdosta, and a live video-call window */
    var stampArt=function(){
      var n=ctry.length||1,cols=['#ff6b73','#7fd1ff','#f2b84b'],rots=[-8,5,-4,6],o='';
      ctry.forEach(function(c,i){
        var x=Math.round(320*(i+.5)/n),y=(c==='Japan')?53:(i%2?56:52),col=cols[i%3],home=(c==='United States'),a=home?'USA':c.toUpperCase(),sub='';
        if(home)sub='HOME';else{cities.forEach(function(t){var p=t.split(',');if(!sub&&(p[p.length-1]||'').trim()===c)sub=p[0].trim().toUpperCase();});}
        o+='<g transform="rotate('+rots[i%4]+' '+x+' '+y+')" fill="none" stroke="'+col+'" opacity=".92"><circle cx="'+x+'" cy="'+y+'" r="31" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="26" stroke-width="1"/><text x="'+x+'" y="'+(y-4)+'" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="'+(a.length>8?6.5:8.5)+'" fill="'+col+'" stroke="none" letter-spacing="1">'+a+'</text><text x="'+x+'" y="'+(y+9)+'" text-anchor="middle" font-family="Inter,sans-serif" font-size="6.5" fill="'+col+'" stroke="none" letter-spacing="1.2">'+sub+'</text></g>';
      });
      return '<svg class="tile-art" viewBox="0 0 320 96" aria-hidden="true">'+o+'</svg>';
    };
    var ticketArt=function(){
      var tk=function(x,y,r,to){return '<g transform="rotate('+r+' '+(x+49)+' '+(y+20)+')"><rect x="'+x+'" y="'+y+'" width="98" height="40" rx="5" fill="#f3f6fb"/><rect x="'+x+'" y="'+y+'" width="22" height="40" rx="5" fill="#e0232e"/><path d="M'+(x+22)+' '+y+'V'+(y+40)+'" stroke="#c7cfdd" stroke-dasharray="2 2"/><text x="'+(x+30)+'" y="'+(y+16)+'" font-family="Inter,sans-serif" font-size="6" fill="#51607f" letter-spacing=".8">FROM &#8594; TO</text><text x="'+(x+30)+'" y="'+(y+32)+'" font-family="Inter,sans-serif" font-weight="700" font-size="10" fill="#0b1f3f">VLD &#8594; '+to+'</text></g>';};
      return '<svg class="tile-art" viewBox="0 0 320 96" aria-hidden="true">'+tk(6,28,-5,'NYC')+tk(111,34,3,'DCA')+tk(216,26,-3,'UKB')+'</svg>';
    };
    var callArt=function(){return "<svg class=\"tile-art\" viewBox=\"0 0 320 96\" aria-hidden=\"true\"><defs><filter id=\"bl\"><feGaussianBlur stdDeviation=\"1.7\"/></filter>\n<filter id=\"bl2\"><feGaussianBlur stdDeviation=\".7\"/></filter>\n<filter id=\"gr\" x=\"0\" y=\"0\" width=\"100%\" height=\"100%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"1.3\" numOctaves=\"2\" seed=\"4\" result=\"n\"/><feColorMatrix in=\"n\" type=\"saturate\" values=\"0\"/></filter>\n<linearGradient id=\"fl\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".2\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#000\" stop-opacity=\".26\"/></linearGradient>\n<radialGradient id=\"vg\" cx=\".5\" cy=\".45\" r=\".75\"><stop offset=\".55\" stop-color=\"#000\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#000\" stop-opacity=\".45\"/></radialGradient>\n</defs><rect x=\"22\" y=\"8\" width=\"276\" height=\"84\" rx=\"8\" fill=\"#0f2750\" stroke=\"#3b6bb3\"/><circle cx=\"36\" cy=\"19\" r=\"3\" fill=\"#ff6b73\"/><circle cx=\"46\" cy=\"19\" r=\"3\" fill=\"#f2b84b\"/><circle cx=\"56\" cy=\"19\" r=\"3\" fill=\"#7fd1ff\"/><rect x=\"236\" y=\"14\" width=\"50\" height=\"11\" rx=\"5.5\" fill=\"#e0232e\"/><text x=\"261\" y=\"22\" text-anchor=\"middle\" font-family=\"Inter,sans-serif\" font-weight=\"700\" font-size=\"7\" fill=\"#fff\" letter-spacing=\"1\">&#9679; LIVE</text><g transform=\"translate(34 34)\"><clipPath id=\"k1\"><rect width=\"58\" height=\"46\" rx=\"5\"/></clipPath><g clip-path=\"url(#k1)\"><defs><linearGradient id=\"w1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5d7aa8\"/><stop offset=\"1\" stop-color=\"#2e4a7a\"/></linearGradient></defs><rect width=\"58\" height=\"46\" fill=\"url(#w1)\"/><g filter=\"url(#bl)\"><rect x=\"39.440000000000005\" y=\"2\" width=\"16.240000000000002\" height=\"23\" fill=\"#fff\" opacity=\".55\"/><rect x=\"2\" y=\"19.32\" width=\"11.600000000000001\" height=\"16.099999999999998\" fill=\"#1a2a44\" opacity=\".45\"/><rect x=\"5.800000000000001\" y=\"4.6000000000000005\" width=\"9.28\" height=\"10.12\" fill=\"#e9c27a\" opacity=\".5\"/></g><g transform=\"translate(0 0) scale(1)\"><path d=\"M3 46C3 33 14 31 22 30.2L29 37L36 30.2C44 31 55 33 55 46Z\" fill=\"#22345c\"/><path d=\"M23.5 30.4L29 41L34.5 30.4L29 36.5Z\" fill=\"#f2f5fb\"/><path d=\"M26.4 31.4L29 36.5L31.6 31.4\" fill=\"#fff\"/><path d=\"M28 36L30 36L30.9 44.5L29 46L27.1 44.5Z\" fill=\"#9b2c3a\"/><path d=\"M22 30.2L29 37L36 30.2\" fill=\"none\" stroke=\"#000\" stroke-opacity=\".3\" stroke-width=\".5\"/><path d=\"M22 30.2L17 46M36 30.2L41 46\" stroke=\"#fff\" stroke-opacity=\".12\" stroke-width=\".5\"/><path d=\"M24.8 23L24.8 31.2Q29 34.6 33.2 31.2L33.2 23Z\" fill=\"#efc29b\"/><path d=\"M24.8 25Q29 31.6 33.2 25L33.2 29Q29 32.4 24.8 29Z\" fill=\"#000\" opacity=\".25\"/><ellipse cx=\"19.2\" cy=\"18.6\" rx=\"1.4\" ry=\"2.5\" fill=\"#d9a57d\"/><ellipse cx=\"38.8\" cy=\"18.6\" rx=\"1.4\" ry=\"2.5\" fill=\"#d9a57d\"/><path d=\"M19.4 15.5C19.4 8.6 23.6 6.8 29 6.8C34.4 6.8 38.6 8.6 38.6 15.5C38.6 21.8 36.2 27.6 29 29.6C21.8 27.6 19.4 21.8 19.4 15.5Z\" fill=\"#efc29b\"/><path d=\"M19.4 15.5C19.4 8.6 23.6 6.8 29 6.8C34.4 6.8 38.6 8.6 38.6 15.5C38.6 21.8 36.2 27.6 29 29.6C21.8 27.6 19.4 21.8 19.4 15.5Z\" fill=\"url(#fl)\"/><ellipse cx=\"23.6\" cy=\"21.6\" rx=\"2.4\" ry=\"1.5\" fill=\"#d8665a\" opacity=\".16\"/><ellipse cx=\"34.4\" cy=\"21.6\" rx=\"2.4\" ry=\"1.5\" fill=\"#d8665a\" opacity=\".16\"/><g fill=\"none\" stroke=\"#3a2519\" stroke-width=\"0.8\" stroke-linecap=\"round\"><path d=\"M22.6 15.3Q25 14.2 27.4 15\"/><path d=\"M30.6 15Q33 14.2 35.4 15.3\"/></g><ellipse cx=\"25.1\" cy=\"17.6\" rx=\"1.65\" ry=\".85\" fill=\"#f6f2ee\"/><circle cx=\"25.1\" cy=\"17.6\" r=\".85\" fill=\"#4a3626\"/><circle cx=\"25.1\" cy=\"17.6\" r=\".4\" fill=\"#0a0a0a\"/><circle cx=\"25.400000000000002\" cy=\"17.3\" r=\".22\" fill=\"#fff\"/><path d=\"M23.35 17.5Q25.1 16.2 26.85 17.5\" fill=\"none\" stroke=\"#2a1a14\" stroke-width=\".45\"/><ellipse cx=\"32.9\" cy=\"17.6\" rx=\"1.65\" ry=\".85\" fill=\"#f6f2ee\"/><circle cx=\"32.9\" cy=\"17.6\" r=\".85\" fill=\"#4a3626\"/><circle cx=\"32.9\" cy=\"17.6\" r=\".4\" fill=\"#0a0a0a\"/><circle cx=\"33.199999999999996\" cy=\"17.3\" r=\".22\" fill=\"#fff\"/><path d=\"M31.15 17.5Q32.9 16.2 34.65 17.5\" fill=\"none\" stroke=\"#2a1a14\" stroke-width=\".45\"/><path d=\"M29 17.4L28.4 21.7Q29 22.3 29.6 21.7\" fill=\"none\" stroke=\"#000\" stroke-opacity=\".28\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M27.3 17.8Q26.9 20.2 27.7 21.8\" fill=\"none\" stroke=\"#000\" stroke-opacity=\".1\" stroke-width=\".9\"/><circle cx=\"28.1\" cy=\"22\" r=\".35\" fill=\"#000\" opacity=\".3\"/><circle cx=\"29.9\" cy=\"22\" r=\".35\" fill=\"#000\" opacity=\".3\"/><path d=\"M26.1 25.3Q27.6 24.5 29 24.9Q30.4 24.5 31.9 25.3Q29 26.1 26.1 25.3Z\" fill=\"#a8524d\"/><path d=\"M26.4 25.4Q29 27.7 31.6 25.4Q29 26.1 26.4 25.4Z\" fill=\"#c26a63\"/><path d=\"M25.6 25Q25.9 25.5 26.3 25.4M32.4 25Q32.1 25.5 31.7 25.4\" stroke=\"#000\" stroke-opacity=\".25\" stroke-width=\".4\" fill=\"none\"/><path d=\"M18.9 17.2C17.9 8 23 5 29 5C35 5 40.2 8 39.1 17.2C38.2 12.6 35.2 10.3 29 10.3C22.8 10.3 19.8 12.6 18.9 17.2Z\" fill=\"#3a2519\"/><path d=\"M22 8.6Q27 6 33 7.4M24 10Q29 8 35.4 9.4\" fill=\"none\" stroke=\"#6b4a33\" stroke-width=\".5\" opacity=\".8\"/><g fill=\"rgba(180,210,255,.08)\" stroke=\"#161b28\" stroke-width=\".75\"><rect x=\"21.4\" y=\"15.6\" width=\"7.2\" height=\"4.8\" rx=\"2\"/><rect x=\"29.4\" y=\"15.6\" width=\"7.2\" height=\"4.8\" rx=\"2\"/><path d=\"M28.6 17.4h.8M21.4 17L19.4 16.4M36.6 17L38.6 16.4\" fill=\"none\"/></g><path d=\"M22.2 16.2L24.6 16.2\" stroke=\"#fff\" stroke-opacity=\".5\" stroke-width=\".5\"/><path d=\"M38.4 10C40 13 39.8 20 37.4 26\" fill=\"none\" stroke=\"#bcd8ff\" stroke-opacity=\".3\" stroke-width=\".7\"/></g><rect width=\"58\" height=\"46\" fill=\"url(#vg)\"/><rect width=\"58\" height=\"46\" filter=\"url(#gr)\" opacity=\".16\" style=\"mix-blend-mode:overlay\"/><rect width=\"58\" height=\"46\" fill=\"#7fa6d9\" opacity=\".05\"/><g transform=\"translate(1.5 37.3) scale(1)\"><rect width=\"20.6\" height=\"6\" rx=\"1.5\" fill=\"#0b1220\" opacity=\".72\"/><g stroke=\"#ff6b73\" stroke-width=\".5\" fill=\"none\"><rect x=\"1.8\" y=\"1.2\" width=\"1.5\" height=\"2.5\" rx=\".75\"/><path d=\"M1.3 4.7L4.2 1.1\"/></g><text x=\"5.3\" y=\"4.2\" font-family=\"Inter,sans-serif\" font-size=\"3.7\" fill=\"#fff\">Sweden</text></g></g><rect width=\"58\" height=\"46\" rx=\"5\" fill=\"none\" stroke=\"#7fd1ff\" stroke-width=\"2\"/></g><g transform=\"translate(100 34)\"><clipPath id=\"k2\"><rect width=\"58\" height=\"46\" rx=\"5\"/></clipPath><g clip-path=\"url(#k2)\"><defs><linearGradient id=\"w2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6a8f86\"/><stop offset=\"1\" stop-color=\"#2f5a58\"/></linearGradient></defs><rect width=\"58\" height=\"46\" fill=\"url(#w2)\"/><g filter=\"url(#bl)\"><rect x=\"39.440000000000005\" y=\"2\" width=\"16.240000000000002\" height=\"23\" fill=\"#fff\" opacity=\".55\"/><rect x=\"2\" y=\"19.32\" width=\"11.600000000000001\" height=\"16.099999999999998\" fill=\"#1a2a44\" opacity=\".45\"/><rect x=\"5.800000000000001\" y=\"4.6000000000000005\" width=\"9.28\" height=\"10.12\" fill=\"#e9c27a\" opacity=\".5\"/></g><g transform=\"translate(0 0) scale(1)\"><circle cx=\"19.5\" cy=\"12\" r=\"5.2\" fill=\"#150f0c\"/><circle cx=\"24\" cy=\"7.5\" r=\"5.2\" fill=\"#150f0c\"/><circle cx=\"30\" cy=\"6.2\" r=\"5.2\" fill=\"#150f0c\"/><circle cx=\"35.5\" cy=\"8\" r=\"5.2\" fill=\"#150f0c\"/><circle cx=\"39\" cy=\"13\" r=\"5.2\" fill=\"#150f0c\"/><circle cx=\"18\" cy=\"18\" r=\"5.2\" fill=\"#150f0c\"/><circle cx=\"40\" cy=\"18.5\" r=\"5.2\" fill=\"#150f0c\"/><circle cx=\"22\" cy=\"10\" r=\"5.2\" fill=\"#150f0c\"/><circle cx=\"34\" cy=\"10\" r=\"5.2\" fill=\"#150f0c\"/><path d=\"M4 46C4 33.5 15 31 23 30.5Q29 36 35 30.5C43 31 54 33.5 54 46Z\" fill=\"#efe6d6\"/><path d=\"M23 30.5Q29 36 35 30.5\" fill=\"none\" stroke=\"#000\" stroke-opacity=\".18\" stroke-width=\".6\"/><circle cx=\"29\" cy=\"36.3\" r=\".7\" fill=\"#e9c27a\"/><path d=\"M24.8 23L24.8 31.2Q29 34.6 33.2 31.2L33.2 23Z\" fill=\"#8a5a3b\"/><path d=\"M24.8 25Q29 31.6 33.2 25L33.2 29Q29 32.4 24.8 29Z\" fill=\"#000\" opacity=\".25\"/><ellipse cx=\"19.2\" cy=\"18.6\" rx=\"1.4\" ry=\"2.5\" fill=\"#6e452b\"/><ellipse cx=\"38.8\" cy=\"18.6\" rx=\"1.4\" ry=\"2.5\" fill=\"#6e452b\"/><path d=\"M19.4 15.5C19.4 8.6 23.6 6.8 29 6.8C34.4 6.8 38.6 8.6 38.6 15.5C38.6 21.8 36.2 27.6 29 29.6C21.8 27.6 19.4 21.8 19.4 15.5Z\" fill=\"#8a5a3b\"/><path d=\"M19.4 15.5C19.4 8.6 23.6 6.8 29 6.8C34.4 6.8 38.6 8.6 38.6 15.5C38.6 21.8 36.2 27.6 29 29.6C21.8 27.6 19.4 21.8 19.4 15.5Z\" fill=\"url(#fl)\"/><ellipse cx=\"23.6\" cy=\"21.6\" rx=\"2.4\" ry=\"1.5\" fill=\"#d8665a\" opacity=\".16\"/><ellipse cx=\"34.4\" cy=\"21.6\" rx=\"2.4\" ry=\"1.5\" fill=\"#d8665a\" opacity=\".16\"/><g fill=\"none\" stroke=\"#150f0c\" stroke-width=\"0.8\" stroke-linecap=\"round\"><path d=\"M22.6 15.3Q25 14.2 27.4 15\"/><path d=\"M30.6 15Q33 14.2 35.4 15.3\"/></g><ellipse cx=\"25.1\" cy=\"17.6\" rx=\"1.65\" ry=\".85\" fill=\"#f6f2ee\"/><circle cx=\"25.1\" cy=\"17.6\" r=\".85\" fill=\"#2a1a12\"/><circle cx=\"25.1\" cy=\"17.6\" r=\".4\" fill=\"#0a0a0a\"/><circle cx=\"25.400000000000002\" cy=\"17.3\" r=\".22\" fill=\"#fff\"/><path d=\"M23.35 17.5Q25.1 16.2 26.85 17.5\" fill=\"none\" stroke=\"#2a1a14\" stroke-width=\".45\"/><ellipse cx=\"32.9\" cy=\"17.6\" rx=\"1.65\" ry=\".85\" fill=\"#f6f2ee\"/><circle cx=\"32.9\" cy=\"17.6\" r=\".85\" fill=\"#2a1a12\"/><circle cx=\"32.9\" cy=\"17.6\" r=\".4\" fill=\"#0a0a0a\"/><circle cx=\"33.199999999999996\" cy=\"17.3\" r=\".22\" fill=\"#fff\"/><path d=\"M31.15 17.5Q32.9 16.2 34.65 17.5\" fill=\"none\" stroke=\"#2a1a14\" stroke-width=\".45\"/><path d=\"M29 17.4L28.4 21.7Q29 22.3 29.6 21.7\" fill=\"none\" stroke=\"#000\" stroke-opacity=\".28\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M27.3 17.8Q26.9 20.2 27.7 21.8\" fill=\"none\" stroke=\"#000\" stroke-opacity=\".1\" stroke-width=\".9\"/><circle cx=\"28.1\" cy=\"22\" r=\".35\" fill=\"#000\" opacity=\".3\"/><circle cx=\"29.9\" cy=\"22\" r=\".35\" fill=\"#000\" opacity=\".3\"/><path d=\"M26.1 25.3Q27.6 24.5 29 24.9Q30.4 24.5 31.9 25.3Q29 26.1 26.1 25.3Z\" fill=\"#a8524d\"/><path d=\"M26.4 25.4Q29 27.7 31.6 25.4Q29 26.1 26.4 25.4Z\" fill=\"#c26a63\"/><path d=\"M25.6 25Q25.9 25.5 26.3 25.4M32.4 25Q32.1 25.5 31.7 25.4\" stroke=\"#000\" stroke-opacity=\".25\" stroke-width=\".4\" fill=\"none\"/><path d=\"M20 14.6C22.6 10 35.4 10 38 14.6C34 12.2 24 12.2 20 14.6Z\" fill=\"#150f0c\"/><g fill=\"none\" stroke=\"#3a2a22\" stroke-width=\".5\" opacity=\".7\"><path d=\"M20 10Q23 6.5 27 6.6M32 6.2Q36 6.5 38 10M17.5 17Q18 13 21 12M40.5 17Q40 13 37.2 12\"/></g><path d=\"M38.4 10C40 13 39.8 20 37.4 26\" fill=\"none\" stroke=\"#bcd8ff\" stroke-opacity=\".3\" stroke-width=\".7\"/></g><rect width=\"58\" height=\"46\" fill=\"url(#vg)\"/><rect width=\"58\" height=\"46\" filter=\"url(#gr)\" opacity=\".16\" style=\"mix-blend-mode:overlay\"/><rect width=\"58\" height=\"46\" fill=\"#7fa6d9\" opacity=\".05\"/><g transform=\"translate(1.5 37.3) scale(1)\"><rect width=\"20.6\" height=\"6\" rx=\"1.5\" fill=\"#0b1220\" opacity=\".72\"/><g stroke=\"#ff6b73\" stroke-width=\".5\" fill=\"none\"><rect x=\"1.8\" y=\"1.2\" width=\"1.5\" height=\"2.5\" rx=\".75\"/><path d=\"M1.3 4.7L4.2 1.1\"/></g><text x=\"5.3\" y=\"4.2\" font-family=\"Inter,sans-serif\" font-size=\"3.7\" fill=\"#fff\">Kuwait</text></g></g><rect width=\"58\" height=\"46\" rx=\"5\" fill=\"none\" stroke=\"#24467d\" stroke-width=\"1\"/></g><g transform=\"translate(166 34)\"><clipPath id=\"k3\"><rect width=\"58\" height=\"46\" rx=\"5\"/></clipPath><g clip-path=\"url(#k3)\"><defs><linearGradient id=\"w3\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#8a7ab0\"/><stop offset=\"1\" stop-color=\"#46407a\"/></linearGradient></defs><rect width=\"58\" height=\"46\" fill=\"url(#w3)\"/><g filter=\"url(#bl)\"><rect x=\"39.440000000000005\" y=\"2\" width=\"16.240000000000002\" height=\"23\" fill=\"#fff\" opacity=\".55\"/><rect x=\"2\" y=\"19.32\" width=\"11.600000000000001\" height=\"16.099999999999998\" fill=\"#1a2a44\" opacity=\".45\"/><rect x=\"5.800000000000001\" y=\"4.6000000000000005\" width=\"9.28\" height=\"10.12\" fill=\"#e9c27a\" opacity=\".5\"/></g><g transform=\"translate(0 0) scale(1)\"><path d=\"M18.6 17C16 7 24 4 29.5 4.4C35 4.8 41.8 8 40.2 18L43.5 38 38 40 38.8 24 19.8 24 20 40 14.5 38Z\" fill=\"#6a3e22\"/><path d=\"M3 46C3 33 14 31 22 30.2L29 38L36 30.2C44 31 55 33 55 46Z\" fill=\"#7b3a49\"/><path d=\"M24 30.4L29 38L34 30.4L31 46H27Z\" fill=\"#e9dfe2\"/><path d=\"M22 30.2L29 38L36 30.2\" fill=\"none\" stroke=\"#000\" stroke-opacity=\".25\" stroke-width=\".5\"/><path d=\"M24.8 23L24.8 31.2Q29 34.6 33.2 31.2L33.2 23Z\" fill=\"#e6b48d\"/><path d=\"M24.8 25Q29 31.6 33.2 25L33.2 29Q29 32.4 24.8 29Z\" fill=\"#000\" opacity=\".25\"/><ellipse cx=\"19.2\" cy=\"18.6\" rx=\"1.4\" ry=\"2.5\" fill=\"#cc956d\"/><ellipse cx=\"38.8\" cy=\"18.6\" rx=\"1.4\" ry=\"2.5\" fill=\"#cc956d\"/><path d=\"M19.4 15.5C19.4 8.6 23.6 6.8 29 6.8C34.4 6.8 38.6 8.6 38.6 15.5C38.6 21.8 36.2 27.6 29 29.6C21.8 27.6 19.4 21.8 19.4 15.5Z\" fill=\"#e6b48d\"/><path d=\"M19.4 15.5C19.4 8.6 23.6 6.8 29 6.8C34.4 6.8 38.6 8.6 38.6 15.5C38.6 21.8 36.2 27.6 29 29.6C21.8 27.6 19.4 21.8 19.4 15.5Z\" fill=\"url(#fl)\"/><ellipse cx=\"23.6\" cy=\"21.6\" rx=\"2.4\" ry=\"1.5\" fill=\"#d8665a\" opacity=\".16\"/><ellipse cx=\"34.4\" cy=\"21.6\" rx=\"2.4\" ry=\"1.5\" fill=\"#d8665a\" opacity=\".16\"/><g fill=\"none\" stroke=\"#6a3e22\" stroke-width=\"0.55\" stroke-linecap=\"round\"><path d=\"M22.6 15.3Q25 14.2 27.4 15\"/><path d=\"M30.6 15Q33 14.2 35.4 15.3\"/></g><ellipse cx=\"25.1\" cy=\"17.6\" rx=\"1.65\" ry=\".85\" fill=\"#f6f2ee\"/><circle cx=\"25.1\" cy=\"17.6\" r=\".85\" fill=\"#3b6a7a\"/><circle cx=\"25.1\" cy=\"17.6\" r=\".4\" fill=\"#0a0a0a\"/><circle cx=\"25.400000000000002\" cy=\"17.3\" r=\".22\" fill=\"#fff\"/><path d=\"M23.35 17.5Q25.1 16.2 26.85 17.5\" fill=\"none\" stroke=\"#2a1a14\" stroke-width=\".45\"/><ellipse cx=\"32.9\" cy=\"17.6\" rx=\"1.65\" ry=\".85\" fill=\"#f6f2ee\"/><circle cx=\"32.9\" cy=\"17.6\" r=\".85\" fill=\"#3b6a7a\"/><circle cx=\"32.9\" cy=\"17.6\" r=\".4\" fill=\"#0a0a0a\"/><circle cx=\"33.199999999999996\" cy=\"17.3\" r=\".22\" fill=\"#fff\"/><path d=\"M31.15 17.5Q32.9 16.2 34.65 17.5\" fill=\"none\" stroke=\"#2a1a14\" stroke-width=\".45\"/><path d=\"M29 17.4L28.4 21.7Q29 22.3 29.6 21.7\" fill=\"none\" stroke=\"#000\" stroke-opacity=\".28\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M27.3 17.8Q26.9 20.2 27.7 21.8\" fill=\"none\" stroke=\"#000\" stroke-opacity=\".1\" stroke-width=\".9\"/><circle cx=\"28.1\" cy=\"22\" r=\".35\" fill=\"#000\" opacity=\".3\"/><circle cx=\"29.9\" cy=\"22\" r=\".35\" fill=\"#000\" opacity=\".3\"/><path d=\"M26.1 25.3Q27.6 24.5 29 24.9Q30.4 24.5 31.9 25.3Q29 26.1 26.1 25.3Z\" fill=\"#a8524d\"/><path d=\"M26.4 25.4Q29 27.7 31.6 25.4Q29 26.1 26.4 25.4Z\" fill=\"#c26a63\"/><path d=\"M25.6 25Q25.9 25.5 26.3 25.4M32.4 25Q32.1 25.5 31.7 25.4\" stroke=\"#000\" stroke-opacity=\".25\" stroke-width=\".4\" fill=\"none\"/><path d=\"M18.9 18C18.4 8 27 4.6 32 6.2C37.6 8 40 12 39.1 18C37.2 12.8 33 10.6 27.4 11.4C23.2 12 20.2 14.2 18.9 18Z\" fill=\"#6a3e22\"/><path d=\"M24 7.5Q29 5.2 35 8M21 12Q25 8.6 30 8.4\" fill=\"none\" stroke=\"#a06a40\" stroke-width=\".5\" opacity=\".8\"/><g fill=\"none\" stroke=\"#12161f\" stroke-linecap=\"round\"><path d=\"M18.4 18.5C18 4.6 40 4.6 39.6 18.5\" stroke-width=\"1.4\"/><rect x=\"16.7\" y=\"16\" width=\"3.2\" height=\"6.4\" rx=\"1.4\" fill=\"#12161f\" stroke=\"none\"/><rect x=\"38.1\" y=\"16\" width=\"3.2\" height=\"6.4\" rx=\"1.4\" fill=\"#12161f\" stroke=\"none\"/><path d=\"M38.8 22.4C38.4 27.6 34.8 27.8 32 27\" stroke-width=\".9\"/></g><circle cx=\"31.6\" cy=\"27\" r=\"1\" fill=\"#12161f\"/><path d=\"M38.4 10C40 13 39.8 20 37.4 26\" fill=\"none\" stroke=\"#bcd8ff\" stroke-opacity=\".3\" stroke-width=\".7\"/></g><rect width=\"58\" height=\"46\" fill=\"url(#vg)\"/><rect width=\"58\" height=\"46\" filter=\"url(#gr)\" opacity=\".16\" style=\"mix-blend-mode:overlay\"/><rect width=\"58\" height=\"46\" fill=\"#7fa6d9\" opacity=\".05\"/><g transform=\"translate(1.5 37.3) scale(1)\"><rect width=\"20.6\" height=\"6\" rx=\"1.5\" fill=\"#0b1220\" opacity=\".72\"/><g stroke=\"#ff6b73\" stroke-width=\".5\" fill=\"none\"><rect x=\"1.8\" y=\"1.2\" width=\"1.5\" height=\"2.5\" rx=\".75\"/><path d=\"M1.3 4.7L4.2 1.1\"/></g><text x=\"5.3\" y=\"4.2\" font-family=\"Inter,sans-serif\" font-size=\"3.7\" fill=\"#fff\">Israel</text></g></g><rect width=\"58\" height=\"46\" rx=\"5\" fill=\"none\" stroke=\"#24467d\" stroke-width=\"1\"/></g><g transform=\"translate(232 34)\"><clipPath id=\"k4\"><rect width=\"58\" height=\"46\" rx=\"5\"/></clipPath><g clip-path=\"url(#k4)\"><defs><linearGradient id=\"w4\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7a8fa8\"/><stop offset=\"1\" stop-color=\"#3d5372\"/></linearGradient></defs><rect width=\"58\" height=\"46\" fill=\"url(#w4)\"/><g filter=\"url(#bl)\"><rect x=\"39.440000000000005\" y=\"2\" width=\"16.240000000000002\" height=\"23\" fill=\"#fff\" opacity=\".55\"/><rect x=\"2\" y=\"19.32\" width=\"11.600000000000001\" height=\"16.099999999999998\" fill=\"#1a2a44\" opacity=\".45\"/><rect x=\"5.800000000000001\" y=\"4.6000000000000005\" width=\"9.28\" height=\"10.12\" fill=\"#e9c27a\" opacity=\".5\"/></g><g transform=\"translate(0 0) scale(1)\"><path d=\"M3 46C3 33.5 14 31 22.5 30.4C26 33 32 33 35.5 30.4C44 31 55 33.5 55 46Z\" fill=\"#2f6a63\"/><path d=\"M22.5 30.4C26 34 32 34 35.5 30.4\" fill=\"none\" stroke=\"#000\" stroke-opacity=\".3\" stroke-width=\"1.1\"/><g stroke=\"#000\" stroke-opacity=\".08\" stroke-width=\".4\"><path d=\"M10 46V36M16 46V34M42 46V34M48 46V36\"/></g><path d=\"M24.8 23L24.8 31.2Q29 34.6 33.2 31.2L33.2 23Z\" fill=\"#c68a5e\"/><path d=\"M24.8 25Q29 31.6 33.2 25L33.2 29Q29 32.4 24.8 29Z\" fill=\"#000\" opacity=\".25\"/><ellipse cx=\"19.2\" cy=\"18.6\" rx=\"1.4\" ry=\"2.5\" fill=\"#a96f47\"/><ellipse cx=\"38.8\" cy=\"18.6\" rx=\"1.4\" ry=\"2.5\" fill=\"#a96f47\"/><path d=\"M19.4 15.5C19.4 8.6 23.6 6.8 29 6.8C34.4 6.8 38.6 8.6 38.6 15.5C38.6 21.8 36.2 27.6 29 29.6C21.8 27.6 19.4 21.8 19.4 15.5Z\" fill=\"#c68a5e\"/><path d=\"M19.4 15.5C19.4 8.6 23.6 6.8 29 6.8C34.4 6.8 38.6 8.6 38.6 15.5C38.6 21.8 36.2 27.6 29 29.6C21.8 27.6 19.4 21.8 19.4 15.5Z\" fill=\"url(#fl)\"/><ellipse cx=\"23.6\" cy=\"21.6\" rx=\"2.4\" ry=\"1.5\" fill=\"#d8665a\" opacity=\".16\"/><ellipse cx=\"34.4\" cy=\"21.6\" rx=\"2.4\" ry=\"1.5\" fill=\"#d8665a\" opacity=\".16\"/><path d=\"M19.6 17C19.4 25 23.5 30.2 29 30.4C34.5 30.2 38.6 25 38.4 17C37 21.6 34.2 23.4 29 23.4C23.8 23.4 21 21.6 19.6 17Z\" fill=\"#1b1410\" opacity=\".88\"/><g fill=\"none\" stroke=\"#1b1410\" stroke-width=\"0.8\" stroke-linecap=\"round\"><path d=\"M22.6 15.3Q25 14.2 27.4 15\"/><path d=\"M30.6 15Q33 14.2 35.4 15.3\"/></g><ellipse cx=\"25.1\" cy=\"17.6\" rx=\"1.65\" ry=\".85\" fill=\"#f6f2ee\"/><circle cx=\"25.1\" cy=\"17.6\" r=\".85\" fill=\"#2b1c13\"/><circle cx=\"25.1\" cy=\"17.6\" r=\".4\" fill=\"#0a0a0a\"/><circle cx=\"25.400000000000002\" cy=\"17.3\" r=\".22\" fill=\"#fff\"/><path d=\"M23.35 17.5Q25.1 16.2 26.85 17.5\" fill=\"none\" stroke=\"#2a1a14\" stroke-width=\".45\"/><ellipse cx=\"32.9\" cy=\"17.6\" rx=\"1.65\" ry=\".85\" fill=\"#f6f2ee\"/><circle cx=\"32.9\" cy=\"17.6\" r=\".85\" fill=\"#2b1c13\"/><circle cx=\"32.9\" cy=\"17.6\" r=\".4\" fill=\"#0a0a0a\"/><circle cx=\"33.199999999999996\" cy=\"17.3\" r=\".22\" fill=\"#fff\"/><path d=\"M31.15 17.5Q32.9 16.2 34.65 17.5\" fill=\"none\" stroke=\"#2a1a14\" stroke-width=\".45\"/><path d=\"M29 17.4L28.4 21.7Q29 22.3 29.6 21.7\" fill=\"none\" stroke=\"#000\" stroke-opacity=\".28\" stroke-width=\".5\" stroke-linecap=\"round\"/><path d=\"M27.3 17.8Q26.9 20.2 27.7 21.8\" fill=\"none\" stroke=\"#000\" stroke-opacity=\".1\" stroke-width=\".9\"/><circle cx=\"28.1\" cy=\"22\" r=\".35\" fill=\"#000\" opacity=\".3\"/><circle cx=\"29.9\" cy=\"22\" r=\".35\" fill=\"#000\" opacity=\".3\"/><path d=\"M26.1 25.3Q27.6 24.5 29 24.9Q30.4 24.5 31.9 25.3Q29 26.1 26.1 25.3Z\" fill=\"#a8524d\"/><path d=\"M26.4 25.4Q29 27.7 31.6 25.4Q29 26.1 26.4 25.4Z\" fill=\"#c26a63\"/><path d=\"M25.6 25Q25.9 25.5 26.3 25.4M32.4 25Q32.1 25.5 31.7 25.4\" stroke=\"#000\" stroke-opacity=\".25\" stroke-width=\".4\" fill=\"none\"/><path d=\"M18.9 17.2C17.9 8 23 5 29 5C35 5 40.2 8 39.1 17.2C38.2 12.6 35.2 10.3 29 10.3C22.8 10.3 19.8 12.6 18.9 17.2Z\" fill=\"#1b1410\"/><path d=\"M22 8.6Q27 6 33 7.4M24 10Q29 8 35.4 9.4\" fill=\"none\" stroke=\"#4a3a2e\" stroke-width=\".5\" opacity=\".8\"/><path d=\"M38.4 10C40 13 39.8 20 37.4 26\" fill=\"none\" stroke=\"#bcd8ff\" stroke-opacity=\".3\" stroke-width=\".7\"/></g><rect width=\"58\" height=\"46\" fill=\"url(#vg)\"/><rect width=\"58\" height=\"46\" filter=\"url(#gr)\" opacity=\".16\" style=\"mix-blend-mode:overlay\"/><rect width=\"58\" height=\"46\" fill=\"#7fa6d9\" opacity=\".05\"/><g transform=\"translate(1.5 37.3) scale(1)\"><rect width=\"22.700000000000003\" height=\"6\" rx=\"1.5\" fill=\"#0b1220\" opacity=\".72\"/><g stroke=\"#ff6b73\" stroke-width=\".5\" fill=\"none\"><rect x=\"1.8\" y=\"1.2\" width=\"1.5\" height=\"2.5\" rx=\".75\"/><path d=\"M1.3 4.7L4.2 1.1\"/></g><text x=\"5.3\" y=\"4.2\" font-family=\"Inter,sans-serif\" font-size=\"3.7\" fill=\"#fff\">Denmark</text></g></g><rect width=\"58\" height=\"46\" rx=\"5\" fill=\"none\" stroke=\"#24467d\" stroke-width=\"1\"/></g></svg>";};
        if(cities.length)th+='<div class="as-sub"><h5>Where We\u2019ve Traveled, Since 2021, Under My Leadership</h5></div><div class="as-grid as-travel"><div class="as-tile has-art"><b>'+ctry.length+'</b><i></i><span>Countries Traveled To</span><em>'+ctry.join(' \u00b7 ')+'</em>'+stampArt()+'</div><div class="as-tile has-art"><b>'+cities.length+'</b><i></i><span>Conference Cities</span><em>'+cities.map(function(c){return c+(hostedC.indexOf(c)>-1?' (hosted)':'');}).join(' \u00b7 ')+'</em>'+ticketArt()+'</div>'+(vc?'<div class="as-tile has-art"><b>'+vc.getAttribute('data-count')+'</b><i></i><span>Virtual Conferences and Simulations</span><em>'+vc.getAttribute('data-per-semester')+' per semester since '+vc.getAttribute('data-since')+' \u00b7 Hosted by '+vc.getAttribute('data-host')+'</em>'+callArt()+'</div>':'')+'</div>';
        if(allCities.length>cities.length)th+='<div class="as-sub" style="margin-top:26px"><h5>Overall Program History (Incomplete List)</h5></div><div class="as-grid as-travel"><div class="as-tile"><b>'+allCtry.length+'</b><i></i><span>Countries Traveled To</span><em>'+allCtry.join(' \u00b7 ')+'</em></div><div class="as-tile"><b>'+allCities.length+'</b><i></i><span>Conference Cities</span><em>'+allCities.map(function(c){return c+(hostedC.indexOf(c)>-1?' (hosted)':'');}).join(' \u00b7 ')+'</em></div></div>';
  }
  box.innerHTML=h;
  var tbox=document.getElementById('travel-summary');
  if(tbox){tbox.innerHTML=th;if(mapNode)tbox.appendChild(mapNode);}
})();

/* Video helpers: the host does not support HTTP range requests, so skipping ahead only works once a video is fully
   downloaded. We load each video into memory first (cached), which makes the scrub bar and skip buttons work everywhere. */
(function(){
  var cache={};
  function load(url){
    if(!cache[url]){
      cache[url]=fetch(url).then(function(r){if(!r.ok)throw new Error('load');return r.blob();}).then(function(b){return URL.createObjectURL(b);}).catch(function(){delete cache[url];return null;});
    }
    return cache[url];
  }
  window.seekableVideo=load;

  /* Inline players on each wargame page: swap to the fully loaded copy the first time play is pressed */
  document.querySelectorAll('.video-wrap video').forEach(function(v){
    var src=v.querySelector('source');if(!src)return;
    var url=src.getAttribute('src'),done=false;
    v.addEventListener('play',function(){
      if(done)return;done=true;
      var t=v.currentTime;v.pause();
      load(url).then(function(blobUrl){
        if(blobUrl){v.src=blobUrl;}
        v.addEventListener('loadedmetadata',function h(){v.removeEventListener('loadedmetadata',h);v.currentTime=t;v.play();});
        v.load();
      });
    });
  });
})();

/* Video pop-up for wargame thumbnails */
(function(){
  var thumbs=document.querySelectorAll('.war-thumb[data-video]');
  if(!thumbs.length)return;
  var m=document.createElement('div');m.className='vm';m.hidden=true;m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML='<button class="vm-close" type="button" aria-label="Close video">\u00d7</button><div class="vm-box"><video controls playsinline></video><div class="vm-loading">Loading video\u2026</div></div><div class="vm-skip"><button type="button" data-skip="-10" aria-label="Back 10 seconds">\u2212 10s</button><button type="button" data-skip="10" aria-label="Forward 10 seconds">+ 10s</button><button type="button" data-skip="30" aria-label="Forward 30 seconds">+ 30s</button></div><div class="vm-title"></div>';
  document.body.appendChild(m);
  var v=m.querySelector('video'),t=m.querySelector('.vm-title'),ld=m.querySelector('.vm-loading'),last=null,token=0;
  function open(btn){
    last=btn;var my=++token;t.textContent=btn.dataset.title||'';
    var c15=/College_Readiness/.test(btn.dataset.video||'');
    [].forEach.call(m.querySelectorAll('.vm-skip button'),function(b,i){
      if(!b.dataset.d)b.dataset.d=b.dataset.skip+'|'+b.textContent+'|'+b.getAttribute('aria-label');
      var d=b.dataset.d.split('|');
      if(c15){var cfg=[['-15','\u2212 15s','Back 15 seconds'],['15','+ 15s','Forward 15 seconds'],null][i];if(cfg){b.hidden=false;b.dataset.skip=cfg[0];b.textContent=cfg[1];b.setAttribute('aria-label',cfg[2]);}else b.hidden=true;}
      else{b.hidden=false;b.dataset.skip=d[0];b.textContent=d[1];b.setAttribute('aria-label',d[2]);}
    });m.hidden=false;document.body.classList.add('lb-open');
    v.removeAttribute('src');ld.hidden=false;m.querySelector('.vm-close').focus();
    window.seekableVideo(btn.dataset.video).then(function(u){
      if(my!==token)return;ld.hidden=true;v.src=u||btn.dataset.video;
      var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});
    });
  }
  function close(){token++;v.pause();v.removeAttribute('src');v.load();m.hidden=true;document.body.classList.remove('lb-open');if(last)last.focus();}
  thumbs.forEach(function(b){b.addEventListener('click',function(){open(b);});});
  m.addEventListener('click',function(e){
    if(e.target===m||e.target.classList.contains('vm-close'))close();
    var sk=e.target.closest&&e.target.closest('[data-skip]');
    if(sk&&v.duration){v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+parseFloat(sk.dataset.skip)));}
  });
  document.addEventListener('keydown',function(e){
    if(m.hidden)return;
    if(e.key==='Escape')close();
    else if(e.key==='ArrowRight'&&v.duration){v.currentTime=Math.min(v.duration,v.currentTime+10);}
    else if(e.key==='ArrowLeft'&&v.duration){v.currentTime=Math.max(0,v.currentTime-10);}
  });
  window.addEventListener('hashchange',function(){if(!m.hidden)close();});
})();

/* News archive: show a note while an archive list is empty */
(function(){document.querySelectorAll('#v-news ol.archive').forEach(function(ol){if(!ol.querySelector('li')){var p=document.createElement('p');p.className='arch-empty';p.textContent='No archived stories yet.';ol.parentNode.insertBefore(p,ol);ol.style.display='none';}});})();

/* Model UN Learning Lab: photos rotate automatically (15 s each) with a progress bar; pause when a thumbnail is clicked (until the viewer clicks elsewhere), when the enlarged viewer is open, or when the tab is hidden */
(function(){
  var box=document.getElementById('lab-rotator');if(!box)return;
  var slides=[].slice.call(box.querySelectorAll('.rot-slide')),dots=[].slice.call(box.querySelectorAll('.rot-thumb')),bar=box.querySelector('.rot-progress span');
  var DUR=10000,cur=0,elapsed=0,last=0,pinned=false,reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(i){cur=(i+slides.length)%slides.length;elapsed=0;if(bar)bar.style.width='0%';slides.forEach(function(s,k){s.classList.toggle('active',k===cur);s.tabIndex=k===cur?0:-1;s.setAttribute('aria-hidden',k===cur?'false':'true');});dots.forEach(function(d,k){d.classList.toggle('on',k===cur);});}
  function tick(t){
    var dt=last?Math.min(t-last,250):0;last=t;
    if(!pinned&&!document.hidden&&box.offsetParent!==null&&!document.body.classList.contains('lb-open')){elapsed+=dt;if(bar)bar.style.width=Math.min(100,elapsed/DUR*100)+'%';if(elapsed>=DUR)go(cur+1);}
    requestAnimationFrame(tick);
  }
  dots.forEach(function(d,k){d.addEventListener('click',function(){pinned=true;go(k);});});
  document.addEventListener('click',function(e){if(pinned&&!e.target.closest('.rot-thumbs'))pinned=false;});
  go(0);
  requestAnimationFrame(tick);
})();

/* Study Programs & Conferences: city cards built from #trip-list (add an <li> there and a card appears; most-visited first) */
(function(){
  var tl=document.getElementById('trip-list');if(!tl)return;
  var vc=document.getElementById('virtual-conf'),rows=[];
  [].slice.call(tl.querySelectorAll('li')).forEach(function(li,i){
    var m=li.querySelector('.mono'),n=parseInt(m?m.textContent:'',10)||1,t=li.textContent.replace(m?m.textContent:'','').trim();if(!t)return;
    var parts=t.split(','),last=(parts[parts.length-1]||'').trim(),us=/^([A-Z]{2}|D\.C\.)$/.test(last);
    var city=us&&last==='D.C.'?t:parts.slice(0,-1).join(',').trim()||t;
    rows.push({hosted:li.classList.contains('hosted'),n:n,city:us&&last!=='D.C.'?parts.slice(0,-1).join(',').trim():(last==='D.C.'?parts.slice(0,-1).join(',').trim()+', D.C.':parts[0].trim()),region:us?(last==='D.C.'?'District of Columbia':last):last,country:us?'United States':last,us:us,i:i});
  });
  if(!rows.length)return;

  /* Original, generic city illustrations (400x150 scenes). Windows/stars are placed with a seeded random so they never change. */
  var _s=1;function rnd(){_s=(_s*16807)%2147483647;return (_s-1)/2147483646;}function rs(n){_s=n;}
  function F(n){return Math.round(n*10)/10;}
  function sky(id,a,b,c){return '<defs><linearGradient id="tcg-'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset=".62" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient></defs><rect width="400" height="150" fill="url(#tcg-'+id+')"/>';}
  function glow(id,cx,cy,r,c1,c2){return '<defs><radialGradient id="tcr-'+id+'"><stop offset="0" stop-color="'+c1+'" stop-opacity="1"/><stop offset=".35" stop-color="'+c1+'" stop-opacity=".55"/><stop offset="1" stop-color="'+c1+'" stop-opacity="0"/></radialGradient></defs><circle cx="'+cx+'" cy="'+cy+'" r="'+(r*3)+'" fill="url(#tcr-'+id+')"/><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+c2+'"/>';}
  function stars(n,ymax,sd){rs(sd);var o='';for(var i=0;i<n;i++){o+='<circle cx="'+F(rnd()*400)+'" cy="'+F(rnd()*ymax)+'" r="'+F(.5+rnd()*.7)+'" fill="#fff" opacity="'+F(.35+rnd()*.5)+'"/>';}return o;}
  function wins(x,y,w,h,step,p,col){var o='';for(var yy=y+4;yy<y+h-3;yy+=step){for(var xx=x+3;xx<x+w-3;xx+=step){if(rnd()<p)o+='<rect x="'+F(xx)+'" y="'+F(yy)+'" width="1.7" height="2.4"/>';}}return '<g fill="'+(col||'#ffd98a')+'" opacity=".9">'+o+'</g>';}
  function cloud(x,y,s,op,col){return '<g fill="'+(col||'#c8d6f2')+'" opacity="'+op+'"><ellipse cx="'+x+'" cy="'+y+'" rx="'+22*s+'" ry="'+5*s+'"/><ellipse cx="'+(x+14*s)+'" cy="'+(y-3*s)+'" rx="'+14*s+'" ry="'+5*s+'"/><ellipse cx="'+(x-12*s)+'" cy="'+(y-2*s)+'" rx="'+12*s+'" ry="'+4*s+'"/></g>';}
  function hazeRow(c,op,y0,sd,minH,maxH){rs(sd);var o='',x=-6;while(x<410){var w=12+rnd()*22,h=minH+rnd()*(maxH-minH);o+='<rect x="'+F(x)+'" y="'+F(y0-h)+'" width="'+F(w)+'" height="'+F(h)+'"/>';x+=w+1+rnd()*3;}return '<g fill="'+c+'" opacity="'+op+'">'+o+'</g>';}
  function pine(x,y,s,c){return '<g fill="'+c+'"><polygon points="'+F(x-9*s)+','+y+' '+x+','+F(y-26*s)+' '+F(x+9*s)+','+y+'"/><polygon points="'+F(x-7*s)+','+F(y-14*s)+' '+x+','+F(y-38*s)+' '+F(x+7*s)+','+F(y-14*s)+'"/><polygon points="'+F(x-5*s)+','+F(y-28*s)+' '+x+','+F(y-48*s)+' '+F(x+5*s)+','+F(y-28*s)+'"/><rect x="'+F(x-1.2*s)+'" y="'+y+'" width="'+F(2.4*s)+'" height="'+F(5*s)+'"/></g>';}
  function water(y,c1,c2,id){return '<defs><linearGradient id="tcw-'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient></defs><rect x="0" y="'+y+'" width="400" height="'+(150-y)+'" fill="url(#tcw-'+id+')"/>';}
  function ripples(y,sd,n,col){rs(sd);var o='';for(var i=0;i<n;i++){var x=rnd()*380,yy=y+3+rnd()*(146-y-3),w=8+rnd()*26;o+='<path d="M'+F(x)+' '+F(yy)+' h'+F(w)+'"/>';}return '<g stroke="'+col+'" stroke-width="1" stroke-linecap="round" opacity=".5" fill="none">'+o+'</g>';}
  var SC={};
  /* New York City */
  SC['new york']=function(){rs(3);return sky('ny','#0b1d48','#2a4f93','#e59aa0')+stars(26,60,5)+glow('ny',336,40,10,'#ffd6c9','#fff0e8')+cloud(96,36,1,.35)+cloud(250,52,.8,.3)+
    hazeRow('#7a9bd0',.5,132,11,26,60)+
    '<g fill="#4a72b2"><rect x="14" y="78" width="26" height="54"/><rect x="46" y="64" width="22" height="68"/><rect x="74" y="86" width="30" height="46"/><rect x="296" y="72" width="28" height="60"/><rect x="330" y="88" width="24" height="44"/><rect x="360" y="68" width="26" height="64"/></g>'+wins(14,78,26,54,5,.35)+wins(46,64,22,68,5,.35)+wins(296,72,28,60,5,.35)+wins(360,68,26,64,5,.35)+
    '<g fill="#1f4180"><rect x="140" y="76" width="60" height="56"/><rect x="148" y="58" width="44" height="18"/><rect x="156" y="42" width="28" height="16"/><rect x="164" y="30" width="12" height="12"/><rect x="169" y="8" width="2" height="22"/></g><g fill="#18346a"><rect x="140" y="76" width="8" height="56"/><rect x="148" y="58" width="6" height="18"/></g>'+wins(140,76,60,56,5,.6)+wins(148,58,44,18,5,.6)+wins(156,42,28,16,4.5,.6)+
    '<circle cx="170" cy="9" r="1.5" fill="#ff4b55"/>'+
    '<polygon points="232,132 232,60 250,8 268,60 268,132" fill="#1b3a74"/><polygon points="250,8 268,60 268,132 250,132" fill="#132c5c"/><rect x="249" y="-2" width="2" height="12" fill="#1b3a74"/><g stroke="#5c85c4" stroke-width=".6" opacity=".6"><path d="M240 40 L260 40 M236 80 L264 80 M234 104 L266 104"/></g>'+wins(236,64,28,68,5,.3)+
    '<g fill="#1f4180"><rect x="286" y="68" width="40" height="64"/><path d="M286 68 Q306 36 326 68 Z"/><path d="M296 50 Q306 30 316 50 Z" fill="#26498d"/><rect x="305" y="14" width="2" height="22"/></g><g stroke="#7aa3e0" stroke-width=".8" fill="none" opacity=".7"><path d="M290 68 Q306 42 322 68 M296 62 Q306 46 316 62"/></g>'+wins(286,68,40,64,5,.55)+
    '<g fill="#142d60"><rect x="96" y="92" width="38" height="40"/><rect x="206" y="96" width="26" height="36"/><rect x="336" y="92" width="38" height="40"/></g>'+wins(96,92,38,40,5,.45)+wins(206,96,26,36,5,.45)+wins(336,92,38,40,5,.45)+
    '<g stroke="#0b1f3f" stroke-width="1.2" fill="#0b1f3f"><rect x="106" y="80" width="12" height="12" rx="1"/><polygon points="104,80 112,72 120,80"/><path d="M108 92 v-12 M116 92 v-12" /></g>'+
    '<g fill="#0e2350"><rect x="18" y="108" width="40" height="24"/><rect x="62" y="114" width="30" height="18"/><rect x="262" y="112" width="20" height="20"/><rect x="316" y="116" width="60" height="16"/></g>'+wins(18,108,40,24,5,.5)+wins(62,114,30,18,5,.5)+
    water(132,'#12306a','#081634','ny')+'<g stroke-linecap="round" opacity=".55"><path d="M150 138 h40 M236 138 h28 M286 140 h38 M100 140 h30 M20 144 h40" stroke="#ffd98a" stroke-width="1.4"/><path d="M60 142 h40 M200 144 h40 M330 144 h40" stroke="#6f95d6" stroke-width="1"/></g>';};
  /* Washington, D.C. */
  SC['washington']=function(){rs(7);return sky('dc','#0a1a44','#2a4d90','#d9a0b0')+stars(22,56,9)+glow('dc',64,36,9,'#ffe1d0','#fff3ea')+cloud(240,32,1,.3)+cloud(130,52,.7,.28)+
    hazeRow('#7a9bd0',.4,128,21,8,18)+
    '<g fill="#7f9fd2"><rect x="244" y="108" width="136" height="22"/><rect x="232" y="116" width="162" height="14"/></g>'+
    '<g fill="#a9c1e6"><rect x="290" y="92" width="48" height="16"/><polygon points="286,92 314,78 342,92"/><rect x="294" y="74" width="40" height="18"/></g><g stroke="#6f8fc4" stroke-width=".9" opacity=".8"><path d="M254 108v22 M262 108v22 M270 108v22 M278 108v22 M342 108v22 M350 108v22 M358 108v22 M366 108v22 M296 92v16 M303 92v16 M310 92v16 M317 92v16 M324 92v16 M331 92v16 M298 74v18 M306 74v18 M314 74v18 M322 74v18 M330 74v18"/></g>'+
    '<path d="M292 74 Q314 28 336 74 Z" fill="#bdd0ee"/><g stroke="#7f9fd2" stroke-width=".9" fill="none" opacity=".9"><path d="M304 74 Q310 38 314 30 M314 74 L314 30 M324 74 Q318 38 314 30"/></g><rect x="310" y="22" width="8" height="12" fill="#a9c1e6"/><rect x="313" y="14" width="2" height="9" fill="#a9c1e6"/><circle cx="314" cy="12" r="1.6" fill="#a9c1e6"/>'+
    '<polygon points="186,132 191,34 196,18 201,34 206,132" fill="#c4d6f0"/><polygon points="191,34 196,18 201,34" fill="#e5eefb"/><polygon points="196,18 201,34 206,132 196,132" fill="#97b3de"/><circle cx="196" cy="18" r="1.6" fill="#ff4b55"/><g stroke="#97b3de" stroke-width=".5" opacity=".8"><path d="M190 52 h12 M189 74 h14 M188 96 h16 M187 116 h18"/></g>'+
    '<rect x="0" y="130" width="400" height="20" fill="#0e2a5c"/><g opacity=".4"><polygon points="186,130 206,130 202,148 190,148" fill="#c4d6f0"/></g><g opacity=".3" fill="#a9c1e6"><rect x="244" y="132" width="136" height="6"/></g>'+ripples(130,3,12,'#7aa3e0')+
    '<g fill="#10264f"><rect x="0" y="122" width="400" height="8"/></g>'+
    '<g><rect x="42" y="106" width="3" height="24" fill="#0b1f3f"/><circle cx="43" cy="100" r="13" fill="#f4b0c8"/><circle cx="34" cy="106" r="9" fill="#ef9bb8"/><circle cx="54" cy="106" r="10" fill="#f8c4d6"/><circle cx="46" cy="94" r="8" fill="#fbd3e0"/><rect x="78" y="112" width="3" height="18" fill="#0b1f3f"/><circle cx="79" cy="107" r="10" fill="#ef9bb8"/><circle cx="72" cy="112" r="7" fill="#f4b0c8"/><circle cx="88" cy="112" r="7" fill="#f8c4d6"/><rect x="372" y="108" width="3" height="22" fill="#0b1f3f"/><circle cx="373" cy="102" r="12" fill="#f4b0c8"/><circle cx="364" cy="108" r="8" fill="#ef9bb8"/><circle cx="382" cy="108" r="8" fill="#f8c4d6"/></g>';};
  /* Tallahassee */
  SC['tallahassee']=function(){rs(11);return sky('tl','#0d1f4a','#3a5a98','#f0a888')+stars(14,40,4)+glow('tl',330,92,12,'#ffd9a8','#fff0cf')+cloud(110,30,1.1,.35)+cloud(260,44,.8,.3)+
    '<path d="M0 118 Q60 100 130 112 T260 108 T400 114 L400 150 L0 150Z" fill="#183a6f"/>'+
    '<g fill="#274b86"><rect x="258" y="26" width="38" height="96"/><rect x="264" y="16" width="26" height="10"/><rect x="270" y="8" width="14" height="8"/><rect x="236" y="96" width="82" height="26"/></g><g fill="#1b3a74"><rect x="258" y="26" width="8" height="96"/></g>'+wins(262,30,30,92,4.5,.5)+wins(240,100,76,20,5,.5)+
    '<rect x="150" y="90" width="84" height="32" fill="#c9d6ef"/><g fill="#e7eefb"><rect x="150" y="84" width="84" height="6"/><polygon points="164,84 192,68 220,84"/></g><path d="M178 70 Q192 50 206 70Z" fill="#dce6f6"/><rect x="190" y="42" width="4" height="9" fill="#dce6f6"/><rect x="191" y="36" width="2" height="7" fill="#dce6f6"/>'+
    '<g>'+(function(){var o='';for(var i=0;i<6;i++){var x=156+i*13;o+='<rect x="'+x+'" y="98" width="10" height="5" fill="'+(i%2?'#ffffff':'#e0232e')+'"/><rect x="'+(x+2)+'" y="103" width="6" height="14" fill="#2b4c86"/>';}return o;})()+'</g>'+
    '<g stroke="#9db6dd" stroke-width="1" opacity=".8"><path d="M156 84v6 M200 84v6 M212 84v6"/></g>'+
    '<path d="M62 124 L66 92 Q58 82 50 78 M66 96 Q80 84 98 84 M64 104 Q52 98 40 98" stroke="#0b1f3f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M60 124 Q64 100 70 96 L76 124Z" fill="#0b1f3f"/>'+
    '<g fill="#15305f"><ellipse cx="62" cy="62" rx="50" ry="24"/><ellipse cx="92" cy="74" rx="36" ry="20"/><ellipse cx="32" cy="76" rx="30" ry="18"/><ellipse cx="66" cy="84" rx="40" ry="14"/></g><g fill="#1c3b72" opacity=".9"><ellipse cx="54" cy="56" rx="26" ry="10"/><ellipse cx="86" cy="68" rx="18" ry="8"/></g><g stroke="#33568f" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".9"><path d="M26 88 q-1 12 1 22 M36 90 q-1 14 1 28 M46 92 q-1 12 1 24 M56 94 q-2 14 0 26 M68 94 q-1 12 1 24 M80 92 q-1 14 1 26 M92 90 q-1 12 1 22 M104 86 q-1 12 0 20 M116 82 q-1 10 0 16"/></g>'+
    '<g><circle cx="140" cy="122" r="5" fill="#f08aa6"/><circle cx="148" cy="124" r="4" fill="#ff9db9"/><circle cx="328" cy="124" r="5" fill="#f08aa6"/><circle cx="336" cy="126" r="4" fill="#ff9db9"/><circle cx="352" cy="124" r="5" fill="#f08aa6"/></g>'+
    '<path d="M0 132 Q70 122 150 130 T300 128 T400 132 L400 150 L0 150Z" fill="#0a1b3c"/>';};
  /* Kobe */
  SC['kobe']=function(){rs(13);return sky('kb','#13234f','#6a5c93','#f5a37a')+stars(12,40,6)+glow('kb',62,66,13,'#ffd0a0','#ffeccc')+cloud(220,36,1.1,.4,'#f6cfc0')+cloud(330,58,.8,.35,'#f6cfc0')+
    '<polygon points="0,104 50,64 100,90 160,56 230,92 300,58 360,84 400,70 400,112 0,112" fill="#4c4f86"/><polygon points="0,112 70,78 130,98 200,70 270,100 340,74 400,98 400,116 0,116" fill="#2f3b73"/>'+
    '<g fill="#ffd98a" opacity=".85">'+(function(){var o='';for(var i=0;i<46;i++){var x=rnd()*400,y=94+rnd()*18;o+='<circle cx="'+F(x)+'" cy="'+F(y)+'" r=".7"/>';}return o;})()+'</g>'+
    water(112,'#3b4a86','#0b1738','kb')+
    '<g opacity=".55"><polygon points="176,114 224,114 220,148 180,148" fill="#e0232e" opacity=".5"/></g>'+ripples(112,5,16,'#f5a37a')+
    '<polygon points="176,112 189,56 186,44 214,44 211,56 224,112 215,112 205,62 195,62 185,112" fill="#e0232e"/><g stroke="#ffffff" stroke-width=".9" opacity=".9"><path d="M180 104 L205 66 M220 104 L195 66 M184 90 L206 64 M216 90 L194 64 M188 78 L202 66 M212 78 L198 66"/></g><rect x="181" y="35" width="38" height="9" rx="2" fill="#f4eef0"/><rect x="187" y="28" width="26" height="7" rx="1.5" fill="#e0232e"/><rect x="199" y="8" width="2" height="21" fill="#f4eef0"/><circle cx="200" cy="8" r="1.4" fill="#ffd0d4"/><g fill="#ffd98a"><rect x="185" y="38" width="3" height="2"/><rect x="192" y="38" width="3" height="2"/><rect x="199" y="38" width="3" height="2"/><rect x="206" y="38" width="3" height="2"/><rect x="212" y="38" width="3" height="2"/></g>'+
    '<g><g fill="#0d1a3f"><polygon points="290,114 304,114 306,106 288,106"/><polygon points="321,114 335,114 333,106 319,106"/></g><circle cx="304" cy="82" r="24" fill="none" stroke="#f8e7e0" stroke-width="1.4"/><circle cx="304" cy="82" r="3" fill="#f8e7e0"/><g stroke="#f8e7e0" stroke-width=".8">'+(function(){var o='';for(var i=0;i<8;i++){var a=i*Math.PI/4;o+='<path d="M304 82 L'+F(304+Math.cos(a)*24)+' '+F(82+Math.sin(a)*24)+'"/>';}return o;})()+'</g><g fill="#ffb3b7">'+(function(){var o='';for(var i=0;i<8;i++){var a=i*Math.PI/4;o+='<circle cx="'+F(304+Math.cos(a)*24)+'" cy="'+F(82+Math.sin(a)*24)+'" r="2.4"/>';}return o;})()+'</g><path d="M300 106 L304 82 L308 106" stroke="#f8e7e0" stroke-width="1.2" fill="none"/></g>'+
    '<g fill="#101f47"><polygon points="40,118 104,118 110,108 34,108"/><rect x="48" y="98" width="52" height="10"/><rect x="56" y="90" width="38" height="8"/><rect x="66" y="82" width="10" height="8"/></g><g fill="#ffd98a" opacity=".9">'+(function(){var o='';for(var x=50;x<98;x+=6){o+='<rect x="'+x+'" y="101" width="2.4" height="2.4"/>';}for(var x=58;x<92;x+=6){o+='<rect x="'+x+'" y="93" width="2.4" height="2.4"/>';}return o;})()+'</g><rect x="68" y="76" width="6" height="6" fill="#e0232e"/>'+
    '<g fill="#0a1b3c"><rect x="0" y="126" width="400" height="24"/></g><g fill="#ffd98a" opacity=".9">'+(function(){var o='';for(var x=6;x<400;x+=16){o+='<circle cx="'+x+'" cy="126" r="1.4"/>';}return o;})()+'</g><g stroke="#ffd98a" stroke-width="1" opacity=".35" stroke-linecap="round"><path d="M6 132v6 M22 132v6 M38 132v6 M54 132v6 M70 132v6 M86 132v6"/></g>';};
  /* Banff */
  SC['banff']=function(){rs(17);return sky('bf','#071334','#10386a','#2c7384')+stars(46,84,8)+
    '<defs><linearGradient id="tca-bf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4dffb0" stop-opacity="0"/><stop offset=".5" stop-color="#4dffb0" stop-opacity=".55"/><stop offset="1" stop-color="#7a8cff" stop-opacity="0"/></linearGradient></defs><path d="M-10 40 C60 10 130 60 200 30 S340 10 410 36 L410 56 C340 30 280 62 200 50 S60 34 -10 62Z" fill="url(#tca-bf)"/><path d="M40 20 C110 4 180 36 250 18 S360 6 410 22 L410 30 C350 14 290 38 220 28 S100 12 40 32Z" fill="url(#tca-bf)" opacity=".6"/>'+
    glow('bf',74,34,6,'#e8f1ff','#ffffff')+
    '<polygon points="0,96 40,54 78,80 120,44 170,84 216,58 268,92 320,46 366,80 400,60 400,112 0,112" fill="#3a6aa3"/>'+
    '<polygon points="30,112 100,52 138,76 190,30 232,70 262,50 320,100 380,56 400,70 400,112" fill="#264f86"/><polygon points="190,30 232,70 214,112 196,112 200,70" fill="#1a3a6c"/><polygon points="100,52 138,76 120,112 106,112 112,74" fill="#1a3a6c"/>'+
    '<g fill="#eaf2ff"><polygon points="190,30 176,52 184,48 190,58 198,48 206,54 202,46 210,52"/><polygon points="100,52 90,68 97,64 103,72 110,64 116,68"/><polygon points="320,100 330,82 338,90 346,80 356,96" opacity="0"/></g>'+
    '<polygon points="250,112 300,64 340,86 372,60 400,84 400,112" fill="#1e4377"/>'+
    water(110,'#1d5a78','#09203f','bf')+
    '<g opacity=".28"><polygon points="190,112 232,112 218,142 204,142" fill="#eaf2ff"/><polygon points="100,112 138,112 124,134 112,134" fill="#eaf2ff"/></g>'+'<circle cx="74" cy="116" r="4" fill="#fff" opacity=".35"/>'+ripples(110,2,16,'#7fc4d8')+
    '<path d="M0 110 Q40 100 90 108 T200 110 T400 108 L400 126 L0 126Z" fill="#0c2551"/>'+
    '<g><rect x="268" y="92" width="62" height="20" fill="#122a58"/><polygon points="268,92 299,80 330,92" fill="#0d2250"/><rect x="262" y="78" width="12" height="34" fill="#122a58"/><polygon points="260,78 268,62 276,78" fill="#0d2250"/><rect x="324" y="82" width="12" height="30" fill="#122a58"/><polygon points="322,82 330,68 338,82" fill="#0d2250"/><rect x="293" y="66" width="12" height="14" fill="#122a58"/><polygon points="291,66 299,54 307,66" fill="#0d2250"/></g>'+wins(262,78,12,34,6,.9)+wins(268,94,62,18,5,.8)+wins(324,82,12,30,6,.9)+
    '<g>'+pine(22,134,1.1,'#08183a')+pine(46,138,1.4,'#071634')+pine(72,136,.9,'#08183a')+pine(104,138,1.2,'#071634')+pine(240,138,1,'#08183a')+pine(352,136,1.3,'#071634')+pine(378,138,1.6,'#06132e')+pine(398,134,1,'#08183a')+'</g>'+
    '<rect x="0" y="144" width="400" height="6" fill="#06132e"/>';};
  /* Gainesville */
  SC['gainesville']=function(){rs(19);return sky('gv','#0e1f4b','#3d5a98','#f2a98a')+stars(12,40,2)+glow('gv',350,100,12,'#ffd9a8','#fff0cf')+cloud(90,30,1.1,.35)+cloud(240,46,.8,.3)+
    '<path d="M0 120 Q80 104 160 116 T400 112 L400 150 L0 150Z" fill="#1a3a70"/>'+
    '<g><rect x="324" y="52" width="26" height="76" fill="#2c4f8e"/><rect x="319" y="44" width="36" height="10" fill="#365a9b"/><polygon points="316,44 337,20 358,44" fill="#1c3a74"/><rect x="336" y="8" width="2" height="14" fill="#2c4f8e"/><circle cx="337" cy="7" r="1.6" fill="#ff4b55"/><g fill="#ffd98a" opacity=".9"><path d="M329 62 h4 v8 q-2 -3 -4 0z M341 62 h4 v8 q-2 -3 -4 0z M329 80 h4 v8 q-2 -3 -4 0z M341 80 h4 v8 q-2 -3 -4 0z M329 98 h4 v8 q-2 -3 -4 0z M341 98 h4 v8 q-2 -3 -4 0z"/></g><g fill="#12295a"><rect x="323" y="46" width="4" height="8"/><rect x="331" y="46" width="4" height="8"/><rect x="339" y="46" width="4" height="8"/><rect x="347" y="46" width="4" height="8"/></g></g>'+
    '<g fill="#142e5e"><rect x="262" y="96" width="50" height="32"/><rect x="368" y="100" width="32" height="28"/></g>'+wins(262,96,50,32,6,.4)+
    '<path d="M184 100 Q172 92 152 90 M190 98 Q214 90 238 90 M186 88 Q196 76 208 72" stroke="#0a1b3c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M170 130 Q180 108 186 92 L194 92 Q200 110 206 130Z" fill="#0a1b3c"/>'+
    '<g fill="#16346a"><ellipse cx="186" cy="58" rx="62" ry="24"/><ellipse cx="124" cy="72" rx="46" ry="22"/><ellipse cx="250" cy="70" rx="46" ry="22"/><ellipse cx="82" cy="86" rx="34" ry="16"/><ellipse cx="290" cy="84" rx="32" ry="15"/><ellipse cx="186" cy="82" rx="70" ry="14"/></g><g fill="#1f4180" opacity=".9"><ellipse cx="174" cy="50" rx="34" ry="10"/><ellipse cx="116" cy="64" rx="24" ry="8"/><ellipse cx="248" cy="62" rx="24" ry="8"/></g>'+
    '<g stroke="#3a5e98" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".95">'+(function(){var o='';for(var x=70;x<310;x+=10){var y=78+Math.abs(x-186)*.06,l=12+rnd()*22;o+='<path d="M'+x+' '+F(y)+' q-1 '+F(l/2)+' 1 '+F(l)+'"/>';}return o;})()+'</g>'+
    '<path d="M0 130 Q60 122 130 128 T260 126 T400 130 L400 150 L0 150Z" fill="#0a1b3c"/>'+
    '<g opacity=".5"><ellipse cx="150" cy="128" rx="90" ry="6" fill="#c8d6f2" opacity=".25"/></g>'+
    '<ellipse cx="140" cy="140" rx="70" ry="8" fill="#16376f"/><g fill="#0a1b3c"><path d="M112 138 q10 -7 22 -6 q10 -4 18 0 q8 -2 14 3 q-8 3 -16 2 q-10 3 -22 1 q-8 2 -16 0z"/><path d="M164 138 q10 0 20 -2 l-4 3 q-8 2 -16 1z"/></g><g fill="#ffd98a"><circle cx="126" cy="132" r=".9"/><circle cx="131" cy="132" r=".9"/></g>'+'<g stroke="#4a76b4" stroke-width=".8" opacity=".6"><path d="M100 144 h20 M160 143 h24"/></g>'+
    '<g stroke="#0a1b3c" stroke-width="1.4"><path d="M232 146 v-16 M238 146 v-12 M246 146 v-18"/></g><g fill="#3a2a2a"><rect x="231" y="126" width="2.4" height="6"/><rect x="237" y="130" width="2.4" height="5"/><rect x="245" y="124" width="2.4" height="6"/></g>'+
    '<g fill="#ffd98a" opacity=".85">'+(function(){var o='';for(var i=0;i<14;i++){o+='<circle cx="'+F(40+rnd()*300)+'" cy="'+F(96+rnd()*40)+'" r=".9"/>';}return o;})()+'</g>';};
  /* Atlanta */
  SC['atlanta']=function(){rs(23);return sky('at','#0d1c48','#3f5994','#f3a089')+stars(14,44,12)+
    '<defs><radialGradient id="tcp-at" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffd2a6"/><stop offset=".6" stop-color="#ff9a8b"/><stop offset="1" stop-color="#ff6f87"/></radialGradient></defs><circle cx="336" cy="46" r="34" fill="#ff9a8b" opacity=".16"/><circle cx="336" cy="46" r="20" fill="url(#tcp-at)"/><path d="M336 28 q8 -6 14 -2 q-6 8 -14 2z" fill="#4a9a6a" opacity=".9"/>'+cloud(92,34,1.1,.35)+cloud(230,48,.8,.3)+
    hazeRow('#7a9bd0',.45,126,29,20,56)+
    '<g fill="#4a72b2"><rect x="14" y="80" width="28" height="48"/><rect x="48" y="66" width="22" height="62"/><rect x="368" y="86" width="26" height="42"/><rect x="336" y="96" width="26" height="32"/></g>'+wins(14,80,28,48,5,.35)+wins(48,66,22,62,5,.35)+wins(368,86,26,42,5,.35)+
    '<polygon points="138,128 138,42 160,6 182,42 182,128" fill="#1d3d78"/><polygon points="160,6 182,42 182,128 160,128" fill="#14306a"/><rect x="159" y="-4" width="2" height="12" fill="#1d3d78"/><g stroke="#ffd98a" stroke-width="1.2" opacity=".9" fill="none"><path d="M138 42 L160 6 L182 42"/></g><g stroke="#5c85c4" stroke-width=".6" opacity=".7"><path d="M138 58 h44 M138 74 h44 M138 90 h44 M138 106 h44"/></g>'+wins(142,46,36,78,5,.55)+
    '<g><rect x="206" y="48" width="34" height="80" rx="3" fill="#1f4180"/><ellipse cx="223" cy="48" rx="17" ry="5" fill="#2b529a"/><path d="M215 48 Q223 36 231 48Z" fill="#26498d"/><g stroke="#5c85c4" stroke-width=".8" opacity=".8"><path d="M206 62h34 M206 78h34 M206 94h34 M206 110h34"/></g></g>'+wins(209,52,28,74,5,.6)+
    '<g fill="#1a3868"><rect x="254" y="62" width="36" height="66"/><rect x="262" y="52" width="20" height="10"/><rect x="268" y="42" width="8" height="10"/></g>'+wins(254,62,36,66,5,.5)+wins(262,52,20,10,4.5,.5)+
    '<g fill="#142d60"><rect x="96" y="82" width="34" height="46"/><rect x="298" y="78" width="30" height="50"/></g>'+wins(96,82,34,46,5,.5)+wins(298,78,30,50,5,.5)+
    '<path d="M0 128 L400 128 L400 150 L0 150Z" fill="#0a1b3c"/><path d="M-10 146 Q120 124 260 136 T410 128" stroke="#0e2550" stroke-width="10" fill="none"/><path d="M-10 146 Q120 124 260 136 T410 128" stroke="#ff5b66" stroke-width="1.4" fill="none" opacity=".9" stroke-dasharray="14 8" transform="translate(0,-2)"/><path d="M-10 146 Q120 124 260 136 T410 128" stroke="#fff3d2" stroke-width="1.4" fill="none" opacity=".9" stroke-dasharray="10 12" transform="translate(0,2)"/>'+
    pine(24,132,.9,'#071634')+pine(60,134,1.1,'#06132e')+pine(380,134,1.2,'#071634');};
  var GENSC=function(){rs(29);return sky('gn','#0d1c48','#3f5994','#f3a089')+stars(14,44,14)+glow('gn',336,40,11,'#ffd6c9','#fff0e8')+hazeRow('#7a9bd0',.5,128,3,24,60)+'<g fill="#1f4180"><rect x="110" y="62" width="40" height="66"/><rect x="160" y="82" width="34" height="46"/><rect x="204" y="48" width="38" height="80"/><rect x="252" y="76" width="34" height="52"/></g>'+wins(110,62,40,66,5,.55)+wins(160,82,34,46,5,.55)+wins(204,48,38,80,5,.55)+wins(252,76,34,52,5,.55)+'<rect x="0" y="128" width="400" height="22" fill="#0a1b3c"/>';};
  function art(city){var k=Object.keys(SC).filter(function(x){return city.toLowerCase().indexOf(x)===0;})[0];return '<span class="tc-art" aria-hidden="true"><svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice" focusable="false">'+(k?SC[k]():GENSC())+'</svg></span>';}
  rows.sort(function(a,b){return b.n-a.n||a.i-b.i;});
  var total=rows.reduce(function(s,r){return s+(r.hosted?0:r.n);},0),hostedN=rows.reduce(function(s,r){return s+(r.hosted?r.n:0);},0),ctry=[];rows.forEach(function(r){if(ctry.indexOf(r.country)<0)ctry.push(r.country);});
  var max=rows[0].n,wrap=document.createElement('div');wrap.className='trip-wrap';
  var stat=document.createElement('p');stat.className='trip-stat';
  stat.innerHTML='<b>'+total+'</b> trips <i>&middot;</i> <b>'+rows.length+'</b> cities <i>&middot;</i> '+(hostedN?'<b>'+hostedN+'</b> hosted <i>&middot;</i> ':'')+(vc?'<b>'+vc.getAttribute('data-count')+'</b> virtual conferences and simulations <i>&middot;</i> ':'')+'<b>'+ctry.length+'</b> '+(ctry.length===1?'country':'countries')+'<span class="trip-era mono"><i></i>Under my leadership, 2021\u2013present</span>';
  var vs=document.getElementById('vsim');if(vs)wrap.appendChild(vs);
  wrap.appendChild(stat);
  var names=document.createElement('p');names.className='trip-names';
  var nm=rows.map(function(r){return r.city;}),ti=nm.findIndex(function(c){return /^tallahassee/i.test(c);}),bi=nm.findIndex(function(c){return /^banff/i.test(c);});
  if(ti>-1&&bi>-1){var tn=nm.splice(ti,1)[0];bi=nm.findIndex(function(c){return /^banff/i.test(c);});nm.splice(bi+1,0,tn);}
  nm.forEach(function(c){var s=document.createElement('span');s.textContent=c;names.appendChild(s);});
  wrap.appendChild(names);
  var grid=document.createElement('ul');grid.className='trip-cards';
  rows.forEach(function(r){
    var li=document.createElement('li');li.className='trip-card'+(r.us?'':' intl');
    var SN={AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming'};var place=r.us?(SN[r.region]?SN[r.region]+', United States':'United States'):r.country;
    li.innerHTML=art(r.city)+'<span class="tc-n">'+r.n+'</span><span class="tc-u">'+(r.hosted?'hosted':(r.n===1?'trip':'trips'))+'</span><h4></h4><p class="tc-p"></p><span class="tc-tag mono">'+(r.hosted?'Hosted PASMUN':(r.us?'Domestic':'International'))+'</span><span class="tc-bar"><i style="width:'+Math.round(r.n/max*100)+'%"></i></span>';
    li.querySelector('h4').textContent=r.city;li.querySelector('.tc-p').textContent=place;
    grid.appendChild(li);
  });
  wrap.appendChild(grid);
  tl.parentNode.insertBefore(wrap,tl);tl.style.display='none';
})();

/* Member States Represented: stats and world map are built from the .ms-card entries, so adding a country to the timeline updates both automatically. */
(function(){
  var tl=document.querySelector('.ms-timeline'),land=document.getElementById('world-land');
  if(!tl)return;
  var items=[].slice.call(tl.querySelectorAll('.ms-item')),cards=[].slice.call(tl.querySelectorAll('.ms-card>span')),names=[];
  cards.forEach(function(s){var n=s.textContent.trim();if(names.indexOf(n)<0)names.push(n);});
  var eras={};
  var yrs={};
  function tally(list){var c=0,n=[];list.forEach(function(it){var y=(it.getAttribute('data-start')||'').slice(0,4);[].slice.call(it.querySelectorAll('.ms-card>span')).forEach(function(s){c++;var x=s.textContent.trim();if(n.indexOf(x)<0)n.push(x);if(y){var l=yrs[x]=yrs[x]||[];if(l.indexOf(y)<0)l.push(y);}});});return {d:c,n:n};}
  var mine=items.filter(function(i){return !i.classList.contains('ms-prev');}),prev=items.filter(function(i){return i.classList.contains('ms-prev');});
  var tm=tally(mine),tp=tally(prev);
  tm.n.forEach(function(n){(eras[n]=eras[n]||{}).m=1;});tp.n.forEach(function(n){(eras[n]=eras[n]||{}).p=1;});
  function setStats(sel,a,b,c){var st=document.querySelector(sel);if(!st)return;var bs=st.querySelectorAll('b');if(bs.length===3){bs[0].textContent=a;bs[1].textContent=b;bs[2].textContent=c;}}
  setStats('.ms-stats[data-scope="me"]',mine.length,tm.d,tm.n.length);
  setStats('.ms-stats[data-scope="all"]',items.length,cards.length,names.length);
  if(!land)return;
  var ALIAS={'Russian Federation':'Russia','United States':'United States of America','Czech Republic':'Czechia','Democratic Republic of the Congo':'Dem. Rep. Congo','DR Congo':'Dem. Rep. Congo','Republic of the Congo':'Congo','Dominican Republic':'Dominican Rep.','Central African Republic':'Central African Rep.','Equatorial Guinea':'Eq. Guinea','South Sudan':'S. Sudan','Bosnia and Herzegovina':'Bosnia and Herz.','North Macedonia':'Macedonia','Eswatini':'eSwatini','Ivory Coast':'Côte d’Ivoire',"Cote d'Ivoire":'Côte d\'Ivoire','Palestine, State of':'Palestine','State of Palestine':'Palestine','Solomon Islands':'Solomon Is.','Trinidad & Tobago':'Trinidad and Tobago','Timor Leste':'Timor-Leste','Korea, Republic of':'South Korea','Republic of Korea':'South Korea','Syrian Arab Republic':'Syria','Viet Nam':'Vietnam','Lao PDR':'Laos','Turkiye':'Turkey','Türkiye':'Turkey','Moldova, Republic of':'Moldova','Great Britain':'United Kingdom'};
  var want={},disp={};names.forEach(function(n){want[ALIAS[n]||n]=1;disp[ALIAS[n]||n]=n;});
  var NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');
  svg.setAttribute('viewBox','0 12 1440 568');svg.setAttribute('role','img');svg.setAttribute('class','tm-svg');
  svg.setAttribute('aria-label','World map highlighting the '+names.length+' Member States our delegations have represented');
  var g=land.cloneNode(true);g.removeAttribute('id');g.setAttribute('class','tm-land');
  function ek(n){var e=eras[n]||{};return e.m&&e.p?'both':e.p?'prev':'me';}
  function ec(n){return {both:'e-b',prev:'e-p',me:'e-m'}[ek(n)];}
  var marks=[];
  [].slice.call(g.querySelectorAll('path')).forEach(function(p){
    var n=p.getAttribute('data-n');if(!want[n])return;
    p.setAttribute('class','v ms-v '+ec(disp[n]||n));p.setAttribute('data-name',disp[n]||n);p.setAttribute('data-era',ek(disp[n]||n));delete want[n];
    var nums=(p.getAttribute('d').match(/-?\d+\.?\d*/g)||[]).map(Number),xs=[],ys=[];
    nums.forEach(function(v,i){(i%2?ys:xs).push(v);});
    var x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys);
    if(Math.max(x1-x0,y1-y0)<30)marks.push({n:n,x:(x0+x1)/2,y:(y0+y1)/2});
  });
  /* Microstates that are too small to exist in the land data get a marker from their coordinates (lat, lon). */
  var COORDS={'Monaco':[43.74,7.42],'Liechtenstein':[47.14,9.55],'San Marino':[43.94,12.46],'Andorra':[42.55,1.6],'Malta':[35.9,14.45],'Vatican City':[41.9,12.45],'Singapore':[1.35,103.82],'Maldives':[3.2,73.2],'Bahrain':[26.07,50.55],'Barbados':[13.19,-59.54],'Mauritius':[-20.2,57.5],'Seychelles':[-4.68,55.49],'Luxembourg':[49.82,6.13],'Saint Lucia':[13.9,-60.97],'Antigua and Barbuda':[17.06,-61.8],'Grenada':[12.12,-61.68],'Comoros':[-11.65,43.35],'Cape Verde':[16,-24],'Cabo Verde':[16,-24],'Samoa':[-13.76,-172.1],'Tonga':[-21.18,-175.2],'Micronesia':[7.4,150.5],'Palau':[7.5,134.6],'Kiribati':[1.87,-157.4],'Tuvalu':[-8.5,179.2],'Nauru':[-0.52,166.93],'Marshall Islands':[7.1,171.2],'Sao Tome and Principe':[0.2,6.6],'Saint Kitts and Nevis':[17.3,-62.7],'Dominica':[15.4,-61.35],'Saint Vincent and the Grenadines':[13.25,-61.2]};
  Object.keys(want).forEach(function(n){
    var c=COORDS[n];if(!c)return;
    marks.push({n:n,x:(c[1]+180)*4,y:(90-c[0])*4});
  });
  var defs=document.createElementNS(NS,'defs');defs.innerHTML='<pattern id="ms-both" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="12" fill="#e0232e"/><rect x="6" width="6" height="12" fill="#9b1c36"/></pattern>';svg.appendChild(defs);
  svg.appendChild(g);
  marks.forEach(function(m){
    var d=document.createElementNS(NS,'g');d.setAttribute('class','ms-pin '+ec(disp[m.n]||m.n));d.setAttribute('data-name',disp[m.n]||m.n);d.setAttribute('data-era',ek(disp[m.n]||m.n));
    var a=document.createElementNS(NS,'circle');a.setAttribute('cx',m.x);a.setAttribute('cy',m.y);a.setAttribute('r',12);a.setAttribute('class','tm-halo');
    var b=document.createElementNS(NS,'circle');b.setAttribute('cx',m.x);b.setAttribute('cy',m.y);b.setAttribute('r',4);b.setAttribute('class','tm-dot');
    d.appendChild(a);d.appendChild(b);svg.appendChild(d);
  });
  var fig=document.createElement('figure');fig.className='ms-map';
  /* Zoom controls (bottom-right): + and - change the SVG viewBox; drag to pan when zoomed in */
  var zw=document.createElement('div');zw.className='ms-zoomwrap';zw.appendChild(svg);fig.appendChild(zw);
  (function(){
    var W=1440,Y0=12,H=568,Z=1,MAXZ=8,cx=W/2,cy=Y0+H/2;
    var zc=document.createElement('div');zc.className='ms-zoom';zc.setAttribute('role','group');zc.setAttribute('aria-label','Map zoom');
    var bp=document.createElement('button'),bm=document.createElement('button');
    bp.type=bm.type='button';bp.className=bm.className='ms-zbtn';
    bp.textContent='+';bp.setAttribute('aria-label','Zoom in');bm.textContent='\u2212';bm.setAttribute('aria-label','Zoom out');
    zc.appendChild(bp);zc.appendChild(bm);fig.appendChild(zc);
    function apply(){
      var w=W/Z,h=H/Z,x=Math.min(Math.max(cx-w/2,0),W-w),y=Math.min(Math.max(cy-h/2,Y0),Y0+H-h);
      cx=x+w/2;cy=y+h/2;svg.setAttribute('viewBox',x+' '+y+' '+w+' '+h);
      svg.style.setProperty('--sw',(1/Math.pow(Z,.9)).toFixed(3));svg.style.setProperty('--pk',(1/Math.pow(Z,.85)).toFixed(3));
      bp.disabled=Z>=MAXZ-0.001;bm.disabled=Z<=1.001;svg.style.cursor=Z>1?'grab':'';
    }
    function zoom(f){Z=Math.min(MAXZ,Math.max(1,Z*f));apply();}
    bp.addEventListener('click',function(e){e.stopPropagation();zoom(1.6);});
    bm.addEventListener('click',function(e){e.stopPropagation();zoom(1/1.6);});
    /* Mouse wheel / trackpad scroll over the map zooms toward the pointer; at the zoom limits the page scrolls normally */
    zw.addEventListener('wheel',function(e){
      var dy=e.deltaMode===1?e.deltaY*16:e.deltaY;if(!dy)return;
      var nz=Math.min(MAXZ,Math.max(1,Z*Math.exp(-Math.max(-120,Math.min(120,dy))*0.0022)));
      if(Math.abs(nz-Z)<0.0005)return;
      e.preventDefault();
      var r=svg.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height;
      var w=W/Z,h=H/Z,x=cx-w/2,y=cy-h/2,ux=x+fx*w,uy=y+fy*h;
      Z=nz;var w2=W/Z,h2=H/Z;cx=ux-fx*w2+w2/2;cy=uy-fy*h2+h2/2;apply();
    },{passive:false});
    var drag=null;
    svg.addEventListener('pointerdown',function(e){if(Z<=1||e.button>0)return;drag={x:e.clientX,y:e.clientY,cx:cx,cy:cy};try{svg.setPointerCapture(e.pointerId);}catch(_){}svg.style.cursor='grabbing';});
    svg.addEventListener('pointermove',function(e){if(!drag)return;var k=(W/Z)/svg.getBoundingClientRect().width;cx=drag.cx-(e.clientX-drag.x)*k;cy=drag.cy-(e.clientY-drag.y)*k;apply();});
    function end(){if(drag){drag=null;apply();}}
    svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
    apply();
  })();
  var cap=document.createElement('figcaption');cap.className='mono';cap.textContent='Highlighted: Member States represented by our delegations';fig.appendChild(cap);
  var lg=document.createElement('div');lg.className='ms-legend';
  lg.innerHTML='<span><i class="lg-me"></i>Under my leadership (since fall 2021)</span><span><i class="lg-prev"></i>Before fall 2021</span><span><i class="lg-both"></i>Both eras</span>';fig.appendChild(lg);
  var tip=document.createElement('div');tip.className='ms-tip';tip.setAttribute('role','status');fig.appendChild(tip);
  function show(e){
    var t=e.target.closest&&e.target.closest('[data-name]');
    if(!t){tip.style.opacity=0;return;}
    var r=fig.getBoundingClientRect();
    tip.innerHTML='';var nm=t.getAttribute('data-name');tip.appendChild(document.createTextNode(nm));var sm=document.createElement('small');sm.textContent=(yrs[nm]||[]).slice().sort().join(', ');tip.appendChild(sm);
    tip.style.left=(e.clientX-r.left)+'px';tip.style.top=(e.clientY-r.top)+'px';tip.style.opacity=1;
  }
  fig.addEventListener('mousemove',show);fig.addEventListener('click',show);
  fig.addEventListener('mouseleave',function(){tip.style.opacity=0;});
  var zq=fig.querySelector('.ms-zoom');if(zq)fig.appendChild(zq);
  tl.parentNode.insertBefore(fig,tl);
})();


/* Funding tracker: totals are calculated from the dollar amounts in the lists below and from Program Management, so editing a list updates the tracker. */
(function(){
  var box=document.getElementById('fund-tracker');if(!box)return;
  function pmUl(){var tb=document.getElementById('mun-budget-table'),ul=document.createElement('ul');if(!tb)return null;[].slice.call(tb.querySelectorAll('tbody tr')).forEach(function(tr){var li=document.createElement('li'),sp=document.createElement('span');sp.className='mono';sp.textContent=tr.getAttribute('data-y');li.appendChild(sp);li.appendChild(document.createTextNode(' $'+(parseFloat(tr.getAttribute('data-state'))||0).toFixed(2)+((parseFloat(tr.getAttribute('data-lab'))||0)?' plus $'+parseFloat(tr.getAttribute('data-lab')).toFixed(2):'')+((parseFloat(tr.getAttribute('data-priv'))||0)?' plus $'+parseFloat(tr.getAttribute('data-priv')).toFixed(2):'')));ul.appendChild(li);});return ul;}
  function listAfter(re){if(re.source==='^Program Management$')return pmUl();var hs=[].slice.call(document.querySelectorAll('h4.vt-title,h3.sp'));for(var i=0;i<hs.length;i++){if(re.test(hs[i].textContent)){var n=hs[i].nextElementSibling;while(n&&n.tagName!=='UL')n=n.nextElementSibling;return n;}}return null;}
  function sum(ul,opt){var t=0,approx=false,c=0;if(!ul)return {t:0,c:0,approx:false};[].slice.call(ul.querySelectorAll('li')).forEach(function(li){
    var lab=li.querySelector('.mono'),tx=li.textContent;
    if(lab&&/^total$/i.test(lab.textContent.trim()))return;
    if(/declined/i.test(tx))return;
    var m=tx.match(/\$[\d,]+(?:\.\d+)?/g);if(!m)return;c++;
    if(/approx/i.test(tx))approx=true;
    m.forEach(function(x){t+=parseFloat(x.replace(/[$,]/g,''));});});
    return {t:t,c:c,approx:approx};}
  function fmt(n){var w=Math.round(n)===n;return '$'+n.toLocaleString('en-US',{minimumFractionDigits:w?0:2,maximumFractionDigits:2});}
  var ext=sum(listAfter(/^External grants/i)),ins=sum(listAfter(/^Institutional grants/i)),
      aw1=sum(listAfter(/^External awards/i)),aw2=sum(listAfter(/^Institutional awards/i)),
      pm=sum(listAfter(/^Program Management$/i));
  var aw={t:aw1.t+aw2.t,c:aw1.c+aw2.c};
  var grand=ext.t+ins.t+aw.t+pm.t;
  var tiles=[
    ['External grants and fellowships',(ext.approx?'\u2248 ':'')+fmt(ext.t),ext.c+' awarded'],
    ['Institutional grants and fellowships',fmt(ins.t),ins.c+' awarded'],
    ['Cash awards',fmt(aw.t),aw.c+' with a cash prize'],
    ['Model UN program management',fmt(pm.t),'State and private funds managed<br>2021\u2013present'],
    ['Total',(ext.approx?'\u2248 ':'')+fmt(grand),'']
  ];
  box.innerHTML=tiles.map(function(t,i){return '<div class="ft-tile'+(i===tiles.length-1?' ft-total':'')+'"><span class="ft-l mono">'+t[0]+'</span><b>'+t[1]+'</b><small>'+t[2]+'</small></div>';}).join('')+
    '<p class="ft-note mono">Calculated automatically from the lists below and from Model UN program management. Excludes the declined 2018 grant; includes approximate amounts for the 2024 MIT Summer Wargaming Institute and the 2015 APSA Africa Workshop.</p>';
})();

/* Funding by year chart: built from the same lists as the tracker above, so it updates when a list changes. */
(function(){
  var box=document.getElementById('fund-tracker');if(!box)return;
  function pmUl(){var tb=document.getElementById('mun-budget-table'),ul=document.createElement('ul');if(!tb)return null;[].slice.call(tb.querySelectorAll('tbody tr')).forEach(function(tr){var li=document.createElement('li'),sp=document.createElement('span');sp.className='mono';sp.textContent=tr.getAttribute('data-y');li.appendChild(sp);li.appendChild(document.createTextNode(' $'+(parseFloat(tr.getAttribute('data-state'))||0).toFixed(2)+((parseFloat(tr.getAttribute('data-lab'))||0)?' plus $'+parseFloat(tr.getAttribute('data-lab')).toFixed(2):'')+((parseFloat(tr.getAttribute('data-priv'))||0)?' plus $'+parseFloat(tr.getAttribute('data-priv')).toFixed(2):'')));ul.appendChild(li);});return ul;}
  function listAfter(re){if(re.source==='^Program Management$')return pmUl();var hs=[].slice.call(document.querySelectorAll('h4.vt-title,h3.sp'));for(var i=0;i<hs.length;i++){if(re.test(hs[i].textContent)){var n=hs[i].nextElementSibling;while(n&&n.tagName!=='UL')n=n.nextElementSibling;return n;}}return null;}
  function byYear(ul){var o={};if(!ul)return o;[].slice.call(ul.querySelectorAll('li')).forEach(function(li){
    var lab=li.querySelector('.mono'),tx=li.textContent;if(!lab)return;
    if(/^total$/i.test(lab.textContent.trim())||/declined/i.test(tx))return;
    var ym=lab.textContent.match(/\d{4}/);if(!ym)return;
    var m=tx.match(/\$[\d,]+(?:\.\d+)?/g);if(!m)return;
    m.forEach(function(x){o[ym[0]]=(o[ym[0]]||0)+parseFloat(x.replace(/[$,]/g,''));});});return o;}
  var cats=[
    {n:'External grants and fellowships',c:'#ff6b73',d:byYear(listAfter(/^External grants/i))},
    {n:'Institutional grants and fellowships',c:'#b3203a',d:byYear(listAfter(/^Institutional grants/i))},
    {n:'Cash awards',c:'#f2c14e',d:(function(){var a=byYear(listAfter(/^External awards/i)),b=byYear(listAfter(/^Institutional awards/i)),o={};[a,b].forEach(function(m){for(var k in m)o[k]=(o[k]||0)+m[k];});return o;})()},
    {n:'Model UN program management',c:'#4a76b4',d:byYear(listAfter(/^Program Management$/i))}];
  var all=[];cats.forEach(function(c){for(var k in c.d)all.push(+k);});
  if(!all.length)return;
  var y0=Math.min.apply(0,all),y1=Math.max.apply(0,all),years=[];for(var y=y0;y<=y1;y++)years.push(y);
  var totals=years.map(function(y){return cats.reduce(function(s,c){return s+(c.d[y]||0);},0);});
  var mx=Math.max.apply(0,totals),step=[5000,10000,20000,25000,50000].filter(function(s){return mx/s<=6;})[0]||50000,top=Math.ceil(mx/step)*step;
  var W=1000,H=380,L=64,R=14,T=16,B=44,pw=W-L-R,ph=H-T-B,bw=pw/years.length;
  function fm(n){return '$'+n.toLocaleString('en-US',{maximumFractionDigits:2});}
  var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Stacked bar chart of funding by year, '+y0+' to '+y1+'" class="fc-svg">';
  for(var v=0;v<=top;v+=step){var yy=T+ph-v/top*ph;s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" class="fc-grid"/><text x="'+(L-10)+'" y="'+(yy+4)+'" text-anchor="end" class="fc-t">$'+(v/1000)+'k</text>';}
  years.forEach(function(y,i){
    var x=L+i*bw+bw*.18,w=bw*.64,acc=0,g='<g class="fc-bar" data-y="'+y+'">';
    cats.forEach(function(c){var val=c.d[y]||0;if(!val)return;var h=val/top*ph;acc+=h;g+='<rect x="'+x+'" y="'+(T+ph-acc)+'" width="'+w+'" height="'+h+'" fill="'+c.c+'"/>';});
    g+='<rect x="'+(L+i*bw)+'" y="'+T+'" width="'+bw+'" height="'+ph+'" fill="transparent"/></g>';
    s+=g+'<text x="'+(L+i*bw+bw/2)+'" y="'+(H-B+20)+'" text-anchor="middle" class="fc-t">'+y+'</text>';});
  s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+(T+ph)+'" y2="'+(T+ph)+'" class="fc-axis"/></svg>';
  var fig=document.createElement('figure');fig.className='fund-chart';
  fig.innerHTML='<div class="fc-h mono">Funding by year</div><div class="fc-legend">'+cats.map(function(c){return '<span><i style="background:'+c.c+'"></i>'+c.n+'</span>';}).join('')+'</div><div class="fc-wrap">'+s+'<div class="ms-tip fc-tip" role="status"></div></div><figcaption class="mono">Multi-year items are plotted in the year they began. Excludes the declined 2018 grant.</figcaption>';
  var note=box.querySelector('.ft-note');box.insertBefore(fig,note);
  var tip=fig.querySelector('.fc-tip'),wrap=fig.querySelector('.fc-wrap');
  function show(e){var b=e.target.closest&&e.target.closest('.fc-bar');if(!b){tip.style.opacity=0;return;}
    var y=+b.getAttribute('data-y'),h='<b>'+y+'</b>',t=0;
    cats.forEach(function(c){var v=c.d[y]||0;if(v){t+=v;h+='<span><i style="background:'+c.c+'"></i>'+c.n+': '+fm(v)+'</span>';}});
    h+='<span class="fc-tt">Total: '+fm(t)+'</span>';tip.innerHTML=h;
    var r=wrap.getBoundingClientRect();tip.style.left=(e.clientX-r.left)+'px';tip.style.top=(e.clientY-r.top)+'px';tip.style.opacity=1;}
  wrap.addEventListener('mousemove',show);wrap.addEventListener('click',show);wrap.addEventListener('mouseleave',function(){tip.style.opacity=0;});
})();

/* Model UN funding by fiscal year chart: built from the Program Management table (data-* attributes on each row), so it updates when a row changes. */
(function(){
  var host=document.getElementById('mun-budget-chart'),tb=document.getElementById('mun-budget-table');if(!host||!tb)return;
  var rows=[].slice.call(tb.querySelectorAll('tbody tr')).map(function(tr){return {y:tr.getAttribute('data-y'),b:parseFloat(tr.getAttribute('data-state'))||0,a:19105,g:Math.round(((parseFloat(tr.getAttribute('data-state'))||0)-19105)*100)/100,r:parseFloat(tr.getAttribute('data-lab'))||0,p:parseFloat(tr.getAttribute('data-priv'))||0};});
  if(!rows.length)return;
  rows.reverse();
  var cats=[{n:'Initial University Allocation',c:'#4a76b4',k:'a'},{n:'Competitive Internal Grants & Funding',c:'#a58bd9',k:'g'},{n:'Private Foundation Funds Spent',c:'#5fb89a',k:'p'},{n:'Model UN Learning Lab Renovation (end-of-year funds)',c:'#f2c14e',k:'r'}];
  var totals=rows.map(function(r){return r.a+r.g+r.r+r.p;}),mx=Math.max.apply(0,totals),
      step=[5000,10000,20000,25000,50000].filter(function(s){return mx/s<=6;})[0]||50000,top=Math.ceil(mx/step)*step;
  var W=1000,H=392,L=64,R=14,T=34,B=44,pw=W-L-R,ph=H-T-B,bw=pw/rows.length;
  function fm(n){return '$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
  var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Stacked bar chart of Model UN program funding by academic year, '+rows[0].y+' to '+rows[rows.length-1].y+'" class="fc-svg">';
  for(var v=0;v<=top;v+=step){var yy=T+ph-v/top*ph;s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" class="fc-grid"/><text x="'+(L-10)+'" y="'+(yy+4)+'" text-anchor="end" class="fc-t">$'+(v/1000)+'k</text>';}
  rows.forEach(function(r,i){
    var x=L+i*bw+bw*.18,w=bw*.64,acc=0,g='<g class="fc-bar" data-i="'+i+'">';
    cats.forEach(function(c){var val=r[c.k];if(!val)return;var hh=val/top*ph;acc+=hh;g+='<rect x="'+x+'" y="'+(T+ph-acc)+'" width="'+w+'" height="'+Math.max(hh-2,0)+'" fill="'+c.c+'"/>';});
    g+='<rect x="'+(L+i*bw)+'" y="'+T+'" width="'+bw+'" height="'+ph+'" fill="transparent"/></g>';
    s+=g+'<text x="'+(L+i*bw+bw/2)+'" y="'+(T+ph-(r.a+r.g+r.r+r.p)/top*ph-9)+'" text-anchor="middle" class="fc-tot">'+fm(r.a+r.g+r.r+r.p)+'</text><text x="'+(L+i*bw+bw/2)+'" y="'+(T+ph+26)+'" text-anchor="middle" class="fc-yr">'+r.y+'</text>';});
  s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+(T+ph)+'" y2="'+(T+ph)+'" class="fc-axis"/></svg>';
  var fig=document.createElement('figure');fig.className='fund-chart';fig.style.marginBottom='28px';
  fig.innerHTML='<div class="fc-h mono">Model UN program funding by year</div><div class="fc-legend">'+cats.map(function(c){return '<span><i style="background:'+c.c+'"></i>'+c.n+'</span>';}).join('')+'</div><div class="fc-wrap">'+s+'<div class="ms-tip fc-tip" role="status"></div></div><figcaption class="mono">Funds managed as Program Coordinator, by academic year. Private foundation funds exclude management of reserve funds.</figcaption>';
  var tA=0,tG=0,tL=0,tP=0;rows.forEach(function(r){tA+=r.a;tG+=r.g;tL+=r.r;tP+=r.p;});
  var tl=document.createElement('div');tl.className='pm-tiles';
  tl.innerHTML='<div class="ft-tile"><span class="ft-l mono">Total funds managed</span><b>'+fm(tA+tG+tL+tP)+'</b><small>All sources, 2021\u2013present</small></div>'+
    '<div class="ft-tile"><span class="ft-l mono">Initial University Allocation</span><b>'+fm(tA)+'</b><small>'+fm(19105)+' per year</small></div>'+
    '<div class="ft-tile"><span class="ft-l mono">Competitive Internal Grants &amp; Funding</span><b>'+fm(tG)+'</b><small>Proposals submitted for grants and supplemental funds each year, and competitively awarded</small></div>'+
    '<div class="ft-tile"><span class="ft-l mono">Private Foundation Funds Spent</span><b>'+fm(tP)+'</b><small>Includes student fees; excludes management of reserve funds</small></div>'+
    '<div class="ft-tile"><span class="ft-l mono">Learning Lab Renovation</span><b>'+fm(tL)+'</b><small>End-of-year funds,<br>Phases 1 and 2</small></div>';
  host.appendChild(tl);
  host.appendChild(fig);
  /* 2026-27 funding by source: donut with whole-number percentages (amounts only set the slice sizes and are not shown) */
  (function(){
    var D=[['Initial University Allocation',19105,'#4a78b5'],['Student Fees',14400,'#5fb89a'],['College of Humanities & Social Sciences',9000,'#a78bda'],['Department of Political Science',2500,'#f2c14e'],['Marguerite Langdale Pizer Chair',2000,'#e8895a'],['Mary Virginia Terry Center for Experiential Learning',1500,'#5bb8d4'],['Model UN Foundation',730,'#b7c76a'],['Student Fundraising',452.62,'#d98bb5']];
    var T=D.reduce(function(a,d){return a+d[1];},0),a0=-Math.PI/2,R=112,w=38,r2=R-w,c=115,p='';
    D.forEach(function(d){var f=d[1]/T,b=a0+f*2*Math.PI,lg=f>.5?1:0;
      function X(q,t){return (c+q*Math.cos(t)).toFixed(2);}function Y(q,t){return (c+q*Math.sin(t)).toFixed(2);}
      p+='<path d="M'+X(R,a0)+' '+Y(R,a0)+'A'+R+' '+R+' 0 '+lg+' 1 '+X(R,b)+' '+Y(R,b)+'L'+X(r2,b)+' '+Y(r2,b)+'A'+r2+' '+r2+' 0 '+lg+' 0 '+X(r2,a0)+' '+Y(r2,a0)+'Z" fill="'+d[2]+'" stroke="#12294f" stroke-width="2"/>';a0=b;});
    var svg='<svg class="fd-svg" viewBox="0 0 230 230" role="img" aria-label="Donut chart of 2026–27 Model UN funding by source, as percentages">'+p+'<text x="115" y="106" text-anchor="middle" class="fd-s">2026–27</text><text x="115" y="130" text-anchor="middle" class="fd-m">Funding</text><text x="115" y="148" text-anchor="middle" class="fd-s">by source</text></svg>';
    var lg='<ul class="fd-leg">'+D.map(function(d){var nt=d[0].indexOf('Mary Virginia Terry')===0?'*':'';return '<li><i style="background:'+d[2]+'"></i><span>'+d[0].replace(/&/g,'&amp;')+nt+'</span><b>'+Math.round(d[1]/T*100)+'%</b></li>';}).join('')+'</ul>';
    var fd=document.createElement('figure');fd.className='fund-chart fund-donut';fd.innerHTML='<div class="fd-row">'+svg+lg+'</div><p class="fd-foot">*The Terry Center is a major financial supporter of the BlazerMUN high school conference and our Terry Scholars Program. This support is not counted in the funding sources here, as it directly supports the BlazerMUN and Terry Scholars Program.</p><div class="fd-sup"><div class="fd-sh mono">What the funding supports</div><div class="fd-st"><div><b>16</b><span>students to Washington, D.C.</span></div><div><b>24</b><span>students to New\u00a0York\u00a0City</span></div><div><b>18</b><span>students to Tallahassee, FL</span></div><div><b>42</b><span>students in 6 virtual\u00a0simulations</span></div><div><b>3</b><span>Lowndes High School training sessions</span></div></div></div>';
    var tt=document.createElement('div');tt.className='fd-title';tt.innerHTML='<div class="fd-kick mono"><i></i>Current academic year<i></i></div><h3>Where the 2026\u201327 funding comes from</h3>';
    host.appendChild(tt);host.appendChild(fd);
    var t2=document.createElement('div');t2.className='fd-title';t2.style.marginTop='36px';t2.innerHTML='<div class="fd-kick mono"><i></i>Experiential learning<i></i></div><h3>Supporting the Student Experience</h3>';host.appendChild(t2);
    var ig=document.createElement('figure');ig.className='fund-chart';ig.style.cssText='padding:0;overflow:hidden';ig.innerHTML='<img src="assets/experiential-learning-infographic.png" alt="Experiential learning, 2026\u201327: about 9,764 total student hours and about 457 unique hours of program activity, broken down by NMUN • New York City, class and weekly meetings, NMUN • Washington, D.C., virtual simulations, PASMUN • Tallahassee, FL, fundraising, high school training sessions and campus outreach." loading="lazy" style="display:block;width:100%;height:auto">';host.appendChild(ig);
  })();
  var tip=fig.querySelector('.fc-tip'),wrap=fig.querySelector('.fc-wrap');
  function show(e){var b=e.target.closest&&e.target.closest('.fc-bar');if(!b){tip.style.opacity=0;return;}
    var r=rows[+b.getAttribute('data-i')],h='<b>'+r.y+'</b>',t=0;
    cats.forEach(function(c){var v=r[c.k];if(v){t+=v;h+='<span><i style="background:'+c.c+'"></i>'+c.n+': '+fm(v)+'</span>';}});
    h+='<span class="fc-tt">Total: '+fm(t)+'</span>';tip.innerHTML=h;
    var q=wrap.getBoundingClientRect();tip.style.left=(e.clientX-q.left)+'px';tip.style.top=(e.clientY-q.top)+'px';tip.style.opacity=1;}
  wrap.addEventListener('mousemove',show);wrap.addEventListener('click',show);wrap.addEventListener('mouseleave',function(){tip.style.opacity=0;});
})();


/* Partner-school partnership length: years since the start year, recalculated from today's date */
(function(){[].slice.call(document.querySelectorAll('.yrs[data-since]')).forEach(function(el){var n=new Date().getFullYear()-parseInt(el.getAttribute('data-since'),10);if(n>=0)el.textContent=n+(n===1?' year':' years');});})();


/* Student sign-in: email + name, then a locked wargame library. Talks to the /api functions (Cloudflare Pages Functions). */
(function(){
  var form=document.getElementById('student-form');if(!form)return;
  var msg=document.getElementById('pl-msg'),signed=document.getElementById('pl-signed'),btn=form.querySelector('button[type=submit]'),
      body=document.getElementById('lib-body'),welcome=document.getElementById('lib-welcome'),out=document.getElementById('lib-out');
  function api(path,opt){
    opt=opt||{};opt.credentials='same-origin';opt.headers={'Content-Type':'application/json'};
    return fetch(path,opt).then(function(r){return r.json().catch(function(){return {};}).then(function(d){d._s=r.status;return d;});});
  }
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e;}
  function signOut(){return api('/api/logout',{method:'POST'}).then(function(){isIn=false;window.dispatchEvent(new CustomEvent('wgsignin',{detail:{in:false}}));signed.hidden=true;if(location.hash==='#student-library')location.hash='#wargames';else route();});}
  function showSigned(name){
    signed.hidden=false;signed.textContent='';
    signed.appendChild(document.createTextNode('Signed in as '+name+'. '));
    var a=el('a','',null);a.href='#student-library';a.textContent='Open the wargame library';signed.appendChild(a);
    signed.appendChild(document.createTextNode(' \u00b7 '));
    var b=el('button','lib-out','Sign out');b.type='button';b.addEventListener('click',signOut);signed.appendChild(b);
  }
  function route(){
    if(location.hash!=='#student-library')return;
    out.hidden=true;body.textContent='';welcome.textContent='Loading your library\u2026';
    api('/api/library').then(function(d){
      if(d._s!==200||!d.ok){
        welcome.textContent='Please sign in to see the wargame library.';
        var p=el('p','muted','Use your email and name on the ');var a=el('a','','Wargames page');a.href='#wargames';p.appendChild(a);p.appendChild(document.createTextNode('.'));body.appendChild(p);return;
      }
      var allOpen=d.wargames.length&&d.wargames.every(function(w){return !w.locked;});
      welcome.textContent='Welcome, '+d.name+'. '+(allOpen?'All wargames are unlocked for you.':'Each wargame unlocks with its own access code. ');
      var tpl=document.getElementById('lib-contact-tpl');
      if(!allOpen&&tpl)welcome.appendChild(tpl.content.cloneNode(true));
      out.hidden=false;
      function tagsFor(id,title){
        var rows=document.querySelectorAll('#v-wargames .war-row'),src=null;
        [].forEach.call(rows,function(r){
          var v=r.querySelector('.wg-view'),h=r.querySelector('h3');
          if((id&&v&&v.getAttribute('href')==='#'+id)||(!id&&h&&h.textContent.trim()===title))src=r.querySelector('.tags');
        });
        if(!src||!src.children.length)return null;
        var ul=el('ul','tags');
        [].forEach.call(src.children,function(li){ul.appendChild(el('li','',li.textContent));});
        return ul;
      }
      function kwLine(id,title){var u=tagsFor(id,title);if(!u)return null;var t=[].map.call(u.children,function(li){return li.textContent}).join(' \u00b7 ');return el('p','lp-kw',t);}
      function w2key(id,soon){return soon?'college':id}
      function art(id,title,soon){
        var a=el('div','lp-art'+(soon?' soon':''));
        if(id==='taiwan-invasion')a.style.backgroundImage="url('assets/taiwan-maps-cover.jpg?v=5')",a.classList.add('has-img');
        else if(id==='college-readiness')a.style.backgroundImage="url('assets/college-readiness-library-card.jpg?v=1')",a.classList.add('has-img');
        else{
          var W={};
          var ICON={
            maro:'<svg viewBox="0 0 24 24" width="104" height="104" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3a12 12 0 0 0 8.5 3a12.01 12.01 0 0 1 .378 5"/><path d="M18 22l3.35 -3.284a2.143 2.143 0 0 0 .005 -3.071a2.242 2.242 0 0 0 -3.129 -.006l-.224 .22l-.223 -.22a2.242 2.242 0 0 0 -3.128 -.006a2.143 2.143 0 0 0 -.006 3.071l3.355 3.296"/></svg>',
            cyberwar:'<svg viewBox="0 0 96 70" width="140" height="102" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M38 34V24a10 10 0 0 1 20 0v10"/><rect x="34" y="34" width="28" height="24" rx="3.5"/><circle cx="48" cy="44" r="3.2"/><path d="M48 47v6"/><path d="M34 40H24L16 32"/><circle cx="16" cy="32" r="2.4"/><path d="M34 47H14"/><circle cx="14" cy="47" r="2.4"/><path d="M34 54H24l-8 8"/><circle cx="16" cy="62" r="2.4"/><path d="M62 40H72l8-8"/><circle cx="80" cy="32" r="2.4"/><path d="M62 47H82"/><circle cx="82" cy="47" r="2.4"/><path d="M62 54H72l8 8"/><circle cx="80" cy="62" r="2.4"/></svg>',
            counterinsurgency:'<svg viewBox="0 0 96 64" width="150" height="100" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(48 32) rotate(0) scale(1.15)"><rect x="-9" y="-16" width="18" height="16" rx="5"/><path d="M-4.500 -16v9M0 -16v9M4.500 -16v9"/><path d="M-9 -9c-5 0-6 4-4 7 1.500 2 4 2 5 .5"/><path d="M-6 0v17M6 0v17"/></g><g transform="translate(19 40) rotate(-14) scale(0.9)"><rect x="-9" y="-16" width="18" height="16" rx="5"/><path d="M-4.500 -16v9M0 -16v9M4.500 -16v9"/><path d="M-9 -9c-5 0-6 4-4 7 1.500 2 4 2 5 .5"/><path d="M-6 0v17M6 0v17"/></g><g transform="translate(77 40) rotate(14) scale(0.9)"><rect x="-9" y="-16" width="18" height="16" rx="5"/><path d="M-4.500 -16v9M0 -16v9M4.500 -16v9"/><path d="M-9 -9c-5 0-6 4-4 7 1.500 2 4 2 5 .5"/><path d="M-6 0v17M6 0v17"/></g></svg>',
            countdown:'<svg viewBox="0 0 48 120" width="40" height="100" aria-hidden="true"><path d="M24 2c4 9 7 20 7 34v58H17V36C17 22 20 11 24 2z" fill="currentColor"/><path d="M17 82L5 108v8l12-6zM31 82l12 26v8l-12-6z" fill="currentColor"/><rect x="17" y="40" width="14" height="4" fill="#0a1f44"/><rect x="17" y="50" width="14" height="4" fill="#0a1f44"/><path d="M20 96h8l-2 16h-4z" fill="currentColor" opacity=".6"/></svg>',
            college:'<svg viewBox="0 0 96 80" width="104" height="86" aria-hidden="true"><path d="M48 8L4 28l44 20 44-20z" fill="currentColor"/><path d="M22 42v18c0 7 12 14 26 14s26-7 26-14V42L48 54z" fill="currentColor" opacity=".8"/><path d="M86 31v26" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="86" cy="60" r="4" fill="currentColor"/></svg>'};
          var key=w2key(id==='college-readiness'?'college':id,soon);
          if(W[id]){a.appendChild(el('span','lp-mark word',W[id]));}
          else if(ICON[key]){var sp=el('span','lp-mark icon');sp.innerHTML=ICON[key];a.appendChild(sp);}
          else a.appendChild(el('span','lp-mark',title.replace(/^(The|A)\\s+/,'').charAt(0)));
        }
        return a;
      }
      var TABS={'taiwan-invasion':'Briefing video \u00b7 Briefing materials\nTwo-player \u00b7 Single-player','college-readiness':'Briefing video \u00b7 Briefing materials\nSingle-player'};
      var grid=el('div','lib-grid');
      d.wargames.forEach(function(w){
        if(w.id!=='taiwan-invasion'&&w.id!=='college-readiness'){
          var sc=el('div','lib-card lib-poster lib-soon');
          var sa=art(w.id,w.title);sa.classList.add('soon');sc.appendChild(sa);
          var sb=el('div','lp-body');
          var st=el('div','lib-top');st.appendChild(el('h3','',w.title));st.appendChild(el('span','lib-lock lib-soon','Coming soon'));sb.appendChild(st);
          var sk=kwLine(w.id,w.title);if(sk)sb.appendChild(sk);
          sb.appendChild(el('p','lib-note','This wargame will be added to your library when it is ready.'));
          sc.appendChild(sb);grid.appendChild(sc);return;
        }
        if(!w.locked){
          var c=el('a','lib-card lib-poster');c.href='#'+w.id;c.setAttribute('aria-label','Open '+w.title);
          c.appendChild(art(w.id,w.title));
          var bd=el('div','lp-body');
          var top=el('div','lib-top');top.appendChild(el('h3','',w.title));top.appendChild(el('span','lib-lock open','Unlocked'));bd.appendChild(top);
          var kw=kwLine(w.id==='college-readiness'?'':w.id,w.title);if(kw)bd.appendChild(kw);
          bd.appendChild(el('span','lp-go','Open \u2192'));
          c.appendChild(bd);grid.appendChild(c);return;
        }
        var c=el('div','lib-card lib-poster locked');
        c.appendChild(art(w.id,w.title));
        var bd=el('div','lp-body');
        var top=el('div','lib-top');top.appendChild(el('h3','',w.title));top.appendChild(el('span','lib-lock','\uD83D\uDD12 Locked'));bd.appendChild(top);
        var kw=kwLine(w.id==='college-readiness'?'':w.id,w.title);if(kw)bd.appendChild(kw);
        c.appendChild(bd);
        var row=el('div','lib-row');
        var i=el('input');i.type='text';i.placeholder='Access code';i.autocomplete='off';i.setAttribute('aria-label','Access code for '+w.title);row.appendChild(i);
        var bt=el('button','btn','Unlock');bt.type='button';row.appendChild(bt);bd.appendChild(row);
        var um=el('p','lib-err');um.setAttribute('role','alert');bd.appendChild(um);
        function go(){
          if(!i.value.trim()){um.textContent='Please enter an access code.';return;}
          bt.disabled=true;um.textContent='';
          api('/api/unlock',{method:'POST',body:JSON.stringify({id:w.id,code:i.value})}).then(function(r){
            bt.disabled=false;
            if(r._s===200&&r.ok){route();return;}
            um.textContent=r.error||'Could not unlock right now. Please try again later.';
          }).catch(function(){bt.disabled=false;um.textContent='Could not reach the service. Please try again later.';});
        }
        bt.addEventListener('click',go);
        i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();go();}});
        bd.appendChild(el('p','lib-note','Enter the access code your instructor gives you for this wargame.'));
        grid.appendChild(c);
      });
      var hasCollege=d.wargames.some(function(x){return x.id==='college-readiness';});
      var cs=el('div','lib-card lib-poster lib-soon');
      cs.appendChild(art('','The College Readiness Assessment',true));
      var cb=el('div','lp-body');
      var ct=el('div','lib-top');ct.appendChild(el('h3','','The College Readiness Assessment'));ct.appendChild(el('span','lib-lock lib-soon','Coming soon'));cb.appendChild(ct);
      var kwc=kwLine('','The College Readiness Assessment');if(kwc)cb.appendChild(kwc);
      cb.appendChild(el('p','lib-note','This wargame will be added to your library when it is ready.'));
      cs.appendChild(cb);if(!hasCollege)grid.appendChild(cs);
      body.appendChild(grid);
    }).catch(function(){welcome.textContent='The student library is unavailable right now. Please try again later.';});
  }
  form.addEventListener('submit',function(e){
    e.preventDefault();msg.textContent='';
    var f=new FormData(form);
    btn.disabled=true;btn.textContent='Joining\u2026';
    api('/api/join',{method:'POST',body:JSON.stringify({email:f.get('email'),name:f.get('name')})}).then(function(d){
      btn.disabled=false;btn.textContent='Join';
      if(d._s===200&&d.ok){isIn=true;window.dispatchEvent(new CustomEvent('wgsignin',{detail:{in:true}}));form.reset();location.hash='#student-library';return;}
      msg.textContent=d.error||'Sign-in is unavailable right now. Please try again later.';
    }).catch(function(){btn.disabled=false;btn.textContent='Join';msg.textContent='Could not reach the sign-in service. Please try again later.';});
  });
  out.addEventListener('click',signOut);
  var isIn=false,lastV={};
  function visit(){
    var h=(location.hash||'').slice(1);
    if(!isIn||!h||!document.querySelector('.menu .panel a.wg[data-wg="'+h+'"]'))return;
    var n=Date.now();if(lastV[h]&&n-lastV[h]<30000)return;lastV[h]=n;
    api('/api/visit',{method:'POST',body:JSON.stringify({id:h})}).catch(function(){});
  }
  window.addEventListener('hashchange',function(){route();visit();});
  api('/api/me').then(function(d){if(d._s===200&&d.ok){isIn=true;showSigned(d.name);visit();}}).catch(function(){});
  route();
})();

/* Wargame count on the Wargames tab radar (updates itself from the library list) */
(function(){var t=document.getElementById('wg-count');if(!t||!window.fetch)return;fetch('/api/wargames-count',{headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null}).then(function(d){if(d&&typeof d.count==='number')t.textContent=String(d.count)}).catch(function(){});})();


/* Archive card: counts the stories listed below, so it updates itself whenever the archive changes */
(function(){
  function n(id){var o=document.getElementById(id);return o?o.querySelectorAll(':scope > li').length:0;}
  function fill(){
    var g=document.getElementById('ac-genocide'),u=document.getElementById('ac-un');if(!g||!u)return;
    g.textContent=n('archive-genocide');u.textContent=n('archive-un');
  }
  fill();
  var a=document.getElementById('archive-genocide'),b=document.getElementById('archive-un');
  if(window.MutationObserver){var mo=new MutationObserver(fill);[a,b].forEach(function(o){if(o)mo.observe(o,{childList:true});});}
})();


/* Radar watchdog: if the radar's animations are ever missing or paused (tab restore, power saver, a stray override), restart them so the radar is always moving */
(function(){
  var wrap=document.getElementById('play-radar');if(!wrap||!wrap.querySelectorAll||!document.getAnimations)return;
  var SEL='.rd-sweep,.rd-b,.rd-core,.rd-ring,.rd-halo,.rd-label';
  function check(){
    if(document.hidden)return;
    var els=wrap.querySelectorAll(SEL),dead=false,i;
    for(i=0;i<els.length;i++){
      var a=els[i].getAnimations?els[i].getAnimations():[];
      if(!a.length){dead=true;break;}
      if(a[0].playState==='paused'){a[0].play();}
    }
    if(dead){
      /* restart: re-apply the stylesheet animations by toggling the class that re-triggers them */
      wrap.classList.remove('rd-live');void wrap.offsetWidth;wrap.classList.add('rd-live');
    }
  }
  wrap.classList.add('rd-live');
  setInterval(check,4000);
  document.addEventListener('visibilitychange',check);
  window.addEventListener('pageshow',check);
  window.addEventListener('hashchange',function(){setTimeout(check,300);});
})();

/* Wargames overview wall: turn each .war-row tile into a card with "Show more", and equalize card heights per row */
(function(){
  var list=document.querySelector('.war-list');if(!list)return;
  [].forEach.call(list.querySelectorAll('.war-row'),function(row){
    var a=row.querySelector('.tile');if(!a||a.classList.contains('wg-card'))return;
    var d=document.createElement('div');d.className='tile wg-card'+(a.classList.contains('static')?' static':'');
    var href=a.tagName==='A'?a.getAttribute('href'):'';
    var h=a.querySelector('h3'),b=a.querySelector('b'),body=document.createElement('div');body.className='wg-body';
    [].slice.call(a.children).forEach(function(c){if(c!==h&&c!==b)body.appendChild(c);});
    var ctl=document.createElement('div');ctl.className='wg-ctl';
    var btn=document.createElement('button');btn.type='button';btn.className='wg-more';btn.textContent='Show more';btn.setAttribute('aria-expanded','false');
    ctl.appendChild(btn);
    if(href){var v=document.createElement('a');v.className='wg-view';v.href=href;v.innerHTML='View wargame &rarr;';ctl.appendChild(v);}
    d.appendChild(h);d.appendChild(body);d.appendChild(ctl);
    row.replaceChild(d,a);
    btn.addEventListener('click',function(){
      var o=d.classList.toggle('open');btn.textContent=o?'Show less':'Show more';btn.setAttribute('aria-expanded',o?'true':'false');
      list.classList.toggle('has-open',!!list.querySelector('.tile.open'));
    });
  });
  function fit(){
    var cards=[].slice.call(list.querySelectorAll('.wg-card'));if(!cards.length)return;
    cards.forEach(function(c){c.style.removeProperty('--lc');});
    if(!cards[0].offsetHeight)return;
    var cols=getComputedStyle(list).gridTemplateColumns.split(' ').length;
    if(cols<2)return;
    for(var i=0;i<cards.length;i+=cols){
      var row=cards.slice(i,i+cols),L=row.map(function(c){var h=c.querySelector('h3'),lh=parseFloat(getComputedStyle(h).lineHeight)||24;return Math.max(1,Math.round(h.getBoundingClientRect().height/lh));}),m=Math.max.apply(null,L);
      row.forEach(function(c,j){c.style.setProperty('--lc',4+m-L[j]);});
    }
  }
  var t;function later(){clearTimeout(t);t=setTimeout(fit,60);}
  window.addEventListener('resize',later);window.addEventListener('hashchange',later);window.addEventListener('load',later);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(later);
  fit();
})();

/* Archive topic tags: summarize everything listed in the archive; recomputed whenever the archive changes */
(function(){
  var RULES=[
    ['Gaza & West Bank',/\b(Gaza|West Bank)\b/i],['Sudan & El Fasher',/\b(Sudan|El Fasher|El Obeid|Darfur)\b/i],['Ukraine & Russia',/\b(Ukrain\w*|Russia\w*)\b/i],
    ['Myanmar & Rohingya',/\b(Myanmar|Rohingya)\b/i],['Yemen',/\bYemen\b/i],['Syria',/\bSyria\w*\b/i],['Lebanon',/\bLebanon\b/i],['Afghanistan',/\bAfghanistan\b/i],['Central African Republic',/\bCentral African Republic\b/i],
    ['Genocide',/\bgenocid\w*\b/i],['War crimes',/\bwar crimes?\b/i],['Crimes against humanity',/\bcrimes against humanity\b/i],
    ['International Criminal Court',/\bICC\b/],['International Court of Justice',/\bICJ\b/],['Special tribunals',/\b(Specialist Chambers|tribunal)\b/i],
    ['UN Security Council',/\bSecurity Council\b/i],['General Assembly',/\bGeneral Assembly\b/i],['Secretary-General',/\b(Secretary-General|Guterres)\b/i],
    ['UN human rights',/\b(T(ü|u|&uuml;)rk|rights chief|human rights|rights group|OHCHR)\b/i],['Humanitarian aid & hunger',/\b(hunger|WFP|World Food Programme|relief chief|emergency aid|displacement)\b/i],
    ['Nuclear weapons',/\bnuclear\b/i],['AI & technology',/\b(AI|drones?|digital)\b/],['Human trafficking',/\btrafficking\b/i],['Violence against women',/\bwomen\b/i],
    ['Elections',/\belections?\b/i],['Peace talks',/\b(peace talks|peace and stability|key to peace|ceasefire)\b/i],['UN reform',/\breform\b/i],['Accountability & justice',/\b(accountability|convict\w*|sentenced|inquiry|fact-finding|commission)\b/i]
  ];
  var sel=null;
  function build(){
    var box=document.getElementById('arch-tagbox'),ul=document.getElementById('arch-tags');if(!box||!ul)return;
    var items=document.querySelectorAll('#archive-genocide > li,#archive-un > li'),hits=RULES.map(function(){return [];});
    [].forEach.call(items,function(li){
      var h=li.querySelector('h4'),v=li.querySelector('.venue'),t=(h?h.textContent:'')+' '+(v?v.textContent:'');
      RULES.forEach(function(r,i){if(r[1].test(t))hits[i].push(li);});
    });
    var out=[];RULES.forEach(function(r,i){if(hits[i].length)out.push({n:r[0],c:hits[i].length,i:i});});
    out.sort(function(a,b){return b.c-a.c||a.i-b.i;});
    out=out.slice(0,16);
    if(sel!==null&&!out.some(function(o){return o.i===sel;}))sel=null;
    ul.textContent='';
    var panel=document.getElementById('arch-tagpanel');
    if(!panel){panel=document.createElement('div');panel.id='arch-tagpanel';panel.className='arch-tagpanel';panel.setAttribute('aria-live','polite');box.appendChild(panel);}
    function show(){
      panel.textContent='';
      [].forEach.call(ul.children,function(li){var b=li.firstChild;b.setAttribute('aria-pressed',String(+b.dataset.i===sel));li.classList.toggle('on',+b.dataset.i===sel);});
      var cols=document.querySelector('#v-news .arch-cols');if(cols)cols.hidden=(sel!==null);
      if(sel===null){panel.hidden=true;return;}
      var hd=document.createElement('div');hd.className='atp-bar';
      var h=document.createElement('p');h.className='atp-head mono';h.textContent=RULES[sel][0]+' · '+hits[sel].length+(hits[sel].length===1?' story':' stories');hd.appendChild(h);
      var x=document.createElement('button');x.type='button';x.className='atp-clear';x.textContent='\u2715 Clear filter \u00b7 show all stories';x.addEventListener('click',function(){sel=null;show();});hd.appendChild(x);panel.appendChild(hd);
      var ol=document.createElement('ol');ol.className='atp-list';
      hits[sel].forEach(function(src){
        var li=document.createElement('li'),y=src.querySelector('.year'),t=src.querySelector('h4'),a=src.querySelector('.links-row a'),p=src.querySelector('.news-tag');
        var d=document.createElement('span');d.className='atp-date mono';d.textContent=y?y.textContent:'';li.appendChild(d);
        var w=document.createElement('div');
        var hh=document.createElement('h4');hh.textContent=t?t.textContent:'';w.appendChild(hh);
        if(a){var l=document.createElement('a');l.href=a.href;l.target='_blank';l.rel='noopener';l.textContent=a.textContent.trim().replace(/\s*→$/,'')+' →';w.appendChild(l);}
        li.appendChild(w);ol.appendChild(li);
      });
      panel.appendChild(ol);panel.hidden=false;
    }
    out.forEach(function(o){
      var li=document.createElement('li'),b=document.createElement('button');
      b.type='button';b.dataset.i=o.i;b.appendChild(document.createTextNode(o.n+' '));
      var n=document.createElement('b');n.textContent=o.c;b.appendChild(n);
      b.addEventListener('click',function(){sel=(sel===o.i)?null:o.i;show();});
      li.appendChild(b);ul.appendChild(li);
    });
    show();box.hidden=!out.length;
  }
  build();
  if(window.MutationObserver){var mo=new MutationObserver(build);['archive-genocide','archive-un'].forEach(function(id){var o=document.getElementById(id);if(o)mo.observe(o,{childList:true});});}
})();

/* News topic filters: every live story is sorted into topics by its text; chips filter each tab's list */
(function(){
  var TOPICS=[
    ['courts','International courts & tribunals',/\b(ICC|ICJ|IRMCT|International Criminal Court|International Court of Justice|tribunals?|Specialist Chambers|arrest warrants?|special court|war crimes court|court rules?|ruled)\b/i],
    ['conflicts','Conflict updates',/\b(Sudan|El Fasher|Darfur|Gaza|West Bank|Israel\w*|Ukrain\w*|Russia\w*|Myanmar|Rohingya|Yemen|Syria\w*|Lebanon|Congo|DRC|Ethiopia|Tigray|South Sudan|Sahel|Haiti|Afghanistan|Libya|Somalia|Mali|Sudanese)\b/i],
    ['peacekeeping','Peacekeeping & political missions',/\b(peacekeep\w*|UNIFIL|MONUSCO|UNMISS|MINUSCA|UNDOF|political mission|blue helmets?|UN mission)\b/i],
    ['sanctions','Sanctions & arms control',/\b(sanctions?|arms embargo|arms control|disarmament|nuclear|non-proliferation|nonproliferation|export controls?|weapons ban|treaty ban|missiles?)\b/i],
    ['humanitarian','Humanitarian crises',/\b(famine|hunger|humanitarian|WFP|World Food Programme|relief|aid (access|convoys?|workers?)|food insecurity|OCHA|cholera|starvation)\b/i],
    ['refugees','Refugees, migration & statelessness',/\b(refugees?|migrants?|migration|stateless\w*|asylum|UNHCR|IOM|displaced|displacement)\b/i],
    ['civilians','Civilian protection & sexual violence in conflict',/\b(civilians?|sexual violence|rape|children in armed conflict|attacks on (hospitals?|schools?)|MSF|aid workers?)\b/i],
    ['accountability','Accountability & transitional justice',/\b(accountability|transitional justice|truth commission|universal jurisdiction|convict\w*|sentenced|verdicts?|reparations?|impunity|fact-finding|commission of inquiry|inquiry|trial)\b/i],
    ['reform','UN reform & institutions',/\b(UN reform|reform|UN80|budget|liquidity|funding cuts?|restructur\w*|Security Council reform|veto)\b/i],
    ['votes','Security Council & Assembly votes',/\b(Security Council|General Assembly|resolution|vote[sd]?|vetoed?|abstain\w*|adopts?|adopted|mandate renewal)\b/i],
    ['sdgs','Development & SDGs',/\b(SDGs?|Sustainable Development|development|poverty|2030 Agenda|UNDP|financing for development)\b/i],
    ['climate','Climate & environment',/\b(climate|COP\d*|emissions|environment\w*|biodiversity|warming|disasters?|drought|floods?)\b/i],
    ['health','Global health',/\b(WHO|World Health Organization|pandemic|health|disease|vaccin\w*|outbreak|epidemic|Ebola|mpox|measles)\b/i],
    ['wps','Women, peace & security',/\b(women|girls|gender|UN Women|women, peace|female)\b/i],
    ['tech','Technology governance',/\b(AI|artificial intelligence|autonomous weapons?|lethal autonomous|drones?|cyber\w*|digital|online|data governance)\b/],
    ['rights','Human rights bodies',/\b(Human Rights Council|OHCHR|rapporteurs?|treaty bod\w*|rights chief|T(ü|u|&uuml;)rk|human rights (office|chief|council|committee|experts?))\b/i],
    ['sgelect','Secretary-General selection',/\b(next Secretary-General|selection of (the )?Secretary-General|Secretary-General (race|election|selection|candidates?)|succeed Guterres|successor to Guterres|straw poll|candidates? for (UN )?Secretary-General|Guterres&rsquo;s? successor|Guterres.s successor)\b/i],
    ['security','International security & diplomacy',/\b(NATO|African Union|European Union|EU\b|ASEAN|OSCE|Arab League|summit|diplomat\w*|treaty|peace (deal|talks|plan|agreement)|ceasefire|security alliance)\b/i],
    ['terror','Terrorism & counterterrorism',/\b(terror\w*|extremis\w*|ISIS|Islamic State|al-Qaida|al-Qaeda|Taliban|Boko Haram|counter-?terror\w*|militants?|radicali\w*)\b/i],
    ['resources','Research & professional resources',/\b(new book|journal|study finds|report finds|research|scholar\w*|university|conference|call for (papers|proposals)|handbook|think tank|academic)\b/i]
  ];
  function ready(f){if(document.readyState!=='loading')f();else document.addEventListener('DOMContentLoaded',f);}
  function textOf(li){var h=li.querySelector('h4'),v=li.querySelector('.venue');return (h?h.textContent:'')+' '+(v?v.textContent:'');}
  function setup(headId){
    var head=document.getElementById(headId);if(!head)return;
    var ol=head.nextElementSibling;while(ol&&ol.tagName!=='OL')ol=ol.nextElementSibling;if(!ol)return;
    var box=document.createElement('div');box.className='nt-box';
    var cap=document.createElement('p');cap.className='nt-cap mono';cap.textContent='Filter by topic';
    var ul=document.createElement('ul');ul.className='tags nt-tags';
    var bar=document.createElement('div');bar.className='nt-bar';bar.hidden=true;
    var note=document.createElement('p');note.className='nt-empty';note.hidden=true;
    box.appendChild(cap);box.appendChild(ul);box.appendChild(bar);box.appendChild(note);
    ol.parentNode.insertBefore(box,ol);
    var sel=null;
    function render(){
      var lis=[].slice.call(ol.children).filter(function(n){return n.tagName==='LI';}),hits=TOPICS.map(function(){return [];});
      lis.forEach(function(li){var t=textOf(li);TOPICS.forEach(function(tp,i){if(tp[2].test(t))hits[i].push(li);});});
      ul.textContent='';
      if(sel!==null&&!hits[sel].length)sel=null;
      var shown=0;
      TOPICS.forEach(function(tp,i){
        if(!hits[i].length)return;shown++;
        var li=document.createElement('li'),b=document.createElement('button');b.type='button';
        b.setAttribute('aria-pressed',String(sel===i));if(sel===i)li.className+=' on';
        b.appendChild(document.createTextNode(tp[1]+' '));var n=document.createElement('b');n.textContent=hits[i].length;b.appendChild(n);
        b.addEventListener('click',function(){sel=(sel===i)?null:i;render();});
        li.appendChild(b);ul.appendChild(li);
      });
      box.hidden=!shown;
      lis.forEach(function(li){li.hidden=(sel!==null&&hits[sel].indexOf(li)<0);});
      bar.textContent='';note.hidden=true;
      if(sel===null){bar.hidden=true;return;}
      var p=document.createElement('span');p.className='nt-count mono';p.textContent=TOPICS[sel][1]+' · '+hits[sel].length+(hits[sel].length===1?' story':' stories');bar.appendChild(p);
      var x=document.createElement('button');x.type='button';x.className='nt-clear';x.textContent='✕ Clear filter · show all stories';x.addEventListener('click',function(){sel=null;render();});bar.appendChild(x);bar.hidden=false;
      if(!hits[sel].length){note.textContent='No stories on this topic yet. New ones are added automatically as they are published.';note.hidden=false;}
    }
    render();
    if(window.MutationObserver)new MutationObserver(function(){render();}).observe(ol,{childList:true});
  }
  ready(function(){setup('sec-news-genocide');setup('sec-news-un');});
})();

/* Sources & Organizations: jump buttons scroll to a section without changing the page hash */
(function(){
  function go(e){
    var b=e.target.closest&&e.target.closest('.src-jump button');if(!b)return;
    var t=document.getElementById(b.dataset.target);if(!t)return;
    var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollIntoView({behavior:rm?'auto':'smooth',block:'start'});
    t.setAttribute('tabindex','-1');try{t.focus({preventScroll:true});}catch(x){}
  }
  document.addEventListener('click',go);
  /* a "Back to top" button on each section heading, returning to the Jump to bar */
  function addTop(){
    [].forEach.call(document.querySelectorAll('#v-news h3.src-sec'),function(h){
      if(h.querySelector('.src-top'))return;
      var b=document.createElement('button');b.type='button';b.className='src-top';b.setAttribute('aria-label','Back to the top of Sources and Organizations');b.innerHTML='&uarr; Back to top';h.appendChild(b);
    });
  }
  function top(e){
    var b=e.target.closest&&e.target.closest('.src-top');if(!b)return;
    var t=document.querySelector('#v-news .src-jump');if(!t)return;
    var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollIntoView({behavior:rm?'auto':'smooth',block:'start'});
    var f=t.querySelector('button');if(f)try{f.focus({preventScroll:true});}catch(x){}
  }
  document.addEventListener('click',top);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addTop);else addTop();
})();

/* News tabs: live story counts (stories on the tab, published today, in the archive) */
(function(){
  var MAX=60,MON={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
  function etToday(){
    var p=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()),o={};
    p.forEach(function(x){o[x.type]=+x.value;});return o;
  }
  function lis(ol){return ol?[].slice.call(ol.children).filter(function(n){return n.tagName==='LI';}):[];}
  function make(headId,archId,archLabel){
    var head=document.getElementById(headId),arch=document.getElementById(archId);if(!head)return;
    var ol=head.nextElementSibling;while(ol&&ol.tagName!=='OL')ol=ol.nextElementSibling;if(!ol)return;
    var box=document.createElement('div');box.className='ns-stats';
    function card(){var d=document.createElement('div');d.className='ns-card';var b=document.createElement('b'),s=document.createElement('span'),e=document.createElement('em');d.appendChild(b);d.appendChild(s);d.appendChild(e);box.appendChild(d);return {b:b,s:s,e:e};}
    var c1=card(),c2=card(),c3=card();
    c1.s.textContent='Stories on this tab';c1.e.textContent='Newest stories displayed first';
    c2.s.textContent='Added today';
    c3.s.textContent='In the archive';c3.e.textContent=archLabel;
    head.parentNode.insertBefore(box,head.nextSibling);
    function render(){
      var l=lis(ol),t=etToday(),n=0,key=t.year+'-'+(t.month<10?'0':'')+t.month+'-'+(t.day<10?'0':'')+t.day;
      l.concat(lis(arch)).forEach(function(li){if(li.getAttribute('data-added')===key)n++;});
      c1.b.textContent=l.length;c2.b.textContent=n;c3.b.textContent=lis(arch).length;
      c2.e.textContent=new Date().toLocaleDateString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',year:'numeric'});
    }
    render();
    if(window.MutationObserver){var mo=new MutationObserver(render);mo.observe(ol,{childList:true});if(arch)mo.observe(arch,{childList:true});}
  }
  function ready(f){if(document.readyState!=='loading')f();else document.addEventListener('DOMContentLoaded',f);}
  ready(function(){make('sec-news-genocide','archive-genocide','Genocide &amp; Mass Atrocities stories'.replace('&amp;','&'));make('sec-news-un','archive-un','United Nations stories');});
})();

/* Archived Stories tab: site-wide story counts (live + archive), self-updating */
(function(){
  function ol(headId){var h=document.getElementById(headId);if(!h)return null;var o=h.nextElementSibling;while(o&&o.tagName!=='OL')o=o.nextElementSibling;return o;}
  function n(o){return o?[].slice.call(o.children).filter(function(x){return x.tagName==='LI';}).length:0;}
  function run(){
    var lg=ol('sec-news-genocide'),lu=ol('sec-news-un'),ag=document.getElementById('archive-genocide'),au=document.getElementById('archive-un');
    var t=document.getElementById('as-total');if(!t)return;
    function render(){
      var a=n(lg),b=n(lu),c=n(ag),d=n(au);
      t.textContent=a+b+c+d;
      document.getElementById('as-live').textContent=a+b;
      document.getElementById('as-live-d').textContent='Genocide '+a+' · United Nations '+b;
      document.getElementById('as-arch').textContent=c+d;
      document.getElementById('as-arch-d').textContent='Genocide '+c+' · United Nations '+d;
    }
    render();
    if(window.MutationObserver){var mo=new MutationObserver(render);[lg,lu,ag,au].forEach(function(o){if(o)mo.observe(o,{childList:true});});}
  }
  if(document.readyState!=='loading')run();else document.addEventListener('DOMContentLoaded',run);
})();

/* Awards & Honors: list view with a toggle (By year / By award level), built from #award-list so adding an <li> there updates everything */
(function(){
  var src=document.getElementById('award-list');if(!src)return;
  var LAB={'1':'Outstanding Delegation Awards (1st place)','2':'Distinguished Delegation Awards (2nd place)','3':'Honorable Mention Delegation Awards (3rd place)','pp':'Position Paper Awards','od':'Outstanding Delegate Awards'};
  var SHORT={'1':'1st','2':'2nd','3':'3rd','pp':'Paper','od':'Delegate'};
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function parse(){
    var out=[];[].slice.call(src.children).forEach(function(li){
      if(li.tagName!=='LI')return;var yEl=li.querySelector('.mono');if(!yEl)return;
      var y=yEl.textContent.trim(),t=li.textContent.replace(y,'').trim(),note='',i=t.indexOf('. This');
      if(i>0){note=t.slice(i+2);t=t.slice(0,i);}
      var m=/^(.*?),\s*(NMUN-[A-Za-z]+|FMUN),\s*representing\s*(.*)$/.exec(t);if(!m)return;
      var aw=m[1],tier='pp';
      if(/Outstanding Delegation/.test(aw))tier='1';else if(/Distinguished/.test(aw))tier='2';else if(/Honorable/.test(aw))tier='3';else if(/Outstanding Delegates/.test(aw))tier='od';
      var c=m[3].replace(/^the /,'The ');
      out.push({y:y,aw:aw,conf:m[2],ctry:c,tier:tier,note:note});
    });return out;
  }
  function bd(t){return '<span class="aw-bd aw-t'+t+'">'+SHORT[t]+'</span>';}
  function byYear(d){
    var yrs=[];d.forEach(function(x){if(yrs.indexOf(x.y)<0)yrs.push(x.y);});
    return yrs.map(function(y){var it=d.filter(function(x){return x.y===y;});
      return '<section class="aw-year"><div class="aw-yh"><b>'+esc(y)+'</b><span>'+it.length+' award'+(it.length>1?'s':'')+'</span></div><div class="aw-rows">'+
        it.map(function(x){return '<div class="aw-row">'+bd(x.tier)+'<div class="aw-main">'+esc(x.aw)+(x.note?'<small>'+esc(x.note)+'</small>':'')+'</div><div class="aw-meta">'+esc(x.conf)+' &middot; '+esc(x.ctry)+'</div></div>';}).join('')+'</div></section>';
    }).join('');
  }
  function byLevel(d){
    return ['1','2','3','pp','od'].map(function(t){var it=d.filter(function(x){return x.tier===t;});if(!it.length)return '';
      return '<section class="aw-lvl"><div class="aw-lh"><div>'+bd(t)+'<b>'+LAB[t]+'</b></div><span>'+it.length+'</span></div><div class="aw-rows">'+
        it.map(function(x){var paper=(t==='pp'||t==='od');
          return '<div class="aw-row aw-row2"><b>'+esc(x.y)+'</b><span class="aw-meta">'+esc(x.conf)+'</span><span class="aw-main">'+(paper?esc(x.aw.replace(' Award',''))+' &middot; ':'')+esc(x.ctry==='The UK'?'United Kingdom':x.ctry)+(x.note?'<small>'+esc(x.note)+'</small>':'')+'</span></div>';}).join('')+'</div></section>';
    }).join('');
  }
  var wrap=document.createElement('div');wrap.className='aw-wrap';
  wrap.innerHTML='<div class="aw-toggle" role="group" aria-label="Group awards by"><span class="aw-tl mono">Group by</span><button type="button" data-v="year" aria-pressed="true">Year</button><button type="button" data-v="level" aria-pressed="false">Award level</button></div><div class="aw-view" id="aw-view" aria-live="polite"></div>';
  src.parentNode.insertBefore(wrap,src);src.classList.add('aw-src');
  var view=wrap.querySelector('#aw-view'),mode='year';
  function render(){var d=parse();view.innerHTML=mode==='year'?byYear(d):byLevel(d);
    [].forEach.call(wrap.querySelectorAll('.aw-toggle button'),function(b){b.setAttribute('aria-pressed',b.dataset.v===mode?'true':'false');});}
  wrap.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.aw-toggle button');if(!b)return;mode=b.dataset.v;render();});
  render();
  if(window.MutationObserver)new MutationObserver(render).observe(src,{childList:true});
})();

(function(){
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.wg-tabs button');if(!b)return;
    var box=b.closest('.page'),k=b.getAttribute('data-wgtab');
    [].forEach.call(box.querySelectorAll('.wg-tabs button'),function(x){var on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-selected',on?'true':'false');});
    [].forEach.call(box.querySelectorAll('.wg-pane'),function(p){var on=p.getAttribute('data-wgpane')===k;p.hidden=!on;if(!on){var v=p.querySelector('video');if(v)v.pause();}});
  });
})();

(function(){document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.doc-chip');if(!b)return;var f=b.getAttribute('data-docf'),root=b.closest('.wg-pane');root.querySelectorAll('.doc-chip').forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false')});root.querySelectorAll('.doc-card').forEach(function(c){c.hidden=!(f==='all'||(' '+c.getAttribute('data-cat')+' ').indexOf(' '+f+' ')>-1)})})})();

(function(){
  var unlocked=false;
  var panel=function(){return document.getElementById('instr-panel')};
  function sync(){
    var p=panel();if(!p)return;
    p.classList.toggle('is-open',unlocked);
    document.querySelectorAll('.doc-card[data-lock]').forEach(function(c){c.classList.toggle('unl',unlocked)});
    var chip=document.querySelector('.doc-chip.on');
    var onI=chip&&chip.getAttribute('data-docf')==='i';
    p.hidden=!(onI||p.getAttribute('data-force')==='1')||(unlocked&&!onI);
  }
  function showPanel(){var p=panel();if(!p)return;p.setAttribute('data-force','1');sync();p.scrollIntoView({behavior:'smooth',block:'center'});var i=document.getElementById('instr-code');if(i&&!unlocked)setTimeout(function(){i.focus()},250)}
  fetch('/api/instructor',{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(d){unlocked=!!d.ok;sync()}).catch(function(){});
  document.addEventListener('click',function(e){
    var t=e.target;
    if(t.closest&&t.closest('.doc-chip')){var p=panel();if(p)p.removeAttribute('data-force');setTimeout(sync,0);return}
    var a=t.closest&&t.closest('.doc-card[data-lock] a');
    if(a&&!unlocked){e.preventDefault();showPanel();return}
    if(t.id==='instr-lock'){fetch('/api/instructor',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({logout:true})}).then(function(){unlocked=false;sync()})}
  });
  document.addEventListener('submit',function(e){
    if(e.target.id!=='instr-form')return;e.preventDefault();
    var inp=document.getElementById('instr-code'),err=document.getElementById('instr-err'),v=inp.value.trim();
    if(!v){err.textContent='Enter the instructor code.';return}
    err.textContent='';
    fetch('/api/instructor',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:v})})
      .then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d}})})
      .then(function(x){if(x.ok&&x.d.ok){unlocked=true;inp.value='';sync()}else{err.textContent=(x.d&&x.d.error)||'That code did not work.'}})
      .catch(function(){err.textContent='Something went wrong. Try again.'});
  });
})();

/* College Readiness page: load the game into the Single-Player tab the first time it is opened, and size the frame to the game */
(function(){
  var f=document.getElementById('cr-frame'),b=document.querySelector('#v-college-readiness [data-wgtab="single"]');
  if(!f||!b)return;
  function stale(){try{var t=(f.contentDocument&&f.contentDocument.title)||'';return /^(Locked|Not available)/i.test(t)||(f.contentDocument&&/Please sign in|Could not load/.test(f.contentDocument.body.innerText||''));}catch(e){return false;}}
  function load(){if(!f.getAttribute('src'))f.setAttribute('src',f.getAttribute('data-src'));else if(stale())f.setAttribute('src',f.getAttribute('data-src')+'?r='+Date.now());}
  b.addEventListener('click',load);
  function warm(){
    if(location.hash!=='#college-readiness'||f.getAttribute('src'))return;
    setTimeout(function(){if(location.hash==='#college-readiness'&&window.__wgIn===true&&!f.getAttribute('src'))f.setAttribute('src',f.getAttribute('data-src'));},2500);
  }
  window.addEventListener('hashchange',warm);warm();
  window.addEventListener('hashchange',function(){if(location.hash==='#college-readiness'&&f.getAttribute('src'))load();});
  window.addEventListener('message',function(e){
    if(e.origin!==location.origin||e.source!==f.contentWindow||!e.data||!e.data.kzcr)return;
    if(e.data.kzcr==='h'&&typeof e.data.h==='number')f.style.height=Math.max(300,Math.ceil(e.data.h))+'px';
    else if(e.data.kzcr==='top'){var r=f.getBoundingClientRect();if(r.top<0||r.top>window.innerHeight*.6)window.scrollTo({top:window.scrollY+r.top-90,behavior:'smooth'});}
  });
})();


/* Jump back / forward 15 seconds under the College Readiness briefing video */
(function(){
  var wrap=document.querySelector('#v-college-readiness .video-wrap');if(!wrap)return;
  var v=wrap.querySelector('video');if(!v)return;
  var bar=document.createElement('div');bar.className='vskip';
  bar.innerHTML='<button type="button" data-d="-15" aria-label="Jump back 15 seconds">\u21ba Back 15s</button><button type="button" data-d="15" aria-label="Jump forward 15 seconds">Forward 15s \u21bb</button>';
  wrap.parentNode.insertBefore(bar,wrap.nextSibling);
  bar.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    var d=parseFloat(b.dataset.d),dur=v.duration||Infinity;
    v.currentTime=Math.max(0,Math.min(dur-0.1,v.currentTime+d));
  });
})();


/* Opening the College Readiness page (e.g. from the unlocked library card) always starts on the Briefing Video tab */
(function(){
  function first(){
    if(location.hash.replace(/^#\/?/,'').split(/[?/]/)[0]!=='college-readiness')return;
    var b=document.querySelector('#v-college-readiness [data-wgtab="video"]');if(b&&!b.classList.contains('active'))b.click();
  }
  window.addEventListener('hashchange',first);
  first();
})();


/* Fireworks that launch on both sides of the 15 x 2 x 4 = Graduation banner (runs only while visible; skipped for reduced motion) */
(function(){
  var box=document.querySelector('#v-college-readiness .cr-formula');if(!box)return;
  var cv=box.querySelector('.cf-fw');if(!cv||!cv.getContext)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){cv.hidden=true;return;}
  var ctx=cv.getContext('2d'),dpr=window.devicePixelRatio||1,W=0,H=0,raf=0,running=false;
  var COL=['#ff6b73','#ffd36b','#ffffff','#a9c0ea','#ff9ec0','#7fe3c0'],rockets=[],parts=[],t=0,side=0;
  function size(){W=box.clientWidth;H=box.clientHeight;cv.width=Math.max(1,W*dpr);cv.height=Math.max(1,H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
  function launch(){var left=side++%2===0,x=left?W*(.05+Math.random()*.13):W*(.82+Math.random()*.13);
    rockets.push({x:x,y:H-6,vy:-(Math.sqrt(2*.045*H*(.34+Math.random()*.2))),vx:(Math.random()-.5)*.5,col:COL[Math.floor(Math.random()*COL.length)]});}
  function burst(r){var n=34+Math.floor(Math.random()*14),c2=COL[Math.floor(Math.random()*COL.length)];
    for(var i=0;i<n;i++){var a=i/n*Math.PI*2,s=1.4+Math.random()*1.7;parts.push({x:r.x,y:r.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,col:i%3===0?c2:r.col});}}
  function frame(){
    if(!running)return;
    ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation='lighter';
    if(t%38===0)launch();t++;
    for(var i=rockets.length-1;i>=0;i--){var r=rockets[i];r.x+=r.vx;r.y+=r.vy;r.vy+=.045;
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(r.x,r.y,2,0,6.3);ctx.fill();
      ctx.fillStyle=r.col;ctx.globalAlpha=.6;ctx.beginPath();ctx.arc(r.x-r.vx*2,r.y-r.vy*2,1.6,0,6.3);ctx.fill();ctx.globalAlpha=1;
      if(r.vy>-.6){burst(r);rockets.splice(i,1);}}
    for(var j=parts.length-1;j>=0;j--){var p=parts[j];p.x+=p.vx;p.y+=p.vy;p.vx*=.985;p.vy=p.vy*.985+.035;p.life-=.014;
      if(p.life<=0){parts.splice(j,1);continue;}
      ctx.globalAlpha=Math.max(p.life,0);ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,2.1*p.life+.4,0,6.3);ctx.fill();}
    ctx.globalAlpha=1;raf=requestAnimationFrame(frame);
  }
  function start(){if(running)return;running=true;size();raf=requestAnimationFrame(frame);}
  function stop(){running=false;cancelAnimationFrame(raf);rockets=[];parts=[];if(W)ctx.clearRect(0,0,W,H);}
  window.addEventListener('resize',function(){if(running)size();});
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?start():stop();});}).observe(box);}
  else start();
})();


/* Intro pop-up when a player opens The College Readiness Assessment: 15 x 2 x 4 = Graduation with fireworks, shown 15 seconds, closable with the X */
(function(){
  var SHOW=15000,ov=null,timer=0,raf=0;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function close(){
    if(!ov)return;var o=ov;ov=null;clearTimeout(timer);cancelAnimationFrame(raf);
    document.removeEventListener('keydown',onKey);document.removeEventListener('keydown',wake);
    setTimeout(audioStop,600);
    o.classList.add('out');setTimeout(function(){if(o.parentNode)o.parentNode.removeChild(o);},500);
  }
  var ac=null,master=null,muted=false,noiseBuf=null;
  /* master volume followed by a limiter, so loud overlapping bursts are held under full scale instead of clipping (clipping sounds like static) */
  function mkMaster(){var m=ac.createGain(),lim=ac.createDynamicsCompressor();lim.threshold.value=-3;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.15;m.connect(lim);lim.connect(ac.destination);return m;}
  function audioStart(){
    try{if(!ac||ac.state==='closed'){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ac=new AC();master=mkMaster();
      var n=Math.floor(ac.sampleRate*.5),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;noiseBuf=b;ac.onstatechange=syncSnd;}
      master.gain.value=muted?0:.5;if(ac.state!=='running')ac.resume();
      var z=ac.createBuffer(1,1,22050),zs=ac.createBufferSource();zs.buffer=z;zs.connect(ac.destination);zs.start(0);}catch(e){}
  }
  /* browsers only start sound after a click or key press: unlock it on the first one anywhere on the page, so it is already running when the pop-up opens */
  function unlock(){if(reduce)return;audioStart();if(ac&&ac.state==='running'){['pointerdown','touchend','click','keydown'].forEach(function(t){document.removeEventListener(t,unlock,true);});}}
  ['pointerdown','touchend','click','keydown'].forEach(function(t){document.addEventListener(t,unlock,true);});
  function syncSnd(){var b=ov&&ov.querySelector('.cri-snd');if(!b)return;if(!ac||ac.state!=='running'){if(!muted){b.textContent='Tap for sound';b.classList.add('wait');}}else{b.classList.remove('wait');b.textContent=muted?'Sound off':'Sound on';}}
  function wake(){if(ac&&ac.state!=='running'&&!muted)ac.resume();}
  function audioStop(){try{if(!ov&&ac&&ac.state==="running")ac.suspend();}catch(e){}}
  var FX=null,R=Math.random;
  function fx(){if(FX&&FX.ac===ac)return FX;var sr=ac.sampleRate,L=sr*2.6,ir=ac.createBuffer(2,L,sr);
    for(var c=0;c<2;c++){var x=ir.getChannelData(c);for(var j=0;j<L;j++)x[j]=(R()*2-1)*Math.pow(1-j/L,3.2)*.6;[[.11,.55],[.23,.4],[.41,.3],[.67,.22]].forEach(function(e){var k=Math.floor((e[0]+(c?.013:0))*sr);for(var q=0;q<40;q++)x[k+q]+=(R()*2-1)*e[1]*(1-q/40);});}
    var cv=ac.createConvolver();cv.buffer=ir;var lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3000;var wg=ac.createGain();wg.gain.value=.8;
    var comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=6;comp.attack.value=.003;comp.release.value=.2;
    var bus=ac.createGain();bus.gain.value=3.6;bus.connect(comp);comp.connect(master);bus.connect(lp);lp.connect(cv);cv.connect(wg);wg.connect(comp);
    var dry=ac.createGain();dry.gain.value=3.6;dry.connect(comp);
    FX={ac:ac,bus:bus,dry:dry,wet:wg};return FX;}
  function path(dist,pan,gain,dry){var F=fx(),g=ac.createGain();var T=dry?F.dry:F.bus;g.gain.value=gain*(1-.6*dist);var f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=11000*Math.pow(1-dist,1.8)+700;g.connect(f);
    if(ac.createStereoPanner){var p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));f.connect(p);p.connect(T);}else f.connect(T);return g;}
  function nz(t,dur,type,f0,f1,vol,q,att,dst){var s=ac.createBufferSource();s.buffer=noiseBuf;s.loop=true;var f=ac.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);if(q)f.Q.value=q;
    var g=ac.createGain();att=att||.002;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(dst);s.start(t,R()*.4);s.stop(t+dur+.05);}
  function tn(t,dur,f0,f1,vol,dst){var o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(dst);o.start(t);o.stop(t+dur+.05);}
  function rLaunch(pan,o){var t=ac.currentTime,d=path(o.dist,pan,o.vol*.55);nz(t,.14,'lowpass',900,120,.7,0,.002,d);tn(t,.22,95,40,.6,d);
    if(!o.quiet){var s=path(o.dist,pan,o.vol*.35);nz(t+.05,.45,'bandpass',1800,4200,.1,1.1,.12,s);}}
  function rBurst(pan,o){var t=ac.currentTime,d=path(o.dist+R()*.08,pan,o.vol),sz=o.size*(.8+R()*.4);
    nz(t,.012,'highpass',1500,3500,.9,0,.0005,d);nz(t,.05,'bandpass',3000,1200,.5,.8,.0008,d);
    nz(t+.004,.5*sz,'lowpass',1800,150,.9,0,.003,d);tn(t+.004,.35*sz,150,45,.8*sz,d);nz(t+.02,1.2*sz,'lowpass',420,55,.4,0,.05,d);
    for(var i=0;i<o.crackle;i++){var x=Math.pow(R(),1.7)*o.spread;nz(t+.1+x,.008+R()*.02,'bandpass',1600+R()*5500,900+R()*900,(.04+R()*.1)*(R()<.08?2.2:1)*o.vol*1.4,1.3,.0008,d);}}
  /* Fireworks sounds: realistic "medium distance" shells. A soft mortar thump and hiss on about half the launches, and on every burst a rounded crack, body, a little crackle and echo, placed left or right to match where the rocket is on screen. */
  var M1={dist:.42,vol:.6,size:.9,crackle:5,spread:.9};
  function sfxLaunch(pan){if(!ac||ac.state!=='running')return;if(R()<.5)return;try{rLaunch(pan||0,M1);}catch(e){}}
  function sfxBurst(pan){if(!ac||ac.state!=='running')return;try{rBurst(pan||0,M1);}catch(e){}}
  function onKey(e){if(e.key==='Escape')close();}
  function fireworks(cv){
    var dpr=Math.min(window.devicePixelRatio||1,2),W=window.innerWidth,H=window.innerHeight,ctx=cv.getContext('2d');
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineCap='round';
    var COL=['#ff6b73','#ffd36b','#ffffff','#a9c0ea','#ff9ec0','#7fe3c0'],rockets=[],parts=[],clock=0,nextA=0,nextB=.5,prev=0;
    function pick(){return COL[Math.floor(Math.random()*COL.length)];}
    function topOfText(){var b=ov&&ov.querySelector('.cri-r');return b?b.getBoundingClientRect().top:window.innerHeight*.34;}
    function launch(c){setTimeout(function(){sfxLaunch(c?(Math.random()*.6-.3):(Math.random()<.5?-.7:.7));},0);var T=c?topOfText():0,y0=c?T-50:H+4,ap=c?Math.max(18,Math.min(T-215,H*.17))*(.4+Math.random()*.6):0,h=c?Math.max(30,y0-Math.max(24,ap)):H*(.45+Math.random()*.35);rockets.push({c:c,x:c?W*(.26+Math.random()*.48):W*(Math.random()<.5?(.025+Math.random()*.06):(.915+Math.random()*.06)),y:y0,vy:-Math.sqrt(2*.05*h),vx:(Math.random()-.5)*.3,col:pick()});}
    function burst(r){setTimeout(function(){sfxBurst(r.x/W*2-1);},0);var n=46+Math.floor(Math.random()*20),c2=pick();for(var i=0;i<n;i++){var a=i/n*Math.PI*2,sp=(r.c?1.1:1.4)+Math.random()*(r.c?1.25:1.6);parts.push({x:r.x,y:r.y,px:r.x,py:r.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,k:r.c?2:1,col:i%3===0?c2:r.col});}}
    /* time-based (units of 60 fps frames) so the speed is the same on 30, 60 and 120 Hz screens; the canvas is cleared fully each frame and trails are drawn as short strokes, so nothing ghosts or flickers */
    function frame(now){
      if(!ov)return;
      var dt=prev?Math.min((now-prev)/16.667,2.5):1;prev=now;clock+=dt;
      ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
      if(clock>=nextA){launch(true);nextA+=20;}if(clock>=nextB){launch(false);nextB+=28;}
      var i,r,p,k;
      for(i=rockets.length-1;i>=0;i--){r=rockets[i];var ox=r.x,oy=r.y;r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy+=.05*dt;
        ctx.globalAlpha=.55;ctx.strokeStyle=r.col;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(r.x-r.vx*7,r.y-r.vy*7);ctx.lineTo(r.x,r.y);ctx.stroke();
        ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(r.x,r.y,2.2,0,6.3);ctx.fill();
        if(r.vy>-.6){burst(r);rockets.splice(i,1);}}
      var f=Math.pow(.985,dt),dec=.013*dt;
      for(k=0;k<COL.length;k++){var col=COL[k],any=false;ctx.strokeStyle=col;
        for(var q=3;q>=0;q--){ /* four brightness steps per colour, one path each, instead of one path per spark */
          ctx.beginPath();var has=false;
          for(i=0;i<parts.length;i++){p=parts[i];if(p.col!==col)continue;var lv=Math.min(3,Math.floor(p.life*4));if(lv!==q)continue;has=true;ctx.moveTo(p.x-p.vx*3.2,p.y-p.vy*3.2);ctx.lineTo(p.x,p.y);}
          if(has){ctx.globalAlpha=(q+1)/4;ctx.lineWidth=1.2+q*.6;ctx.stroke();}}}
      ctx.globalAlpha=1;
      for(i=parts.length-1;i>=0;i--){p=parts[i];p.px=p.x;p.py=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=f;p.vy=p.vy*f+.035*dt;p.life-=dec*p.k;if(p.life<=0)parts.splice(i,1);}
      raf=requestAnimationFrame(frame);
    }
    raf=requestAnimationFrame(frame);
  }
  function show(){
    if(ov)return;
    ov=document.createElement('div');ov.id='cr-intro';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','15 times 2 times 4 equals Graduation');
    ov.innerHTML='<canvas class="cri-fw" aria-hidden="true"></canvas><button type="button" class="cri-x" aria-label="Close">&times;</button><button type="button" class="cri-snd" aria-label="Turn sound off">Sound on</button><div class="cri-bar" aria-hidden="true"><i></i></div><div class="cri-body"><p class="cri-r">Remember</p><p class="cri-eq">15 &times; 2 &times; 4 = Graduation</p><ol class="cri-path"><li><i></i><span>Freshman</span></li><li><i></i><span>Sophomore</span></li><li><i></i><span>Junior</span></li><li><i></i><span>Senior</span></li><li class="grad"><i></i><span>Blazer Alumni!</span></li></ol><button type="button" class="cri-go">Start the game</button></div>';
    document.body.appendChild(ov);
    ov.querySelector('.cri-x').addEventListener('click',close);ov.querySelector('.cri-go').addEventListener('click',close);
    ov.addEventListener('click',function(e){if(e.target===ov)close();});
    document.addEventListener('keydown',onKey);
    var sb=ov.querySelector('.cri-snd');
    sb.addEventListener('click',function(e){e.stopPropagation();if(sb.classList.contains('wait')){muted=false;if(master)master.gain.value=.5;if(ac)ac.resume();setTimeout(syncSnd,150);return;}muted=!muted;if(master)master.gain.value=muted?0:.5;sb.textContent=muted?'Sound off':'Sound on';sb.setAttribute('aria-label',muted?'Turn sound on':'Turn sound off');if(!muted)wake();});
    ov.addEventListener('pointerdown',wake);document.addEventListener('keydown',wake);
    if(!reduce){audioStart();setTimeout(syncSnd,250);}else sb.hidden=true;
    ov.querySelector('.cri-x').focus();
    if(!reduce)fireworks(ov.querySelector('.cri-fw'));else ov.querySelector('.cri-fw').hidden=true;
    ov.querySelector('.cri-bar i').style.animationDuration=(SHOW/1000)+'s';
    timer=setTimeout(close,SHOW);
  }
  /* First entry for a player (same email and name): show the pop-up once. After that it stays off unless the player turns it back on with the 15 x 2 x 4 = Graduation button. Saved on the server for signed-in players, in this browser otherwise. */
  var LKEY='zk-cr-intro-off',pref=null,tgl=document.getElementById('cr-intro-tgl');
  function lsGet(){try{return localStorage.getItem(LKEY);}catch(e){return null;}}
  function lsSet(off){try{localStorage.setItem(LKEY,off?'1':'0');}catch(e){}}
  function loadPref(cb){
    function local(){var v=lsGet();cb({srv:false,first:v===null,off:v==='1'});}
    if(!window.fetch)return local();
    fetch('/api/intro',{credentials:'same-origin',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null;}).then(function(d){if(d&&d.ok)cb({srv:true,first:!!d.first,off:!!d.off});else local();}).catch(local);
  }
  function savePref(off){
    pref.off=off;pref.first=false;if(!pref.srv){lsSet(off);return;}
    fetch('/api/intro',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({off:off})}).catch(function(){});
  }
  function syncTgl(){if(!tgl||!pref)return;tgl.hidden=false;[].forEach.call(tgl.querySelectorAll('button'),function(b){var on=(b.getAttribute('data-v')==='off')===pref.off;b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('is-on',on);});}
  function enter(){
    loadPref(function(p){
      if(location.hash!=='#college-readiness'||window.__wgIn!==true)return;
      pref=p;var showNow=!p.off;
      if(showNow){show();if(p.first)savePref(true);}  /* first visit: show once, then keep it off for next time */
      syncTgl();
    });
  }
  if(tgl)tgl.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('button[data-v]');if(!b||!pref)return;
    var wantOff=b.getAttribute('data-v')==='off';if(wantOff===pref.off)return;
    savePref(wantOff);syncTgl();
    if(!wantOff&&!ov)show();  /* turning it on plays it now so the player sees what they switched on */
  });
  var last=location.hash;
  function check(){var h=location.hash;if(h==='#college-readiness'&&last!=='#college-readiness')enter();else if(h!=='#college-readiness')close();last=h;}
  window.addEventListener('hashchange',check);
  window.addEventListener('wgauth',function(){if(location.hash==='#college-readiness'&&window.__wgIn===true&&!ov)enter();});
  if(location.hash==='#college-readiness')enter();
})();

/* Briefing-video posters belong to other pages: fetch them after the home page has finished loading (or right away if their page is open) so they never compete with the hero photo */
(function(){
  function set(v){var p=v.getAttribute('data-poster');if(p){v.setAttribute('poster',p);v.removeAttribute('data-poster');}}
  function all(){[].forEach.call(document.querySelectorAll('video[data-poster]'),set);}
  function visible(){[].forEach.call(document.querySelectorAll('video[data-poster]'),function(v){if(v.offsetParent!==null)set(v);});}
  window.addEventListener('hashchange',function(){setTimeout(visible,0);});
  function later(){setTimeout(all,1200);}
  if(document.readyState==='complete')later();else window.addEventListener('load',later);
  visible();
})();

/* Consulting inquiry pop-up (Hire me / Pro bono) */
(function(){
  var ov=document.getElementById('inqOv');if(!ov)return;
  var $=function(i){return document.getElementById(i)};
  var last=null;
  function open(type,ttl,btn){last=btn||null;$('inqT').textContent=ttl;$('inqType').value=type;$('inqForm').hidden=false;$('inqDone').hidden=true;$('inqErr').textContent='';
    ['inqName','inqEmail','inqAbout'].forEach(function(i){$(i).classList.remove('miss')});ov.hidden=false;document.body.style.overflow='hidden';setTimeout(function(){$('inqName').focus()},30);}
  function close(){ov.hidden=true;document.body.style.overflow='';if(last)last.focus();}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-inq]');if(b){e.preventDefault();open(b.getAttribute('data-inq'),b.getAttribute('data-ttl')||'Hire me',b);}});
  $('inqX').onclick=close;$('inqClose').onclick=close;
  ov.addEventListener('mousedown',function(e){if(e.target===ov)close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ov.hidden)close();});
  var busy=false;
  $('inqSend').onclick=function(){
    if(busy)return;
    var v={name:$('inqName').value.trim(),org:$('inqOrg').value.trim(),email:$('inqEmail').value.trim(),type:$('inqType').value,about:$('inqAbout').value.trim(),timeline:$('inqTime').value.trim(),website:$('inqWeb').value};
    var bad=[];if(!v.name)bad.push('inqName');if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email))bad.push('inqEmail');if(v.about.length<5)bad.push('inqAbout');
    ['inqName','inqEmail','inqAbout'].forEach(function(i){$(i).classList.toggle('miss',bad.indexOf(i)>-1)});
    if(bad.length){$('inqErr').textContent=bad[0]==='inqName'?'Please enter your name.':bad[0]==='inqEmail'?'Please enter a valid email address.':'Please describe the decision or program in a few words.';$(bad[0]).focus();return;}
    $('inqErr').textContent='';busy=true;$('inqSend').textContent='Sending...';
    var done=function(){busy=false;$('inqSend').textContent='Send inquiry';$('inqForm').hidden=true;$('inqDone').hidden=false;['inqName','inqOrg','inqEmail','inqAbout','inqTime'].forEach(function(i){$(i).value=''});};
    var fail=function(m){busy=false;$('inqSend').textContent='Send inquiry';$('inqErr').textContent=m||'Your inquiry could not be sent. Please try again.';};
    if(location.hostname.indexOf('zacharykarazsia.com')<0){setTimeout(done,400);return;}
    fetch('/api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(r.ok&&j.ok)done();else fail(j.error);});}).catch(function(){fail();});
  };
})();
