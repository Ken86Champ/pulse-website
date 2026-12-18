(function(){
  'use strict';
  var d=document, w=window, root=d.documentElement;
  var RM=w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id){return d.getElementById(id)}
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function lerp(a,b,t){return a+(b-a)*t}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  function seg(p,a,b){return clamp((p-a)/(b-a),0,1)}

  /* ---------- Kapitel ---------- */
  var CH=[
    {t:'07:30',l:'Tag starten',h:'startet deinen Tag.',ds:'Kennt deinen Plan und deine Erholung und setzt den Fokus, bevor du daran denken musst.',app:'heute',an:'Heute',n:'Training 18:00 eingeplant · Erinnerung 17:30',na:.6},
    {t:'12:30',l:'Essen per Foto',h:'versteht dein Essen.',ds:'Ein Foto genügt. PULSE schätzt die Mahlzeit ein und trägt sie direkt in deine App ein.',app:'ernaehrung',an:'Ernährung',n:'Mittagessen erfasst · 600–700 kcal',na:.5},
    {t:'18:40',l:'Training mit Übungsvideo',h:'zeigt dir die Übung.',ds:'Schau dir die Bewegung im Video an. Danach sagst du PULSE per Sprachnachricht, wie viele Wiederholungen du mit welchem Gewicht geschafft hast.',app:'workout',an:'Workout',n:'Bankdrücken · Satz 3 gespeichert',na:.4},
    {t:'21:30',l:'Erholung',h:'denkt an deine Erholung.',ds:'Am Abend zieht PULSE Bilanz und bereitet den nächsten Tag vor, inklusive Schlaf.',app:'recovery',an:'Erholung',n:'Schlafziel gesetzt · Licht aus 23:00',na:.1},
    {t:'Sa',l:'Laborbefund',h:'liest deine Laborwerte.',ds:'Befund hochladen, PULSE ordnet die Werte ein und sagt dir, was du mit deinem Arzt besprechen solltest.',app:'longevity',an:'Longevity',n:'Befund eingeordnet · 4 von 6 im Bereich',na:.4}
  ];
  var tl=$('tl'), prog=$('prog');
  CH.forEach(function(c){
    var li=d.createElement('li');li.innerHTML='<span>'+c.t+'</span>'+c.l;tl.appendChild(li);
    var i=d.createElement('i');i.innerHTML='<b></b>';prog.appendChild(i);
  });
  var tlItems=[].slice.call(tl.children), progBars=[].slice.call(prog.querySelectorAll('b'));
  var chaps=[].slice.call(d.querySelectorAll('.chap'));
  var appImgs=[].slice.call(d.querySelectorAll('#app img'));
  var dH=$('dH'), dDs=$('dDs'), appName=$('appName');
  var cst=$('cst'), ntf=$('ntf'), ntfT=$('ntfT'), appPh=$('app');
  var typers=chaps.map(function(c){var t=d.createElement('div');t.className='m i typing hide';t.innerHTML='<i></i><i></i><i></i>';c.appendChild(t);return t});
  chaps.forEach(function(c){c.querySelectorAll('.m').forEach(function(m){m.classList.add('pop')})});
  function setTyping(on){cst.textContent=on?'schreibt …':'online';cst.classList.toggle('typ',on)}
  var ntfOn=false, ntfTxt='';
  function setNtf(on,txt){
    if(txt&&txt!==ntfTxt){ntfTxt=txt;ntfT.textContent=txt}
    if(on===ntfOn)return;ntfOn=on;ntf.classList.toggle('on',on);
    if(on){appPh.classList.remove('flash');void appPh.offsetWidth;appPh.classList.add('flash')}
  }

  /* ---------- Ring-Knoten ---------- */
  var NODES=['Daten','Einordnung','Plan','Tägliche Führung','Ergebnis'];
  var ring=$('ring'), nodeEls=[];
  NODES.forEach(function(n,i){
    var a=-Math.PI/2+i*2*Math.PI/5, x=320+250*Math.cos(a), y=320+250*Math.sin(a);
    var e=d.createElement('span');e.className='node';e.style.left=x+'px';e.style.top=y+'px';
    var b=d.createElement('b');b.textContent=n;
    b.className='nb'+i;
    e.appendChild(b);ring.appendChild(e);nodeEls.push(e);
  });
  /* Datenchips fliegen in die App */
  var CHIPS=[
    {s:'Apple Watch',v:'HRV 60 ms',c:'#3ad29f',a:-54,m:[178,92]},
    {s:'Schlaf',v:'6 h 34 min',c:'#8f7bff',a:18,m:[468,118]},
    {s:'Waage',v:'78,3 kg',c:'#f2b85b',a:90,m:[505,420]},
    {s:'Labor',v:'Vitamin D 27 ng/ml',c:'#ff7a8a',a:162,m:[320,660]},
    {s:'Check-in',v:'Energie 7/10',c:'#5bc8f2',a:234,m:[132,420]}
  ];
  var chipEls=CHIPS.map(function(c){
    var e=d.createElement('span');e.className='chip';
    e.innerHTML='<i style="background:'+c.c+';box-shadow:0 0 12px '+c.c+'"></i><span><small>'+c.s+'</small><b>'+c.v+'</b></span>';
    ring.appendChild(e);return e;
  });
  var STAGE=[
    {app:'hrv',k:'Daten',t:'Apple Watch, Waage, Labor und Check-in an einem Ort.'},
    {app:'longevity',k:'Einordnung',t:'Vitamin D liegt unter dem Referenzbereich. Besprich das mit deinem Arzt.'},
    {app:'training',k:'Plan',t:'Neue Werte eingerechnet: Training und Kalorienziel für heute angepasst.'},
    {app:'heute',k:'Tägliche Führung',t:'Erinnerung um 17:30, Eiweiss im Blick, Licht aus um 23 Uhr.'},
    {app:'koerper',k:'Ergebnis',t:'Gewicht, Körperfett und Blutwerte zeigen, was sich verändert.'}
  ];
  var rtK=$('rtK'), rtT=$('rtT'), curStage=-1, landed=0;

  /* ---------- Keyframes: [p, x, y, s, o] (oben links, Canvas-Koordinaten) ---------- */
  var KD={
    hcopy:[[0,120,205,1,1],[.09,80,150,1.14,0]],
    htrust:[[0,120,822,1,1],[.05,120,842,1,0]],
    pline:[[0,0,618,1,1],[.07,0,618,1,0]],
    chatph:[[0,805,142,1,1],[.13,555,112,1.06,1],[.66,555,112,1.06,1],[.72,330,112,.62,0]],
    app:[[0,1036,190,.86,1],[.13,985,92,.8,1],[.64,985,92,.8,1],[.72,595,112,.54,1],[.87,595,112,.54,1],[.9,595,112,.44,0]],
    applabel:[[.10,1000,780,1,0],[.15,1000,760,1,1],[.64,1000,760,1,1],[.68,1000,760,1,0]],
    dcopy:[[.10,120,210,1,0],[.15,120,180,1,1],[.64,120,180,1,1],[.68,120,160,1,0]],
    prog:[[.12,120,104,1,0],[.15,120,104,1,1],[.64,120,104,1,1],[.67,120,104,1,0]],
    ring:[[.66,440,130,.78,0],[.74,440,130,.86,1],[.87,440,130,.86,1],[.91,440,130,.96,0]],
    rcopy:[[.70,120,330,1,0],[.76,120,306,1,1],[.86,120,306,1,1],[.89,120,290,1,0]],
    rcard:[[.72,1095,350,1,0],[.78,1095,330,1,1],[.86,1095,330,1,1],[.89,1095,320,1,0]],
    goal:[[.83,694,772,.9,0],[.85,694,762,1,1],[.875,694,762,1,1],[.9,694,762,1,0]],
    rtip:[[.75,1095,540,1,0],[.785,1095,520,1,1],[.86,1095,520,1,1],[.89,1095,510,1,0]]
  };
  var KM={
    hcopy:[[0,24,96,1,1],[.09,10,60,1.08,0]],
    htrust:[[0,24,900,1,0]],
    pline:[[0,0,2000,1,0]],
    chatph:[[0,-52,310,.565,1],[.13,35,166,.86,1],[.66,35,166,.86,1],[.72,35,166,.6,0]],
    app:[[0,134,310,.49,1],[.08,150,310,.49,0],[.66,35,182,.3,0],[.72,35,182,.36,1],[.87,35,182,.36,1],[.9,35,182,.3,0]],
    applabel:[[0,50,2000,1,0]],
    dcopy:[[.10,24,104,1,0],[.15,24,94,1,1],[.64,24,94,1,1],[.68,24,84,1,0]],
    prog:[[.12,24,78,1,0],[.15,24,78,1,1],[.64,24,78,1,1],[.67,24,78,1,0]],
    ring:[[.66,-120,200,.5,0],[.74,-120,200,.56,1],[.87,-120,200,.56,1],[.91,-120,200,.62,0]],
    rcopy:[[.70,24,104,1,0],[.76,24,94,1,1],[.86,24,94,1,1],[.89,24,84,1,0]],
    rcard:[[0,0,2000,1,0]],
    goal:[[.83,135,744,.9,0],[.85,135,736,1,1],[.875,135,736,1,1],[.9,135,736,1,0]],
    rtip:[[.75,24,772,1,0],[.78,24,752,1,1],[.83,24,752,1,1],[.85,24,744,1,0]]
  };
  var els={};Object.keys(KD).forEach(function(k){els[k]=$(k)});

  function sample(kf,p){
    if(p<=kf[0][0])return kf[0];
    for(var i=1;i<kf.length;i++){
      if(p<=kf[i][0]){var a=kf[i-1],b=kf[i],t=ease((p-a[0])/(b[0]-a[0]||1));
        return [p,lerp(a[1],b[1],t),lerp(a[2],b[2],t),lerp(a[3],b[3],t),lerp(a[4],b[4],t)]}
    }
    return kf[kf.length-1];
  }

  var cv=$('cv'), stage=$('stage'), act=d.querySelector('.act1'), nav=$('nav');
  var bgLight=$('bgLight'), bgGlow=$('bgGlow'), badge=$('badge'), white=$('white');
  var arc=$('arc'), rPct=$('rPct'), rBar=$('rBar');
  var mobile=false, tablet=false, vw=0, vh=0, cvS=1;
  // Wider portrait/square displays get a full-width composition, not a stretched handset.
  var KT=Object.assign({},KM,{
    hcopy:[[0,100,96,1,1],[.09,100,84,1,0]],
    chatph:[[0,129,330,.52,1],[.13,215,166,.86,1],[.66,215,166,.86,1],[.72,215,166,.6,0]],
    app:[[0,307,330,.47,1],[.08,319,330,.47,0],[.66,215,182,.3,0],[.72,215,182,.36,1],[.87,215,182,.36,1],[.9,215,182,.3,0]]
  });

  function layout(){
    vw=w.innerWidth; vh=stage.clientHeight||w.innerHeight;
    tablet = vw>=600 && vw<=1100 && vw/vh<=1.22;
    mobile = tablet || (vw<600 && vw/vh<1.22) || vw/vh<.8;
    root.classList.toggle('mlay',mobile);
    root.classList.toggle('tlay',tablet);
    var W=tablet?760:mobile?400:1440, H=mobile?860:900;
    cv.style.width=W+'px';cv.style.height=H+'px';
    cvS=Math.min(vw/W,vh/H);
    if(!mobile) cvS=Math.min(cvS,1.35);
    cv.style.transform='translate(-50%,-50%) scale('+cvS+')';
  }

  var curChap=-1, curApp='';
  function setChap(i){
    if(i===curChap)return;curChap=i;
    chaps.forEach(function(c,k){c.classList.toggle('on',k===i)});
    if(i<CH.length){
      var c=CH[i];
      dH.classList.remove('go');
      dH.innerHTML='PULSE<span>'+c.h.split(' ').map(function(x,k){return '<i class="wd" style="font-style:normal;transition-delay:'+(k*70)+'ms">'+x+'</i>'}).join(' ')+'</span>';
      void dH.offsetWidth;dH.classList.add('go');
      dDs.classList.add('fade');dDs.textContent=c.ds;void dDs.offsetWidth;dDs.classList.remove('fade');
      tlItems.forEach(function(li,k){li.className=k<i?'dn':k===i?'on':''});
      setApp(c.app,c.an);
    }
  }
  function setApp(k,n){
    if(k===curApp)return;curApp=k;
    appImgs.forEach(function(im){im.classList.toggle('on',im.dataset.k===k)});
    if(n)appName.textContent=n;
  }
  function showMsgs(i,frac){
    var ms=chaps[i].querySelectorAll('.m:not(.typing)'), typ=false;
    for(var k=0;k<ms.length;k++){
      var a=parseFloat(ms[k].dataset.a||0), hid=frac<a;
      ms[k].classList.toggle('hide',hid);
      if(hid&&!typ&&ms[k].classList.contains('i')&&a>0&&frac>=a-.16&&(k===0||!ms[k-1].classList.contains('hide')))typ=true;
    }
    typers[i].classList.toggle('hide',!typ);
    // Tippblase steht immer unten
    chaps[i].appendChild(typers[i]);
    setTyping(typ);
    var c=CH[i];if(c)setNtf(frac>=c.na,c.n);
  }

  /* ---------- Hero: Chat läuft live ---------- */
  var heroOn=false, heroT=[], heroMs=[].slice.call(chaps[0].querySelectorAll('.m:not(.typing)'));
  function hT(fn,ms){heroT.push(setTimeout(fn,ms))}
  function heroRun(){
    if(!heroOn)return;
    heroMs.forEach(function(m){m.classList.add('hide')});typers[0].classList.add('hide');setTyping(false);setNtf(false,CH[0].n);
    hT(function(){typers[0].classList.remove('hide');setTyping(true)},700);
    hT(function(){typers[0].classList.add('hide');setTyping(false);heroMs[0].classList.remove('hide')},2100);
    hT(function(){heroMs[1].classList.remove('hide')},3700);
    hT(function(){chaps[0].appendChild(typers[0]);typers[0].classList.remove('hide');setTyping(true)},4500);
    hT(function(){typers[0].classList.add('hide');setTyping(false);heroMs[2].classList.remove('hide')},5900);
    hT(function(){setNtf(true,CH[0].n)},6500);
    hT(function(){setNtf(false)},10200);
    hT(function(){heroMs.forEach(function(m){m.classList.add('hide')})},10800);
    hT(heroRun,11600);
  }
  function heroStart(){if(heroOn)return;heroOn=true;setChap(0);setApp('heute','Heute');if(RM){showMsgs(0,1);return}heroRun()}
  function heroStop(){if(!heroOn)return;heroOn=false;heroT.forEach(clearTimeout);heroT=[]}

  var lastP=-1, introDone=false;
  function update(){
    var r=act.getBoundingClientRect(), span=act.offsetHeight-vh;
    var p=clamp(-r.top/span,0,1);
    if(Math.abs(p-lastP)<.00005)return;lastP=p;
    var K=tablet?KT:mobile?KM:KD;
    for(var k in K){var v=sample(K[k],p),e=els[k];
      var x=v[1]+(tablet && K[k]===KM[k]?180:0);
      e.style.transform='translate('+x.toFixed(1)+'px,'+v[2].toFixed(1)+'px) scale('+v[3].toFixed(4)+')';
      e.style.opacity=v[4].toFixed(3);
      e.style.visibility=v[4]<.01?'hidden':'visible';
    }
    bgLight.style.opacity=(1-seg(p,.02,.10)).toFixed(3);
    bgGlow.style.opacity=(seg(p,.05,.14)*(1-seg(p,.86,.92))).toFixed(3);

    // Chat-Kapitel
    appPh.classList.toggle('inhero',p<.13);
    if(p<.13){if(introDone)heroStart();else{setChap(0);showMsgs(0,1);setNtf(false)}}
    else if(p<.66){heroStop();
      var q=(p-.13)/.53*CH.length, i=Math.min(CH.length-1,Math.floor(q)), f=q-i;
      setChap(i);showMsgs(i,i===0?1:f*1.35);
      progBars.forEach(function(b,k){b.style.width=(k<i?100:k===i?f*100:0)+'%'});
    } else {heroStop();
      setChap(5);showMsgs(5,seg(p,.70,.80)*1.1);
    }
    // Ring
    var ap=seg(p,.755,.85);
    // Datenchips: von aussen in die App
    var nl=0;
    chipEls.forEach(function(e,k){
      var c=CHIPS[k], s0=.695+k*.011, f=seg(p,s0,s0+.042), fi=seg(p,s0-.012,s0), q=ease(f);
      var sx,sy;
      if(mobile){sx=c.m[0];sy=c.m[1]}else{var a=c.a*Math.PI/180;sx=320+372*Math.cos(a);sy=320+372*Math.sin(a)}
      var x=lerp(sx,320,q), y=lerp(sy,320,q), o=fi*(1-seg(f,.7,1));
      e.style.left=x.toFixed(1)+'px';e.style.top=y.toFixed(1)+'px';
      e.style.opacity=o.toFixed(3);e.style.transform='translate(-50%,-50%) scale('+lerp(1,.35,seg(f,.45,1)).toFixed(3)+')';
      e.style.visibility=o<.01?'hidden':'visible';
      if(f>=1)nl++;
    });
    if(nl>landed&&p<.86){appPh.classList.remove('flash');void appPh.offsetWidth;appPh.classList.add('flash')}
    landed=nl;
    if(p>=.70){
      var st=Math.min(4,Math.floor(ap*5));
      if(st!==curStage){curStage=st;var S=STAGE[st];setApp(S.app);rtK.textContent=S.k;rtT.textContent=S.t;
        rtT.parentNode.classList.remove('go');void rtT.offsetWidth;rtT.parentNode.classList.add('go')}
      setNtf(false);
    } else {curStage=-1;if(p>=.66)setApp('hrv')}
    arc.style.strokeDashoffset=(1-ap).toFixed(4);
    nodeEls.forEach(function(n,k){n.classList.toggle('on',ap>=k/5+.001||ap>=.999)});
    var pct=Math.round(ap*100);rPct.textContent=pct+' %';rBar.style.width=pct+'%';

    // Logo-Zoom und Weissblende
    var b1=seg(p,.86,.9), b2=seg(p,.9,.975);
    var big=Math.max(vw,vh)/200*1.9;
    var bs=b2>0?lerp(1,big,ease(b2)):lerp(.35,1,ease(b1));
    badge.style.opacity=(b1*(1-seg(p,.965,.99))).toFixed(3);
    badge.style.transform='scale('+bs.toFixed(3)+')';
    badge.style.borderRadius=lerp(56,20,b2)+'px';
    white.style.opacity=seg(p,.94,.985).toFixed(3);

    // Navigation
    nav.classList.toggle('is-dark',p>.06&&p<.955&&r.bottom>60);
  }

  /* ---------- Hero: Buchstaben leuchten auf ---------- */
  var lit=$('lit'), txt=lit.textContent, chars=[];
  lit.textContent='';
  for(var i=0;i<txt.length;i++){var s=d.createElement('span');s.className='ch';s.setAttribute('aria-hidden','true');s.innerHTML=txt[i]===' '?'&nbsp;':txt[i];lit.appendChild(s);chars.push(s)}
  var pPath=d.querySelector('#pline path');
  function live(){lit.classList.add('done');root.classList.add('is-live');introDone=true;lastP=-1;update()}
  function intro(){
    root.classList.add('is-ready');
    if(RM){chars.forEach(function(c){c.classList.add('on')});pPath.style.strokeDashoffset=0;live();return}
    var start=null, delay=520, per=72, dur=chars.length*per;
    function step(ts){
      if(!start)start=ts;var t=ts-start-delay;
      var n=Math.floor(t/per);
      chars.forEach(function(c,k){c.classList.toggle('on',k<n);c.classList.toggle('head',k===n&&t<dur)});
      pPath.style.strokeDashoffset=(1-clamp(t/dur,0,1)).toFixed(4);
      if(t<dur+per)requestAnimationFrame(step);
      else{chars.forEach(function(c){c.classList.add('on');c.classList.remove('head')});setTimeout(live,450)}
    }
    requestAnimationFrame(step);
  }

  /* ---------- Akt 2 ---------- */
  var stmt=$('stmt'), words=stmt.textContent.trim().split(/\s+/);
  stmt.innerHTML=words.map(function(x,k){return '<span class="w'+(k>=4&&k<=7?' v':'')+'">'+x+'</span>'}).join(' ');
  var wEls=[].slice.call(stmt.children);
  var par=$('parallax');
  function update2(){
    var r=stmt.getBoundingClientRect(), H=w.innerHeight;
    var t=clamp((H*.86-r.top)/(H*.5+r.height*.6),0,1);
    var n=Math.round(t*wEls.length);
    for(var k=0;k<wEls.length;k++)wEls[k].classList.toggle('on',k<n||RM);
    if(par&&!RM){var pr=par.parentElement.getBoundingClientRect();var q=clamp((H-pr.top)/(H+pr.height),0,1);par.style.transform='translateY('+(-q*12).toFixed(2)+'%)'}
    var st=$('sticky');if(st){var top=act.getBoundingClientRect().bottom;var cl=d.querySelector('.closer').getBoundingClientRect().top;st.classList.toggle('show',top<0&&cl>H*.6)}
  }

  var ticking=false;
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;update();update2()})}}
  w.addEventListener('scroll',onScroll,{passive:true});
  w.addEventListener('resize',function(){layout();lastP=-1;update();update2()});
  layout();update();update2();
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){setTimeout(intro,60)});else setTimeout(intro,200);
  setTimeout(function(){if(!root.classList.contains('is-ready'))intro()},1500);

  /* Reveal */
  var io='IntersectionObserver' in w?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'}):null;
  d.querySelectorAll('.reveal').forEach(function(e){io?io.observe(e):e.classList.add('in')});

  /* Sprungmarke "So funktioniert's" */
  d.querySelectorAll('[data-jump="tag"]').forEach(function(a){a.addEventListener('click',function(ev){
    ev.preventDefault();d.body.classList.remove('menu-open');
    var span=act.offsetHeight-w.innerHeight;w.scrollTo({top:act.offsetTop+span*.15,behavior:RM?'auto':'smooth'});
  })});
  if(location.hash==='#tag'){w.addEventListener('load',function(){setTimeout(function(){var span=act.offsetHeight-w.innerHeight;w.scrollTo(0,act.offsetTop+span*.15)},60)})}
  /* Menü */
  var burger=$('burger');
  burger.addEventListener('click',function(){var o=d.body.classList.toggle('menu-open');burger.setAttribute('aria-expanded',o)});
  d.querySelectorAll('#menu a').forEach(function(a){a.addEventListener('click',function(){d.body.classList.remove('menu-open');burger.setAttribute('aria-expanded','false')})});
  /* Video */
  var iv=$('introVideo'), sb=$('soundBtn');
  if(iv&&sb){
    var tonLabel=function(){sb.textContent=iv.muted?'Mit Ton abspielen':'Stumm schalten'};
    var tonWechsel=function(){
      iv.muted=!iv.muted;
      if(!iv.muted){iv.volume=1;iv.currentTime=0;iv.loop=false;iv.play()}else iv.loop=true;
      tonLabel();
    };
    sb.addEventListener('click',tonWechsel);
    iv.addEventListener('click',tonWechsel);
    iv.addEventListener('ended',function(){iv.muted=true;iv.loop=true;iv.play();tonLabel()});
  }
})();
