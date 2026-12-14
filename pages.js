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

  /* Die B2B-Produktsequenz wird nur auf unternehmen.html geladen. */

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
      [['Wochenreport','Fortschritt schwarz auf weiss','bz'],['Fortschrittsfotos','Vorher und nachher','tr'],['Körperwerte','Gewicht und Körperfett','er'],['Check-ins','Rückmeldung an den Coach','la']],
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
           ['Laborbefund','Persönliche Rückfrage','Medizinische Themen','Direkt an deinen Coach'],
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
