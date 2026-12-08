/* Seitenleiste des Onboardings: zeigt den aktuellen Schritt, liest nur den Fortschrittsbalken */
(function(){
  var S=window.pulseOnboardingSchema,steps=document.querySelectorAll('.ob-steps li'),bar=document.getElementById('progress');
  if(!S||!bar)return;
  var trial=new URLSearchParams(location.search).get('flow')==='trial';
  var T={
    de:{t:['Deine Kontaktdaten','Über dich','Deine Ziele','Dein Training','Deine Ernährung','Gesundheitscheck','Zum Abschluss'],eb:'PULSE Personal',h1:trial?'7 Tage kostenlos.':'Dein Coaching.',h2:trial?'Danach CHF 98 / Monat.':'CHF 98 / Monat.',tr:trial?['Heute keine Abbuchung','Die 7 Tage starten, sobald dein Zugang bereitsteht','Vor Testende kündbar, danach monatlich','Zahlungsmethode sicher über Stripe']:['Monatlich kündbar','Bezahlung sicher über Stripe','Profil entsteht vor dem Abschluss'],st:'Schritt',of:'von',done:'Zusammenfassung'},
    en:{t:['Your contact details','About you','Your goals','Your training','Your nutrition','Health check','Final details'],eb:'PULSE Personal',h1:trial?'7 days free.':'Your coaching.',h2:trial?'Then CHF 98 / month.':'CHF 98 / month.',tr:trial?['No charge today','The 7 days start once your access is ready','Cancel before the trial ends, then monthly','Payment method secured by Stripe']:['Cancel monthly','Secure payment via Stripe','Your profile is created before you subscribe'],st:'Step',of:'of',done:'Summary'},
    fr:{t:['Vos coordonnées','À propos de vous','Vos objectifs','Votre entraînement','Votre alimentation','Bilan de santé','Dernières informations'],eb:'PULSE Personal',h1:trial?'7 jours gratuits.':'Votre coaching.',h2:trial?'Puis CHF 98 / mois.':'CHF 98 / mois.',tr:trial?['Aucun débit aujourd’hui','Les 7 jours commencent dès que votre accès est prêt','Résiliable avant la fin de l’essai, puis chaque mois','Moyen de paiement sécurisé par Stripe']:['Résiliable chaque mois','Paiement sécurisé via Stripe','Profil créé avant l’abonnement'],st:'Étape',of:'sur',done:'Résumé'},
    it:{t:['I tuoi contatti','Su di te','I tuoi obiettivi','Il tuo allenamento','La tua alimentazione','Controllo salute','Ultimi dettagli'],eb:'PULSE Personal',h1:trial?'7 giorni gratis.':'Il tuo coaching.',h2:trial?'Poi CHF 98 / mese.':'CHF 98 / mese.',tr:trial?['Nessun addebito oggi','I 7 giorni iniziano quando il tuo accesso è pronto','Disdicibile prima della fine della prova, poi mensilmente','Metodo di pagamento protetto da Stripe']:['Disdetta mensile','Pagamento sicuro con Stripe','Profilo creato prima dell’abbonamento'],st:'Passo',of:'di',done:'Riepilogo'},
    es:{t:['Tus datos de contacto','Sobre ti','Tus objetivos','Tu entrenamiento','Tu alimentación','Salud','Para terminar'],eb:'PULSE Personal',h1:trial?'7 días gratis.':'Tu coaching.',h2:trial?'Después CHF 98 / mes.':'CHF 98 / mes.',tr:trial?['Sin cargo hoy','Los 7 días empiezan cuando tu acceso esté listo','Cancelable antes de terminar la prueba, luego mensual','Método de pago protegido por Stripe']:['Cancelable mensualmente','Pago seguro con Stripe','Tu perfil se crea antes de suscribirte'],st:'Paso',of:'de',done:'Resumen'}
  };
  var n=S.groups.length,side=document.querySelector('.ob-side');
  function lang(){return T[document.documentElement.lang]||T.de}
  function render(){
    var L=lang(),w=parseFloat(bar.style.width)||0,i=Math.round(w/100*n);
    side.querySelector('.ob-side__eb').textContent=L.eb;
    side.querySelector('.ob-side__h').innerHTML='';side.querySelector('.ob-side__h').append(L.h1);
    var sp=document.createElement('span');sp.textContent=L.h2;side.querySelector('.ob-side__h').appendChild(sp);
    steps.forEach(function(li,k){li.querySelector('span').textContent=L.t[k];li.className=k<i?'done':(k===i?'now':'');li.querySelector('i').textContent=k<i?'✓':String(k+1)});
    var tl=side.querySelector('.ob-trust');tl.innerHTML='';L.tr.forEach(function(x){var li=document.createElement('li');li.textContent=x;tl.appendChild(li)});
    side.querySelector('.ob-side__m').innerHTML='';
    var a=document.createElement('span'),b=document.createElement('b');
    if(i>=n){a.textContent=L.done}else{a.textContent=L.st+' '+(i+1)+' '+L.of+' '+n;b.textContent=L.t[i]}
    side.querySelector('.ob-side__m').append(a,b);
  }
  new MutationObserver(render).observe(bar,{attributes:true,attributeFilter:['style']});
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  render();
  /* Beim Schrittwechsel nach oben zum Formular */
  var last=-1;new MutationObserver(function(){var w=parseFloat(bar.style.width)||0;if(last>=0&&w!==last){var top=document.querySelector('.ob-main').getBoundingClientRect().top+scrollY-90;if(scrollY>top)scrollTo({top:top,behavior:'smooth'})}last=w}).observe(bar,{attributes:true,attributeFilter:['style']});
})();
