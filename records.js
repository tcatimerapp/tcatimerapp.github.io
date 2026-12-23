/* TCA TIMER v2.21 - RECORD CERTIFICATE
   Pops up inside the timer when a solve is a NEW PERSONAL BEST (single) or a NEW BEST AO5.
   Single: the time, the scramble and the scramble picture.
   AO5:    the average and the 5 solves, each with its time, scramble and scramble picture.
   Buttons: SAVE PICTURE (png), GOLD CERTIFICATE (the diamond certificate), CLOSE.
   Turn it off in SETTINGS (RECORD CERTIFICATE). Hook: TCA.recordPop(), called by addSolve in the timer. */
(function(){
'use strict';
var TCA=window.TCA;if(!TCA)return;
var SERIF='Georgia,"Times New Roman",Times,serif',SCRIPT='"Brush Script MT","Snell Roundhand","Segoe Script","Lucida Handwriting",cursive';
var SERIFC=SERIF.replace(/"/g,"'"),SCRIPTC=SCRIPT.replace(/"/g,"'");
var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
var ROOT=null,KEYH=null,CONF=0;

function esc(s){return TCA.esc?TCA.esc(String(s==null?'':s)):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.innerHTML=x;return e}
function fmt(ms,r){return ms===Infinity?'DNF':ms==null?'--':TCA.fmt(ms,r)}
function sFmt(s){return s.p===2?'DNF':TCA.fmt(TCA.eff(s))+(s.p===1?'+':'')}
function pName(k){return TCA.puzName?TCA.puzName(k):k}
function who(){var P=TCA.PROF||{};return String(P.name||localStorage.getItem('tca_acct')||'CUBER').slice(0,22)}
function dateTxt(ts){var d=new Date(ts||Date.now());return d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear()}
function pic(sc,puz,sz){var p=null;try{p=TCA.recPic?TCA.recPic(sc,puz,sz):null}catch(e){}return p}

/* ---------------- CSS ---------------- */
function css(){if(document.getElementById('rcCss'))return;var s=document.createElement('style');s.id='rcCss';
s.textContent=
'#rcOv{position:fixed;inset:0;z-index:10060;display:flex;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:calc(.8rem + env(safe-area-inset-top,0px)) .7rem calc(.8rem + env(safe-area-inset-bottom,0px));background:radial-gradient(90% 60% at 50% 0%,rgba(245,197,66,.28),rgba(2,6,24,.94) 60%),rgba(2,6,24,.94);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:rcFade .25s ease-out;font-family:system-ui,Roboto,"Segoe UI",sans-serif;color:#eef4ff}'
+'@keyframes rcFade{from{opacity:0}to{opacity:1}}@keyframes rcPop{0%{transform:translateY(22px) scale(.94);opacity:0}100%{transform:none;opacity:1}}'
+'@keyframes rcShine{0%{background-position:0% 50%}100%{background-position:200% 50%}}@keyframes rcGlow{0%,100%{filter:drop-shadow(0 0 .35rem rgba(245,197,66,.55))}50%{filter:drop-shadow(0 0 .9rem rgba(255,226,120,.95))}}'
+'@keyframes rcFall{0%{transform:translate3d(0,-12vh,0) rotate(0);opacity:1}100%{transform:translate3d(var(--dx,0),108vh,0) rotate(var(--rt,540deg));opacity:.9}}@keyframes rcTw{0%,100%{opacity:.15;transform:scale(.6)}50%{opacity:1;transform:scale(1)}}'
+'#rcCf{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:10061}#rcCf i{position:absolute;top:0;width:.55rem;height:.55rem;border-radius:.1rem;animation:rcFall var(--du,3s) linear var(--de,0s) 1 both}'
+'.rcWrap{margin:auto;width:100%;max-width:30rem;animation:rcPop .45s cubic-bezier(.2,.9,.3,1.2) both}'
+'.rcTabs{display:flex;gap:.4rem;margin:0 0 .55rem;justify-content:center}.rcTabs button{flex:1;max-width:11rem;padding:.55rem .5rem;border-radius:.8rem;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#dbe8ff;font:inherit;font-weight:900;font-size:.72rem;letter-spacing:.1em}.rcTabs button.on{background:linear-gradient(180deg,#ffe58a,#e9b93a);color:#1a1400;border-color:transparent}'
+'.rcFrame{padding:3px;border-radius:1.2rem;background:linear-gradient(115deg,#fff1b0,#e9b93a 25%,#9a6a0c 45%,#fff1b0 62%,#e9b93a 80%,#9a6a0c);background-size:200% 100%;animation:rcShine 5s linear infinite;box-shadow:0 1rem 3rem rgba(0,0,0,.6),0 0 2.4rem rgba(245,197,66,.35)}'
+'.rcCard{position:relative;border-radius:1.05rem;overflow:hidden;padding:1.1rem .9rem 1rem;text-align:center;background:radial-gradient(110% 60% at 50% 0%,rgba(80,140,255,.5),rgba(0,0,0,0) 70%),linear-gradient(160deg,#1646c8 0%,#081a66 50%,#020722 100%)}'
+'.rcCard:before{content:"";position:absolute;inset:.35rem;border:1px solid rgba(255,229,138,.5);border-radius:.8rem;pointer-events:none}'
+'.rcCard:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(60deg,rgba(255,255,255,.035) 0 2px,transparent 2px 22px)}'
+'.rcCube{position:absolute;pointer-events:none;opacity:.14;border:2px solid #f5c542;border-radius:.3rem;transform:rotate(45deg)}'
+'.rcTw{position:absolute;width:.5rem;height:.5rem;background:#fff;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:rcTw 2.2s ease-in-out infinite;pointer-events:none}'
+'.rcCard>*{position:relative;z-index:1}'
+'.rcBadge{display:inline-flex;align-items:center;gap:.5rem;padding:.4rem 1rem;border-radius:2rem;font-weight:900;font-size:.82rem;letter-spacing:.16em;color:#1a1400;background:linear-gradient(180deg,#fff1b0,#e9b93a 55%,#c18a18);box-shadow:0 .2rem .9rem rgba(245,197,66,.5),inset 0 1px 0 rgba(255,255,255,.7);animation:rcGlow 2.4s ease-in-out infinite}'
+'.rcLg{display:flex;align-items:center;justify-content:center;gap:.6rem;margin:.75rem 0 .1rem}.rcLg img{width:2.6rem;height:2.6rem;border-radius:50%;border:2px solid #f5c542;background:#061046;object-fit:contain;box-shadow:0 0 .8rem rgba(245,197,66,.6)}.rcLg div{text-align:left;line-height:1.15}.rcLg b{display:block;font-family:'+SERIFC+';font-size:.78rem;letter-spacing:.2em;color:#ffe58a}.rcLg small{font-size:.6rem;letter-spacing:.24em;color:#9db8ff}'
+'.rcTo{margin-top:.55rem;font-style:italic;font-size:.74rem;color:#9db8ff;font-family:'+SERIFC+'}.rcNm{font-family:'+SCRIPTC+';font-size:2.3rem;line-height:1.1;color:#fff;text-shadow:0 0 .9rem rgba(245,197,66,.7);margin:.05rem 0 .2rem;word-break:break-word}'
+'.rcLn{height:2px;margin:.2rem auto;max-width:15rem;background:linear-gradient(90deg,transparent,#e9b93a,transparent);position:relative}.rcLn:after{content:"";position:absolute;left:50%;top:-4px;width:.6rem;height:.6rem;margin-left:-.3rem;background:#ffe58a;transform:rotate(45deg)}'
+'.rcTm{font-family:'+SERIFC+';font-weight:900;font-size:4.2rem;line-height:1.05;margin:.5rem 0 .1rem;font-variant-numeric:tabular-nums;background:linear-gradient(180deg,#fff7c8 0%,#f1c64d 40%,#9a6a0c 62%,#f1c64d 82%,#fff1b0);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 .15rem .5rem rgba(245,197,66,.55))}.rcTm.sm{font-size:3.4rem}'
+'.rcLab{font-weight:800;font-size:.78rem;letter-spacing:.2em;color:#ffe58a}.rcSub{font-size:.7rem;color:#9db8ff;margin-top:.15rem}'
+'.rcImp{display:inline-block;margin-top:.5rem;padding:.28rem .8rem;border-radius:1rem;font-size:.74rem;font-weight:900;letter-spacing:.06em;background:rgba(61,220,151,.18);border:1px solid #3ddc97;color:#7dffc0}'
+'.rcSec{margin-top:.9rem;text-align:left;border:1px solid rgba(255,229,138,.28);border-radius:.9rem;background:rgba(3,8,34,.6);padding:.6rem .65rem}.rcSec h5{margin:0 0 .45rem;font-size:.62rem;letter-spacing:.2em;color:#ffcf85;text-align:center}'
+'.rcScr{display:flex;gap:.6rem;align-items:center}.rcScr .tx{flex:1;min-width:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.8rem;line-height:1.5;font-weight:700;color:#f1f6ff;white-space:pre-wrap;word-break:break-word;max-height:10rem;overflow:auto}.rcScr .pc{flex:none;width:9.2rem;display:flex;justify-content:center;align-items:center}.rcScr .pc .spBox{margin:0;padding:0;background:none;border:0;overflow:visible}.rcScr .pc .spC{max-width:none}.rcScr .pc .spTg{display:none}'
+'.rcRow{display:flex;gap:.55rem;align-items:center;padding:.55rem .1rem;border-top:1px solid rgba(255,255,255,.1)}.rcRow:first-of-type{border-top:0}.rcRow .pc{flex:none;width:5.6rem;height:5.6rem;display:flex;align-items:center;justify-content:center;border-radius:.6rem;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);overflow:hidden}.rcRow .pc .spBox{margin:0;padding:0;background:none;border:0}.rcRow .pc .spTg{display:none}'
+'.rcRow .in{flex:1;min-width:0}.rcRow .hd{display:flex;align-items:center;gap:.4rem;margin-bottom:.2rem}.rcRow .n{width:1.35rem;height:1.35rem;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:.68rem;font-weight:900;background:#e9b93a;color:#1a1400;flex:none}.rcRow .t{font-weight:900;font-size:1.25rem;font-variant-numeric:tabular-nums;color:#fff}.rcRow.drop .t{color:#8a97c4}'
+'.rcRow .tag{font-size:.54rem;font-weight:900;letter-spacing:.1em;padding:.12rem .4rem;border-radius:1rem;background:rgba(255,255,255,.12);color:#cfe0ff}.rcRow .tag.b{background:rgba(61,220,151,.22);color:#7dffc0}.rcRow .tag.w{background:rgba(255,77,109,.22);color:#ffb0c0}'
+'.rcRow .tx{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.62rem;line-height:1.4;color:#c9d8ff;white-space:pre-wrap;word-break:break-word;max-height:4.4rem;overflow:auto}'
+'.rcBtns{display:flex;flex-direction:column;gap:.5rem;margin-top:.75rem}.rcBtns .r{display:flex;gap:.5rem}.rcBtns button{flex:1;padding:.8rem .5rem;border-radius:.9rem;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font:inherit;font-weight:900;font-size:.8rem;letter-spacing:.08em}.rcBtns button.go{background:linear-gradient(180deg,#ffe58a,#e9b93a);color:#1a1400;border-color:transparent}.rcBtns button:disabled{opacity:.5}'
+'.rcFoot{text-align:center;font-size:.6rem;color:#7f8fc4;margin-top:.5rem}'
+'#rcCert{position:fixed;inset:0;z-index:10070;overflow-y:auto;background:rgba(2,6,24,.95);padding:calc(.8rem + env(safe-area-inset-top,0px)) .7rem 1rem;font-family:system-ui,Roboto,sans-serif;color:#eef4ff}#rcCert .cmB{display:block;width:100%;max-width:30rem;margin:.5rem auto 0;padding:.8rem;border-radius:.9rem;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font:inherit;font-weight:900;letter-spacing:.08em}#rcCert .cmB.g{background:linear-gradient(180deg,#ffe58a,#e9b93a);color:#1a1400;border-color:transparent}'
+'@media (min-width:700px){.rcWrap{max-width:34rem}.rcTm{font-size:5rem}}@media (prefers-reduced-motion:reduce){.rcFrame,.rcBadge,.rcTw,#rcCf i{animation:none}}';
document.head.appendChild(s)}

/* ---------------- confetti ---------------- */
function confetti(){
  var old=document.getElementById('rcCf');if(old)old.remove();
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var cf=el('div');cf.id='rcCf';var cols=['#f4f4f4','#e8283a','#1ed760','#ffd500','#ff7a1a','#1f6fff','#f5c542'],n=(TCA.ST&&TCA.ST.motion==='saver')?26:54,i;
  for(i=0;i<n;i++){var p=el('i');p.style.cssText='left:'+(Math.random()*100)+'%;background:'+cols[i%cols.length]+';--dx:'+Math.round(Math.random()*160-80)+'px;--rt:'+Math.round(300+Math.random()*700)+'deg;--du:'+(2.6+Math.random()*2.2).toFixed(2)+'s;--de:'+(Math.random()*1.1).toFixed(2)+'s;'+(i%3?'':'border-radius:50%');cf.appendChild(p)}
  document.body.appendChild(cf);clearTimeout(CONF);CONF=setTimeout(function(){cf.remove()},6200)}

/* ---------------- the card ---------------- */
function frame(inner){return '<div class="rcFrame"><div class="rcCard">'+inner+'</div></div>'}
function deco(){var h='',i,pos=[[6,12,26],[78,8,34],[10,56,22],[82,48,30],[24,86,28],[70,90,22]];
  for(i=0;i<pos.length;i++)h+='<span class="rcCube" style="left:'+pos[i][0]+'%;top:'+pos[i][1]+'%;width:'+pos[i][2]+'px;height:'+pos[i][2]+'px"></span>';
  var tw=[[14,6],[90,22],[4,40],[94,70],[40,3],[60,97],[18,74]];
  for(i=0;i<tw.length;i++)h+='<span class="rcTw" style="left:'+tw[i][0]+'%;top:'+tw[i][1]+'%;animation-delay:'+(i*.37)+'s"></span>';
  return h}
function head(kind,rec){
  return deco()+'<div class="rcBadge">\u2605 '+(kind==='ao5'?'NEW BEST AO5':'NEW PERSONAL BEST')+' \u2605</div>'
   +'<div class="rcLg"><img src="logo.png" alt="" onerror="this.style.display=\'none\'"><div><b>THE CUBERS ACADEMY</b><small>CERTIFICATE OF ACHIEVEMENT</small></div></div>'
   +'<div class="rcTo">proudly presented to</div><div class="rcNm">'+esc(who())+'</div><div class="rcLn"></div>'}
function timeBlock(kind,rec){
  var v=kind==='ao5'?rec.ao5:rec.best,old=kind==='ao5'?rec.oldAo5:rec.oldBest,tm=fmt(v,kind==='ao5'),lab=kind==='ao5'?'AVERAGE OF 5':'SINGLE';
  var h='<div class="rcTm'+(tm.length>7?' sm':'')+'">'+esc(tm)+'</div><div class="rcLab">'+lab+' \u2022 '+esc(pName(rec.puz).toUpperCase())+'</div><div class="rcSub">'+esc(rec.ses)+' \u2022 '+esc(dateTxt(rec.ts))+'</div>';
  if(old!=null&&old!==Infinity&&v!==Infinity&&old>v)h+='<div class="rcImp">\u25BC '+esc(fmt(old-v,kind==='ao5'))+' faster than your old '+(kind==='ao5'?'best ao5':'PB')+' ('+esc(fmt(old,kind==='ao5'))+')</div>';
  return h}
function singleHtml(rec){
  return frame(head('s',rec)+timeBlock('s',rec)
   +'<div class="rcSec"><h5>THE SCRAMBLE</h5><div class="rcScr"><div class="tx">'+esc(rec.sv.sc||'')+'</div><div class="pc" id="rcPcS"></div></div></div>')}
function ao5Html(rec){
  var five=rec.five,vals=five.map(function(s){return TCA.eff(s)}),bi=-1,wi=-1,i;
  for(i=0;i<5;i++){if(bi<0||vals[i]<vals[bi])bi=i;if(wi<0||vals[i]>vals[wi])wi=i}
  if(bi===wi)wi=(bi+1)%5;
  var rows='';
  for(i=0;i<5;i++){var s=five[i],drop=(i===bi||i===wi),t=sFmt(s);
    rows+='<div class="rcRow'+(drop?' drop':'')+'"><div class="pc" id="rcPc'+i+'"></div><div class="in"><div class="hd"><span class="n">'+(i+1)+'</span><span class="t">'+esc(drop?'('+t+')':t)+'</span>'+(i===bi?'<span class="tag b">BEST</span>':i===wi?'<span class="tag w">WORST</span>':'')+'</div><div class="tx">'+esc(s.sc||'(no scramble saved)')+'</div></div></div>'}
  return frame(head('ao5',rec)+timeBlock('ao5',rec)+'<div class="rcSec"><h5>THE 5 SOLVES \u2022 BEST AND WORST ARE DROPPED</h5>'+rows+'</div>')}

function fill(kind,rec,root){
  if(kind==='ao5'){rec.five.forEach(function(s,i){var h=root.querySelector('#rcPc'+i);if(!h)return;var p=s.sc?pic(s.sc,rec.puz,84):null;if(p)h.appendChild(p);else h.innerHTML='<span style="font-size:.55rem;color:#8a97c4;text-align:center;padding:.3rem">NO PICTURE</span>'})}
  else{var h=root.querySelector('#rcPcS');if(h){var p=rec.sv.sc?pic(rec.sv.sc,rec.puz,128):null;if(p)h.appendChild(p);else h.parentNode.removeChild(h)}}}

/* ---------------- save as picture ---------------- */
function wrap(x,t,w){var out=[],lines=String(t).split('\n');lines.forEach(function(ln){var words=ln.split(' '),cur='';words.forEach(function(wd){var tt=cur?cur+' '+wd:wd;if(x.measureText(tt).width>w&&cur){out.push(cur);cur=wd}else cur=tt});out.push(cur)});return out}
function toPng(kind,rec,done){
  var W=1080,rows=kind==='ao5'?5:1,items=(kind==='ao5'?rec.five:[rec.sv]),i,H,mc=document.createElement('canvas').getContext('2d');
  mc.font='700 30px ui-monospace,Menlo,Consolas,monospace';
  var tw=kind==='ao5'?620:490,lines=items.map(function(s){return wrap(mc,s.sc||'',tw)});
  var rowH=items.map(function(s,k){return Math.max(kind==='ao5'?230:430,(kind==='ao5'?136:100)+Math.min(lines[k].length,kind==='ao5'?5:7)*40)});
  var top=860;H=top+rowH.reduce(function(a,b){return a+b},0)+120+(kind==='ao5'?60:0);
  var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
  var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1646c8');g.addColorStop(.5,'#081a66');g.addColorStop(1,'#020722');x.fillStyle=g;x.fillRect(0,0,W,H);
  var rg=x.createRadialGradient(W/2,260,20,W/2,260,760);rg.addColorStop(0,'rgba(90,150,255,.45)');rg.addColorStop(1,'rgba(90,150,255,0)');x.fillStyle=rg;x.fillRect(0,0,W,H);
  for(i=0;i<22;i++){x.save();x.translate(60+(i*197)%960,80+(i*331)%(H-160));x.rotate(Math.PI/4);x.strokeStyle='rgba(245,197,66,'+(.12+(i%4)*.05)+')';x.lineWidth=3;var z=24+(i*23)%70;x.strokeRect(-z/2,-z/2,z,z);x.restore()}
  var gold=function(y0,y1){var q=x.createLinearGradient(0,y0,0,y1);q.addColorStop(0,'#fff1b0');q.addColorStop(.4,'#e9b93a');q.addColorStop(.65,'#9a6a0c');q.addColorStop(1,'#fff1b0');return q};
  x.strokeStyle='#e9b93a';x.lineWidth=12;x.strokeRect(26,26,W-52,H-52);x.strokeStyle='rgba(255,229,138,.5)';x.lineWidth=3;x.strokeRect(54,54,W-108,H-108);
  x.textAlign='center';
  var badge=kind==='ao5'?'\u2605 NEW BEST AO5 \u2605':'\u2605 NEW PERSONAL BEST \u2605';
  x.font='900 44px system-ui,sans-serif';var bw=x.measureText(badge).width+90;x.fillStyle=gold(90,160);x.beginPath();if(x.roundRect)x.roundRect(W/2-bw/2,96,bw,76,38);else x.rect(W/2-bw/2,96,bw,76);x.fill();x.fillStyle='#1a1400';x.fillText(badge,W/2,148);
  x.fillStyle='#ffe58a';x.font='800 40px '+SERIF;x.fillText('THE CUBERS ACADEMY',W/2,252);
  x.fillStyle='#9db8ff';x.font='700 24px '+SERIF;x.fillText('CERTIFICATE OF ACHIEVEMENT',W/2,292);
  x.fillStyle='#9db8ff';x.font='italic 400 30px '+SERIF;x.fillText('proudly presented to',W/2,350);
  var nm=who(),fs=120;x.font='400 '+fs+'px '+SCRIPT;while(x.measureText(nm).width>900&&fs>50){fs-=4;x.font='400 '+fs+'px '+SCRIPT}
  x.save();x.shadowColor='rgba(245,197,66,.7)';x.shadowBlur=26;x.fillStyle='#fff';x.fillText(nm,W/2,474);x.restore();
  var v=kind==='ao5'?rec.ao5:rec.best,tm=fmt(v,kind==='ao5');
  x.save();x.shadowColor='rgba(245,197,66,.7)';x.shadowBlur=40;x.font='900 '+(tm.length>7?190:230)+'px '+SERIF;x.fillStyle=gold(520,720);x.fillText(tm,W/2,720);x.restore();
  x.fillStyle='#ffe58a';x.font='800 34px '+SERIF;x.fillText((kind==='ao5'?'AVERAGE OF 5':'SINGLE')+'  \u2022  '+pName(rec.puz).toUpperCase(),W/2,782);
  x.fillStyle='#9db8ff';x.font='italic 400 26px '+SERIF;x.fillText(rec.ses+'  \u2022  '+dateTxt(rec.ts),W/2,826);
  var y=top+20,vals=kind==='ao5'?rec.five.map(function(s){return TCA.eff(s)}):[],bi=-1,wi=-1;
  if(kind==='ao5'){for(i=0;i<5;i++){if(bi<0||vals[i]<vals[bi])bi=i;if(wi<0||vals[i]>vals[wi])wi=i}if(bi===wi)wi=(bi+1)%5}
  var k=0;
  function next(){
    if(k>=items.length){
      x.textAlign='center';x.fillStyle='#f5c542';x.font='900 30px system-ui,sans-serif';x.fillText('TCA TIMER',W/2,H-80);
      if(window.tcaFx)tcaFx(c);c.toBlob(function(b){done(b,c)},'image/png');return}
    var s=items[k],ln=lines[k],rh=rowH[k],idx=k;k++;
    x.fillStyle='rgba(3,8,34,.65)';x.fillRect(90,y,W-180,rh-14);x.strokeStyle='rgba(255,229,138,.3)';x.lineWidth=2;x.strokeRect(90,y,W-180,rh-14);
    var ps=kind==='ao5'?190:330,px=110,py=y+(rh-14-ps)/2,tx=px+ps+30;
    var p=s.sc?pic(s.sc,rec.puz,ps/2):null,cv=p&&p.querySelector&&p.querySelector('canvas.spC');
    try{if(cv&&cv.width>1)x.drawImage(cv,px,py,ps,ps)}catch(e){}
    x.textAlign='left';
    var ty=y+64;
    if(kind==='ao5'){var drop=idx===bi||idx===wi,tt=sFmt(s);x.fillStyle=drop?'#8a97c4':'#fff';x.font='900 56px system-ui,sans-serif';x.fillText((idx+1)+'.  '+(drop?'('+tt+')':tt),tx,ty);
      if(idx===bi||idx===wi){x.font='900 24px system-ui,sans-serif';x.fillStyle=idx===bi?'#7dffc0':'#ffb0c0';x.fillText(idx===bi?'BEST':'WORST',tx+480,ty-8)}ty+=54}
    else{x.fillStyle='#ffcf85';x.font='800 26px system-ui,sans-serif';x.fillText('SCRAMBLE',tx,y+50);ty=y+96}
    x.fillStyle='#e6eeff';x.font='700 30px ui-monospace,Menlo,Consolas,monospace';
    ln.slice(0,kind==='ao5'?5:7).forEach(function(t,q){x.fillText(t,tx,ty+q*40)});
    y+=rh;next()}
  next()}
function savePng(kind,rec,btn){
  if(btn)btn.disabled=true;
  toPng(kind,rec,function(b){
    if(btn)btn.disabled=false;if(!b)return;
    var fn='tca-'+(kind==='ao5'?'ao5':'pb')+'-record.png',f=null;try{f=new File([b],fn,{type:'image/png'})}catch(e){}
    if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'My new '+(kind==='ao5'?'best ao5':'personal best')}).catch(function(){})}
    else{var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},800);try{TCA.toast('Saving picture...')}catch(e){}}})}

/* ---------------- open / close ---------------- */
function goldCert(kind,rec){
  if(!TCA.certificate){try{TCA.toast('Certificate not ready')}catch(e){}return}
  var ov=el('div');ov.id='rcCert';var out=el('div');ov.appendChild(out);
  var cl=el('button','cmB','CLOSE');cl.onclick=function(){ov.remove()};ov.appendChild(cl);
  document.body.appendChild(ov);
  try{TCA.certificate(pName(rec.puz),kind==='ao5'?'BEST AO5':'PB SINGLE',kind==='ao5'?rec.ao5:rec.best,out)}catch(e){out.textContent='Could not draw the certificate.'}}
function close(){
  if(!ROOT)return;ROOT.remove();ROOT=null;var cf=document.getElementById('rcCf');if(cf)cf.remove();
  if(KEYH){document.removeEventListener('keydown',KEYH,true);document.removeEventListener('keyup',KEYH,true);KEYH=null}}
function show(rec,kind){
  css();close();
  var both=rec.isS&&rec.isA;kind=kind||(rec.isA?'ao5':'s');
  ROOT=el('div');ROOT.id='rcOv';
  var wrapE=el('div','rcWrap');ROOT.appendChild(wrapE);
  function paint(k){
    wrapE.innerHTML='';
    if(both){var tb=el('div','rcTabs');[['s','\u2605 PERSONAL BEST'],['ao5','\u2605 BEST AO5']].forEach(function(t){var b=el('button',t[0]===k?'on':'',t[1]);b.onclick=function(){paint(t[0])};tb.appendChild(b)});wrapE.appendChild(tb)}
    var card=el('div',null,k==='ao5'?ao5Html(rec):singleHtml(rec));wrapE.appendChild(card);
    var bt=el('div','rcBtns'),r1=el('div','r'),sv=el('button','','SAVE PICTURE'),gc=el('button','','GOLD CERTIFICATE'),cl=el('button','go','CLOSE');
    sv.onclick=function(){savePng(k,rec,sv)};gc.onclick=function(){goldCert(k,rec)};cl.onclick=close;
    r1.appendChild(sv);r1.appendChild(gc);bt.appendChild(r1);bt.appendChild(cl);wrapE.appendChild(bt);
    wrapE.appendChild(el('div','rcFoot','Times are recorded by the app. This is not an official WCA document.'));
    fill(k,rec,wrapE);ROOT.scrollTop=0}
  paint(kind);
  ROOT.addEventListener('click',function(e){if(e.target===ROOT)close()});
  document.body.appendChild(ROOT);confetti();
  /* Space / Enter / Escape only close the card (so SPACE never starts the timer behind it) */
  KEYH=function(e){var k=e.code||e.key;if(k==='Space'||k===' '||k==='Enter'||k==='Escape'||k==='Esc'){e.preventDefault();e.stopImmediatePropagation();if(e.type==='keydown')close()}};
  document.addEventListener('keydown',KEYH,true);document.addEventListener('keyup',KEYH,true)}

/* ---------------- hook: called by addSolve ---------------- */
TCA.recordPop=function(o){
  try{
    if(!o||(TCA.ST&&TCA.ST.recPop===false))return;
    var sv=o.sv,before=o.before,after=o.after,list=o.list;
    if(sv.p===2)return;
    var isS=before.best!==null&&TCA.eff(sv)<before.best;
    var isA=after.ao5!==null&&after.ao5!==Infinity&&before.b5!==null&&after.ao5<before.b5;
    if(TCA.ST&&TCA.ST.recS===false)isS=false;if(TCA.ST&&TCA.ST.recA===false)isA=false;
    if(!isS&&!isA)return;
    var rec={isS:isS,isA:isA,sv:sv,best:TCA.eff(sv),oldBest:before.best,ao5:after.ao5,oldAo5:before.b5,
      five:list.slice(-5).map(function(s){return{t:s.t,p:s.p,sc:s.sc,ts:s.ts}}),puz:o.puz,ses:o.ses,ts:sv.ts};
    setTimeout(function(){
      try{if(document.documentElement.classList.contains('tmrun'))return;if(TCA.timerBusy&&TCA.timerBusy())return;show(rec)}catch(e){}},900)
  }catch(e){}};
TCA.recordShow=function(rec,kind){show(rec,kind)};
})();
