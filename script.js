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
  var rootOf={home:'home',about:'about',research:'research',publications:'research','working-papers':'research',talks:'research','model-un':'model-un',wargames:'wargames','taiwan-invasion':'wargames',maro:'wargames',cyberwar:'wargames',counterinsurgency:'wargames',countdown:'wargames',teaching:'teaching',courses:'teaching',philosophy:'teaching',service:'service',news:'news'};
  var nav=document.getElementById('nav');

  /* Sub-tabs: About Me, Teaching, Research, Service and Model UN show a row of sub-tabs at the top; only the chosen sub-tab's content is displayed */
  var alias={courses:['teaching','courses'],'current-courses':['teaching','current-courses'],'all-courses':['teaching','all-courses'],philosophy:['teaching','philosophy'],appointments:['about','appointments'],cv:['about','cv'],contact:['about','contact'],'research-themes':['research','themes'],publications:['research','publications'],'working-papers':['research','working-papers'],talks:['research','talks'],grants:['research','grants'],'professional-service':['service','professional'],'vsu-service':['service','vsu'],'gsu-service':['service','gsu'],memberships:['service','memberships'],'mun-partners':['model-un','partners'],'news-upcoming':['news','upcoming'],'news-genocide':['news','news-genocide'],'news-un':['news','news-un'],'news-archive':['news','news-archive'],'mun-program':['model-un','program'],'mun-accomplishments':['model-un','accomplishments'],'mun-awards':['model-un','awards'],'mun-trips':['model-un','trips'],'mun-learning-lab':['model-un','learning-lab'],'mun-management':['model-un','management']};
  var subs={};
  ['about','teaching','research','service','model-un'].forEach(function(v){
    var view=views[v],wrap=view&&view.querySelector('.wrap');if(!wrap)return;
    var kids=[].slice.call(wrap.children),panes={},order=[],cur=null;
    function mk(key,label){var p=document.createElement('div');p.className='subpane';p.dataset.key=key;p.dataset.label=label||'';panes[key]=p;order.push(key);return p;}
    cur=mk('overview','Overview');
    kids.forEach(function(k){
      if(k.matches&&k.matches('h3.sp')&&k.id&&k.id.indexOf('sec-')===0){cur=mk(k.id.slice(4),k.textContent.trim());}
      cur.appendChild(k);
    });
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
    subs[v]={panes:panes,tabs:tabs};
  });

  function route(){
    var h=(location.hash||'#home').slice(1);
    var secId=null;
    if(alias[h]){secId='sec-'+alias[h][1];h=alias[h][0];}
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
  var h='<div class="as-top"><div><h4>VSU Model UN Award Summary</h4><p>National Model United Nations and Florida Model UN conferences'+(max?', '+min+'\u2013'+max:'')+'</p></div><div class="as-total"><b>'+items.length+'</b><span>Total awards</span></div></div><div class="as-grid">';
  cats.forEach(function(c,i){h+='<div class="as-tile"><b>'+counts[i]+'</b><i></i><span>'+c.label+'</span><em>'+c.note+'</em></div>';});
  if(other)h+='<div class="as-tile"><b>'+other+'</b><i></i><span>Other Awards</span><em>Additional recognition</em></div>';
  h+='</div>';
  /* Travel reach: computed from #trip-list ("City, ST" = United States; "City, Country" = that country) */
  var tl=document.getElementById('trip-list'),mapNode=null;
  if(tl){
    var cities=[],ctry=[];
    [].slice.call(tl.querySelectorAll('li')).forEach(function(li){
      var m=li.querySelector('.mono'),t=li.textContent.replace(m?m.textContent:'','').trim();
      if(!t)return;
      var parts=t.split(','),last=(parts[parts.length-1]||'').trim(),c=/^([A-Z]{2}|D\.C\.)$/.test(last)?'United States':last;
      if(cities.indexOf(t)<0)cities.push(t);
      if(ctry.indexOf(c)<0)ctry.push(c);
    });
    /* Map: land shapes are cloned from the hidden #world-land group; dots are placed from the lat/lon lookup below */
    var geo={'New York City, NY':[40.71,-74.01],'Washington, D.C.':[38.91,-77.04],'Tallahassee, FL':[30.44,-84.28],'Kobe, Japan':[34.69,135.19],'Banff, Canada':[51.18,-115.57],'Gainesville, FL':[29.65,-82.32],'Atlanta, GA':[33.75,-84.39]};
    var land=document.getElementById('world-land'),K=4;
    function px(ll){return [(ll[1]+180)*K,(90-ll[0])*K];}
    function nm(c){return c==='United States'?'United States of America':c;}
    function mapSvg(vb,label,inset){
      var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox',vb);svg.setAttribute('role','img');svg.setAttribute('aria-label',label);svg.setAttribute('class','tm-svg');
      var g=land.cloneNode(true);g.removeAttribute('id');g.setAttribute('class','tm-land');
      [].slice.call(g.querySelectorAll('path')).forEach(function(p){if(ctry.map(nm).indexOf(p.getAttribute('data-n'))>-1)p.setAttribute('class','v');});
      svg.appendChild(g);
      var box=vb.split(' ').map(Number),sc=box[2]/(inset?100:1440);
      cities.forEach(function(c){
        var ll=geo[c];if(!ll)return;var p=px(ll);
        var inInset=p[0]>=346&&p[0]<=446&&p[1]>=180&&p[1]<=256;
        if(inset&&!inInset)return;
        var d=document.createElementNS('http://www.w3.org/2000/svg','g');d.setAttribute('class','tm-pin');
        var ring=document.createElementNS('http://www.w3.org/2000/svg','circle');ring.setAttribute('cx',p[0]);ring.setAttribute('cy',p[1]);ring.setAttribute('r',(inset?2.2:13));ring.setAttribute('class','tm-halo');
        var dot=document.createElementNS('http://www.w3.org/2000/svg','circle');dot.setAttribute('cx',p[0]);dot.setAttribute('cy',p[1]);dot.setAttribute('r',inset?1.1:6);dot.setAttribute('class','tm-dot');
        var tt=document.createElementNS('http://www.w3.org/2000/svg','title');tt.textContent=c;
        d.appendChild(ring);d.appendChild(dot);d.appendChild(tt);svg.appendChild(d);
        if(inset||!inInset){
          var t=document.createElementNS('http://www.w3.org/2000/svg','text');
          t.textContent=c.split(',')[0];t.setAttribute('class','tm-lbl');
          var right=!(c.indexOf('Kobe')===0);
          t.setAttribute('x',p[0]+(inset?(c.indexOf('Tallahassee')===0?-3:3):(right?20:-20)));
          t.setAttribute('y',p[1]+(inset?1.2:-16));
          if(inset&&(c.indexOf('Tallahassee')===0))t.setAttribute('text-anchor','end');
          else if(!inset&&!right)t.setAttribute('text-anchor','end');
          if(inset)t.setAttribute('style','font-size:3.6px');
          svg.appendChild(t);
        }
      });
      if(!inset){
        var r=document.createElementNS('http://www.w3.org/2000/svg','rect');r.setAttribute('x',346);r.setAttribute('y',180);r.setAttribute('width',100);r.setAttribute('height',76);r.setAttribute('class','tm-frame');svg.appendChild(r);
      }
      return svg;
    }
    if(land&&cities.length){
      var wrap=document.createElement('div');wrap.className='tm';
      var a=document.createElement('figure');a.className='tm-world';a.appendChild(mapSvg('0 40 1440 560','World map of conference cities traveled to',false));
      var b2=document.createElement('figure');b2.className='tm-inset';b2.appendChild(mapSvg('346 180 100 76','Map of conference cities in the eastern United States',true));
      var cap=document.createElement('figcaption');cap.textContent='Eastern United States';b2.appendChild(cap);
      wrap.appendChild(a);wrap.appendChild(b2);mapNode=wrap;
    }
        if(cities.length)h+='<div class="as-sub"><h5>Where We\u2019ve Traveled</h5></div><div class="as-grid as-travel"><div class="as-tile"><b>'+ctry.length+'</b><i></i><span>Countries Traveled To</span><em>'+ctry.join(' \u00b7 ')+'</em></div><div class="as-tile"><b>'+cities.length+'</b><i></i><span>Conference Cities Traveled To</span><em>'+cities.join(' \u00b7 ')+'</em></div></div>';
  }
  box.innerHTML=h;
  if(mapNode)box.appendChild(mapNode);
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
    last=btn;var my=++token;t.textContent=btn.dataset.title||'';m.hidden=false;document.body.classList.add('lb-open');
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
  var DUR=15000,cur=0,elapsed=0,last=0,pinned=false,reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(i){cur=(i+slides.length)%slides.length;elapsed=0;if(bar)bar.style.width='0%';slides.forEach(function(s,k){s.classList.toggle('active',k===cur);s.tabIndex=k===cur?0:-1;s.setAttribute('aria-hidden',k===cur?'false':'true');});dots.forEach(function(d,k){d.classList.toggle('on',k===cur);});}
  function tick(t){
    var dt=last?Math.min(t-last,250):0;last=t;
    if(!pinned&&!document.hidden&&box.offsetParent!==null&&!document.body.classList.contains('lb-open')){elapsed+=dt;if(bar)bar.style.width=Math.min(100,elapsed/DUR*100)+'%';if(elapsed>=DUR)go(cur+1);}
    requestAnimationFrame(tick);
  }
  dots.forEach(function(d,k){d.addEventListener('click',function(){pinned=true;go(k);});});
  document.addEventListener('click',function(e){if(pinned&&!e.target.closest('.rot-thumbs'))pinned=false;});
  go(0);
  if(reduce){box.classList.add('no-auto');return;}
  requestAnimationFrame(tick);
})();

/* Study Programs & Conferences: city cards built from #trip-list (add an <li> there and a card appears; most-visited first) */
(function(){
  var tl=document.getElementById('trip-list');if(!tl)return;
  var rows=[];
  [].slice.call(tl.querySelectorAll('li')).forEach(function(li,i){
    var m=li.querySelector('.mono'),n=parseInt(m?m.textContent:'',10)||1,t=li.textContent.replace(m?m.textContent:'','').trim();if(!t)return;
    var parts=t.split(','),last=(parts[parts.length-1]||'').trim(),us=/^([A-Z]{2}|D\.C\.)$/.test(last);
    var city=us&&last==='D.C.'?t:parts.slice(0,-1).join(',').trim()||t;
    rows.push({n:n,city:us&&last!=='D.C.'?parts.slice(0,-1).join(',').trim():(last==='D.C.'?parts.slice(0,-1).join(',').trim()+', D.C.':parts[0].trim()),region:us?(last==='D.C.'?'District of Columbia':last):last,country:us?'United States':last,us:us,i:i});
  });
  if(!rows.length)return;

  /* Original, generic skyline illustrations for each city (classes f/m/n/a/s are coloured in styles.css) */
  function trees(xs,y){return xs.map(function(x){return '<polygon class="n" points="'+(x-12)+','+y+' '+x+','+(y-48)+' '+(x+12)+','+y+'"/>';}).join('');}
  var SC={
    'new york':'<circle class="s" cx="338" cy="30" r="13"/><g class="f"><rect x="14" y="72" width="26" height="48"/><rect x="46" y="58" width="22" height="62"/><rect x="74" y="78" width="30" height="42"/><rect x="296" y="68" width="28" height="52"/><rect x="330" y="84" width="24" height="36"/><rect x="360" y="64" width="26" height="56"/></g><g class="m"><rect x="146" y="64" width="54" height="56"/><rect x="156" y="48" width="34" height="16"/><rect x="164" y="34" width="18" height="14"/><rect x="171.5" y="12" width="3" height="22"/><polygon points="238,120 238,50 252,10 266,50 266,120"/></g><g class="n"><rect x="96" y="86" width="38" height="34"/><rect x="206" y="92" width="26" height="28"/><rect x="272" y="88" width="30" height="32"/><rect x="30" y="98" width="52" height="22"/><rect x="316" y="100" width="64" height="20"/></g>',
    'washington':'<circle class="s" cx="60" cy="32" r="13"/><g class="f"><rect x="10" y="84" width="40" height="36"/><rect x="350" y="86" width="40" height="34"/></g><g class="m"><polygon points="112,120 118,34 124,14 130,34 136,120"/><rect x="228" y="94" width="150" height="26"/><rect x="214" y="104" width="178" height="16"/><rect x="274" y="76" width="50" height="18"/><path d="M270 76 Q299 30 328 76 Z"/><rect x="296" y="24" width="6" height="14"/></g><g class="n"><rect x="0" y="108" width="400" height="12"/></g>'+'<g class="n">'+'<circle cx="190" cy="104" r="10"/><circle cx="176" cy="108" r="9"/><circle cx="204" cy="108" r="9"/></g>',
    'tallahassee':'<circle class="s" cx="338" cy="30" r="13"/><g class="f"><rect x="14" y="88" width="30" height="32"/><rect x="354" y="90" width="30" height="30"/></g><g class="m"><rect x="262" y="26" width="36" height="94"/><rect x="270" y="16" width="20" height="10"/><rect x="154" y="88" width="84" height="32"/><path d="M174 88 Q196 56 218 88 Z"/><rect x="194" y="46" width="4" height="12"/></g><ellipse class="m" cx="96" cy="74" rx="52" ry="28"/><g class="n"><rect x="92" y="84" width="9" height="36"/></g><g class="moss"><path d="M56 88 v22 M70 96 v22 M84 98 v22 M108 98 v22 M122 96 v20 M136 90 v18"/></g>',
    'kobe':'<circle class="s" cx="64" cy="30" r="13"/><polygon class="f" points="0,96 60,52 118,82 190,42 262,80 330,48 400,86 400,96"/><rect class="m" x="0" y="96" width="400" height="24"/><polygon class="a" points="176,96 188,58 185,42 215,42 212,58 224,96 215,96 205,62 195,62 185,96"/><rect class="a" x="182" y="30" width="36" height="12"/><rect class="a" x="199" y="14" width="2" height="16"/><g class="n"><polygon points="276,104 330,104 322,112 284,112"/><rect x="296" y="92" width="14" height="12"/><rect x="316" y="96" width="8" height="8"/></g><g class="w"><path d="M10 104 h40 M70 110 h50 M130 104 h36 M230 108 h30 M340 112 h44"/></g>',
    'banff':'<circle class="s" cx="352" cy="24" r="12"/><polygon class="f" points="0,92 50,42 92,70 142,22 192,72 232,46 292,18 352,66 400,40 400,120 0,120"/><g class="snow"><polygon points="142,22 128,46 136,42 143,50 150,42 157,46"/><polygon points="292,18 278,44 286,40 293,48 300,40 308,44"/><polygon points="50,42 40,58 47,54 52,60 58,54 62,58"/></g><rect class="m" x="0" y="98" width="400" height="22"/>'+'__TREES__',
    'gainesville':'<circle class="s" cx="60" cy="30" r="13"/><g class="f"><rect x="14" y="90" width="34" height="30"/><rect x="56" y="82" width="26" height="38"/></g><g class="m"><rect x="326" y="58" width="24" height="62"/><polygon points="322,58 338,34 354,58"/><rect x="336.5" y="24" width="3" height="10"/></g><ellipse class="m" cx="193" cy="60" rx="86" ry="34"/><g class="n"><rect x="186" y="74" width="14" height="46"/><rect x="100" y="102" width="60" height="18"/><rect x="250" y="104" width="60" height="16"/></g><g class="moss"><path d="M120 78 v28 M138 88 v28 M156 92 v26 M176 94 v26 M212 94 v26 M230 90 v26 M248 84 v26 M262 76 v22"/></g>',
    'atlanta':'<circle class="s" cx="338" cy="28" r="13"/><g class="f"><rect x="12" y="76" width="26" height="44"/><rect x="44" y="62" width="22" height="58"/><rect x="334" y="70" width="28" height="50"/><rect x="368" y="84" width="22" height="36"/></g><g class="m"><polygon points="146,120 146,46 162,14 178,46 178,120"/><rect x="161" y="2" width="2" height="12"/><rect x="214" y="52" width="40" height="68"/><rect x="224" y="38" width="20" height="14"/><rect x="233" y="22" width="3" height="16"/><rect x="278" y="70" width="40" height="50"/></g><g class="n"><rect x="76" y="88" width="46" height="32"/><rect x="184" y="90" width="24" height="30"/><rect x="258" y="96" width="14" height="24"/><rect x="322" y="102" width="58" height="18"/></g>'
  };
  SC['banff']=SC['banff'].replace('__TREES__','<g class="n">'+trees([18,40,66,338,364,388],120)+'</g>');
  var GEN='<circle class="s" cx="338" cy="30" r="13"/><g class="f"><rect x="20" y="70" width="30" height="50"/><rect x="60" y="56" width="24" height="64"/><rect x="300" y="64" width="30" height="56"/></g><g class="m"><rect x="120" y="48" width="44" height="72"/><rect x="176" y="68" width="40" height="52"/><rect x="230" y="40" width="40" height="80"/></g><g class="n"><rect x="90" y="92" width="26" height="28"/><rect x="274" y="88" width="24" height="32"/><rect x="340" y="98" width="46" height="22"/></g>';
  function art(city){var k=Object.keys(SC).filter(function(x){return city.toLowerCase().indexOf(x)===0;})[0];return '<span class="tc-art" aria-hidden="true"><svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice" focusable="false">'+(k?SC[k]:GEN)+'</svg></span>';}
  rows.sort(function(a,b){return b.n-a.n||a.i-b.i;});
  var total=rows.reduce(function(s,r){return s+r.n;},0),ctry=[];rows.forEach(function(r){if(ctry.indexOf(r.country)<0)ctry.push(r.country);});
  var max=rows[0].n,wrap=document.createElement('div');wrap.className='trip-wrap';
  var stat=document.createElement('p');stat.className='trip-stat';
  stat.innerHTML='<b>'+total+'</b> trips <i>&middot;</i> <b>'+rows.length+'</b> cities <i>&middot;</i> <b>'+ctry.length+'</b> '+(ctry.length===1?'country':'countries');
  wrap.appendChild(stat);
  var grid=document.createElement('ul');grid.className='trip-cards';
  rows.forEach(function(r){
    var li=document.createElement('li');li.className='trip-card'+(r.us?'':' intl');
    var SN={AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming'};var place=r.us?(SN[r.region]?SN[r.region]+', United States':'United States'):r.country;
    li.innerHTML=art(r.city)+'<span class="tc-n">'+r.n+'</span><span class="tc-u">'+(r.n===1?'trip':'trips')+'</span><h4></h4><p class="tc-p"></p><span class="tc-tag mono">'+(r.us?'Domestic':'International')+'</span><span class="tc-bar"><i style="width:'+Math.round(r.n/max*100)+'%"></i></span>';
    li.querySelector('h4').textContent=r.city;li.querySelector('.tc-p').textContent=place;
    grid.appendChild(li);
  });
  wrap.appendChild(grid);
  tl.parentNode.insertBefore(wrap,tl);tl.style.display='none';
})();
