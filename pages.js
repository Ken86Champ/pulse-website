/* PULSE – Unterseiten (v4) */
(function(){
  var d=document,w=window,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  var RM=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menü */
  var burger=$('#burger');
  if(burger){
    burger.addEventListener('click',function(){var o=d.body.classList.toggle('menu-open');burger.setAttribute('aria-expanded',o)});
    $$('#menu a').forEach(function(a){a.addEventListener('click',function(){d.body.classList.remove('menu-open');burger.setAttribute('aria-expanded',false)})});
  }

  /* Einblenden */
  var els=$$('.reveal');
  if('IntersectionObserver' in w&&!RM){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(e){io.observe(e)});
  }else els.forEach(function(e){e.classList.add('in')});

  /* Navigation über dunklen Bereichen */
  var nav=$('#nav'),darks=$$('[data-dark]');
  function navTone(){
    if(!nav)return;var y=40,on=false;
    darks.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>=y)on=true});
    nav.classList.toggle('is-dark',on);
  }
  w.addEventListener('scroll',navTone,{passive:true});navTone();

  /* Inhaltsverzeichnis */
  var toc=$$('.d-toc a');
  if(toc.length){
    var heads=toc.map(function(a){return d.getElementById(a.getAttribute('href').slice(1))}).filter(Boolean);
    var spy=function(){var cur=0;heads.forEach(function(h,i){if(h.getBoundingClientRect().top<160)cur=i});toc.forEach(function(a,i){a.classList.toggle('on',i===cur)})};
    w.addEventListener('scroll',spy,{passive:true});spy();
  }

  /* Kopieren */
  $$('[data-copy]').forEach(function(b){
    b.addEventListener('click',function(){
      var t=b.getAttribute('data-copy'),out=$(b.getAttribute('data-out')||'#copied');
      var ok=function(){if(out)out.textContent=b.getAttribute('data-ok')||'Kopiert.'};
      try{navigator.clipboard.writeText(t).then(ok,function(){if(out)out.textContent=t})}catch(e){if(out)out.textContent=t}
    });
  });

  /* Wiederholender Chat (Hero) */
  $$('[data-loopchat]').forEach(function(box){
    var paps=$$('.chap',box),k=0;if(!paps.length)return;
    function play(){
      paps.forEach(function(p,i){p.classList.toggle('on',i===k)});
      var ms=$$('.m',paps[k]);ms.forEach(function(m){m.classList.add('hide')});
      var t=300;ms.forEach(function(m){setTimeout(function(){m.classList.remove('hide')},t);t+=m.classList.contains('o')?900:1300});
      setTimeout(function(){k=(k+1)%paps.length;play()},t+3200);
    }
    if(RM){paps[0].classList.add('on');return}
    play();
  });

  /* Bildwechsel (z. B. Produkt-Telefon) */
  $$('[data-cycle]').forEach(function(box){
    var im=$$('img',box),k=0,ms=+box.getAttribute('data-cycle')||3200;if(im.length<2)return;
    setInterval(function(){im[k].classList.remove('on');k=(k+1)%im.length;im[k].classList.add('on')},ms);
  });

  /* Produkttour */
  var steps=$$('.tstep'),tvs=$$('.tv'),tabs=$$('.ttabs button');
  if(steps.length&&tvs.length){
    var setStep=function(i){
      steps.forEach(function(s,j){s.classList.toggle('on',j===i)});
      tvs.forEach(function(v,j){v.classList.toggle('on',j===i)});
      tabs.forEach(function(b,j){b.classList.toggle('on',j===i);b.classList.toggle('dn',j<i);b.setAttribute('aria-selected',j===i)});
    };
    var onScroll=function(){var mid=w.innerHeight*.5,cur=0;steps.forEach(function(s,i){if(s.getBoundingClientRect().top<mid)cur=i});setStep(cur)};
    w.addEventListener('scroll',onScroll,{passive:true});onScroll();
    tabs.forEach(function(b,i){b.addEventListener('click',function(){var r=steps[i].getBoundingClientRect();w.scrollTo({top:w.scrollY+r.top-w.innerHeight*.2,behavior:RM?'auto':'smooth'})})});
  }

  /* Ein Tag mit PULSE */
  var day=$('#dayPlayer');
  if(day){
    var S=[
      {t:'07:30',l:'Dein Tag beginnt',h:'Dein Tag.\nDein Fokus.',s:'Dein Coach kennt heute deine Prioritäten.',why:'Plant deinen Tag aus deinen Vorgaben.',wd:'Training, Ernährung und Erholung werden in konkrete Schritte übersetzt.',ev:'Tagesplan an Lisa gesendet',ed:'PULSE hat die wichtigsten Aufgaben und den Morgen-Check-in vorbereitet.',up:'Morgen-Check-in beantwortet · Fokus für heute gesetzt',
       m:[['i','Guten Morgen, Lisa.<br><b>Hier ist dein Plan für heute:</b><br>17:30 – Unterkörpertraining<br>Ernährung nach deinem Ziel<br>Genug trinken &amp; Erholung beachten.<br><br>Wie war dein Schlaf?'],['o','7 Stunden, etwas müde, aber motiviert.'],['i','Perfekt. Wir starten heute kontrolliert. Ich melde mich später nochmal bei dir – du musst nicht an alles allein denken.']]},
      {t:'10:30',l:'Foto vom Essen',h:'Ernährung.\nIn einem Foto.',s:'Eine Mahlzeit wird zum verständlichen Tracking-Vorschlag.',why:'Versteht, was du ihm zeigst.',wd:'Ein Foto reicht für eine Einschätzung – Mengen und Nährwerte bleiben korrigierbar.',ev:'Essensfoto analysiert',ed:'PULSE hat aus dem Foto einen geschätzten Eintrag vorbereitet.',up:'Mahlzeit nach deiner Bestätigung im Ernährungstagebuch erfasst',
       m:[['i','Kleiner Ernährungs-Check-in. Zeig mir dein Essen per Foto.'],['o','pic:assets/biz/food.webp:Mahlzeit'],['i','Sieht nach <b>Lachs, Avocado &amp; Salat</b> aus. Soll ich den geschätzten Eintrag speichern?'],['o','Ja, passt.'],['i','Erfasst. Deine App ist aktualisiert.']]},
      {t:'13:00',l:'Voice statt tippen',h:'Sag es einfach.\nPULSE hört zu.',s:'Voice-Nachricht statt tippen oder Formulare ausfüllen.',why:'Versteht deine Sprachmemo im Kontext.',wd:'PULSE berücksichtigt Zeit, Energie und deinen Trainingsplan.',ev:'Training auf Zeitfenster abgestimmt',ed:'PULSE hat Lisas Sprachmemo im Kontext des Trainingsplans berücksichtigt.',up:'Kurze Trainingsvariante für heute vorgemerkt',
       m:[['o','voice:0:11'],['i','Verstanden, Lisa. Danke fürs Update. Anstatt heute ausfallen zu lassen, können wir eine <b>20-Minuten-Variante</b> aus deinem Plan machen. Möchtest du sie?'],['o','Sehr gerne. Was ist dran?'],['i','Wir nehmen deine wichtigsten Übungen kompakt durch. Ich stelle dir die kurze Einheit bereit. Du bleibst auf Kurs.']]},
      {t:'18:00',l:'Restaurant? Frag PULSE',h:'Restaurant?\nDein Plan kommt mit.',s:'Passende Entscheidung direkt aus einem Foto der Karte.',why:'Hilft dir im echten Leben entscheiden.',wd:'Deine Ziele gelten auch dann, wenn du unterwegs isst.',ev:'Restaurant-Menü berücksichtigt',ed:'PULSE hat auf die konkreten Optionen und Lisas Ernährungsziel Bezug genommen.',up:'Restaurant-Vorschlag gespeichert – noch nicht als Mahlzeit gebucht',
       m:[['o','pic:assets/biz/menu.webp:Bin spontan essen. Was passt zu meinem Plan?'],['i','Ich schaue auf deine Vorgaben. Das <b>Wild Mushroom Risotto</b> ist eine Option auf der Karte; für dein Proteinziel würde ich nach einer passenden Ergänzung fragen. Soll ich dir die Auswahl merken?'],['o','Ja, danke. Ich entscheide gleich.']]},
      {t:'19:15',l:'Training geschafft',h:'Du trainierst.\nPULSE bleibt dran.',s:'Fortschritt wird einfach dokumentiert.',why:'Fragt nach, ob es geklappt hat.',wd:'Wenn du aus dem Plan fällst, hilft PULSE, den nächsten Schritt zu finden.',ev:'Training im Verlauf erfasst',ed:'Lisa hat die Trainingseinheit bestätigt; PULSE dokumentiert den Fortschritt.',up:'Training erfolgreich dokumentiert – Wochenfortschritt aktualisiert',
       m:[['i','Hey Lisa. Wie lief dein 20-Minuten-Workout?'],['o','Erledigt. Ich habe sogar alle Sätze geschafft.'],['i','Stark. Ich dokumentiere die Einheit als erledigt. Du hast jetzt <b>2 von 3</b> Trainings in dieser Woche geschafft.']]},
      {t:'21:30',l:'Dein Tagesrückblick',h:'Dein Tag.\nDein Fortschritt.',s:'PULSE verbindet deine Updates mit dem nächsten Schritt.',why:'Denkt einen Schritt voraus.',wd:'Aus den kleinen Interaktionen wird ein zusammenhängender Coaching-Verlauf.',ev:'Tagesrückblick erstellt',ed:'PULSE fasst Umsetzung und offene Punkte verständlich zusammen.',up:'Tagesrückblick gespeichert · morgiger Fokus vorbereitet',
       m:[['i','Starker Tag, Lisa.<br>Workout geschafft<br>Mahlzeit dokumentiert<br>Restaurant-Entscheidung begleitet<br><br>Wie fühlst du dich jetzt?'],['o','Gut, aber ziemlich erledigt.'],['i','Dann steht heute Erholung an. Ich erinnere dich morgen an deinen nächsten Schritt. Gute Nacht.']]}
    ];
    var list=$('#dayList'),chat=$('#dayChat'),hT=$('#dayTitle'),hS=$('#daySub'),why=$('#dayWhy'),wd=$('#dayWhyD'),ev=$('#dayEv'),ed=$('#dayEvD'),up=$('#dayUp'),cEv=$('#cEv'),cUp=$('#cUp'),info=$('#dayInfo'),pb=$('#dayPause');
    var cur=0,run=0,timers=[],playing=true,visible=false,started=false;
    list.innerHTML=S.map(function(s,i){return '<li><button type="button" data-i="'+i+'"><span>'+s.t+'</span>'+s.l+'</button></li>'}).join('');
    var btns=$$('button',list);
    btns.forEach(function(b,i){b.addEventListener('click',function(){go(i,true)})});
    function clear(){timers.forEach(clearTimeout);timers=[]}
    function later(f,ms){timers.push(setTimeout(f,ms))}
    function bubble(x){
      var who=x[0],c=x[1],el=d.createElement('div');
      if(c.indexOf('pic:')===0){var p=c.split(':');el.className='m '+who+' pic';el.innerHTML='<img src="'+p[1]+'" alt="">'+'<span>'+p.slice(2).join(':')+'</span>'}
      else if(c.indexOf('voice:')===0){el.className='m '+who;el.innerHTML='<div class="voice"><span class="pl"></span><span class="wv"></span><small>'+c.slice(6)+'</small></div>'}
      else{el.className='m '+who;el.innerHTML=c}
      return el;
    }
    function go(i,manual){
      clear();cur=(i+S.length)%S.length;var s=S[cur],id=++run;
      btns.forEach(function(b,j){b.classList.toggle('on',j===cur);b.classList.toggle('dn',j<cur);b.style.setProperty('--p','0%')});
      info.classList.add('out');
      later(function(){
        hT.textContent=s.h;hS.textContent=s.s;why.textContent=s.why;wd.textContent=s.wd;ev.textContent=s.ev;ed.textContent=s.ed;up.textContent=s.up;
        cEv.classList.remove('hit');cUp.classList.remove('hit');info.classList.remove('out');
      },300);
      chat.innerHTML='<p class="st">Heute · '+s.t+'</p>';
      var t=500,total=0;
      s.m.forEach(function(x,k){
        if(x[0]==='i'){later(function(){if(id!==run)return;var ty=d.createElement('div');ty.className='m i typing';ty.innerHTML='<i></i><i></i><i></i>';chat.appendChild(ty);chat.scrollTop=chat.scrollHeight},t);t+=RM?0:900}
        later(function(){if(id!==run)return;var ty=$('.typing',chat);if(ty)ty.remove();chat.appendChild(bubble(x));chat.scrollTop=chat.scrollHeight;if(k===0)cEv.classList.add('hit');if(k===s.m.length-1)cUp.classList.add('hit')},t);
        t+=x[0]==='i'?1500:1000;
      });
      total=t+3400;
      var st=Date.now(),b=btns[cur];
      (function tick(){if(id!==run)return;var p=Math.min(1,(Date.now()-st)/total);b.style.setProperty('--p',(p*100)+'%');if(p<1&&playing)requestAnimationFrame(tick)})();
      if(playing)later(function(){if(id===run)go(cur+1)},total);
    }
    pb.addEventListener('click',function(){playing=!playing;pb.textContent=playing?'Pause':'Abspielen';pb.setAttribute('aria-pressed',!playing);if(playing)go(cur+1);else clear()});
    $('#dayNext').addEventListener('click',function(){go(cur+1,true)});
    if('IntersectionObserver' in w){
      new IntersectionObserver(function(es){es.forEach(function(e){visible=e.isIntersecting;if(visible&&!started){started=true;go(0)}})},{threshold:.25}).observe(day);
    }else go(0);
  }

  /* Dashboard-Hotspots */
  var dash=$('#dashHs');
  if(dash){
    var P=[
      {t:'Dein tägliches Briefing',x:'Die Betreuung läuft weiter, auch während du trainierst oder Termine hast. PULSE bündelt die erfassten Aktivitäten, Rückmeldungen und Fortschritte. Du startest mit einem klaren Überblick und den wichtigsten Prioritäten.',a:'Briefing lesen → relevante Fälle prüfen → gezielt eingreifen.'},
      {t:'Persönlich übernehmen',x:'Du musst nicht jede Nachricht selbst prüfen. PULSE hebt Fälle hervor, in denen deine persönliche Unterstützung oder Entscheidung gefragt ist – etwa bei Schmerzen, Planänderungen oder dem Wunsch nach einem Gespräch mit dir.',a:'Markierten Fall öffnen → persönlich übernehmen → als erledigt markieren.'},
      {t:'Das Wesentliche überwachen',x:'Du siehst, wer auf Kurs und aktiv ist und wie sich erfasste Trainings und Mahlzeiten entwickeln. So überwachst du die Betreuung zentral, statt jeden Kunden einzeln nach seinem Stand zu fragen.',a:'Entwicklung prüfen → bei Auffälligkeiten den betroffenen Kunden ansehen.'},
      {t:'Vorbereitet entscheiden',x:'PULSE bereitet Antwortentwürfe und Planvorschläge für dich vor. Du prüfst, passt an und gibst frei, wo deine Entscheidung nötig ist. Die tägliche Routinebegleitung läuft im eingerichteten autonomen Modus weiter.',a:'Vorschlag öffnen → prüfen oder anpassen → freigeben und senden.'},
      {t:'Gezielt nachsteuern',x:'Fortschritt und Engagement zeigen dir, wo die Betreuung läuft und wer Unterstützung braucht. Dein Einsatz konzentriert sich auf die Kunden, bei denen deine Erfahrung gerade den Unterschied machen kann.',a:'Kundenentwicklung ansehen → bei Bedarf persönlich unterstützen oder den Plan anpassen.'}
    ];
    var hs=$$('.hs',dash),pn=0,auto=null,box=$('#dexp');
    function punkt(i){pn=(i+P.length)%P.length;var p=P[pn];hs.forEach(function(b,j){b.classList.toggle('on',j===pn);b.setAttribute('aria-pressed',j===pn)});
      box.classList.add('out');setTimeout(function(){$('#erNr').textContent=pn+1;$('#erTitel').textContent=p.t;$('#erText').textContent=p.x;$('#erAblauf').textContent=p.a;box.classList.remove('out')},220)}
    function stop(){clearInterval(auto);auto=null}
    function startAuto(){if(RM||auto)return;auto=setInterval(function(){punkt(pn+1)},6500)}
    hs.forEach(function(b,i){b.addEventListener('click',function(){stop();punkt(i)})});
    $('#erVor').addEventListener('click',function(){stop();punkt(pn+1)});
    $('#erZurueck').addEventListener('click',function(){stop();punkt(pn-1)});
    punkt(0);
    if('IntersectionObserver' in w)new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)startAuto();else stop()})},{threshold:.3}).observe(dash);
  }

  /* Rechner */
  var cK=$('#calcK'),cM=$('#calcM');
  if(cK&&cM){
    var fmt=function(n){return Math.round(n).toLocaleString('de-CH')};
    var calc=function(){
      var k=parseFloat(cK.value),m=parseFloat(cM.value),err=$('#calcErr');
      var ok=isFinite(k)&&isFinite(m)&&k>=0&&k<=10000&&m>=0&&m<=10080;
      err.hidden=ok;if(!ok)return;
      var h=k*m/60;$('#calcW').textContent=fmt(h);$('#calcMo').textContent=fmt(h*52/12);
    };
    cK.addEventListener('input',calc);cM.addEventListener('input',calc);calc();
  }

  /* Partner-Tabs */
  var ptabs=$$('.ptabs [role=tab]');
  ptabs.forEach(function(t){t.addEventListener('click',function(){
    ptabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;d.getElementById(x.getAttribute('aria-controls')).hidden=!on});
  });
  t.addEventListener('keydown',function(e){var i=ptabs.indexOf(t);if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var n=ptabs[(i+(e.key==='ArrowRight'?1:-1)+ptabs.length)%ptabs.length];n.focus();n.click()}})});

  /* Partneranfrage (E-Mail) */
  var af=$('#affiliateForm');
  if(af){
    af.addEventListener('submit',function(e){
      e.preventDefault();
      var v=function(id){return ($('#'+id).value||'').trim()};
      var err=$('#afErr');err.textContent='';
      if(!v('af-name')||!v('af-email')||!v('af-profile')||!v('af-idea')){err.textContent='Bitte alle Pflichtfelder (*) ausfüllen.';return}
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('af-email'))){err.textContent='Bitte eine gültige E-Mail-Adresse angeben.';return}
      var body='Name: '+v('af-name')+'\nE-Mail: '+v('af-email')+'\nPartnerprofil: '+v('af-profile')+'\nKanal / Website: '+(v('af-channel')||'–')+'\n\nIdee für die Empfehlung:\n'+(v('af-idea')||'–');
      var subj='PULSE Partneranfrage – '+v('af-profile');
      var href='mailto:hello.pulse.coach@gmail.com?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body);
      var r=$('#afReady');r.hidden=false;$('#afMail').href=href;
      $('#afCopy').onclick=function(){var t='An: hello.pulse.coach@gmail.com\nBetreff: '+subj+'\n\n'+body;try{navigator.clipboard.writeText(t).then(function(){$('#afOut').textContent='Anfrage kopiert.'})}catch(x){$('#afOut').textContent='Kopieren nicht möglich – bitte manuell senden.'}};
      w.location.href=href;
    });
  }
})();

/* Unternehmen v5: Hero-Sync, Wirkungskreislauf, App-Showcase, Frühwarnsystem */
(function(){
  var d=document,w=window,RM=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  function whenVisible(el,cb){if(!('IntersectionObserver' in w)){cb(true);return}new IntersectionObserver(function(es){es.forEach(function(e){cb(e.isIntersecting)})},{threshold:.2}).observe(el)}
  /* Zyklus mit Fortschrittsbalken */
  function cycler(opt){
    var cur=0,st=0,raf=0,vis=false,n=opt.n,ms=opt.ms;
    function bar(p){if(opt.bar)opt.bar(cur,p)}
    function go(i){cur=(i+n)%n;opt.go(cur);st=Date.now();bar(0)}
    function tick(){if(!vis||RM)return;var p=(Date.now()-st)/ms;if(p>=1){go(cur+1)}else bar(p);raf=requestAnimationFrame(tick)}
    whenVisible(opt.el,function(v){var was=vis;vis=v;if(v&&!was){st=Date.now()-0;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}});
    go(0);
    return {go:function(i){go(i)}};
  }
  /* Hero: App und Dashboard synchron */
  var hp=$('#heroSync');
  if(hp){
    var him=$$('img',hp),hsy=$('.hsync'),chips=$$('.hs-chip');
    var H=[['Morgen-Check-in erledigt','Kunden-App · Marco · 07:12','Briefing aktualisiert','Dashboard · 4 von 6 Kunden auf Kurs'],
           ['Mahlzeit per Foto erfasst','Kunden-App · Marco · 12:40','Noch 80 g Eiweiss bis zum Ziel','PULSE schlägt ein Abendessen vor'],
           ['Bereitschaft 70 %','Schlaf und HRV von der Uhr','Training bleibt wie geplant','Keine Anpassung nötig'],
           ['Brust & Schulter erledigt','Kunden-App · Marco · 18:05','Wochenziel auf Kurs','2 von 4 Einheiten']];
    var hk=0;
    var hstep=function(){
      hk=(hk+1)%H.length;var h=H[hk];
      him.forEach(function(im,j){im.classList.toggle('on',j===hk)});
      chips[0].classList.add('sw');
      setTimeout(function(){$('#hsA').textContent=h[0];$('#hsAs').textContent=h[1];chips[0].classList.remove('sw');
        if(hsy){hsy.classList.remove('go');void hsy.offsetWidth;hsy.classList.add('go')}},380);
      setTimeout(function(){chips[1].classList.add('sw')},900);
      setTimeout(function(){$('#hsB').textContent=h[2];$('#hsBs').textContent=h[3];chips[1].classList.remove('sw');chips[1].classList.add('hit');setTimeout(function(){chips[1].classList.remove('hit')},1400)},1380);
    };
    if(!RM){var hv=true,ht=setInterval(function(){if(hv)hstep()},4600);whenVisible(hp,function(v){hv=v})}
  }
  /* Wirkungskreislauf */
  var lp=$('#loop');
  if(lp){
    var li=$$('.loop__list li',lp),nodes=$$('.loop__n',lp),arc=$('.loop__arc',lp);
    var fly=$('.loop__fly',lp),core=$('.loop__core',lp),ft=[];
    var FC={tr:'#8f7bff',er:'#f2b85b',re:'#3ad29f',la:'#ff7a8a',ch:'#5bc8f2',bz:'#7a54ff'};
    var FLY=[
      [['Trainingsplan','Satz für Satz geführt','tr'],['Ernährung','Per Foto erfasst','er'],['Tagesführung','Erinnerung um 17:30','ch'],['Recovery','Plan passt sich an','re']],
      [['Chat','Antwort rund um die Uhr','ch'],['Check-in','Schlaf und Energie am Abend','re'],['Frühwarnung','Kunde wird still','la'],['Coach','Eskalation an dich','bz']],
      [['Wochenreport','Fortschritt schwarz auf weiss','bz'],['Fortschrittsfotos','Vorher und nachher','tr'],['Körperwerte','Gewicht und Körperfett','er'],['Labor','Werte verständlich erklärt','la']],
      [['Premium-Betreuung','Als Zusatzpaket','bz'],['Shop im Chat · bald','Whey Protein · CHF 49','er'],['Check-ups','Über Partnerlabore','la'],['Skalierung','Mehr Kunden pro Coach','tr']]
    ];
    var POS=[[22,28],[78,28],[78,72],[22,72]];
    function flyIn(i){
      ft.forEach(clearTimeout);ft=[];
      if(!fly||RM)return;
      $$('.lchip',fly).forEach(function(c){c.classList.add('go');ft.push(setTimeout(function(){c.remove()},800))});
      FLY[i].forEach(function(c,k){
        ft.push(setTimeout(function(){
          var e=document.createElement('span');e.className='lchip';
          var sm=innerWidth<760,P=sm?[[25,26],[75,26],[75,77],[25,77]][k]:POS[k];e.style.setProperty('--x',P[0]+'%');e.style.setProperty('--y',P[1]+'%');e.style.setProperty('--c',FC[c[2]]);
          e.innerHTML='<i></i><span><small>'+c[0]+'</small><b>'+c[1]+'</b></span>';
          fly.appendChild(e);void e.offsetWidth;e.classList.add('in');
          ft.push(setTimeout(function(){e.classList.remove('in');e.classList.add('go');
            ft.push(setTimeout(function(){core.classList.remove('hit');void core.offsetWidth;core.classList.add('hit')},620));
            ft.push(setTimeout(function(){e.remove()},900))},1500));
        },250+k*800));
      });
    }
    var lc=cycler({el:lp,n:li.length,ms:5200,
      go:function(i){flyIn(i);li.forEach(function(l,j){l.classList.toggle('on',j===i);$('button',l).setAttribute('aria-pressed',j===i)});nodes.forEach(function(x,j){x.classList.toggle('on',j===i)});
        /* Bogen immer vorwärts drehen */
        var k=parseFloat(arc.getAttribute('data-k')||'-1'),base=Math.floor((k+1)/4)*4,nk=base+i;if(nk<=k)nk+=4;if(k<0)nk=i;arc.setAttribute('data-k',nk);arc.style.setProperty('--k',nk)},
      bar:function(i,p){li.forEach(function(l,j){$('.loop__bar',l).style.setProperty('--p',(j===i?p*100:0)+'%')})}});
    li.forEach(function(l,i){$('button',l).addEventListener('click',function(){lc.go(i)})});
  }
  /* App-Showcase */
  var as=$('#ashow');
  if(as){
    var ai=$$('.ashow__list li',as),aim=$$('.ph__scr img',as),cA=$('.dA',as),cB=$('.dB',as);
    var A=[['Tagesfokus','4 Aufgaben für heute','Für dich','Kunde startet mit deinem Plan'],
           ['Schlaf','6 h 34 min','Signal','Kürzer als üblich'],
           ['HRV','60 ms','Im persönlichen Bereich','+2 ms über dem Schnitt'],
           ['Bereitschaft','70 %','Training','Bleibt wie geplant'],
           ['Foto erkannt','etwa 450–550 kcal','Erfasst in','wenigen Sekunden'],
           ['Satz 3 von 3','62,5 kg × 10','Fortschritt','Landet in deinem Dashboard'],
           ['Laborbefund','4 von 6 Werten im Bereich','Einordnung','Ohne Diagnose, mit Hinweis zum Arzt'],
           ['Digitaler Zwilling','Muskelmasse 36,1 kg','Prognose','In 12 Wochen und am Ziel'],
           ['Chat','Antwort aus echten Daten','Rund um die Uhr','Auch wenn du im Training stehst']];
    var first=true;
    var ac=cycler({el:as,n:ai.length,ms:4200,
      go:function(i){ai.forEach(function(l,j){l.classList.toggle('on',j===i);$('button',l).setAttribute('aria-pressed',j===i)});aim.forEach(function(im,j){im.classList.toggle('on',j===i)});
        var a=A[i];if(first){first=false;fill();return}cA.classList.add('sw');cB.classList.add('sw');setTimeout(fill,360);
        function fill(){$('#asAk').textContent=a[0];$('#asA').textContent=a[1];$('#asBk').textContent=a[2];$('#asB').textContent=a[3];cA.classList.remove('sw');setTimeout(function(){cB.classList.remove('sw')},180)}},
      bar:function(i,p){ai.forEach(function(l,j){$('i',l).style.setProperty('--p',(j===i?p*100:0)+'%')})}});
    ai.forEach(function(l,i){$('button',l).addEventListener('click',function(){ac.go(i)})});
  }
  /* Frühwarnsystem: Punkte auf die Kurve setzen */
  var ew=$('#ews');
  if(ew){
    var path=$('.ews__on',ew);
    if(path&&path.getTotalLength){
      var L=path.getTotalLength();
      $$('.ews__pt',ew).forEach(function(pt){
        var x=+pt.getAttribute('data-x'),lo=0,hi=L,p;
        for(var k=0;k<30;k++){var m=(lo+hi)/2;p=path.getPointAtLength(m);if(p.x<x)lo=m;else hi=m}
        pt.style.left=(p.x/10)+'%';pt.style.top=(p.y/3)+'%';
      });
    }
  }
})();

/* v6: Dashboard-Shop – Ansichten umschalten, ruhig weiterblättern bis zur ersten Bedienung */
(function(){
  var box=document.querySelector('[data-dsh]'); if(!box) return;
  var order=['shop','auto','kat'], cur=0, user=false, timer=null;
  function show(v){
    cur=order.indexOf(v);
    box.querySelectorAll('[data-v]').forEach(function(el){el.classList.toggle('on',el.getAttribute('data-v')===v)});
    box.querySelectorAll('[data-dv]').forEach(function(el){el.classList.toggle('on',el.getAttribute('data-dv')===v)});
  }
  box.addEventListener('click',function(e){var b=e.target.closest('[data-dv]'); if(!b) return; user=true; clearInterval(timer); show(b.getAttribute('data-dv'))});
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io=new IntersectionObserver(function(es){es.forEach(function(en){
    clearInterval(timer);
    if(en.isIntersecting&&!user){timer=setInterval(function(){show(order[(cur+1)%order.length])},6500)}
  })},{threshold:.35});
  io.observe(box);
})();
