(()=>{
 const row=document.querySelector('.connect-row'),marks=[...row.querySelectorAll('.marks button')],note=document.querySelector('#io-note');
 const copy=[note.textContent,'Mit WHOOP können deine Kunden Daten zur Erholung für die Betreuung freigeben.','Oura liefert mit Zustimmung deiner Kunden Daten zu Schlaf und Erholung.','Über Telegram erhalten deine Kunden Nachrichten und können direkt auf Rückfragen antworten.'];
 let i=0,x,y;
 function show(n){
   i=(n+marks.length)%marks.length;
   marks.forEach((m,j)=>m.setAttribute('aria-pressed',i===j));
   note.textContent=copy[i];
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)note.animate([{opacity:.4,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:220});
 }
 marks.forEach((m,j)=>m.onclick=()=>show(j));
 row.querySelector('.prev-io').onclick=()=>show(i-1);
 row.querySelector('.next-io').onclick=()=>show(i+1);
 row.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(i+(e.key==='ArrowRight'?1:-1));marks[i].focus()}};
 row.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 row.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=x-t.clientX;if(Math.abs(dx)>Math.max(40,Math.abs(y-t.clientY)*1.5))show(i+(dx>0?1:-1))},{passive:true});
})();
