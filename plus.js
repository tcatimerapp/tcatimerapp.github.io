/* TCA TIMER v2.21 - TOOLS (SETTINGS > TOOLS)
   1. SPEAK MY TIME      reads every time out loud (or only records), and cheers a new personal best.
   2. KEEP SCREEN ON     the screen does not go to sleep while you practise.
   3. METRONOME          a rhythm for turn speed training; a small pill stays on screen while it runs.
   4. BREAK REMINDER     a nudge every 25 / 50 / 100 solves or every 30 minutes.
   5. TARGET TIME        pick a single or ao5 goal, see how close you are, get a pop-up when you reach it.
   6. SESSION REPORT     numbers, histogram and trend of the current session. Copy as text, save as a picture, or save the solves as CSV.
   Everything is offline and stays on the phone. Settings are kept in ST.plus. Hook: TCA.plusSettings(body), used by SETTINGS > TOOLS. */
(function(){
'use strict';
var TCA=window.TCA;if(!TCA)return;
var h=TCA.h,ST=TCA.ST,DB=TCA.DB;

function P(){if(!ST.plus||typeof ST.plus!=='object')ST.plus={};var p=ST.plus;
  if(p.speak==null)p.speak='off';if(p.wake==null)p.wake=false;if(!(p.bpm>=30&&p.bpm<=240))p.bpm=120;if(p.beat==null)p.beat=4;if(p.brk==null)p.brk='off';if(p.tgtT==null)p.tgtT='single';return p}
function save(){try{TCA.persist()}catch(e){}}
function say(t){try{TCA.toast(t)}catch(e){}}
function ses(){var i;for(i=0;i<DB.sessions.length;i++)if(DB.sessions[i].id===DB.cur)return DB.sessions[i];return DB.sessions[0]}
function eff(s){return TCA.eff(s)}
function fmt(ms){return TCA.fmt(ms)}
function copyText(t,ok){
  function done(){say(ok||'Copied')}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,fb);return}}catch(e){}
  fb();function fb(){try{var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:-999px;top:0';document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();done()}catch(e){say('Could not copy')}}}
function parseSec(str){str=String(str||'').trim().replace(',','.');if(!str)return null;var parts=str.split(':'),tot=0,m=1,i;if(parts.length>3)return null;
  for(i=parts.length-1;i>=0;i--){if(!/^(\d+\.?\d*|\.\d+)$/.test(parts[i]))return null;tot+=parseFloat(parts[i])*m;m*=60}
  tot=Math.round(tot*1000);return tot>0&&tot<36e7?tot:null}

/* ---------------------------------------------------------------- stats of a list of solves */
function calc(list){
  var n=list.length,e=[],i,v=[];for(i=0;i<n;i++){e.push(eff(list[i]));if(e[i]!==Infinity)v.push(e[i])}
  var o={n:n,dnf:n-v.length,e:e};
  if(v.length){var s=v.slice().sort(function(a,b){return a-b}),sum=0;for(i=0;i<s.length;i++)sum+=s[i];
    o.best=s[0];o.worst=s[s.length-1];o.mean=sum/s.length;o.median=s.length%2?s[(s.length-1)/2]:(s[s.length/2-1]+s[s.length/2])/2;
    var q=0;for(i=0;i<s.length;i++)q+=(s[i]-o.mean)*(s[i]-o.mean);o.sd=Math.sqrt(q/s.length);o.sorted=s}
  o.ao={};[5,12,50,100].forEach(function(k){var best=null,cur=null,a,j;
    for(j=k-1;j<n;j++){a=TCA.aoOf(e.slice(j-k+1,j+1));cur=a;if(a!==Infinity&&(best===null||a<best))best=a}
    o.ao[k]={best:best,cur:n>=k?cur:null}});
  return o}
function trend(e,k){var out=[],j,a;for(j=k-1;j<e.length;j++){a=TCA.aoOf(e.slice(j-k+1,j+1));out.push(a===Infinity?null:a)}return out}
function pName(){var s=ses();try{return TCA.puzName?TCA.puzName(s.puzzle):s.puzzle}catch(e){return s.puzzle||''}}

/* ---------------------------------------------------------------- 1 SPEAK MY TIME */
function speakTime(ms){var s=fmt(ms);if(s==='DNF')return'D N F';var m=s.split(':'),sec=m.pop(),mi=m.length?m.pop():'',a=sec.split('.'),t='';
  if(mi)t+=mi+' minute'+(mi==='1'?'':'s')+' ';t+=a[0]+(a[1]?' point '+a[1].split('').join(' '):'');return t}
function speak(txt){try{var S=window.speechSynthesis;if(!S)return;S.cancel();var u=new SpeechSynthesisUtterance(txt);u.rate=1;u.pitch=1;u.volume=1;S.speak(u)}catch(e){}}
function onSolveSpeak(sv){
  var p=P();if(p.speak==='off')return;var s=ses();if(!s)return;var list=s.solves,prev=list.slice(0,-1),pb=false,i;
  if(sv.p!==2&&prev.length){var b=Infinity;for(i=0;i<prev.length;i++)if(eff(prev[i])<b)b=eff(prev[i]);pb=eff(sv)<b}
  if(p.speak==='pb'&&!pb)return;
  speak(speakTime(eff(sv))+(pb?'. New personal best!':''))}

/* ---------------------------------------------------------------- 2 KEEP SCREEN ON */
var WL=null;
function wakeApply(){var p=P();
  try{if(!p.wake){if(WL){WL.release();WL=null}return}
    if(!navigator.wakeLock||WL||document.hidden)return;
    navigator.wakeLock.request('screen').then(function(l){WL=l;l.addEventListener('release',function(){WL=null})}).catch(function(){})}catch(e){}}
document.addEventListener('visibilitychange',function(){if(!document.hidden)wakeApply()});

/* ---------------------------------------------------------------- 3 METRONOME */
var MT={on:false,ctx:null,timer:0,next:0,n:0,pill:null};
function mtBeep(t,acc){var c=MT.ctx,o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=acc?1900:1250;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(acc?.32:.2,t+.002);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.06)}
function mtTick(){var c=MT.ctx,p=P(),iv=60/p.bpm;if(!c)return;
  while(MT.next<c.currentTime+.12){var acc=p.beat>0&&MT.n%p.beat===0;mtBeep(MT.next,acc);
    (function(d,a){setTimeout(function(){if(MT.pill){MT.pill.classList.add('on');setTimeout(function(){if(MT.pill)MT.pill.classList.remove('on')},70)}},Math.max(0,d))})((MT.next-c.currentTime)*1000,acc);
    MT.next+=iv;MT.n++}}
function mtPill(){if(MT.pill)return;var d=document.createElement('button');d.id='plMt';d.setAttribute('aria-label','Stop metronome');d.onclick=function(){mtStop()};document.body.appendChild(d);MT.pill=d;mtPillTx()}
function mtPillTx(){if(MT.pill)MT.pill.innerHTML='<i></i><b>'+P().bpm+'</b><span>BPM · TAP TO STOP</span>'}
function mtStart(){var AC=window.AudioContext||window.webkitAudioContext;if(!AC){say('Sound is not available here');return}
  if(!MT.ctx)MT.ctx=new AC();try{MT.ctx.resume()}catch(e){}MT.on=true;MT.n=0;MT.next=MT.ctx.currentTime+.08;clearInterval(MT.timer);MT.timer=setInterval(mtTick,25);mtPill();mtTick()}
function mtStop(){MT.on=false;clearInterval(MT.timer);if(MT.pill){MT.pill.remove();MT.pill=null}var b=document.getElementById('plMtB');if(b){b.textContent='▶ START';b.classList.add('fill')}}
TCA.mtStop=function(){try{if(MT.on)mtStop()}catch(e){}};
function mtSet(bpm){var p=P();p.bpm=Math.max(30,Math.min(240,Math.round(bpm)));save();mtPillTx();var e=document.getElementById('plBpm');if(e)e.textContent=p.bpm}

/* ---------------------------------------------------------------- 4 BREAK REMINDER and 5 TARGET */
var BR={n:0,t:Date.now()};
function breakNow(){BR.n=0;BR.t=Date.now();say('☕ Break time: shake your hands, drink water, rest your eyes for 2 minutes.');try{if(navigator.vibrate)navigator.vibrate([80,60,80])}catch(e){}}
setInterval(function(){var p=P();if(p.brk==='m30'&&BR.n>0&&Date.now()-BR.t>=1800000&&!document.documentElement.classList.contains('tmrun'))breakNow()},30000);
function bestOf(list,type){var c=calc(list);return type==='ao5'?c.ao[5].best:(c.best==null?null:c.best)}
function tgtCheck(){var p=P();if(!p.tgt||p.tgtHit)return;var s=ses();if(!s)return;var b=bestOf(s.solves,p.tgtT);
  if(b!=null&&b!==Infinity&&b<=p.tgt){p.tgtHit=Date.now();save();say('🎯 TARGET REACHED! '+(p.tgtT==='ao5'?'Ao5 ':'Single ')+fmt(b)+' beat your goal of '+fmt(p.tgt));try{if(navigator.vibrate)navigator.vibrate([60,40,60,40,120])}catch(e){}}}
TCA.on('solve',function(sv){
  try{onSolveSpeak(sv)}catch(e){}
  try{var p=P(),k=p.brk==='n25'?25:p.brk==='n50'?50:p.brk==='n100'?100:0;BR.n++;if(k&&BR.n>=k)breakNow()}catch(e){}
  try{tgtCheck()}catch(e){}});

/* ---------------------------------------------------------------- 6 SESSION REPORT */
var COL={bg:'#071233',card:'#0e1d4a',ln:'#27408a',tx:'#eaf1ff',mu:'#8fa6e0',a:'#ffc233',b:'#4ea1ff',g:'#2fd47a'};
function rr(x,a,b,w,hh,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+hh,r);x.arcTo(a+w,b+hh,a,b+hh,r);x.arcTo(a,b+hh,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function drawReport(cv,s,c){
  var W=900,H=1240,x=cv.getContext('2d'),F='system-ui,-apple-system,Segoe UI,Roboto,sans-serif';cv.width=W;cv.height=H;
  var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a1a52');g.addColorStop(1,COL.bg);x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle=COL.a;x.font='900 40px '+F;x.textBaseline='alphabetic';x.fillText('SESSION REPORT',44,76);
  x.fillStyle=COL.tx;x.font='700 26px '+F;x.fillText(String(s.name||'Session').slice(0,26)+'  ·  '+pName(),44,116);
  x.fillStyle=COL.mu;x.font='600 20px '+F;x.fillText(new Date().toDateString()+'  ·  '+c.n+' solves'+(c.dnf?'  ·  '+c.dnf+' DNF':''),44,148);
  var rows=[['BEST',c.best!=null?fmt(c.best):'--'],['WORST',c.worst!=null?fmt(c.worst):'--'],['MEAN',c.mean!=null?fmt(c.mean):'--'],['MEDIAN',c.median!=null?fmt(c.median):'--'],['STD DEV',c.sd!=null?'±'+fmt(c.sd):'--'],
    ['BEST AO5',c.ao[5].best!=null?fmt(c.ao[5].best):'--'],['BEST AO12',c.ao[12].best!=null?fmt(c.ao[12].best):'--'],['BEST AO50',c.ao[50].best!=null?fmt(c.ao[50].best):'--'],['BEST AO100',c.ao[100].best!=null?fmt(c.ao[100].best):'--'],['CURRENT AO5',c.ao[5].cur===Infinity?'DNF':c.ao[5].cur!=null?fmt(c.ao[5].cur):'--']],i;
  for(i=0;i<rows.length;i++){var col=i%2,rw=Math.floor(i/2),bx=44+col*412,by=180+rw*92;x.fillStyle=COL.card;rr(x,bx,by,400,80,16);x.fill();x.strokeStyle=COL.ln;x.lineWidth=2;x.stroke();
    x.fillStyle=COL.mu;x.font='700 18px '+F;x.fillText(rows[i][0],bx+20,by+30);x.fillStyle=i===0?COL.a:COL.tx;x.font='900 34px '+F;x.fillText(rows[i][1],bx+20,by+66)}
  /* histogram */
  var hy=680,hh=210;x.fillStyle=COL.tx;x.font='800 24px '+F;x.fillText('TIME SPREAD',44,hy-22);
  if(c.sorted&&c.sorted.length>=3){var s0=c.sorted,lo=s0[0],hi=s0[Math.min(s0.length-1,Math.floor(s0.length*.97))],nb=Math.max(5,Math.min(14,Math.round(Math.sqrt(s0.length)*1.6))),st=Math.max(1,(hi-lo)/nb),bins=[],mx=1,k;
    for(k=0;k<nb;k++)bins.push(0);for(k=0;k<s0.length;k++){var bi=Math.min(nb-1,Math.floor((s0[k]-lo)/st));bins[bi]++;if(bins[bi]>mx)mx=bins[bi]}
    var bw=(W-88)/nb;for(k=0;k<nb;k++){var bh=bins[k]/mx*hh;x.fillStyle=k===bins.indexOf(Math.max.apply(null,bins))?COL.a:COL.b;rr(x,44+k*bw+3,hy+hh-bh,bw-6,Math.max(bh,2),6);x.fill();
      if(bins[k]){x.fillStyle=COL.tx;x.font='700 16px '+F;x.textAlign='center';x.fillText(bins[k],44+k*bw+bw/2,hy+hh-bh-8);x.textAlign='left'}}
    x.fillStyle=COL.mu;x.font='600 17px '+F;x.fillText(fmt(lo),44,hy+hh+28);x.textAlign='right';x.fillText(fmt(hi),W-44,hy+hh+28);x.textAlign='left';
  }else{x.fillStyle=COL.mu;x.font='600 20px '+F;x.fillText('Solve a few more times to see the spread.',44,hy+60)}
  /* trend */
  var ty=1000,th=150;x.fillStyle=COL.tx;x.font='800 24px '+F;x.fillText('PROGRESS  (rolling averages)',44,ty-22);
  var t5=trend(c.e,5),t12=trend(c.e,12),all=t5.concat(t12).filter(function(v){return v!=null}),legend=[[COL.b,'AO5'],[COL.a,'AO12']];
  if(t5.length>=2&&all.length){var mn=Math.min.apply(null,all),mxv=Math.max.apply(null,all),n=c.e.length;if(mxv-mn<1)mxv=mn+1;
    x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=1;for(i=0;i<=3;i++){var yy=ty+th*i/3;x.beginPath();x.moveTo(44,yy);x.lineTo(W-44,yy);x.stroke()}
    function line(arr,off,colr,wd){x.strokeStyle=colr;x.lineWidth=wd;x.lineJoin='round';x.beginPath();var go=false;
      arr.forEach(function(v,idx){if(v==null){go=false;return}var px=44+(off+idx)/(Math.max(1,n-1))*(W-88),py=ty+th-(v-mn)/(mxv-mn)*th;if(!go){x.moveTo(px,py);go=true}else x.lineTo(px,py)});x.stroke()}
    line(t5,4,COL.b,3);if(t12.length>=2)line(t12,11,COL.a,5);
    x.fillStyle=COL.mu;x.font='600 17px '+F;x.fillText(fmt(mxv),44,ty-4);x.fillText(fmt(mn),44,ty+th+24);
    x.textAlign='right';x.fillStyle=COL.b;x.fillText('● AO5',W-150,ty-4);x.fillStyle=COL.a;x.fillText('● AO12',W-44,ty-4);x.textAlign='left'}
  else{x.fillStyle=COL.mu;x.font='600 20px '+F;x.fillText('Needs at least 6 solves.',44,ty+50)}
  x.fillStyle=COL.mu;x.font='600 17px '+F;x.fillText('TCA TIMER  ·  The Cubers Academy',44,H-30);
  void legend}
function reportText(s,c){
  var L=['TCA TIMER SESSION REPORT','Session: '+(s.name||'')+'  ('+pName()+')','Date: '+new Date().toDateString(),'Solves: '+c.n+(c.dnf?' ('+c.dnf+' DNF)':''),''];
  function r(k,v){L.push(k+': '+v)}
  r('Best',c.best!=null?fmt(c.best):'--');r('Worst',c.worst!=null?fmt(c.worst):'--');r('Mean',c.mean!=null?fmt(c.mean):'--');r('Median',c.median!=null?fmt(c.median):'--');r('Std dev',c.sd!=null?'±'+fmt(c.sd):'--');
  [5,12,50,100].forEach(function(k){r('Best ao'+k,c.ao[k].best!=null?fmt(c.ao[k].best):'--')});r('Current ao5',c.ao[5].cur===Infinity?'DNF':c.ao[5].cur!=null?fmt(c.ao[5].cur):'--');
  L.push('','Last 12: '+s.solves.slice(-12).map(function(v){return v.p===2?'DNF':fmt(eff(v))+(v.p===1?'+':'')}).join(', '));return L.join('\n')}
function csvText(s){
  function q(v){return'"'+String(v==null?'':v).replace(/"/g,'""')+'"'}
  var L=['n,time_ms,time,penalty,date,scramble'];s.solves.forEach(function(v,i){L.push([i+1,v.p===2?'':v.t,v.p===2?'DNF':fmt(eff(v)),v.p===2?'DNF':v.p===1?'+2':'',v.ts?new Date(v.ts).toISOString():'',q(v.sc)].join(','))});return L.join('\n')}
function shareFile(blob,name,title){
  var f=null;try{f=new File([blob],name,{type:blob.type})}catch(e){}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:title}).catch(function(){});return}
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){try{URL.revokeObjectURL(a.href)}catch(e){}a.remove()},1200);say('Saving '+name+'...')}
function openReport(){
  var s=ses();if(!s||!s.solves.length){say('No solves in this session yet');return}
  var c=calc(s.solves),cv=document.createElement('canvas');cv.style.cssText='width:100%;height:auto;border-radius:.8rem;display:block';drawReport(cv,s,c);
  var row=h('div',{cls:'segs',style:'margin:.5rem 0;flex-wrap:wrap'},[
    h('button',{cls:'chip fill',text:'SAVE PICTURE',onclick:function(){cv.toBlob(function(b){if(b)shareFile(b,'tca-session-report.png','My TCA session report')})}}),
    h('button',{cls:'chip',text:'COPY TEXT',onclick:function(){copyText(reportText(s,c),'Report copied')}}),
    h('button',{cls:'chip',text:'COPY CSV',onclick:function(){copyText(csvText(s),'CSV copied')}}),
    h('button',{cls:'chip',text:'SAVE CSV',onclick:function(){shareFile(new Blob([csvText(s)],{type:'text/csv'}),'tca-solves.csv','My solves')}})]);
  TCA.openSheet('SESSION REPORT',[cv,row],[h('button',{cls:'chip fill',text:'DONE',onclick:TCA.closeSheet})])}

/* ---------------------------------------------------------------- CSS */
(function(){var s=document.createElement('style');s.textContent=
'#plMt{position:fixed;right:.7rem;bottom:calc(5.6rem + env(safe-area-inset-bottom,0px));z-index:9000;display:flex;align-items:center;gap:.45rem;padding:.35rem .7rem .35rem .45rem;border-radius:2rem;border:1px solid rgba(255,194,51,.7);background:rgba(8,16,50,.92);color:#fff;font:inherit;box-shadow:0 .4rem 1.2rem rgba(0,0,0,.5)}'
+'#plMt i{width:.9rem;height:.9rem;border-radius:50%;background:#35507f;transition:background .05s,box-shadow .05s}#plMt.on i{background:#ffc233;box-shadow:0 0 .8rem #ffc233}'
+'#plMt b{font-size:1rem;font-weight:900}#plMt span{font-size:.55rem;letter-spacing:.1em;color:#9db8ff;font-weight:800}'
+'.plBox{border:1px solid rgba(255,255,255,.12);border-radius:.8rem;background:rgba(255,255,255,.035);padding:.55rem .7rem;margin:.45rem 0}'
+'.plBpm{display:flex;align-items:center;justify-content:center;gap:.5rem;margin:.4rem 0}.plBpm b{font-size:2rem;font-weight:900;min-width:4.2rem;text-align:center}.plBpm button{width:2.6rem;height:2.6rem;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:900 1.1rem inherit}'
+'.plBar{height:.55rem;border-radius:1rem;background:rgba(255,255,255,.1);overflow:hidden;margin:.35rem 0}.plBar i{display:block;height:100%;background:linear-gradient(90deg,#4ea1ff,#2fd47a);border-radius:1rem}'
+'.plIn{width:6rem;padding:.45rem .5rem;border-radius:.6rem;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.35);color:#fff;font:800 .9rem inherit;text-align:center;-webkit-user-select:text;user-select:text}';
document.head.appendChild(s)})();

/* ---------------------------------------------------------------- SETTINGS > TOOLS */
TCA.plusSettings=function(b){
  var p=P();
  function gp(t){return h('div',{cls:'grp',text:t})}
  function note(t){return h('div',{cls:'setNote',text:t})}
  function again(){TCA.settings&&TCA.settings('plus')}
  function seg(cur,opts,on){return h('div',{cls:'segs',style:'margin:.4rem 0;flex-wrap:wrap'},opts.map(function(o){return h('button',{cls:'chip'+(cur===o[0]?' fill':''),text:o[1],onclick:function(){on(o[0])}})}))}
  /* 1 */
  b.appendChild(gp('SPEAK MY TIME'));
  b.appendChild(note('The phone reads your time out loud after each solve, so you can look at the cube and not the screen. A new personal best gets a cheer.'));
  b.appendChild(seg(p.speak,[['off','OFF'],['all','EVERY SOLVE'],['pb','ONLY RECORDS']],function(v){p.speak=v;save();if(v!=='off')speak(speakTime(12340));again()}));
  if(!window.speechSynthesis)b.appendChild(note('This phone has no built-in voice, so this will stay silent.'));
  /* 2 */
  b.appendChild(gp('KEEP SCREEN ON'));
  b.appendChild(note('Stops the screen from sleeping while TCA TIMER is open.'+(navigator.wakeLock?'':' (This browser does not support it.)')));
  b.appendChild(seg(p.wake?'on':'off',[['off','OFF'],['on','ON']],function(v){p.wake=v==='on';save();wakeApply();again()}));
  /* 3 */
  b.appendChild(gp('METRONOME'));
  b.appendChild(note('A steady beat to train smooth, even turning. Pick a speed, tap START and close the settings: a small pill stays on screen so you can stop it any time.'));
  var bpm=h('b',{id:'plBpm',text:String(p.bpm)});
  b.appendChild(h('div',{cls:'plBpm'},[h('button',{text:'−',onclick:function(){mtSet(p.bpm-5)}}),bpm,h('button',{text:'+',onclick:function(){mtSet(p.bpm+5)}}),h('span',{text:'BPM',style:'color:var(--mu);font-weight:800;font-size:.7rem'})]));
  b.appendChild(h('div',{cls:'segs',style:'margin:.2rem 0;flex-wrap:wrap'},[60,90,120,160,200].map(function(v){return h('button',{cls:'chip',text:String(v),onclick:function(){mtSet(v)}})})));
  b.appendChild(seg(p.beat,[[0,'NO ACCENT'],[2,'EVERY 2'],[3,'EVERY 3'],[4,'EVERY 4']],function(v){p.beat=v;save();again()}));
  b.appendChild(h('div',{cls:'segs',style:'margin:.4rem 0'},[h('button',{id:'plMtB',cls:'chip'+(MT.on?'':' fill'),text:MT.on?'■ STOP':'▶ START',onclick:function(){if(MT.on){mtStop()}else{mtStart();var e=document.getElementById('plMtB');if(e){e.textContent='■ STOP';e.classList.remove('fill')}}}})]));
  /* 4 */
  b.appendChild(gp('BREAK REMINDER'));
  b.appendChild(note('Long sessions tire your hands. Get a friendly reminder to rest.'));
  b.appendChild(seg(p.brk,[['off','OFF'],['n25','25 SOLVES'],['n50','50 SOLVES'],['n100','100 SOLVES'],['m30','30 MIN']],function(v){p.brk=v;BR.n=0;BR.t=Date.now();save();again()}));
  /* 5 */
  b.appendChild(gp('TARGET TIME'));
  var s=ses(),cur=s?bestOf(s.solves,p.tgtT):null;
  b.appendChild(note('Set a goal for this session ('+(s?pName():'')+'). You get a pop-up the moment you reach it.'));
  b.appendChild(seg(p.tgtT,[['single','BEST SINGLE'],['ao5','BEST AO5']],function(v){p.tgtT=v;p.tgtHit=0;save();again()}));
  var inp=h('input',{cls:'plIn',type:'text',inputmode:'decimal',placeholder:'e.g. 15.00',value:p.tgt?(p.tgt/1000).toFixed(2):''});
  b.appendChild(h('div',{cls:'segs',style:'margin:.4rem 0;align-items:center'},[inp,h('button',{cls:'chip fill',text:'SET',onclick:function(){var v=parseSec(inp.value);if(!v){say('Type a time like 15.00 or 1:05.50');return}p.tgt=v;p.tgtHit=0;save();say('Target set: '+fmt(v));tgtCheck();again()}}),h('button',{cls:'chip red',text:'CLEAR',onclick:function(){p.tgt=0;p.tgtHit=0;save();again()}})]));
  if(p.tgt){var pc=cur&&cur!==Infinity?Math.max(0,Math.min(100,p.tgt/cur*100)):0;
    b.appendChild(h('div',{cls:'plBox'},[h('div',{text:'GOAL '+fmt(p.tgt)+'   ·   YOUR BEST '+(cur!=null&&cur!==Infinity?fmt(cur):'--'),style:'font-weight:800;font-size:.8rem'}),h('div',{cls:'plBar'},[h('i',{style:'width:'+pc.toFixed(0)+'%'})]),
      h('div',{text:p.tgtHit?'🎯 Reached!':cur!=null&&cur!==Infinity?'You need '+fmt(cur-p.tgt)+' faster.':'Solve to start.',style:'font-size:.75rem;color:var(--mu)'})]))}
  /* 6 */
  b.appendChild(gp('SESSION REPORT'));
  b.appendChild(note('Numbers, time spread and progress of the current session in one picture. Copy it as text, save the picture to share, or save all solves as a CSV file for Excel and Google Sheets.'));
  b.appendChild(h('div',{cls:'segs',style:'margin:.4rem 0'},[h('button',{cls:'chip fill',text:'OPEN SESSION REPORT',onclick:openReport})]))};
TCA.sessionReport=openReport;

setTimeout(wakeApply,1200);
})();
