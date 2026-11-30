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

  /* Pages: one view per hash, e.g. #research, #publications */
  var views={};
  document.querySelectorAll('.view').forEach(function(v){views[v.id.replace('v-','')]=v;});
  var rootOf={home:'home',about:'about',cv:'about',research:'research',publications:'research','working-papers':'research',talks:'research','model-un':'model-un',wargames:'wargames',games:'wargames',tools:'wargames',teaching:'teaching',courses:'teaching',philosophy:'teaching',service:'service',contact:'about'};
  var nav=document.getElementById('nav');

  function route(){
    var h=(location.hash||'#home').slice(1);
    if(!views[h])h='home';
    Object.keys(views).forEach(function(k){views[k].classList.toggle('active',k===h);});
    document.querySelectorAll('.menu .top').forEach(function(a){a.classList.toggle('active',a.dataset.root===rootOf[h]);});
    var t=views[h].dataset.title||'';
    var tmp=document.createElement('div');tmp.innerHTML=t;
    document.title=(h==='home'?'':tmp.textContent+' · ')+'Zachary Karazsia';
    menu.classList.remove('open');burger.setAttribute('aria-expanded',false);
    document.querySelectorAll('.dd.open').forEach(function(o){o.classList.remove('open');});
    document.body.classList.toggle('on-home',h==='home');
    window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',route);
  window.addEventListener('scroll',function(){nav.classList.toggle('scrolled',window.scrollY>10);},{passive:true});
  document.getElementById('year').textContent=new Date().getFullYear();
  route();
})();
