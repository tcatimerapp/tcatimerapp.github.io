/* TCA TIMER - XP + LEVELS, more achievements, more badges, solver stats, admin POWER CHEATS (v2.20). Loaded after extras.js. */
(function(){'use strict';
var TCA=window.TCA;if(!TCA||!TCA.addBadge)return;
var PROF=TCA.PROF,DB=TCA.DB;
function say(t){try{TCA.toast(t)}catch(e){}}
function el(tag,cls,html){var d=document.createElement(tag);if(cls)d.className=cls;if(html!=null)d.innerHTML=html;return d}
function cn(n,t){return[Math.min(n,t),t]}
function fmtN(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}

/* ====================================================================== solver statistics */
function sv(){if(!PROF.sv||typeof PROF.sv!=='object')PROF.sv={tot:0,by:{}};if(!PROF.sv.by)PROF.sv.by={};return PROF.sv}
function svCount(n){return sv().by[n]||0}
function svSizes(){var c=0;[2,3,4,5,6,7].forEach(function(n){if(svCount(n)>0)c++});return c}

/* ====================================================================== XP + LEVELS */
var TITLES=['NEWBIE','APPRENTICE','CUBER','ADEPT','VETERAN','ELITE','MASTER','GRANDMASTER','LEGEND','MYTHIC','CUBE GOD'];
var LVCOL=['#9db8ff','#7fe8d8','#7dff9b','#ffe36b','#ffb04d','#ff7a7a','#ff6bd6','#b48bff','#6fe3ff','#ff6bd6','#ffe36b'];
function need(L){return L<=1?0:Math.round(40*Math.pow(L-1,1.9))}      /* xp needed to REACH level L */
function lvOf(xp){var L=1;while(L<100&&xp>=need(L+1))L++;return L}
function titleOf(L){return TITLES[Math.min(10,Math.floor(L/10))]}
var cache={t:0,v:null,busy:false,last:{xp:0,lv:1,lo:0,hi:40,f:0,title:'NEWBIE',col:'#9db8ff',parts:{}}};
function xpInfo(force){
  var now=Date.now();if(!force&&cache.v&&now-cache.t<1500)return cache.v;
  if(cache.busy)return cache.v||cache.last;cache.busy=true;try{return xpCalc(now)}finally{cache.busy=false}}
function xpCalc(now){
  var D={n:0,ms:0},pts=0,items=0,legends=0,bd=0,ach=0,days=0;
  try{D=TCA.profData(true)}catch(e){}
  try{pts=TCA.profPts()}catch(e){}
  try{var st=TCA.shopStats();items=st.items||0;legends=st.legends||0}catch(e){}
  try{bd=TCA.bdgCount()}catch(e){}
  try{days=Math.min(365,TCA.daysOld())}catch(e){}
  try{(TCA.ACH||[]).forEach(function(a){if(PROF.ach&&PROF.ach[a[0]]&&!(PROF.ck&&PROF.ck[a[0]]))ach++})}catch(e){}
  var parts={solves:D.n*4,time:Math.floor((D.ms||0)/60000),ach:ach*30,pts:pts*3,badges:bd*15,shop:items*6+legends*30,days:days*3,solver:sv().tot*50,bonus:Math.max(0,Math.round(PROF.xpb||0))};
  var xp=0;Object.keys(parts).forEach(function(k){xp+=parts[k]});
  var L=lvOf(xp),lo=need(L),hi=L>=100?lo:need(L+1);
  var o={xp:xp,lv:L,lo:lo,hi:hi,f:L>=100?1:Math.max(0,Math.min(1,(xp-lo)/(hi-lo))),title:titleOf(L),col:LVCOL[Math.min(10,Math.floor(L/10))],parts:parts};
  cache.t=now;cache.v=o;cache.last=o;return o}
TCA.xpInfo=xpInfo;
/* the level that other members get from the numbers every profile already publishes */
TCA.xpLvOf=function(o){try{var c=lvOf(Number(o.n||0)*4+Number(o.pts||0)*3+((o.ach&&o.ach.length)||0)*30),p=Math.round(Number(o&&o.info&&o.info.lv)||0);return Math.max(c,Math.min(100,Math.max(0,p)))}catch(e){return 1}};
TCA.xpSetLevel=function(L){L=Math.max(1,Math.min(100,Math.round(L)));var cur=xpInfo(true);var want=need(L);PROF.xpb=Math.max(0,(PROF.xpb||0)+(want-cur.xp)+(L>1?1:0));cache.v=null;if(want<cur.xp&&(PROF.xpb||0)===0){/* cannot go below what was really earned */}};
/* level-up toast */
var lastLv=null;
function checkLevel(silent){
  var I=xpInfo(true);
  if(lastLv===null){lastLv=PROF.lvSeen||I.lv;PROF.lvSeen=lastLv}
  if(I.lv>lastLv){var up=I.lv;lastLv=up;PROF.lvSeen=up;TCA.persist();
    if(!silent){say('⚡ LEVEL UP! LV '+up+' · '+titleOf(up));try{TCA.beep(784,90);setTimeout(function(){TCA.beep(1175,100)},110);setTimeout(function(){TCA.beep(1568,170)},230);TCA.bgBurst()}catch(e){}}}
  else if(I.lv<lastLv){lastLv=I.lv;PROF.lvSeen=I.lv}}
TCA.on('solve',function(){setTimeout(function(){checkLevel(false)},1100)});
TCA.on('shop',function(){setTimeout(function(){checkLevel(false)},400)});

/* the solver screen calls this when a solution was followed to the end */
window.TCA_XP={solverDone:function(n,moves){
  var s=sv();s.tot=(s.tot||0)+1;s.by[n]=(s.by[n]||0)+1;s.mv=(s.mv||0)+(moves||0);TCA.persist();
  say('🧩 SOLVER: +50 XP');
  setTimeout(function(){try{TCA.checkAch(false)}catch(e){}try{TCA.emit('shop')}catch(e){}checkLevel(false)},500)},info:xpInfo};

/* ====================================================================== MORE ACHIEVEMENTS (they give points) */
(function(){
  var A=TCA.ACH;if(!A)return;
  var more=[
   ['sv1','🧩','Helping Hand','Follow a Cube Solver solution to the end.',1,function(){return cn(sv().tot,1)}],
   ['sv10','🤖','Solver Fan','Follow 10 Cube Solver solutions to the end.',2,function(){return cn(sv().tot,10)}],
   ['sv50','🧠','Solver Addict','Follow 50 Cube Solver solutions to the end.',4,function(){return cn(sv().tot,50)}],
   ['sv4','🟦','Quad Tamer','Solve a 4x4 with the Cube Solver.',2,function(){return cn(svCount(4),1)}],
   ['sv5','🟩','Penta Tamer','Solve a 5x5 with the Cube Solver.',3,function(){return cn(svCount(5),1)}],
   ['sv6','🟨','Hexa Tamer','Solve a 6x6 with the Cube Solver.',3,function(){return cn(svCount(6),1)}],
   ['sv7','🟥','Hepta Tamer','Solve a 7x7 with the Cube Solver.',4,function(){return cn(svCount(7),1)}],
   ['svall','🌍','Grand Tour','Solve every size from 2x2 to 7x7 with the Cube Solver.',4,function(){return cn(svSizes(),6)}],
   ['lv5','⭐','Level 5','Reach level 5.',1,function(){return cn(xpInfo().lv,5)}],
   ['lv10','🌟','Level 10','Reach level 10.',2,function(){return cn(xpInfo().lv,10)}],
   ['lv25','💫','Level 25','Reach level 25.',3,function(){return cn(xpInfo().lv,25)}],
   ['lv50','🔥','Level 50','Reach level 50.',4,function(){return cn(xpInfo().lv,50)}],
   ['lv100','👑','Max Level','Reach level 100.',4,function(){return cn(xpInfo().lv,100)}],
   ['x2500','💯','Two Thousand Five Hundred','Record 2500 solves.',4,function(D){return cn(D.n,2500)}],
   ['x5000','🚀','Five Thousand','Record 5000 solves.',4,function(D){return cn(D.n,5000)}],
   ['xcl50','🛡️','Clean Fifty','Solve 50 times in a row without a DNF.',2,function(D){return cn(D.clean,50)}],
   ['xcl150','🎯','Clean Machine','Solve 150 times in a row without a DNF.',4,function(D){return cn(D.clean,150)}],
   ['xpz3','🎲','Tri-Puzzler','Solve 3 different puzzles.',1,function(D){return cn(Object.keys(D.puz).length,3)}],
   ['xpz6','🎭','Puzzle Collector','Solve 6 different puzzles.',3,function(D){return cn(Object.keys(D.puz).length,6)}],
   ['xpz10','🎩','Puzzle Master','Solve 10 different puzzles.',4,function(D){return cn(Object.keys(D.puz).length,10)}],
   ['xb44','🧊','Big Cube Fan','Record 100 solves on the 4x4.',2,function(D){return cn(D.pn['444']||0,100)}],
   ['xb55','💠','Big Cube Grinder','Record 50 solves on the 5x5.',3,function(D){return cn(D.pn['555']||0,50)}],
   ['xb67','🏰','Giant Slayer','Record 25 solves on the 6x6 and 25 on the 7x7.',4,function(D){return cn(Math.min(D.pn['666']||0,D.pn['777']||0),25)}],
   ['xbd30','🏅','Badge Titan','Earn 30 badges in the SHOWCASE.',4,function(){return cn(TCA.bdgCount(),30)}],
   ['xtr2','🥇','Gold Member','Reach the GOLD membership tier.',2,function(){return cn(TCA.tier?TCA.tier().i:0,2)}],
   ['xtr4','💎','Diamond Member','Reach the DIAMOND membership tier.',4,function(){return cn(TCA.tier?TCA.tier().i:0,4)}],
   ['xxp1k','⚡','Thousand XP','Collect 1,000 XP.',1,function(){return cn(xpInfo().xp,1000)}],
   ['xxp10k','🔋','Ten Thousand XP','Collect 10,000 XP.',3,function(){return cn(xpInfo().xp,10000)}],
   ['xxp100k','☢️','Hundred Thousand XP','Collect 100,000 XP.',4,function(){return cn(xpInfo().xp,100000)}]];
  more.forEach(function(m){var ex=false;A.forEach(function(a){if(a[0]===m[0])ex=true});if(!ex)A.push(m)})})();

/* ====================================================================== MORE BADGES */
TCA.addBadgeGroup(['level','LEVELS']);TCA.addBadgeGroup(['solver','SOLVER']);TCA.addBadgeGroup(['grind','GRIND']);
var B=TCA.addBadge;
[[3,'⭐','Rising Star',1],[10,'🌠','Shooting Star',2],[20,'💫','Nova',3],[35,'🌌','Galaxy',3],[50,'☄️','Comet',4],[75,'🔆','Supernova',5],[100,'👑','Cube God',5]].forEach(function(a){
  B('lv'+a[0],a[1],a[2],'Reach level '+a[0]+'.',a[3],'level',function(){return xpInfo().lv>=a[0]})});
[[1,'🧩','Helper Used','Follow a Cube Solver solution to the end.',1,function(){return sv().tot>=1}],
 [25,'🤖','Robot Friend','Follow 25 Cube Solver solutions.',2,function(){return sv().tot>=25}],
 [4,'🐙','Quad Slayer','Solve a 4x4 with the Cube Solver.',3,function(){return svCount(4)>0}],
 [5,'🔱','Penta Slayer','Solve a 5x5 with the Cube Solver.',3,function(){return svCount(5)>0}],
 [6,'🐲','Hexa Slayer','Solve a 6x6 with the Cube Solver.',4,function(){return svCount(6)>0}],
 [7,'🐉','Hepta Slayer','Solve a 7x7 with the Cube Solver.',5,function(){return svCount(7)>0}],
 [99,'🌍','World Tour','Solve every size from 2x2 to 7x7 with the Cube Solver.',5,function(){return svSizes()>=6}]].forEach(function(a){
  B('sv'+a[0],a[1],a[2],a[3],a[4],'solver',a[5])});
function nSolves(){try{return TCA.profData(true).n}catch(e){return 0}}
[[100,'💯','Century',1],[500,'🔨','Grinder',2],[1000,'🏆','Thousand Club',3],[5000,'⚙️','Machine',4],[10000,'🔥','Unstoppable',5]].forEach(function(a){
  B('slv'+a[0],a[1],a[2],'Record '+a[0]+' solves.',a[3],'grind',function(){return nSolves()>=a[0]})});
[[100,'💰','Point Collector',2],[300,'💸','Point Baron',3],[700,'🏦','Point King',4],[1500,'💎','Point Emperor',5]].forEach(function(a){
  B('pt'+a[0],a[1],a[2],'Collect '+a[0]+' points.',a[3],'grind',function(){try{return TCA.profPts()>=a[0]}catch(e){return false}})});
B('hacker','😈','Cheater','Use the admin cheats on this phone.',3,'grind',function(){return!!PROF.cheated});
/* special badges the admin gives (very cool, very rare) */
[['mythic','🔱','MYTHIC'],['dragon','🐲','DRAGON'],['galaxy','🌌','GALAXY'],['phoenix','🔥','PHOENIX'],['king','🤴','KING'],['queen','👸','QUEEN'],
 ['ninja','🥷','NINJA'],['wizard','🧙','WIZARD'],['robot','🤖','ROBOT'],['alien','👽','ALIEN'],['ghost','👻','GHOST'],['crown','👑','CROWN'],
 ['rocket','🚀','ROCKET'],['comet','☄️','COMET'],['thunder','⚡','THUNDER'],['inferno','🌋','INFERNO'],['frost','❄️','FROST'],['samurai','⚔️','SAMURAI'],
 ['cyber','💻','CYBER'],['titan','🗿','TITAN'],['angel','😇','ANGEL'],['demon','👹','DEMON'],['shark','🦈','SHARK'],['eagle','🦅','EAGLE'],
 ['unicorn','🦄','UNICORN'],['cosmic','🌠','COSMIC'],['immortal','♾️','IMMORTAL'],['owner','🛡️','OWNER'],['speed','⏱️','SPEED DEMON'],['genius','🧠','GENIUS']].forEach(function(a){TCA.addSpecial(a)});

/* ====================================================================== CSS */
var CSS='\
.xpC{margin:.45rem 0 .1rem;padding:.5rem .6rem;border-radius:.8rem;background:linear-gradient(135deg,rgba(10,20,60,.85),rgba(5,10,35,.85));border:1px solid var(--xc,#7fe8d8);box-shadow:0 0 .8rem -.3rem var(--xc,#7fe8d8)}\
.xpC .xpT{display:flex;align-items:center;gap:.5rem}.xpC .xpLv{flex:none;font-weight:900;font-size:.95rem;letter-spacing:.06em;padding:.15rem .55rem;border-radius:.5rem;color:#07102a;background:var(--xc,#7fe8d8)}\
.xpC .xpN{font-weight:900;font-size:.72rem;letter-spacing:.14em;color:var(--xc,#7fe8d8)}.xpC .xpX{margin-left:auto;font-size:.66rem;font-weight:800;color:#9db8ff}\
.xpC .xpB{height:.5rem;border-radius:9px;background:rgba(255,255,255,.1);margin:.4rem 0 .2rem;overflow:hidden}.xpC .xpB b{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--xc,#7fe8d8),#fff);box-shadow:0 0 .6rem var(--xc,#7fe8d8)}\
.xpC small{font-size:.58rem;letter-spacing:.1em;color:#7f90c4;font-weight:700}\
.xpLvChip{display:inline-block;margin-left:.35rem;font-size:.58rem;font-weight:900;letter-spacing:.12em;padding:.1rem .4rem;border-radius:.4rem;color:#07102a;background:var(--xc,#7fe8d8);vertical-align:middle}\
@keyframes xpGl{from{filter:drop-shadow(0 0 .15rem #ff6bd6)}to{filter:drop-shadow(0 0 .55rem #ffe36b)}}\
.xBd:not(.lk) i[style*="#ff6bd6"]{animation:xpGl 1.6s ease-in-out infinite alternate}\
.xpPow{border-color:#ff5c7e!important}.xpPow h4{color:#ff9bb0}.xpLock{display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:.8rem;text-align:center}.xpLock b{font-size:2.4rem}\
';
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

/* ====================================================================== PROFILE: LEVEL + XP */
var oldDP=TCA.decorateProfile;
TCA.decorateProfile=function(pf){
  if(oldDP)oldDP(pf);
  try{
    var I=xpInfo(true),inf=pf.querySelector('.pfInfo');
    var card=el('div','xpC');card.style.setProperty('--xc',I.col);
    card.innerHTML='<div class="xpT"><span class="xpLv">LV '+I.lv+'</span><span class="xpN">'+I.title+'</span><span class="xpX">'+fmtN(I.xp)+' XP</span></div><div class="xpB"><b style="width:'+Math.round(I.f*100)+'%"></b></div><small>'+(I.lv>=100?'MAX LEVEL':fmtN(I.hi-I.xp)+' XP TO LEVEL '+(I.lv+1))+'</small>';
    var pn=pf.querySelector('.pfNext');
    if(pn&&pn.parentNode)pn.parentNode.insertBefore(card,pn.nextSibling);else if(inf)inf.appendChild(card);
    var rk=pf.querySelector('.pfRank');
    if(rk&&rk.parentNode){var c=el('span','xpLvChip','LV '+I.lv);c.style.setProperty('--xc',I.col);rk.parentNode.insertBefore(c,rk.nextSibling)}
  }catch(e){}};

/* ====================================================================== ADMIN: POWER CHEATS (locked until you unlock them) */
var oldAC=TCA.adCheats;
TCA.adCheats=function(Bd,c){
  if(oldAC)oldAC(Bd,c);
  var box=el('div','adBox xpPow');Bd.insertBefore(box,Bd.firstChild);
  var open=false;
  function nOn(){var sp=(TCA.badgesAll?TCA.badgesAll().special:[]),n=0;sp.forEach(function(s){if(TCA.specialOn&&TCA.specialOn(s[0]))n++});return n+'/'+sp.length}
  function stat(){var I=xpInfo(true),pts=0;try{pts=TCA.profPts()}catch(e){}return '<div class="adChips"><span class="adChip"><b>LV '+I.lv+'</b> '+I.title+'</span><span class="adChip"><b>'+fmtN(I.xp)+'</b> XP</span><span class="adChip"><b>'+fmtN(pts)+'</b> points</span><span class="adChip"><b>'+(PROF.xpb||0)+'</b> bonus XP</span><span class="adChip"><b>'+(PROF.ptsb||0)+'</b> bonus pts</span><span class="adChip"><b>'+nOn()+'</b> special badges ON</span><span class="adChip"><b>'+(TCA.coins?TCA.coins.get():0)+'</b> coins</span></div>'}
  function draw(){
    if(!open){box.innerHTML='<h4>🔒 POWER CHEATS (locked)</h4><div class="xpLock"><b>🔒</b><p>Add points, XP, levels and badges to your own account. Tap to unlock this panel.</p><button class="adB g" id="xpU" style="width:100%">🔓 UNLOCK POWER CHEATS</button></div>';
      box.querySelector('#xpU').onclick=function(){open=true;draw()};return}
    var specials=(TCA.badgesAll?TCA.badgesAll().special:[]);
    box.innerHTML='<h4>🔓 POWER CHEATS (this account)</h4><p>These change your own account on this phone. Your points change the rank and the leaderboard points you publish. To give them to another member, use GIVE SOMETHING TO A MEMBER below.</p><div id="xpS">'+stat()+'</div>'+
    '<input class="adI" id="xpA" type="number" inputmode="numeric" min="1" placeholder="amount, for example 500" value="500">'+
    '<div class="adRow"><button class="adB g" id="xpP">➕ ADD POINTS</button><button class="adB g" id="xpX">⚡ ADD XP</button></div>'+
    '<div class="adRow"><button class="adB" id="xpQ1">+10K</button><button class="adB" id="xpQ2">+100K</button><button class="adB" id="xpQ3">+1M</button><button class="adB" id="xpQ4">+100M</button></div>'+
    '<h5 style="margin:.6rem 0 .2rem">\uD83D\uDC65 SEND TO ANOTHER ACCOUNT</h5><input class="adI" id="xpMq" placeholder="search a username" autocapitalize="off"><select class="adI" id="xpMs" size="5"></select>'+
    '<div class="adRow"><button class="adB g" id="xpMp">\uD83D\uDCB0 SEND POINTS</button><button class="adB g" id="xpMx">\u26A1 SEND XP</button></div><p>Uses the amount above. They get a pop-up the next time the app is open.</p>'+
    '<div class="adRow"><button class="adB" id="xpP2">➕ +1,000 POINTS</button><button class="adB" id="xpX2">⚡ +10,000 XP</button></div>'+
    '<div class="adRow"><select class="adI" id="xpL"></select><button class="adB" id="xpLs">📈 SET LEVEL</button></div>'+
    '<h5 style="margin:.6rem 0 .2rem">🪙 COINS</h5><p>Coins buy shop items and backgrounds. To give coins to another account use GIVE A GIFT > COINS (or the ALL ACCOUNTS tab for everyone).</p><div class="adRow"><input class="adI" id="xpCn" type="number" inputmode="numeric" placeholder="amount of coins"><button class="adB g" id="xpCa">+ ADD</button></div><div class="adRow"><button class="adB" id="xpCs">SET TO THIS AMOUNT</button><button class="adB r" id="xpC0">SET TO 0</button></div>'+
    '<h5 style="margin:.6rem 0 .2rem">👑 VIP PLAN (test on this phone)</h5><div class="adRow"><select class="adI" id="xpVp"><option value="beginner">BEGINNER FRIENDLY</option><option value="advanced">ADVANCED</option><option value="pro">PRO</option></select><input class="adI" id="xpVd" type="number" inputmode="numeric" placeholder="days (0 = life)"></div><div class="adRow"><button class="adB g" id="xpVg">GIVE MYSELF THE PLAN</button><button class="adB r" id="xpVr">REMOVE ALL PLANS</button></div>'+
    '<h5 style="margin:.6rem 0 .2rem">🏅 SPECIAL BADGES (tap one to turn it ON or OFF)</h5><p>Green = ON. A badge you turn ON is also put on your profile at once (6 slots, the newest replaces the oldest) and other members see it.</p><div id="xpGrid" class="adChips"></div>'+
    '<div class="adRow"><select class="adI" id="xpB"></select><button class="adB g" id="xpBg">✅ ENABLE</button><button class="adB r" id="xpBd">⛔ DISABLE</button></div>'+
    '<div class="adRow"><button class="adB g" id="xpBa">🌟 ALL SPECIAL BADGES ON ('+specials.length+')</button><button class="adB r" id="xpBo">⛔ ALL SPECIAL BADGES OFF</button></div>'+
    '<button class="adB" id="xpMax" style="width:100%">👑 MAX EVERYTHING (level 100, 100,000 points, all badges)</button>'+
    '<button class="adB" id="xpXa" style="width:100%;margin-top:.4rem">⛔ TURN OFF "ALL BADGES UNLOCKED" (needed before a single badge can be OFF)</button>'+
    '<div class="adRow"><button class="adB r" id="xpR">↩ RESET BONUS POINTS + XP</button><button class="adB" id="xpLk">🔒 LOCK AGAIN</button></div>';
    var q=function(i){return box.querySelector('#'+i)},S=function(){return TCA.shopS?TCA.shopS():DB.shop};
    var ls=q('xpL');for(var L=1;L<=100;L++){var o=document.createElement('option');o.value=L;o.textContent='LEVEL '+L+' · '+titleOf(L);ls.appendChild(o)}ls.value='50';
    var bs=q('xpB');specials.forEach(function(s){var o=document.createElement('option');o.value=s[0];o.textContent=s[1]+' '+s[2];bs.appendChild(o)});
    function amt(){var v=Math.round(Number(q('xpA').value));if(!(v>=1&&v<=1000000000)){c.say('Type an amount from 1 to 1,000,000,000');return 0}return v}
    function drawGrid(){var g=q('xpGrid');if(!g)return;g.innerHTML='';specials.forEach(function(s){var on=!!(TCA.specialOn&&TCA.specialOn(s[0])),b=document.createElement('button');b.className='adB'+(on?' g':'');b.textContent=s[1]+' '+s[2];
      b.onclick=function(){if(on&&shopObj().xall){c.say('"ALL BADGES UNLOCKED" is ON. Tap the button below to turn it off first.');return}TCA.setSpecial(s[0],!on);done((on?'OFF: ':'ON: ')+s[2]+(on?'':' (now on your profile)'))};g.appendChild(b)})}
    var pushT=0;function pushSoon(){clearTimeout(pushT);pushT=setTimeout(function(){try{if(TCA.pushNow)TCA.pushNow()}catch(e){}},3500)}
    function done(t){PROF.cheated=PROF.cheated||Date.now();cache.v=null;TCA.persist();try{TCA.emit('shop')}catch(e){}checkLevel(false);q('xpS').innerHTML=stat();drawGrid();try{TCA.renderSide()}catch(e){}pushSoon();c.say(t)}
    q('xpP').onclick=function(){var v=amt();if(!v)return;PROF.ptsb=(PROF.ptsb||0)+v;done('+'+fmtN(v)+' points')};
    q('xpX').onclick=function(){var v=amt();if(!v)return;PROF.xpb=(PROF.xpb||0)+v;done('+'+fmtN(v)+' XP')};
    [[10000,'xpQ1'],[100000,'xpQ2'],[1000000,'xpQ3'],[100000000,'xpQ4']].forEach(function(a){q(a[1]).onclick=function(){PROF.ptsb=(PROF.ptsb||0)+a[0];done('+'+fmtN(a[0])+' points')}});
    var mq=q('xpMq'),ms=q('xpMs');
    function mlist(){var f=mq.value.trim().toLowerCase(),P=((c.members&&c.members())||[]).filter(function(p){return p.o&&!p.o.deleted&&(!f||String(p.o.username||'').toLowerCase().indexOf(f)>=0)}).sort(function(a,b){return String(a.o.username).toLowerCase()<String(b.o.username).toLowerCase()?-1:1}).slice(0,200);
      ms.innerHTML='';P.forEach(function(p){var o=document.createElement('option');o.value=p.id;o.textContent=p.o.username;ms.appendChild(o)})}
    mq.oninput=mlist;mlist();
    function sendTo(t){var v=amt();if(!v)return;var id=ms.value,p=((c.members&&c.members())||[]).filter(function(x){return x.id===id})[0];if(!p){c.say('Choose a member first');return}
      if(!c.F||!c.adRun){c.say('Sign in as admin first');return}
      var g={id:'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:t,v:v,at:Date.now(),by:String(c.by||'admin').slice(0,20)},lab='+'+fmtN(v)+(t==='pts'?' POINTS':' XP');g.d='A gift from the admin: '+lab;g.m=lab;
      var S=c.F.S;c.adRun('Give '+lab+' to '+p.o.username,async function(){await S.updateDoc(S.doc(c.F.db,'profiles',id),{gifts:S.arrayUnion(g)});p.o.gifts=(p.o.gifts||[]).concat([g]);await c.adLog(c.F,'GIFT '+lab,p.o.username)})}
    q('xpMp').onclick=function(){sendTo('pts')};q('xpMx').onclick=function(){sendTo('xp')};
    q('xpP2').onclick=function(){PROF.ptsb=(PROF.ptsb||0)+1000;done('+1,000 points')};
    q('xpX2').onclick=function(){PROF.xpb=(PROF.xpb||0)+10000;done('+10,000 XP')};
    q('xpLs').onclick=function(){TCA.xpSetLevel(Number(ls.value));done('Level set to '+ls.value)};
    function cAmt(){var v=Math.round(Number(q('xpCn').value));return v>=0&&v<=1000000000?v:-1}
    q('xpCa').onclick=function(){var v=cAmt();if(v<1){c.say('Type an amount from 1 to 1,000,000,000');return}TCA.coins.add(v);done('+'+v+' coins')};
    q('xpCs').onclick=function(){var v=cAmt();if(v<0){c.say('Type an amount from 0 to 1,000,000,000');return}TCA.coins.add(v-TCA.coins.get());done('Coins set to '+v)};
    q('xpC0').onclick=function(){TCA.coins.add(-TCA.coins.get());done('Coins set to 0')};
    q('xpVg').onclick=function(){var d=Math.max(0,Math.round(Number(q('xpVd').value)||0));if(window.TCA_SHOP&&TCA_SHOP.vipGrantPlan(q('xpVp').value,d))done('Plan given: '+q('xpVp').value+(d?' ('+d+' days)':' (for life)'))};
    q('xpVr').onclick=function(){shopObj().vip={};done('All plans removed')};
    q('xpBg').onclick=function(){TCA.setSpecial(bs.value,true);done('ON: '+bs.options[bs.selectedIndex].textContent+' (now on your profile)')};
    q('xpBd').onclick=function(){if(shopObj().xall){c.say('"ALL BADGES UNLOCKED" is ON. Turn it off first (button below).');return}TCA.setSpecial(bs.value,false);done('OFF: '+bs.options[bs.selectedIndex].textContent)};
    q('xpBa').onclick=function(){specials.forEach(function(s){TCA.setSpecial(s[0],true)});done('All special badges ON (the last 6 are on your profile)')};
    q('xpBo').onclick=function(){if(shopObj().xall){c.say('"ALL BADGES UNLOCKED" is ON. Turn it off first (button below).');return}specials.forEach(function(s){TCA.setSpecial(s[0],false)});done('All special badges OFF')};
    q('xpXa').onclick=function(){shopObj().xall=false;done('"All badges unlocked" is OFF')};
    q('xpMax').onclick=function(){specials.forEach(function(s){TCA.setSpecial(s[0],true)});shopObj().xall=true;PROF.ptsb=Math.max(PROF.ptsb||0,100000);TCA.xpSetLevel(100);done('MAXED')};
    drawGrid();
    q('xpR').onclick=function(){PROF.ptsb=0;PROF.xpb=0;cache.v=null;lastLv=null;done('Bonus points and XP reset')};
    q('xpLk').onclick=function(){open=false;draw()}}
  function shopObj(){var S=DB.shop;if(!S||typeof S!=='object'||Array.isArray(S))S=DB.shop={};return S}
  draw()};

setTimeout(function(){try{checkLevel(true)}catch(e){}},2000);
})();
