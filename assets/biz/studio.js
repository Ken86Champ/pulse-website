(()=>{
 'use strict';
 const q=s=>document.querySelector(s);
 const text=(s,t)=>{q(s).textContent=t};
 function choices(selector,change){
   const buttons=[...document.querySelectorAll(selector)];
   function select(i){
     buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
     change(i,buttons[i]);
   }
   buttons.forEach((b,i)=>b.onclick=()=>select(i));
   select(0);
 }
 // One member expands into a field of profiles, then into the studio overview.
 const scene=q('#wirkung'),pin=q('.scope-pin'),cv=q('#members'),shot=q('.scope-visual img');
 const ctx=cv.getContext('2d'),clamp=n=>Math.max(0,Math.min(1,n));
 const icons=['#673ce6','#9776fb','#433099','#92b4ee','#54b59d','#b4a4ed'].map(color=>{
   const icon=document.createElement('canvas');icon.width=icon.height=160;
   const c=icon.getContext('2d');
   c.fillStyle=color;c.beginPath();c.arc(80,80,80,0,Math.PI*2);c.fill();
   c.fillStyle='#fff';c.beginPath();c.arc(80,59,24,0,Math.PI*2);c.fill();
   c.beginPath();c.ellipse(80,119,44,28,0,Math.PI,2*Math.PI);c.fill();
   return icon;
 });
 const field=[];
 for(let x=-26;x<=26;x++)for(let y=-13;y<=13;y++)field.push([x,y,Math.hypot(x,y),icons[Math.abs(x*43+y*17+x*y)%icons.length]]);
 let pending=false;
 function draw(){
   pending=false;
   const r=scene.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height-pin.offsetHeight));
   if(r.bottom<0||r.top>innerHeight)return;
   const fade=clamp((p-.68)/.25);
   shot.style.opacity=fade;
   shot.style.transform='scale('+(.84+.16*fade)+')';
   cv.style.opacity=1-fade;
   if(fade===1)return;
   const ratio=Math.min(2,devicePixelRatio),W=Math.round(cv.clientWidth*ratio),H=Math.round(cv.clientHeight*ratio);
   if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
   ctx.clearRect(0,0,W,H);
   const step=Math.min(W,H)*(.037+.35*Math.pow(1-clamp(p/.66),3));
   for(const [x,y,dist,icon] of field){
     let t=dist===0?1:clamp((p-.018-dist*.021)*11);
     if(!t)continue;
     const size=step*.8*t,dx=W/2+x*step-size/2,dy=H/2+y*step-size/2;
     if(dx<0||dy<0||dx+size>W||dy+size>H)continue;
     ctx.globalAlpha=t;
     ctx.drawImage(icon,dx,dy,size,size);
   }
 }
 function queue(){if(!pending){pending=true;requestAnimationFrame(draw)}}
 if(ctx&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);queue();
 }else shot.style.opacity=1;


 const preview=q('.brandpreview'),name=q('#studioName'),file=q('#logoFile');
 let localLogo='';
 function brand(){
   const label=name.value.trim()||'Dein Studio';
   preview.querySelectorAll('.mark').forEach(mark=>{
     mark.querySelector('b').textContent=label;
     const emblem=mark.querySelector('i');
     if(localLogo){const im=new Image();im.src=localLogo;im.alt='';emblem.replaceChildren(im)}
     else emblem.textContent=label.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
   });
 }
 choices('.swatches button',(_,b)=>preview.style.setProperty('--accent',b.style.getPropertyValue('--paint')));
 name.oninput=brand;
 function clearLogo(){
   if(localLogo)URL.revokeObjectURL(localLogo);
   localLogo='';file.value='';q('#resetLogo').hidden=true;brand();
   text('#logoHint','Lokale Vorschau. Name und Logo werden nicht hochgeladen.');
 }
 q('#resetLogo').onclick=clearLogo;
 file.onchange=async()=>{
   const image=file.files[0];if(!image)return;
   clearLogo();
   if(!['image/jpeg','image/webp','image/png'].includes(image.type)||image.size>5000000){
     text('#logoHint','Bitte ein PNG, JPG oder WebP bis 5 MB auswählen.');return;
   }
   const icon=new Image();icon.src=URL.createObjectURL(image);
   try{await icon.decode();localLogo=icon.src;q('#resetLogo').hidden=false;brand()}
   catch{URL.revokeObjectURL(icon.src);text('#logoHint','Diese Bilddatei konnte nicht geladen werden.')}
 };
 let rate=29,studioMode=false;
 function money(v){return (v<0?'− ':'')+'CHF '+Math.abs(v).toLocaleString('de-CH').replaceAll('’',"'")}
 const count=q('#activeCount'),price=q('#customerRate');
 const value=input=>Math.min(+input.max,Math.max(0,Math.round(+input.value||0)));
 function compute(){
   const n=studioMode?Math.round(value(q('#memberCount'))*value(q('#shareCount'))/100):value(count),gross=n*value(price),cost=n*rate;
   text('#shareHint',n.toLocaleString('de-CH')+' aktiv betreute Kunden (gerundet)');
   text('#gross',money(gross));text('#feeTitle','PULSE · '+n+' × CHF '+rate);
   text('#fees',money(-cost));text('#net',money(gross-cost));text('#year',money((gross-cost)*12)+' pro Jahr');
 }
 for(const [input,slide] of [[count,q('#activeSlide')],[price,q('#rateSlide')],[q('#memberCount'),q('#memberSlide')],[q('#shareCount'),q('#shareSlide')]]){
   const limit=slide.max;
   slide.oninput=()=>{input.value=slide.value;compute()};
   input.oninput=()=>{slide.max=Math.max(+limit,value(input));slide.value=value(input);compute()};
   input.onchange=()=>{input.value=value(input);input.oninput()};
 }
 choices('.ratepick button',i=>{rate=i?19:29;compute()});
 choices('.scenarios button',i=>{
   studioMode=!!i;
   q('#individual').hidden=studioMode;q('#membership').hidden=!studioMode;compute();
 });
 choices('.steps button',i=>{
   const [src,label]=[['t2-aufnahme','Kundenprofil und Ziele'],[null,'Einladung per Telegram'],['d4-freigabe','Deine Freigaben']][i];
   q('#stepImage').hidden=!src;q('#invitePreview').hidden=!!src;
   if(src){q('#stepImage').src='assets/biz/'+src+'.webp';q('#stepImage').alt=label}
   text('.steps figcaption','Beispielansicht · '+label);
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)q('.step-preview').animate([{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260});
 });
})();
