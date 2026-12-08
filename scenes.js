(function(){
  var d=document,W=window;
  var reduce=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  function seg(p,a,b){return clamp((p-a)/(b-a),0,1)}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  function eIn(t){return t*t*t}

  /* ---------- Hero: sanftes Reinzoomen beim Wegscrollen ---------- */
  var hero=d.querySelector('.hero'),stage=hero&&hero.querySelector('.hero__stage');
  function heroUpdate(){
    if(!hero||!stage||reduce)return;
    var r=hero.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,hero.offsetHeight),0,1);
    stage.style.setProperty('--hz',(1+.22*ease(p)).toFixed(4));
  }

  /* ---------- Zoom-Szene: Logo füllt den Screen ---------- */
  var zoom=d.querySelector('.zoom'),zpin=zoom&&zoom.querySelector('.zoom__pin');
  function zoomUpdate(){
    if(!zoom||reduce)return;
    var r=zoom.getBoundingClientRect(),vh=W.innerHeight,span=zoom.offsetHeight-vh;
    var p=clamp(-r.top/span,0,1);
    // Vorlauf: Szene erscheint, waehrend sie in den Viewport scrollt
    var pre=clamp(1-r.top/vh,0,1);
    var vw=W.innerWidth,size=vw<820?92:112,cover=Math.hypot(vw,vh)/size*1.08;
    var grow=eIn(seg(p,.22,.56));
    var bs=grow>0?Math.pow(cover,grow):.7+.3*ease(pre);
    var s=zpin.style;
    s.setProperty('--bo',ease(seg(pre,.2,.8)).toFixed(3));
    s.setProperty('--bs',bs.toFixed(4));
    s.setProperty('--ld',(1-ease(seg(pre,.5,1)*.6+seg(p,0,.16)*.4)).toFixed(3));
    s.setProperty('--lo',(1-seg(p,.3,.42)).toFixed(3));
    var co=seg(pre,.6,1)*(1-seg(p,.14,.24));
    s.setProperty('--co',co.toFixed(3));s.setProperty('--cy',(12*(1-seg(pre,.6,1))).toFixed(1)+'px');
    var so=seg(p,.52,.64)*(1-seg(p,.86,.96));
    s.setProperty('--so',so.toFixed(3));s.setProperty('--sy',(24*(1-seg(p,.52,.64))).toFixed(1)+'px');
    s.setProperty('--wo',seg(p,.88,1).toFixed(3));
  }


  /* ---------- Results-Loop: Ring fuellt sich, Stationen leuchten ---------- */
  var loop=d.querySelector('.loop');
  var lStage=loop&&loop.querySelector('.loop__stage'),lItems=loop?loop.querySelectorAll('.loop__list li'):[],
      lNodes=loop?loop.querySelectorAll('.loop__nodes span'):[],lCards=loop?loop.querySelectorAll('.lc'):[],
      lPct=loop&&loop.querySelector('.loop__pct'),lCur=-2;
  function loopSet(p){
    // 0..1 → Ring; Stationen 0-4 je 18 %, danach Ergebnis
    var st=p>=.94?5:Math.min(4,Math.floor(p/.188));
    lStage.style.setProperty('--lp',Math.min(1,p/.94).toFixed(4));
    lPct.textContent=Math.round(Math.min(1,p/.94)*100)+' %';
    if(st===lCur)return;lCur=st;
    lItems.forEach(function(li,i){li.classList.toggle('on',i===st);li.classList.toggle('done',i<st)});
    lNodes.forEach(function(n,i){n.classList.toggle('on',i===st);n.classList.toggle('done',i<st)});
    lCards.forEach(function(c,i){c.classList.toggle('on',i===st)});
  }
  function loopUpdate(){
    if(!loop)return;
    if(reduce){loopSet(1);return}
    var r=loop.getBoundingClientRect(),span=loop.offsetHeight-W.innerHeight;
    loopSet(clamp(-r.top/span*1.04,0,1));
  }

  /* ---------- Chat-Szene ---------- */
  var IMG='assets/meal.jpg';
  var DATA={
    day:[
      {t:'07:30',ph:'startet deinen Tag.',ds:'Kennt deinen Plan, fragt nach deiner Energie und setzt den Fokus, bevor du daran denken musst.',
       c:{l:'Training',t:'Unterkörper · 35 Min',m:'Heute im Plan · Übungsvideos bereit'},
       m:[{a:.05,h:'Guten Morgen Lisa. Heute steht <b>Unterkörper, 35 Minuten</b> an. Wie ist deine Energie von 1 bis 10?'},{a:.4,me:1,h:'Eher eine 6, kurz geschlafen'},{a:.7,h:'Dann starten wir mit 10 Minuten Mobility. Den Rest passe ich an.<div class="att"><small>Trainingsplan</small>Unterkörper · angepasst · 35 Min</div>'}]},
      {t:'10:30',ph:'versteht dein Essen.',ds:'Ein Foto genügt. PULSE schätzt Kalorien und Eiweiss und trägt die Mahlzeit in deine App ein.',
       c:{l:'Ernährung',t:'640 kcal · 38 g Eiweiss',m:'Mahlzeit automatisch erfasst'},
       m:[{a:.05,me:1,photo:1},{a:.35,me:1,h:'Mein Mittagessen'},{a:.7,h:'Sieht stark aus. Rund <b>640 kcal und 38 g Eiweiss</b>.<span class="ok">✓ In deiner App gespeichert</span>'}]},
      {t:'13:00',ph:'hört dir zu.',ds:'Keine Lust zu tippen? Sprich einfach. PULSE versteht Sprachnachrichten und antwortet mit Kontext.',
       c:{l:'Tagesziel',t:'Noch 1240 kcal · 72 g',m:'Aktualisiert nach deiner Sprachnachricht'},
       m:[{a:.05,me:1,voice:'0:08'},{a:.45,h:'Notiert: <b>Salat mit Poulet</b>. Für heute bleiben dir noch <b>1240 kcal und 72 g Eiweiss</b>.'}]},
      {t:'18:00',ph:'berät dich im Restaurant.',ds:'Spontan auswärts essen? Schick die Karte oder frag kurz. PULSE hilft dir, passend zu deinem Ziel zu wählen.',
       c:{l:'Empfehlung',t:'Rindsfilet · Gemüse',m:'Passt zu deinem Eiweissziel'},
       m:[{a:.05,me:1,h:'Bin im Restaurant. Was passt zu meinem Ziel?'},{a:.45,h:'Nimm das <b>Rindsfilet mit Gemüse</b> und lass die Sauce separat servieren. Damit erreichst du dein Eiweissziel locker.'}]},
      {t:'19:15',ph:'trackt dein Training.',ds:'Sätze, Gewichte, Gefühl: ein kurzer Satz im Chat reicht. Fortschritt wird automatisch sichtbar.',
       c:{l:'Fortschritt',t:'Kniebeugen 3 × 10 · 40 kg',m:'+5 kg gegenüber letzter Woche'},
       m:[{a:.05,me:1,h:'Training fertig. Kniebeugen 3 × 10 mit 40 kg'},{a:.45,h:'Stark, das sind <b>+5 kg</b> gegenüber letzter Woche.<div class="att"><small>Kniebeugen · 4 Wochen</small><div class="bars"><i style="height:40%"></i><i style="height:55%"></i><i style="height:70%"></i><i style="height:100%"></i></div></div>'}]},
      {t:'21:30',ph:'zieht Bilanz.',ds:'Am Abend fasst PULSE deinen Tag zusammen und bereitet den nächsten vor. Du musst an nichts denken.',
       c:{l:'Tagesbilanz',t:'Check-in ✓ · Training ✓',m:'Eiweiss 94 % · Morgen Ruhetag'},
       m:[{a:.05,h:'Dein Tag: <b>Check-in ✓ Training ✓ Eiweiss 94 %</b>. Morgen ist Ruhetag. Ziel: 8 Stunden Schlaf.'},{a:.5,me:1,h:'Danke, gute Nacht'},{a:.75,h:'Gute Nacht Lisa. Ich melde mich morgen früh.'}]}
    ],
    week:[
      {t:'Mo',ph:'plant deine Woche.',ds:'Zum Wochenstart legt PULSE mit dir fest, was realistisch ist, passend zu Kalender und Ziel.',
       c:{l:'Wochenplan',t:'4 Trainings · 2 Ruhetage',m:'Abgestimmt auf deinen Kalender'},
       m:[{a:.05,h:'Neue Woche. Ich schlage <b>4 Trainings</b> vor: Mo, Mi, Do und Sa. Passt das zu deinem Kalender?'},{a:.4,me:1,h:'Mittwoch habe ich ein Abendessen'},{a:.7,h:'Dann verschiebe ich Mittwoch auf <b>Dienstag 18:00</b>.<span class="ok">✓ Plan in der App aktualisiert</span>'}]},
      {t:'Di',ph:'passt dein Training an.',ds:'Schlecht geschlafen, Termin verschoben? PULSE passt den Plan an, statt ihn ausfallen zu lassen.',
       c:{l:'Training',t:'Intervalle → Donnerstag',m:'Heute lockeres Krafttraining'},
       m:[{a:.05,me:1,h:'Hab schlecht geschlafen, Intervalle heute schaffe ich nicht'},{a:.45,h:'Kein Problem. Heute ein <b>lockeres Krafttraining, 25 Minuten</b>. Die Intervalle verschiebe ich auf Donnerstag.'}]},
      {t:'Mi',ph:'erinnert dich rechtzeitig.',ds:'Die richtigen Hinweise im richtigen Moment. Nicht zu viel, nicht zu wenig.',
       c:{l:'Erinnerung',t:'Meal Prep · 19:00',m:'Einkaufsliste in der App'},
       m:[{a:.05,h:'Kurze Erinnerung: Heute Abend ist <b>Meal Prep</b> geplant. Deine Einkaufsliste liegt in der App.'},{a:.5,me:1,h:'Danke, bin gleich im Laden'}]},
      {t:'Fr',ph:'denkt auch ans Wochenende.',ds:'Afterwork, Geburtstag, Ferien: PULSE hilft dir, flexibel zu bleiben, ohne den Faden zu verlieren.',
       c:{l:'Tipp',t:'Afterwork · 2 Drinks',m:'Wasser dazwischen · Eiweiss vorher'},
       m:[{a:.05,me:1,h:'Heute ist Afterwork mit dem Team'},{a:.45,h:'Geniess es. Iss vorher etwas mit Eiweiss und trink zwischendurch Wasser. Morgen früh starten wir ganz entspannt.'}]},
      {t:'Sa',ph:'motiviert dich draussen.',ds:'Gutes Wetter? PULSE schlägt Alternativen vor, die zu deinem Plan passen.',
       c:{l:'Outdoor',t:'Lauf · 30 Min · Zone 2',m:'Ersetzt das Ausdauertraining'},
       m:[{a:.05,h:'Heute wird es sonnig. Lust auf <b>30 Minuten lockeres Laufen</b> statt Laufband?'},{a:.45,me:1,h:'Ja, gute Idee'},{a:.7,h:'Perfekt. Ich trage es so ein.<span class="ok">✓ Training angepasst</span>'}]},
      {t:'So',ph:'meldet sich jeden Sonntag.',ds:'Der Wochen-Check-in zeigt dir schwarz auf weiss, wie weit du gekommen bist, und plant die nächste Woche.',
       c:{l:'Wochenreport',t:'4 Trainings · 6/7 Check-ins',m:'−0.6 kg · Report in der App'},
       m:[{a:.05,h:'Deine Woche: <b>4 von 4 Trainings, 6 von 7 Check-ins, −0.6 kg</b>. Das ist richtig gut.'},{a:.45,h:'<div class="att"><small>Wochenreport</small>Training 100 % · Ernährung 86 %</div>'},{a:.7,me:1,h:'Läuft. Weiter so nächste Woche'}]}
    ]
  };


  var show=d.querySelector('.show');
  var chat=d.getElementById('chat'),phrase=show.querySelector('.show__phrase'),desc=show.querySelector('.show__desc'),
      stepsEl=show.querySelector('.show__steps'),segEl=show.querySelector('.seg'),sync=show.querySelector('.sync'),
      sl=show.querySelector('.sync__label'),stt=show.querySelector('.sync__title'),sm=show.querySelector('.sync__meta');
  var mode='day',cur=-1,items=[],q=reduce?.999/6:0;
  var VOICE='<span class="voice"><span class="play">▶</span><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><small>0:08</small></span>';
  var FULL={Mo:'Montag',Di:'Dienstag',Mi:'Mittwoch',Fr:'Freitag',Sa:'Samstag',So:'Sonntag'};
  function v1(h){return h.replace(/<span class="ok">/g,'<span class="chip chip--ok">').replace(/<div class="att"><small>(.*?)<\/small>/g,'<div class="chip" style="display:block;width:auto"><small style="display:block;font-weight:500;opacity:.7">$1</small>')}
  function build(){
    var steps=DATA[mode];chat.innerHTML='';items=[];
    show.style.setProperty('--steps',steps.length);
    steps.forEach(function(st,si){
      var stamp=d.createElement('div');stamp.className='stamp';stamp.textContent=mode==='day'?'Heute · '+st.t:FULL[st.t]||st.t;
      chat.appendChild(stamp);items.push({el:stamp,at:si});
      st.m.forEach(function(m,mi){
        if(!m.me&&m.a>.1){var prev=st.m[mi-1];var ty=d.createElement('div');ty.className='msg in typing';ty.innerHTML='<i></i><i></i><i></i>';chat.appendChild(ty);items.push({el:ty,at:si+(prev?prev.a:0)+.08,until:si+m.a})}
        var b=d.createElement('div');b.className='msg '+(m.me?'out':'in');
        if(m.photo)b.innerHTML='<img class="photo-img" src="'+IMG+'" alt="Foto einer Mahlzeit">Mein Mittagessen';
        else if(m.voice)b.innerHTML=VOICE;
        else b.innerHTML=v1(m.h);
        chat.appendChild(b);items.push({el:b,at:si+m.a});
      });
    });
    stepsEl.innerHTML=steps.map(function(st,i){return '<li><button type="button" data-i="'+i+'" aria-label="'+st.t+': PULSE '+st.ph+'"><span>'+st.t+'</span><i></i></button></li>'}).join('');
    cur=-1;render(true);
  }
  function setStep(i){
    var st=DATA[mode][i];
    [phrase,desc,sync].forEach(function(el){el.classList.add('swap')});
    clearTimeout(setStep._t);
    setStep._t=setTimeout(function(){
      phrase.textContent=st.ph;desc.textContent=st.ds;sl.textContent=st.c.l;stt.textContent=st.c.t;sm.textContent=st.c.m;
      [phrase,desc,sync].forEach(function(el){el.classList.remove('swap')});
    },cur<0?0:200);
  }
  function render(force){
    var n=DATA[mode].length,qq=clamp(q*n,0,n-.001),si=Math.floor(qq);
    items.forEach(function(it){var vis=qq>=it.at&&(it.until===undefined||qq<it.until);if(it.el.hidden===vis)it.el.hidden=!vis});
    stepsEl.querySelectorAll('li').forEach(function(li,i){li.classList.toggle('on',i===si);li.querySelector('i').style.setProperty('--f',i<si?1:i>si?0:(qq-si).toFixed(3))});
    if(si!==cur||force){setStep(si);cur=si}
  }
  function showUpdate(){
    if(reduce)return;
    var r=show.getBoundingClientRect(),span=show.offsetHeight-W.innerHeight,nq=clamp(-r.top/span,0,1);
    if(Math.abs(nq-q)>.0005){q=nq;render()}
  }
  segEl.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b||b.dataset.mode===mode)return;
    mode=b.dataset.mode;segEl.dataset.mode=mode;
    segEl.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-selected',x===b)});
    build();
  });
  stepsEl.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;var i=+b.dataset.i,n=DATA[mode].length;
    if(reduce){q=(i+.999)/n;render();return}
    var top=show.getBoundingClientRect().top+W.scrollY,span=show.offsetHeight-W.innerHeight;
    W.scrollTo({top:top+span*((i+.85)/n),behavior:'smooth'});
  });
  build();

  var ticking=false;
  function frame(){ticking=false;heroUpdate();zoomUpdate();loopUpdate();showUpdate()}
  function req(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
  W.addEventListener('scroll',req,{passive:true});W.addEventListener('resize',req);
  frame();
})();
