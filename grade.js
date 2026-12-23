/* TCA TIMER - GRADE ME (v2.22.0 build 48). Fully offline. Nothing is sent anywhere.
   The coach asks RANDOM questions from coach_bank.json (1500 questions, 1500 answers, never repeated until the whole bank was used) and grades the solve with an expert cross-check.
   N PERM COACH grades a solve (or an Ao5) against your own PB and averages, asks you a few questions
   (tap an answer or type your own), then gives you a verdict, what you did well, what held you back, your #1 priority,
   a timed practice plan, your next target and a rating out of 10 with a percent. */
(function(){
'use strict';
var T=window.TCA;if(!T)return;
var ROOT=null,BODY=null,TITLE=null,GM={step:'home'},CF=null;
var COACH='N PERM COACH';

/* ------------------------------------------------------------------ helpers */
function eff(s){return T.eff(s)}
function fmt(ms){return ms===Infinity?'DNF':(ms==null||isNaN(ms))?'--':T.fmt(ms,true)}
function sess(){return T.curSession?T.curSession():null}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function fin(a){return a.filter(function(x){return x!==Infinity&&x!=null&&!isNaN(x)})}
function median(a){if(!a.length)return null;var s=a.slice().sort(function(x,y){return x-y}),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}
function minOf(a){return a.length?Math.min.apply(null,a):null}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function sec(ms){return(ms/1000).toFixed(2)}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function pick(arr,n,seed){var a=arr.slice(),out=[],h=seed||1;while(a.length&&out.length<n){h=(Math.imul(h,1103515245)+12345)>>>0;out.push(a.splice(h%a.length,1)[0])}return out}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function calm(){try{return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}

/* ------------------------------------------------------------------ the grading maths */
function family(puz){puz=String(puz||'333');if(/^333/.test(puz))return'333';if(/^222/.test(puz))return'222';if(/bld/.test(puz))return'bld';return'other'}
/* how good is x compared with your own earlier results (refs)? 0..100 */
function score(x,refs){
  if(x===Infinity)return 0;
  var r=fin(refs);if(r.length<3)return null;
  var med=median(r),pb=minOf(r);
  if(x<pb)return clamp(95+(pb-x)/pb*100,95,100);
  if(x<=med){return med-pb<1?80:60+(med-x)/(med-pb)*35}
  return clamp(60-(x-med)/med*200,0,59.9)}
function letter(p){return p>=92?'S':p>=80?'A':p>=65?'B':p>=50?'C':p>=35?'D':'F'}
var LCOL={S:'#ffe08a',A:'#7dffb0',B:'#6fd0ff',C:'#c9b6ff',D:'#ffb35c',F:'#ff6b86'};
var LTXT={S:'Outstanding',A:'Great',B:'Good',C:'Okay',D:'Needs work',F:'Rough one'};
var LVERD={S:['ELITE RUN','ELITE AVERAGE'],A:['STRONG SOLVE','STRONG AVERAGE'],B:['SOLID SOLVE','SOLID AVERAGE'],C:['AVERAGE DAY','AVERAGE SET'],D:['ROUGH PATCH','ROUGH SET'],F:['RESET AND REBUILD','RESET AND REBUILD']};

/* build the facts for solve number i of a list */
function factsSolve(list,i){
  var sv=list[i],t=eff(sv),before=[],k,start=Math.max(0,i-50);
  for(k=start;k<i;k++)before.push(eff(list[k]));
  var allUpTo=[];for(k=0;k<=i;k++)allUpTo.push(eff(list[k]));
  var pbBefore=minOf(fin(before)),pb=minOf(fin(allUpTo));
  var ao5=null,ao5Best=null,ao5Prev=[],e;
  for(e=4;e<=i;e++){var w=[];for(k=e-4;k<=e;k++)w.push(eff(list[k]));var a=T.aoOf(w);if(e<i)ao5Prev.push(a);if(a!==Infinity&&(ao5Best===null||a<ao5Best))ao5Best=a;if(e===i)ao5=a}
  var pct=score(t,before),note='';
  if(pct===null){pct=t===Infinity?0:60;note='few'}
  var mean=fin(before).length?fin(before).reduce(function(a,b){return a+b},0)/fin(before).length:null;
  return{kind:'solve',i:i,sv:sv,t:t,pb:pb,pbBefore:pbBefore,isPB:t!==Infinity&&pbBefore!=null&&t<pbBefore,med:median(fin(before)),mean:mean,
    ao5:ao5,ao5Best:ao5Best,ao5Prev:ao5Prev,pct:Math.round(pct),letter:letter(pct),few:note==='few',n:i+1,list:list}}
function factsAo5(list,end){
  var w=[],k;for(k=end-4;k<=end;k++)w.push(eff(list[k]));
  var ao=T.aoOf(w),prev=[],best=null,e;
  for(e=4;e<end;e++){var v=[];for(k=e-4;k<=e;k++)v.push(eff(list[k]));var a=T.aoOf(v);prev.push(a)}
  var all=prev.concat([ao]);best=minOf(fin(all));
  var pct=score(ao,prev),few=false;if(pct===null){few=true;var base=[];for(k=Math.max(0,end-54);k<end-4;k++)base.push(eff(list[k]));var p2=score(ao,base);pct=p2===null?(ao===Infinity?0:60):p2}
  var f=fin(w),mean=f.length?f.reduce(function(a,b){return a+b},0)/f.length:null,sd=0;
  if(f.length>1){sd=Math.sqrt(f.reduce(function(a,b){return a+(b-mean)*(b-mean)},0)/f.length)}
  var allS=[];for(k=0;k<=end;k++)allS.push(eff(list[k]));
  return{kind:'ao5',i:end,t:ao,ao5:ao,ao5Best:best,isPB:ao!==Infinity&&prev.length>0&&ao<minOf(fin(prev)),w:w,wl:w.map(function(x){return x}),
    pb:minOf(fin(allS)),mean:mean,sd:sd,cv:mean?sd/mean:0,pct:Math.round(pct),letter:letter(pct),few:few,n:end+1,list:list,sv:list[end]}}

/* ------------------------------------------------------------------ the questions */
function phases(fam){
  if(fam==='333')return['Cross','F2L','OLL','PLL','Inspection / planning','Everything felt even'];
  if(fam==='222')return['First layer','Second layer / EG','Last step','Inspection / planning','Everything felt even'];
  if(fam==='bld')return['Memorising','Executing','Recall','Everything felt even'];
  return['The start','The middle','The last steps','Inspection / planning','Everything felt even']}
function Q(id,text,opts,o){o=o||{};return{id:id,text:text,opts:opts,type:o.type!==false,ph:o.ph||'Or type your own answer...',only:o.only}}
function questions(F){
  var fam=family(F.puz),ao=F.kind==='ao5',L=[];
  L.push(Q('goal','What was your goal for '+(ao?'this Ao5':'this solve')+'?',[['pb','Beat my PB'],['sub','Reach a sub-X time (type X)'],['prac','Practice / learn'],['cons','Stay consistent'],['none','No goal, just solving']],{ph:'Type your goal, like "sub 20"...'}));
  if(ao){
    L.push(Q('worst','Which of the 5 solves hurt the most?',F.w.map(function(x,i){return['s'+i,'Solve '+(i+1)+':  '+fmt(x)]}).concat([['none','None, they were even']]),{ph:'Tell me what went wrong in it...'}));
    L.push(Q('pace','How was your pace across the 5 solves?',[['steady','Steady'],['slow','I slowed down (tired)'],['fast','I sped up'],['up','Up and down']]))}
  L.push(Q('slow','Which part felt the slowest?',phases(fam).map(function(p,i){return['p'+i,p]}),{ph:'Or describe it...'}));
  L.push(Q('mist','Did you make a mistake?',[['no','No, clean solve'],['mis','Misturn / wrong move'],['lock','Lock-up or a pop'],['alg','Forgot or wrong algorithm'],['pause','Long pause, unsure what to do'],['fum','Fumbled the grip']],{ph:'Describe it...'}));
  if(fam!=='bld')L.push(Q('insp','How was your inspection?',[['s','Under 5 seconds'],['m','5 to 10 seconds'],['l','10 to 15 seconds'],['full','Planned the start fully'],['none','Almost no inspection']]));
  L.push(Q('look','How was your look-ahead?',[['always','Always one step ahead'],['some','Sometimes'],['rare','Rarely: I stopped between steps'],['unsure','Not sure']]));
  if(!ao)L.push(Q('scr','How was the scramble?',[['easy','Easy / lucky'],['norm','Normal'],['hard','Hard / bad cases'],['nocheck','I did not check']]));
  L.push(Q('feel','How did you feel?',[['calm','Calm and focused'],['nerv','Nervous'],['tired','Tired'],['dist','Distracted'],['rush','Rushed']]));
  L.push(Q('warm','Did you warm up first?',[['yes','Yes, 10+ solves'],['few','Just a few'],['no','No, a cold start']]));
  L.push(Q('more','Anything else you want the coach to know?',[['no','Nothing else']],{ph:'Type anything: what you tried, what felt strange...'}));
  return L}

/* ------------------------------------------------------------------ the question bank (assets/coach_bank.json)
   1500 questions + 1500 answers. Every session asks RANDOM ones. What was shown is remembered (tca_gq) and not shown again until the whole group was used.
   Each answer carries the value the grader understands (v) and how big the problem is (s: 1 small, 2 normal, 3 big). If the file cannot be read, the built-in questions are used. */
var BANK=null,BANKBUSY=false;
function bankIndex(j){var B={qs:{},as:{},nq:j.questions.length,na:j.answers.length};
  j.questions.forEach(function(q){(B.qs[q.c]=B.qs[q.c]||[]).push(q)});
  j.answers.forEach(function(a){var m=B.as[a.c]=B.as[a.c]||{};(m[a.v]=m[a.v]||[]).push(a)});
  return B}
function loadBank(){if(BANK||BANKBUSY)return;BANKBUSY=true;
  try{fetch('coach_bank.json').then(function(r){if(!r.ok)throw new Error('bank');return r.json()}).then(function(j){if(j&&j.questions&&j.answers&&j.questions.length>=100)BANK=bankIndex(j)}).catch(function(){}).then(function(){BANKBUSY=false;if(BANK&&GM.step==='home'&&isOpen())home()})}
  catch(e){BANKBUSY=false}}
function seenGet(){var s=store('tca_gq');if(!s||typeof s!=='object')s={};['q','k','a','ak'].forEach(function(x){if(!s[x]||typeof s[x]!=='object')s[x]={}});return s}
function rndOf(a){return a[Math.floor(Math.random()*a.length)]}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
/* a random item that was not shown yet; its wording family (k) is also not repeated until every family was used */
function pickFresh(list,ids,ks,key){
  var si=ids[key]||(ids[key]=[]),sk=ks[key]||(ks[key]=[]);
  var c=list.filter(function(x){return si.indexOf(x.id)<0});
  if(!c.length){si.length=0;c=list.slice()}
  var c2=c.filter(function(x){return sk.indexOf(x.k)<0});
  if(!c2.length){sk.length=0;c2=c}
  var p=rndOf(c2);si.push(p.id);if(sk.indexOf(p.k)<0)sk.push(p.k);return p}
function bankQuestions(F){
  var base=questions(F),it=F.kind==='ao5'?'this Ao5':'this solve',S=seenGet();
  var out=base.map(function(q){
    var qs=BANK.qs[q.id];if(!qs||!qs.length)return q;
    var p=pickFresh(qs,S.q,S.k,q.id),nq={id:q.id,text:p.t.replace(/\{it\}/g,it),opts:q.opts,type:q.type,ph:q.ph,only:q.only,qid:p.id},am=BANK.as[q.id];
    if(am&&q.opts){nq.opts=shuffle(q.opts.map(function(o){var pool=am[o[0]];if(!pool||!pool.length)return o;var a=pickFresh(pool,S.a,S.ak,q.id+':'+o[0]);return[o[0],a.t,a.s,a.id]}))}
    return nq});
  var first=out.filter(function(q){return q.id==='goal'}),last=out.filter(function(q){return q.id==='more'}),mid=shuffle(out.filter(function(q){return q.id!=='goal'&&q.id!=='more'}));
  store('tca_gq',S);return first.concat(mid,last)}

/* words you type are turned into tags the coach understands */
var KW=[[/lock|pop|slip|stuck|jam|caught|catch|sticky|blocked/,'lock'],[/nerv|anx|pressure|scared|shak|tense|panic|heart|choke|stress/,'nerv'],[/tired|sleep|sleepy|exhaust|worn|heavy|energy/,'tired'],[/cross/,'cross'],[/f2l|pair|slot|first two|corner.?edge/,'f2l'],[/\boll\b|orient/,'oll'],[/\bpll\b|permut|last layer|\bll\b/,'pll'],
 [/look ?ahead|tracking|track |next piece|next pair|eyes/,'look'],[/alg|forgot|blank|memor|recall|case/,'alg'],[/grip|finger|regrip|drop|fumbl|slid|hand/,'fum'],[/pause|think|stop|hesit|froze|freeze|stare|lost|unsure/,'pause'],[/distract|phone|noise|music|talk|focus|mind/,'dist'],[/inspect|plan|scramble check/,'insp'],[/rush|fast|hurry|quick|too much speed/,'rush'],[/turn|speed|tps|slow turning|pace/,'tps'],[/cold|warm|first solve|no warm/,'warm'],[/inconsist|uneven|up and down|jump|all over/,'cons']];
var TAGNAME={lock:'lock-ups and pops',pop:'pops',nerv:'nerves',tired:'tired hands',cross:'your cross',f2l:'F2L',oll:'OLL',pll:'PLL',look:'look-ahead',alg:'algorithm recall',fum:'grip and fumbles',pause:'pauses',dist:'focus',insp:'inspection',rush:'rushing',tps:'turning pace',warm:'warming up',cons:'consistency'};
function textTags(s){var out=[];s=String(s||'').toLowerCase();KW.forEach(function(k){if(k[0].test(s))out.push(k[1])});return out}
function goalNum(s){var m=String(s||'').toLowerCase().match(/(\d+(?:\.\d+)?)/);return m?parseFloat(m[1]):null}

/* ------------------------------------------------------------------ the coach's brain */
var TIPS={
 lock:['Lock-ups come from turning too hard. Turn softer and keep your fingers close to the cube. If you pop often, loosen the tension screws a little.','Do slow solves on purpose: turn smoothly, no force. Smooth turns beat fast turns that lock up.'],
 pop:['A pop costs you more time than any slow step. Keep the cube centered between your hands and avoid forcing corner cuts.'],
 alg:['Drill your weakest algorithms for 5 minutes before you time anything. Say the algorithm out loud, then do it 10 times slowly and 10 times fast.','Write down the 3 algorithms you hesitate on most and practice only those until you do not need to think.'],
 pause:['Pauses mean you decided too late. Start planning the next move while your hands are still doing the current one.','Train "slow solving": go at half speed but never stop. Stopping is what costs time, not turning speed.'],
 fum:['Fumbles cost about as much as a whole extra step. Practice your finger tricks with no scramble, just the move sequence over and over.','Check your grip before each step and keep the cube in the same place between your hands.'],
 insp:['Use the whole 15 seconds of inspection. Plan the first step fully, then look at where the first pieces of the next step are.','If you do not plan the start, you pause in the first 3 seconds. Do 20 solves where you only practice inspection, and stop after the first step.'],
 look:['Look-ahead is the biggest speed trick. While you insert one piece, look for the next one. Do slow solves and force yourself to keep your eyes on the next piece.','Try solving with your eyes on the NEXT pair, not the one in your hands. It feels slower at first and becomes much faster.'],
 cross:['Plan the whole cross in inspection and aim for 8 moves or less. Cross on the bottom lets you see the pairs earlier.'],
 f2l:['F2L is most of your time. Learn to solve a pair in 1 or 2 flowing moves instead of building it step by step, and avoid rotating the whole cube.','Practice F2L pairs from the bad cases (stuck pieces) so they stop making you pause.'],
 oll:['Learn the OLL algorithms you do not know yet, one or two per week. 2-look OLL is fine until then.','Recognize OLL by the shape of the top, before the cube stops turning.'],
 pll:['Recognize your PLL during the last move of OLL, so you can start it right away. Practice the 4 PLLs you do most.','Do your PLLs at the same speed every time. A smooth PLL beats a fast but shaky one.'],
 nerv:['Nerves are normal. Breathe in for 4, out for 6 before you start, and treat every solve like practice.','Do a few solves with a friend watching, or time yourself like a comp round, so pressure feels normal.'],
 tired:['Tired hands are slower and make more mistakes. Practice in short sessions (20 to 30 solves) with a short break.'],
 dist:['Remove distractions: phone away, a quiet place, and look at the scramble for a moment before you start.'],
 rush:['Rushing makes lock-ups. Pick a speed you can control and raise it little by little.'],
 tps:['Turn at a steady pace instead of in bursts. Steady pace plus fewer pauses is faster than raw TPS.'],
 warm:['Warm up with 10 to 15 easy solves before you try for a PB. Your first solves of the day are usually your slowest.'],
 cons:['Your times jump a lot. Practice for consistency: aim to be slow and clean for 30 solves, then raise the speed.'],
 good:['Great work. To keep improving, review one solve in slow motion and find the single longest pause.']};
/* why each problem costs time (shown under "what held you back") */
var WHY={
 lock:['Lock-up or pop','A lock-up usually costs 1 to 3 seconds and breaks your rhythm for the next step. It comes from force and from cutting corners too hard.'],
 mis:['Misturn','A wrong move is not just the lost turn: you also have to stop, find the mistake and re-plan. That is where the real seconds go.'],
 alg:['Algorithm trouble','Hesitating on an algorithm costs more than doing it slowly. Under pressure the hands forget what they only half know.'],
 pause:['Long pause','A pause means the next step was not planned. It is the most expensive mistake in cubing because the clock runs while nothing moves.'],
 fum:['Fumbled grip','Every regrip is dead time. A solid grip habit saves you about as much as learning a new algorithm.'],
 insp:['Rushed inspection','When the start is not planned you pause in the first 3 seconds and the whole solve starts behind.'],
 look:['Look-ahead gaps','If your eyes wait for your hands, every step starts with a stop. Fast cubers hide those stops by looking one piece ahead.'],
 nerv:['Nerves','Nerves make hands tight and turns stiff, which leads to lock-ups. The fix is routine, not willpower.'],
 tired:['Tired hands','Fatigue slows turning and hides mistakes you would normally catch. Short, fresh sessions beat long, sleepy ones.'],
 dist:['Distraction','A divided mind plans less and pauses more. Phone away and a calm start fixes a lot.'],
 rush:['Rushing','Rushing feels fast but it is what causes the misturns and lock-ups. Controlled speed is faster over a whole set.'],
 warm:['Cold start','Your first solves of the day are usually the slowest. A short warm-up brings the hands up to speed.']};
/* one short drill per problem for the practice plan */
var DRILL={
 lock:['SOFT-HANDS DRILL','5 solves at 70% speed with a light touch. The goal is zero lock-ups and zero pops. Then 5 more a little faster.'],
 pop:['CENTERED GRIP DRILL','5 solves where you keep the cube centred between your hands and never force a corner cut.'],
 alg:['ALGORITHM DRILL','Pick your 3 shakiest algorithms. For each: say it out loud, do it 10 times slowly, then 10 times fast.'],
 pause:['NEVER-STOP DRILL','5 solves at half speed where your hands never stop moving, even if the move is not perfect. Teach your brain to plan while turning.'],
 fum:['FINGER-TRICK DRILL','No scramble. Repeat your main triggers (R U R\' U\', sexy move, sledge) 20 times each, slow and clean.'],
 insp:['INSPECTION DRILL','10 solves where you only practice inspection: use the full 15 seconds, plan the first step, then solve just that step and stop.'],
 look:['LOOK-AHEAD DRILL','5 slow solves with your eyes always on the NEXT pair or piece. Say the next target out loud if you have to.'],
 cross:['CROSS DRILL','10 inspections: plan the full cross in 8 moves or less, then execute it with your eyes closed or as slow as needed.'],
 f2l:['F2L DRILL','10 scrambles where you solve only the cross and F2L, then stop. Aim to solve each pair in 1 or 2 flowing moves.'],
 oll:['OLL DRILL','Pick 3 OLL cases you hesitate on. Recognise each from the top shape, then do it 10 times.'],
 pll:['PLL DRILL','Do your 4 most common PLLs, 10 times each. Start recognising during the last OLL move.'],
 nerv:['PRESSURE DRILL','Do 5 solves as a mini comp round: breathe 4 in, 6 out, cover the cube, inspect, go. No redo.'],
 tired:['SHORT AND FRESH','Keep every drill short and clean. Stop after the test set and rest: tired practice builds tired habits.'],
 dist:['FOCUS DRILL','Phone away. 5 solves with a 3-second pause before each one to look at the scramble and breathe.'],
 rush:['CONTROL DRILL','5 solves at a speed you could keep all day. Only raise the speed when you finish clean.'],
 tps:['STEADY-PACE DRILL','5 solves turning at an even rhythm, like a metronome. No bursts, no stops.'],
 warm:['WARM-UP','10 relaxed solves, no goals. The aim is only to wake the hands up.'],
 cons:['CONSISTENCY DRILL','Do 12 solves at a pace where every one is clean. Then check the gap between your best and worst solve.']};
var MORE={
 any:['Do one slow, perfect solve for every 5 normal solves. It trains your hands for better habits.','Keep a notebook: write your Ao12 after each session and what you changed.','Lubricate and clean your cube. A smooth cube makes every part feel faster.','Use short sessions often: 20 minutes every day beats 2 hours once a week.','Sleep and water help your speed more than you think.','Watch the first 15 seconds of one top cuber solve, then copy only their look-ahead.'],
 '333':['Learn full F2L cases from a case list: it is the biggest speed jump for most people.','Try color neutral cross (2 colors) to find easier crosses.','Learn the 21 OLLs slowly, 3 a week.','Learn 2-look PLL, then the rest of PLL one at a time.','Do "F2L only" practice: scramble, solve the first two layers, stop, repeat.'],
 '222':['Learn the Ortega or CLL method step by step.','Always check if the first layer can be solved with the last layer already oriented.'],
 other:['Learn your method one step at a time and practice each step alone.']};
var SIGN={S:'That is elite level. Do not change what works, just keep stacking clean solves.',A:'You are close to the top of your own range. A little polish and the PB comes.',B:'Good base. One or two habits are holding you back, and they are fixable.',C:'Average is where every cuber starts to climb. Fix the first item and it moves up fast.',D:'This was not your day, and that is okay. Use it as a map of what to train.',F:'Everyone has solves like this. Do the plan below and the next set will look different.'};
function pbTips(F){return F.isPB?'This is your best, so keep the same rhythm and write down what you did.':'To beat your PB, find the one step that is the slowest and train only that.'}

/* what the coach says right after each answer */
function react(q,v,label,text){
  var m={
   goal:{pb:'A PB hunt. I like the ambition.',sub:'A clear target makes my advice sharper.',prac:'Practice solves are where the real gains happen.',cons:'Consistency wins rounds.',none:'Free solving is fine. I will judge it on speed and cleanliness.'},
   pace:{steady:'Steady pace is a pro habit.',slow:'Fatigue late in a set. Noted.',fast:'Speeding up usually means your hands warmed into it.',up:'Up and down. We will find out why.'},
   mist:{no:'A clean solve makes the time trustworthy. Good.',mis:'Misturns cost more than the move itself.',lock:'Lock-ups hurt. That one is about the hands.',alg:'Algorithm slips are a drill problem. Fixable.',pause:'A pause is a planning problem. I know how to attack it.',fum:'Fumbles are a grip problem. Easy to train.'},
   insp:{s:'That is a very short inspection.',m:'A decent inspection.',l:'You used your inspection time well.',full:'Planning the start fully is the right habit.',none:'Almost no inspection. That is a big one.'},
   look:{always:'Always one step ahead is what fast cubers do.',some:'Sometimes is a start, we can make it always.',rare:'Stopping between steps is the biggest time leak in cubing.',unsure:'That is fine, most people have never tested it.'},
   scr:{easy:'A lucky scramble. I will keep that in mind.',norm:'A normal scramble.',hard:'A hard scramble is not your fault. I will go easy on the grade.',nocheck:'No scramble check means the first move was a guess.'},
   feel:{calm:'Calm hands are fast hands.',nerv:'Nerves are normal. We have a trick for that.',tired:'Tired hands make slow solves.',dist:'Focus matters more than people think.',rush:'Rushing is a classic.'},
   warm:{yes:'Good, a warm start shows.',few:'A little warm-up helps.',no:'A cold start explains a lot.'}};
  if(v==='skip')return'No problem, I will work with what I have.';
  if(v==='typed'||(q.id==='goal'&&v==='sub')){var tg=textTags(text);return tg.length?'Got it. I picked up '+tg.slice(0,2).map(function(t){return TAGNAME[t]||t}).join(' and ')+' from that.':'Thanks for telling me that. I read it and it counts.'}
  if(q.id==='worst'){if(v==='none')return'Even solves are a great sign.';var n=parseInt(String(v).slice(1),10);return'Solve '+(n+1)+', got it. One slow solve moves an Ao5 a lot.'}
  if(q.id==='slow'){if(/even/i.test(label))return'Even solves mean nothing sticks out, so the gain is in flow.';return label+' is where the time leaks. Noted.'}
  if(q.id==='more')return v==='no'?'Okay, I have what I need.':'';
  return m[q.id]&&m[q.id][v]||''}

function analyze(F,A){
  var tags={},add=function(t,w){tags[t]=(tags[t]||0)+(w||1)},v=function(id){return A[id]&&A[id].v},txt=function(id){return A[id]&&A[id].text||''};
  var all='';Object.keys(A).forEach(function(k){if(A[k]&&(A[k].v==='typed'||(k==='goal'&&A[k].v==='sub')))all+=' '+(A[k].text||'')});
  var sv=function(id){var a=A[id],z=a&&a.s;return z===1?0.6:z===3?1.4:1};
  textTags(all).forEach(function(t){add(t,1)});
  var att=70,why=[];
  var m=v('mist');
  if(m==='lock'){add('lock',3);att-=12*sv('mist');why.push('a lock-up or pop')}else if(m==='mis'){add('lock',1);add('rush',1);att-=8*sv('mist');why.push('a misturn')}
  else if(m==='alg'){add('alg',3);att-=12*sv('mist');why.push('an algorithm problem')}else if(m==='pause'){add('pause',3);att-=8*sv('mist');why.push('a long pause')}
  else if(m==='fum'){add('fum',3);att-=8*sv('mist');why.push('a fumble')}else if(m==='no'){att+=6}
  var i=v('insp');if(i==='none'){add('insp',3);att-=10}else if(i==='s'){add('insp',2);att-=6}else if(i==='full'||i==='l'){att+=4}
  var l=v('look');if(l==='rare'){add('look',3);att-=10*sv('look')}else if(l==='some'){add('look',1);att-=2*sv('look')}else if(l==='always'){att+=8}else if(l==='unsure'){add('look',1)}
  var sc=v('scr');if(sc==='hard'){att+=6}else if(sc==='nocheck'){add('insp',1)}
  var f=v('feel');if(f==='nerv'){add('nerv',3);att-=4*sv('feel')}else if(f==='tired'){add('tired',3);att-=5*sv('feel')}else if(f==='dist'){add('dist',3);att-=8*sv('feel')}else if(f==='rush'){add('rush',3);att-=6*sv('feel');add('lock',1)}else if(f==='calm'){att+=6}
  var w=v('warm');if(w==='no'){add('warm',2);att-=4}else if(w==='yes'){att+=4}
  var sl=v('slow'),slowName='',ph=phases(family(F.puz));
  if(sl&&sl.charAt(0)==='p'){var pi=parseInt(sl.slice(1),10);slowName=ph[pi]||'';var P=slowName.toLowerCase();
    if(/cross/.test(P))add('cross',3);else if(/f2l|first|second|middle/.test(P))add('f2l',3);else if(/oll/.test(P))add('oll',3);else if(/pll|last/.test(P))add('pll',3);else if(/inspection|planning/.test(P))add('insp',3);
    if(/even/.test(P))slowName=''}
  if(F.kind==='ao5'){var p=v('pace');if(p==='slow'){add('tired',2);att-=4}else if(p==='up'){add('cons',3);att-=5}else if(p==='steady'){att+=6}
    if(F.cv>0.14){add('cons',3);att-=6}else if(F.cv<0.07)att+=6}
  var worst=null;if(F.kind==='ao5'){var ws=v('worst');if(ws&&ws.charAt(0)==='s'){worst=parseInt(ws.slice(1),10)}}
  var goal=null,gv=v('goal'),gt=txt('goal');goal=goalNum(gt);
  att=clamp(att,0,100);
  var final=Math.round(clamp(0.75*F.pct+0.25*att,0,100));if(F.t===Infinity)final=Math.min(final,25);
  var order=Object.keys(tags).sort(function(a,b){return tags[b]-tags[a]});
  /* the things you typed yourself */
  var typed=[];Object.keys(A).forEach(function(k){var a=A[k];if(a&&a.text&&(a.v==='typed'||(k==='goal'&&a.v==='sub')))typed.push({id:k,text:a.text})});
  return{tags:tags,order:order,att:att,final:final,rating:Math.round(final)/10,slowName:slowName,why:why,worst:worst,goal:goal,gv:gv,feel:f,mist:m,look:l,insp:i,warm:w,scr:sc,pace:F.kind==='ao5'?v('pace'):null,typed:typed,pbTip:pbTips(F)}}

/* ------------------------------------------------------------------ the expert cross-check
   The coach compares what you SAID with what the TIMES show. A mismatch is the most useful thing a coach can find. */
function crossCheck(F,R,A){
  var v=function(id){return A[id]&&A[id].v},N=[],pct=F.pct,ao=F.kind==='ao5',clash=0,asked=0,done=0,sv=function(id){return A[id]&&A[id].s||2};
  Object.keys(A).forEach(function(k){asked++;if(A[k].v!=='skip')done++});
  var mist=v('mist'),bad=mist&&mist!=='no'&&mist!=='skip';
  if(mist==='no'&&pct<45){clash++;N.push(['CLEAN, BUT SLOW','You said it was clean, yet the time is far under your usual. A clean solve that is still slow nearly always hides tiny stops of half a second between steps. They feel like nothing and add up to seconds. Replay it in your head and count every stop.'])}
  if(bad&&pct>=80)N.push(['STRONG EVEN WITH THE ERROR','You had '+(R.why[0]||'a problem')+' and you were still better than your usual. So your real speed is higher than your average shows. Remove that one error and a new best is close.']);
  if(bad&&sv('mist')===3&&pct>=60&&pct<80)N.push(['A BIG ERROR, A SMALL PRICE','You called it a big problem but the time held up well. Good recovery. Next, train the recovery less and the cause more.']);
  if(v('look')==='always'&&pct<50){clash++;N.push(['LOOK-AHEAD DOES NOT MATCH','You said you were always ahead, but the time says there were stops. Look-ahead usually breaks in just one step. Next solve, notice exactly where your eyes wait.'])}
  if(v('look')==='rare'&&pct>=80)N.push(['HIDDEN GAIN IN LOOK-AHEAD','You stopped between steps and still beat your usual. Look-ahead is your biggest unused gain: fix it and the same hands go much faster.']);
  if(v('feel')==='nerv'&&(F.isPB||pct>=80))N.push(['NERVES DID NOT WIN','You were nervous and still delivered. That is real competition strength. Keep the same breathing routine.']);
  if(v('feel')==='calm'&&pct<40)N.push(['CALM, BUT SLOW','Calm and slow points to technique, not mindset. Look at your slowest step, not at your nerves.']);
  if(v('insp')==='none'&&pct>=80)N.push(['NO INSPECTION, STILL FAST','Either the scramble was kind or you plan during the first move. Use the 15 seconds anyway: it is free time you are throwing away.']);
  if(v('insp')==='full'&&pct<40){clash++;N.push(['PLANNED, BUT STILL SLOW','A full plan and a slow result means the execution broke the plan. Practice executing the first step at half speed so it matches what you saw.'])}
  if(v('warm')==='no'&&pct>=80)N.push(['COLD AND STILL STRONG','A cold start and a strong result. You are fast without warming up. A warm-up could push the average lower still.']);
  if(v('warm')==='yes'&&pct<40)N.push(['WARM HANDS, SLOW RESULT','You were warmed up, so this is not about the hands being cold. Look at the step you named as slowest.']);
  if(!ao&&v('scr')==='hard'&&pct>=70)N.push(['BETTER THAN IT LOOKS','On a hard scramble this result is worth more than the number says. Give yourself extra credit.']);
  if(!ao&&v('scr')==='easy'&&pct<50)N.push(['AN EASY SCRAMBLE WASTED','A friendly scramble and a slow time: the case was there and it slipped. This is the solve to learn from.']);
  if(ao){
    if(v('pace')==='steady'&&F.cv>0.14){clash++;N.push(['STEADY ON PAPER, UNEVEN IN TIMES','You said the pace was steady, but your five times spread a lot. One solve is carrying the damage: find it.'])}
    if(v('pace')==='up'&&F.cv<0.07){clash++;N.push(['SMOOTHER THAN YOU THINK','It felt up and down, but your five times are very even. That is a good sign: your hands are more consistent than your feelings.'])}
    var w=v('worst');if(w&&w.charAt(0)==='s'){var fw=F.w.map(function(x){return x===Infinity?1e12:x}),mx=0,i;for(i=1;i<5;i++)if(fw[i]>fw[mx])mx=i;var pk=parseInt(w.slice(1),10);
      if(pk===mx)N.push(['YOU JUDGED IT RIGHT','Solve '+(pk+1)+' really was the slowest of the five. Your self-check is accurate, and that is a skill by itself.']);
      else{clash++;N.push(['THE SLOWEST WAS A DIFFERENT SOLVE','You named solve '+(pk+1)+', but solve '+(mx+1)+' ('+fmt(F.w[mx])+') was the slowest. The solve you remember as worst is not always the one that hurt the average. Study solve '+(mx+1)+'.'])}}}
  /* how sure the coach is about this grade */
  var conf=Math.round(clamp(100*(asked?done/asked:0)-clash*9-(F.few?15:0),25,100));
  var cl=conf>=85?'HIGH':conf>=65?'GOOD':conf>=45?'FAIR':'LOW';
  return{notes:N.slice(0,4),conf:conf,confText:cl,clash:clash}}

function compose(F,R,A){
  var seed=hash((F.sv&&F.sv.id||'')+F.kind+F.i),L=letter(R.final),ao=F.kind==='ao5';
  var ord=R.order.slice(0,4),tips=[];
  ord.forEach(function(t){var b=TIPS[t];if(b)tips.push(b[seed%b.length])});
  if(!tips.length)tips.push(TIPS.good[0]);
  var topTag=null;for(var q=0;q<R.order.length;q++){if(TIPS[R.order[q]]){topTag=R.order[q];break}}
  var fv=ao?fin(F.w):[];
  /* ---- THE READ: the coach talks (3 short paragraphs) */
  var read=[],p1=[];
  if(!ao){
    if(F.t===Infinity)p1.push('That one is a DNF, so the grade is low. A DNF is only one solve, and it shows exactly what to fix.');
    else{
      p1.push('You stopped the clock at '+fmt(F.t)+'.');
      if(F.isPB)p1.push('That is a NEW PERSONAL BEST. Enjoy it for a second, then write down how that solve felt.');
      else if(F.pbBefore==null)p1.push('This is the first solve I can see in this session, so there is nothing to compare it with yet. Keep solving and my grade gets sharper.');
      else if(F.pb!=null&&F.t<=F.pb*1.03)p1.push('That is within 3% of your PB of '+fmt(F.pb)+'. You are knocking on the door.');
      if(F.med&&!F.few){var d=(F.t-F.med)/F.med*100;p1.push('Against your own recent solves it is '+Math.abs(d).toFixed(1)+'% '+(d<=0?'faster':'slower')+' than your typical ('+fmt(F.med)+').')}
      else if(F.pbBefore!=null)p1.push('You do not have many solves yet, so this is a first estimate. It gets sharper as you solve more.');
      if(F.pb!=null&&!F.isPB&&F.t>F.pb)p1.push('Your PB is '+fmt(F.pb)+', so the gap is '+sec(F.t-F.pb)+' s.')}
    if(F.ao5!=null)p1.push('Your Ao5 here is '+fmt(F.ao5)+(F.ao5Best!=null?' (best Ao5: '+fmt(F.ao5Best)+')':'')+'.')}
  else{
    p1.push('Your Ao5 is '+fmt(F.ao5)+(F.isPB?', your best Ao5 so far.':', graded against your earlier averages.'));
    if(fv.length)p1.push('Fastest '+fmt(Math.min.apply(null,fv))+', slowest '+fmt(Math.max.apply(null,fv))+', a spread of '+sec(Math.max.apply(null,fv)-Math.min.apply(null,fv))+' s.');
    p1.push(F.cv>0.14?'That spread is large. Consistency costs you more than raw speed right now.':F.cv<0.07?'Very consistent. That is hard to do and it is what wins rounds.':'The consistency was decent.')}
  read.push(p1.join(' '));
  /* diagnosis from your answers: combos first */
  var p2=[],m=R.mist,lk=R.look,fe=R.feel,ins=R.insp;
  if((fe==='rush'||fe==='nerv')&&(m==='lock'||m==='mis'))p2.push('You felt '+(fe==='rush'?'rushed':'nervous')+' and had '+(m==='lock'?'a lock-up':'a misturn')+'. That is a classic pair: tense hands turn too hard, and the mistake follows. Slow your first three moves and the rest settles.');
  else if((lk==='rare'||lk==='unsure')&&(m==='pause'||R.slowName))p2.push('Your eyes waited for your hands'+(R.slowName?' around '+R.slowName:'')+'. That is the stop between steps that hides inside most slow solves.');
  else if((ins==='none'||ins==='s')&&(m==='pause'||m==='mis'))p2.push('With almost no inspection the start was a guess, and the pause or the mistake came from there. Plan the first step before the timer starts.');
  else if(m==='no'&&R.look==='always'&&F.pct<65)p2.push('You did everything right: clean, calm look-ahead. So the gap is raw speed, and that only comes from drilling your slowest step.');
  else if(m==='no'&&(lk==='some'||lk==='rare'))p2.push('Your solve was clean, so you do not need to fix mistakes. The next jump in time is look-ahead.');
  else if(R.scr==='hard'&&F.pct<65)p2.push('You had a hard scramble, so I would not read much into this time.');
  else if(R.warm==='no'&&F.pct<65)p2.push('You started cold. Your hands were not ready yet, so I would grade this one kindly and retest after a warm-up.');
  if(R.slowName&&!/Your eyes waited/.test(p2.join(' ')))p2.push('You said '+R.slowName+' felt the slowest, so I put most of the tips there.');
  if(R.worst!=null&&fv.length)p2.push('You picked solve '+(R.worst+1)+' ('+fmt(F.w[R.worst])+') as the worst. Fixing that one solve helps your Ao5 more than speeding up the other four.');
  if(R.goal&&F.t!==Infinity&&!ao){var gs=R.goal*1000;p2.push(F.t<=gs?'You reached your goal of sub '+R.goal+'. Set the next one a little lower.':'Your goal was sub '+R.goal+' and you were '+sec(F.t-gs)+' s over it.')}
  if(p2.length)read.push(p2.join(' '));
  /* what you typed */
  var tp=[];R.typed.forEach(function(x){if(tp.length>=2)return;var tg=textTags(x.text);tp.push('You wrote "'+x.text+'". '+(tg.length?'That points at '+tg.slice(0,2).map(function(t){return TAGNAME[t]||t}).join(' and ')+', so I weighted my advice toward it.':'I counted it as context, and I would keep writing notes like that: patterns show up after a week.'))});
  if(tp.length)read.push(tp.join(' '));

  /* ---- WHAT YOU DID WELL */
  var good=[];
  if(F.isPB)good.push(['New personal best','You beat your own record. Whatever you did in that solve, repeat it.']);
  else if(!ao&&F.med&&!F.few&&F.t!==Infinity&&F.t<=F.med)good.push(['Faster than your normal','This solve beat your typical recent time, so your base speed is moving up.']);
  if(R.mist==='no')good.push(['Clean execution','No mistakes. A clean solve is the best base to speed up from.']);
  if(R.look==='always')good.push(['Look-ahead','Being one step ahead is the hardest skill to build, and you have it in this solve.']);
  if(R.feel==='calm')good.push(['Calm and focused','Calm hands are fast hands, and a calm head plans better.']);
  if(R.warm==='yes')good.push(['Warmed up','Warming up first shows. Keep doing it before every PB attempt.']);
  if(R.insp==='full'||R.insp==='l')good.push(['Good inspection','You used your inspection time well. That gives the first step a flying start.']);
  if(ao&&F.cv<0.07)good.push(['Very consistent','Five similar times is the sign of a stable method.']);
  if(R.pace==='steady')good.push(['Steady pace','Your pace held across all five solves.']);
  if(R.scr==='hard'&&F.pct>=60)good.push(['Handled a hard scramble','You did not fall apart on a tough scramble.']);
  if(R.goal&&!ao&&F.t!==Infinity&&F.t<=R.goal*1000)good.push(['Goal reached','You hit your sub '+R.goal+' goal.']);
  if(!good.length)good.push(['You showed up','You logged the solve and answered honestly. That is how improvement starts.']);
  good=good.slice(0,4);

  /* ---- WHAT HELD YOU BACK */
  var bad=[];
  if(R.mist==='lock')bad.push(WHY.lock);else if(R.mist==='mis')bad.push(WHY.mis);else if(R.mist==='alg')bad.push(WHY.alg);else if(R.mist==='pause')bad.push(WHY.pause);else if(R.mist==='fum')bad.push(WHY.fum);
  if(R.insp==='none'||R.insp==='s')bad.push(WHY.insp);
  if(R.look==='rare'||R.look==='unsure')bad.push(WHY.look);
  if(R.feel==='nerv')bad.push(WHY.nerv);else if(R.feel==='tired')bad.push(WHY.tired);else if(R.feel==='dist')bad.push(WHY.dist);else if(R.feel==='rush')bad.push(WHY.rush);
  if(R.warm==='no')bad.push(WHY.warm);
  if(R.slowName)bad.push([R.slowName+' was the slowest part','That step takes the biggest share of your time, so a small gain there is worth the most.']);
  if(ao&&F.cv>0.14)bad.push(['Uneven solves','A big spread between your best and worst solve pulls your Ao5 up. Aim for fewer bad solves, not faster good ones.']);
  bad=bad.slice(0,4);

  /* ---- #1 PRIORITY */
  var prio={h:topTag?'FIX THIS FIRST: '+(TAGNAME[topTag]||topTag).toUpperCase():'KEEP IT UP',t:tips[0]};

  /* ---- PRACTICE PLAN (about 20 minutes) */
  var plan=[],used={};
  if(R.warm==='no'||R.warm==='few')plan.push({m:5,h:DRILL.warm[0],t:DRILL.warm[1]});else plan.push({m:3,h:'QUICK WAKE-UP',t:'5 easy solves, no goals. Keep your hands loose.'});
  used.warm=1;
  var dr=R.order.filter(function(t){return DRILL[t]&&!used[t]&&t!=='warm'});
  if(dr[0]){plan.push({m:8,h:DRILL[dr[0]][0],t:DRILL[dr[0]][1]});used[dr[0]]=1}
  else plan.push({m:8,h:'SLOW PERFECT SOLVES',t:'5 solves at 70% speed with zero mistakes. Perfect habits first, speed second.'});
  if(dr[1]){plan.push({m:6,h:DRILL[dr[1]][0],t:DRILL[dr[1]][1]})}
  else plan.push({m:6,h:'F2L OR STEP DRILL',t:ao||family(F.puz)!=='333'?'Pick your slowest step and do it alone 10 times.':'Scramble, solve cross and F2L only, stop, repeat 10 times.'});
  plan.push({m:5,h:'TEST SET',t:'Do 12 solves, no restarts, and write down your Ao12. Grade it with me again and see what moved.'});

  /* ---- NEXT TARGET */
  var tgt=null;
  if(!ao&&F.t!==Infinity)tgt=F.isPB?['NEXT TARGET',fmt(Math.round(F.t*0.98)),'about 2% faster than your new PB']:['NEXT TARGET',fmt(Math.round(Math.max(F.pb||0,F.t*0.95))),'about 5% faster than this solve'];
  else if(ao&&F.ao5!==Infinity)tgt=['NEXT AO5 TARGET',fmt(Math.round(F.ao5*0.97)),'about 3% faster than this Ao5'];

  /* ---- keep the old fields for compatibility */
  var imp=[];
  plan.forEach(function(p){if(imp.length<5)imp.push(p.h+': '+p.t)});
  var pool=MORE.any.concat(MORE[family(F.puz)]||MORE.other),more=pick(pool,4,seed);more.unshift(R.pbTip);
  var summary=read.join(' ');
  return{verdict:LVERD[L][ao?1:0],read:read,good:good,bad:bad,prio:prio,plan:plan,tgt:tgt,sign:SIGN[L],summary:summary,tip:tips[0],imp:imp,more:more}}

/* ------------------------------------------------------------------ screens */
function css(){
  if(document.getElementById('gmCss'))return;
  var c='#gm{position:fixed;inset:0;z-index:30;display:none;flex-direction:column;background:#030818;color:#eef4ff;font-family:system-ui,Roboto,"Segoe UI",sans-serif;padding-top:env(safe-area-inset-top,0);overflow:hidden}#gm.on{display:flex}'
  +'#gm .gbg{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}'
  +'#gm .gbg i{position:absolute;width:70vmax;height:70vmax;border-radius:50%;filter:blur(40px);opacity:.5;animation:gmBlob 16s ease-in-out infinite alternate}'
  +'#gm .gbg i:nth-child(1){left:-30vmax;top:-30vmax;background:radial-gradient(circle,#1f4fe0,transparent 65%)}'
  +'#gm .gbg i:nth-child(2){right:-35vmax;bottom:-25vmax;background:radial-gradient(circle,#8a3cff,transparent 65%);animation-delay:-6s;opacity:.38}'
  +'#gm .gbg i:nth-child(3){left:10vmax;bottom:-40vmax;background:radial-gradient(circle,#e6a216,transparent 65%);animation-delay:-11s;opacity:.18}'
  +'#gm .gbg:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px),radial-gradient(ellipse at 50% 120%,transparent 40%,rgba(0,0,0,.55))}'
  +'@keyframes gmBlob{from{transform:translate(0,0) scale(1)}to{transform:translate(8vmax,6vmax) scale(1.15)}}'
  +'#gm .gh,#gm .gb{position:relative;z-index:1}'
  +'#gm .gh{display:flex;align-items:center;gap:.65rem;padding:.65rem .9rem;border-bottom:1px solid rgba(255,255,255,.08);background:rgba(4,10,32,.55);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}'
  +'#gm .gh .gt{flex:1;min-width:0}#gm .gh b{display:block;letter-spacing:.16em;font-size:.95rem;background:linear-gradient(90deg,#ffe08a,#ffb340);-webkit-background-clip:text;background-clip:text;color:transparent}'
  +'#gm .gh small{display:flex;align-items:center;gap:.3rem;font-size:.6rem;letter-spacing:.14em;color:#9db8ff;font-weight:700}#gm .gh small:before{content:"";width:.4rem;height:.4rem;border-radius:50%;background:#35f08a;box-shadow:0 0 .5rem #35f08a;animation:gmPulse 1.6s infinite}'
  +'@keyframes gmPulse{50%{opacity:.35}}'
  +'#gm .gh button{width:2.2rem;height:2.2rem;border-radius:50%;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#fff;font-size:1rem}'
  +'#gm .gav{position:relative;flex:none;width:2.5rem;height:2.5rem;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1.25rem;color:#07102a;background:linear-gradient(145deg,#ffe08a,#e6a216);box-shadow:0 0 1rem rgba(255,190,60,.45)}'
  +'#gm .gav:before{content:"";position:absolute;inset:-3px;border-radius:50%;background:conic-gradient(from 0deg,#ffe08a,#6fd0ff,#c9b6ff,#7dffb0,#ffe08a);z-index:-1;animation:gmSpin 6s linear infinite}'
  +'#gm .gav:after{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(145deg,#ffe08a,#e6a216);z-index:-1}'
  +'#gm .gav.big{width:4.4rem;height:4.4rem;font-size:2.4rem}#gm .gav.sm{width:1.9rem;height:1.9rem;font-size:.95rem}'
  +'@keyframes gmSpin{to{transform:rotate(360deg)}}'
  +'#gm .gb{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:.8rem .9rem 5rem;touch-action:pan-y}'
  +'#gm .gcard{position:relative;border:1px solid rgba(255,255,255,.12);border-left:3px solid var(--ac,#ffe08a);border-radius:1rem;padding:.8rem .85rem;margin:.6rem 0;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(8,14,40,.82));-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 .4rem 1.4rem rgba(0,0,0,.35);animation:gmUp .5s both}'
  +'@keyframes gmUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}'
  +'#gm .gcard h4{display:flex;align-items:center;gap:.4rem;margin:0 0 .35rem;font-size:.74rem;letter-spacing:.14em;color:var(--ac,#ffe08a)}'
  +'#gm .gcard p{margin:.3rem 0;font-size:.82rem;line-height:1.55;color:#d6e1ff}'
  +'#gm .gcard.gold{background:linear-gradient(160deg,rgba(255,200,70,.2),rgba(30,18,4,.85));border-color:rgba(255,200,70,.5);box-shadow:0 0 1.6rem rgba(255,190,60,.18),0 .4rem 1.4rem rgba(0,0,0,.35)}'
  +'#gm .hero{position:relative;border:1px solid rgba(255,255,255,.14);border-radius:1.2rem;padding:1rem;margin:.2rem 0 .6rem;background:linear-gradient(150deg,rgba(47,91,224,.35),rgba(120,50,220,.22) 60%,rgba(8,14,40,.8));overflow:hidden;box-shadow:0 .6rem 2rem rgba(0,0,0,.4)}'
  +'#gm .hero:before{content:"";position:absolute;inset:-40%;background:conic-gradient(from 0deg,transparent 0 70%,rgba(255,224,138,.25) 85%,transparent);animation:gmSpin 9s linear infinite;pointer-events:none}'
  +'#gm .hero>*{position:relative}'
  +'#gm .hero .hr{display:flex;align-items:center;gap:.85rem}#gm .hero h3{margin:0;font-size:1.05rem;letter-spacing:.14em;color:#fff}#gm .hero p{margin:.25rem 0 0;font-size:.76rem;line-height:1.45;color:#c4d3ff}'
  +'#gm .chips{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.65rem}#gm .chips span{font-size:.62rem;font-weight:800;letter-spacing:.1em;padding:.25rem .55rem;border-radius:2rem;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.14);color:#dbe6ff}'
  +'#gm .gbig{display:flex;align-items:center;gap:.8rem;width:100%;text-align:left;border:1px solid rgba(255,255,255,.14);border-radius:1.1rem;padding:.7rem;margin:.5rem 0;background:linear-gradient(135deg,rgba(255,255,255,.08),rgba(10,18,44,.8));color:#eef4ff;transition:transform .15s,border-color .15s;box-shadow:0 .3rem 1rem rgba(0,0,0,.3)}#gm .gbig:active{transform:scale(.98);border-color:#ffe08a}'
  +'#gm .gbig b{display:block;font-size:.84rem;letter-spacing:.1em}#gm .gbig small{color:#9db8ff;font-size:.68rem}#gm .gbig.off{opacity:.45}#gm .gbig .go{margin-left:auto;font-size:1.3rem;color:#ffe08a}'
  +'#gm .gl{position:relative;flex:none;width:2.9rem;height:2.9rem;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1.45rem;border:2px solid currentColor;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.18),rgba(0,0,0,.45));box-shadow:0 0 .9rem currentColor,inset 0 0 .6rem rgba(0,0,0,.5);text-shadow:0 0 .6rem currentColor}'
  +'#gm .gsec{display:flex;align-items:center;gap:.5rem;margin:1.1rem 0 .35rem;font-size:.68rem;letter-spacing:.16em;color:#9db8ff;font-weight:800}#gm .gsec:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(157,184,255,.4),transparent)}'
  +'#gm .grow{position:relative;display:flex;align-items:center;gap:.6rem;padding:.45rem .6rem;margin:.25rem 0;border-radius:.9rem;border:1px solid rgba(255,255,255,.1);background:rgba(10,18,44,.62);width:100%;color:#eef4ff;text-align:left;overflow:hidden}'
  +'#gm button.grow:active{background:rgba(255,224,138,.12)}#gm .grow .gl{width:2rem;height:2rem;font-size:1rem;border-width:1.5px}#gm .grow span{flex:1;font-size:.82rem;font-weight:700}#gm .grow small{color:#9db8ff;font-size:.65rem}'
  +'#gm .grow .mb{position:absolute;left:0;bottom:0;height:2px;opacity:.9}'
  +'#gm .gspark{margin:.3rem 0 0;border:1px solid rgba(255,255,255,.1);border-radius:.9rem;background:rgba(8,14,40,.55);padding:.4rem .5rem}#gm .gspark svg{display:block;width:100%;height:4.2rem}#gm .gspark small{display:flex;justify-content:space-between;font-size:.58rem;letter-spacing:.1em;color:#9db8ff;font-weight:700}'
  +'#gm .gprog{height:.32rem;border-radius:1rem;background:rgba(255,255,255,.1);overflow:hidden;margin:.1rem 0 .8rem}#gm .gprog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd75e,#ff9d3a,#c9b6ff);box-shadow:0 0 .7rem rgba(255,190,60,.7);transition:width .4s}'
  +'#gm .gmr{display:flex;align-items:flex-start;gap:.45rem;margin:.55rem 0;animation:gmIn .3s}#gm .gmr.u{justify-content:flex-end}'
  +'#gm .gm{max-width:86%;padding:.6rem .75rem;border-radius:1.1rem;font-size:.83rem;line-height:1.5}'
  +'#gm .gm.c{background:linear-gradient(160deg,rgba(47,91,224,.32),rgba(20,30,80,.55));border:1px solid rgba(111,160,255,.4);border-bottom-left-radius:.25rem;box-shadow:0 .2rem .8rem rgba(0,0,0,.3)}'
  +'#gm .gm.u{background:linear-gradient(180deg,#ffd75e,#e6a216);color:#07102a;font-weight:800;border-bottom-right-radius:.25rem}'
  +'#gm .gm .re{display:block;font-size:.72rem;font-style:italic;color:#9ec1ff;margin-bottom:.3rem}'
  +'#gm .gm .qn{display:inline-block;font-size:.6rem;font-weight:900;letter-spacing:.12em;color:#07102a;background:#ffe08a;border-radius:2rem;padding:.08rem .45rem;margin-right:.35rem;vertical-align:middle}'
  +'@keyframes gmIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'
  +'#gm .gopts{display:flex;flex-wrap:wrap;gap:.4rem;margin:.5rem 0 .3rem}#gm .gopts button,#gm .gbtn{padding:.5rem .8rem;border-radius:2rem;border:1px solid rgba(255,224,138,.5);background:rgba(10,18,44,.8);color:#eef4ff;font-size:.78rem;font-weight:700;transition:transform .12s,background .12s}#gm .gopts button:active,#gm .gbtn:active{background:rgba(255,224,138,.28);transform:scale(.96)}'
  +'#gm .gbtn.fill{background:linear-gradient(180deg,#ffd75e,#e6a216);color:#07102a;border-color:#f5c542;font-weight:900;box-shadow:0 0 1rem rgba(255,190,60,.35)}'
  +'#gm .gtype{display:flex;gap:.4rem;margin:.3rem 0}#gm .gtype input{flex:1;min-width:0;background:rgba(6,15,40,.85);border:1px solid rgba(111,160,255,.5);border-radius:2rem;color:#eef4ff;padding:.55rem .85rem;font:inherit;font-size:.82rem;-webkit-user-select:text;user-select:text}'
  +'#gm .gdots span{display:inline-block;width:.4rem;height:.4rem;border-radius:50%;background:#9db8ff;margin:0 .1rem;animation:gmD 1s infinite}#gm .gdots span:nth-child(2){animation-delay:.15s}#gm .gdots span:nth-child(3){animation-delay:.3s}@keyframes gmD{0%,80%,100%{opacity:.25;transform:none}40%{opacity:1;transform:translateY(-3px)}}'
  /* results */
  +'#gm .gres{position:relative;text-align:center;padding:.6rem .4rem .4rem;margin:.2rem 0 .4rem;border-radius:1.3rem;border:1px solid rgba(255,255,255,.12);background:radial-gradient(ellipse at 50% 0,rgba(var(--lc),.28),rgba(8,14,40,.85) 70%);overflow:hidden;box-shadow:0 .6rem 2rem rgba(0,0,0,.45),0 0 2.4rem rgba(var(--lc),.15)}'
  +'#gm .gres .vd{font-size:.72rem;letter-spacing:.3em;font-weight:900;color:rgb(var(--lc));text-shadow:0 0 .9rem rgba(var(--lc),.8);margin-bottom:.2rem}'
  +'#gm .ring{position:relative;width:11rem;height:11rem;margin:.3rem auto}#gm .ring svg{width:100%;height:100%;transform:rotate(-90deg);overflow:visible}'
  +'#gm .ring .tr{fill:none;stroke:rgba(255,255,255,.09);stroke-width:9}#gm .ring .fg{fill:none;stroke:rgb(var(--lc));stroke-width:9;stroke-linecap:round;stroke-dasharray:326.7;stroke-dashoffset:326.7;filter:drop-shadow(0 0 6px rgb(var(--lc)));transition:stroke-dashoffset 1.3s cubic-bezier(.2,.8,.2,1)}'
  +'#gm .ring .mid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}'
  +'#gm .ring .num{font-size:2.7rem;font-weight:900;line-height:1;color:#fff;text-shadow:0 0 1rem rgba(var(--lc),.7)}#gm .ring .num small{font-size:1rem;color:#9db8ff;font-weight:700}'
  +'#gm .ring .pc{font-size:.72rem;letter-spacing:.14em;color:#9db8ff;font-weight:800;margin-top:.15rem}'
  +'#gm .gres .gl.xl{position:absolute;right:.7rem;top:.7rem;width:3.6rem;height:3.6rem;font-size:1.9rem;color:rgb(var(--lc));animation:gmPop .7s .5s both cubic-bezier(.3,1.6,.5,1)}'
  +'@keyframes gmPop{from{transform:scale(0) rotate(-40deg);opacity:0}to{transform:none;opacity:1}}'
  +'#gm .gres .lt{font-size:.9rem;font-weight:800;color:#fff}#gm .gres .pbtag{display:inline-block;margin-left:.4rem;font-size:.6rem;letter-spacing:.14em;font-weight:900;color:#07102a;background:linear-gradient(90deg,#ffe08a,#ffb340);border-radius:2rem;padding:.12rem .5rem;animation:gmPulse 1.2s infinite}'
  +'#gm .meters{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.7rem .4rem .3rem;text-align:left}#gm .meters small{display:flex;justify-content:space-between;font-size:.58rem;letter-spacing:.12em;color:#9db8ff;font-weight:800;margin-bottom:.2rem}#gm .meters small b{color:#fff}'
  +'#gm .mt{height:.5rem;border-radius:1rem;background:rgba(255,255,255,.1);overflow:hidden}#gm .mt i{display:block;height:100%;width:0;border-radius:1rem;transition:width 1.2s .3s cubic-bezier(.2,.8,.2,1)}'
  +'#gm .gst{display:grid;grid-template-columns:repeat(2,1fr);gap:.45rem;margin:.6rem 0}#gm .gst div{position:relative;border:1px solid rgba(255,255,255,.12);border-radius:.9rem;padding:.5rem .6rem .5rem 2.2rem;background:linear-gradient(135deg,rgba(255,255,255,.07),rgba(10,18,44,.7));animation:gmUp .5s both}#gm .gst div:before{content:attr(data-i);position:absolute;left:.55rem;top:50%;transform:translateY(-50%);font-size:1.05rem}'
  +'#gm .gst small{display:block;font-size:.56rem;letter-spacing:.14em;color:#9db8ff;font-weight:700}#gm .gst b{font-size:1.02rem}'
  +'#gm .li{display:flex;gap:.55rem;margin:.5rem 0}#gm .li .ic{flex:none;width:1.5rem;height:1.5rem;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.8rem;font-weight:900;color:#07102a;background:var(--ac)}'
  +'#gm .li b{display:block;font-size:.8rem;color:#fff;letter-spacing:.03em}#gm .li span{display:block;font-size:.76rem;line-height:1.45;color:#c4d3ff}'
  +'#gm .step{position:relative;display:flex;gap:.65rem;padding-bottom:.7rem}#gm .step:not(:last-child):before{content:"";position:absolute;left:.95rem;top:2rem;bottom:0;width:2px;background:linear-gradient(180deg,rgba(111,208,255,.6),rgba(111,208,255,.05))}'
  +'#gm .step .mn{flex:none;width:2rem;height:2rem;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(111,208,255,.15);border:1.5px solid #6fd0ff;color:#6fd0ff;font-weight:900;font-size:.8rem;line-height:1}#gm .step .mn small{font-size:.42rem;letter-spacing:.08em;margin-top:1px}'
  +'#gm .step b{display:block;font-size:.76rem;letter-spacing:.1em;color:#fff}#gm .step span{display:block;font-size:.76rem;line-height:1.45;color:#c4d3ff;margin-top:.1rem}'
  +'#gm .tgt{display:flex;align-items:center;gap:.8rem}#gm .tgt .tv{font-size:1.9rem;font-weight:900;color:#7dffb0;text-shadow:0 0 1rem rgba(125,255,176,.5);line-height:1}#gm .tgt small{display:block;color:#9db8ff;font-size:.68rem;margin-top:.2rem}'
  +'#gm .sign{display:flex;gap:.6rem;align-items:center;margin:.7rem 0;padding:.7rem;border-radius:1rem;background:rgba(255,255,255,.05);border:1px dashed rgba(255,255,255,.2)}#gm .sign p{margin:0;font-size:.78rem;font-style:italic;color:#e6eeff;line-height:1.45}#gm .sign small{display:block;font-style:normal;font-size:.6rem;letter-spacing:.14em;color:#ffe08a;font-weight:800;margin-top:.2rem}'
  +'#gm ul{margin:.3rem 0;padding-left:1.1rem;font-size:.78rem;line-height:1.5;color:#dbe6ff}#gm li{margin:.25rem 0}'
  +'#gm canvas.cf{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}'
  +'@media (prefers-reduced-motion:reduce){#gm *,#gm *:before,#gm *:after{animation:none!important;transition:none!important}}';
  var e=document.createElement('style');e.id='gmCss';e.textContent=c;document.head.appendChild(e)}

function build(){
  if(ROOT)return;css();
  ROOT=el('div');ROOT.id='gm';
  var bg=el('div','gbg');bg.appendChild(el('i'));bg.appendChild(el('i'));bg.appendChild(el('i'));ROOT.appendChild(bg);
  var hd=el('div','gh');hd.appendChild(el('div','gav sm','N'));
  var gt=el('div','gt');TITLE=el('b',null,'GRADE ME');gt.appendChild(TITLE);gt.appendChild(el('small',null,COACH+' \u00B7 ONLINE'));hd.appendChild(gt);
  var x=el('button',null,'\u2715');x.setAttribute('aria-label','Close');x.onclick=function(){close()};hd.appendChild(x);
  BODY=el('div','gb');ROOT.appendChild(hd);ROOT.appendChild(BODY);document.body.appendChild(ROOT)}
function clear(){stopCf();BODY.innerHTML='';BODY.scrollTop=0}
function lchip(L,cls){var c=el('div','gl'+(cls?' '+cls:''),L);c.style.color=LCOL[L];return c}
function rgb(hex){var n=parseInt(hex.slice(1),16);return(n>>16&255)+','+(n>>8&255)+','+(n&255)}
function reveal(node,i){node.style.animationDelay=(i*0.09)+'s';return node}

function open(){
  build();var s=sess();
  if(!s||!s.solves||!s.solves.length){T.toast('Do a solve first, then tap GRADE ME');return}
  ROOT.classList.add('on');loadBank();home()}
function close(){stopCf();if(ROOT)ROOT.classList.remove('on');GM.step='closed'}
function isOpen(){return!!ROOT&&ROOT.classList.contains('on')}
function back(){if(GM.step==='home'||GM.step==='closed'){close();return}home()}

/* a small chart of your latest solves */
function spark(list){
  var n=list.length,from=Math.max(0,n-24),vals=[],i;
  for(i=from;i<n;i++){var t=eff(list[i]);vals.push(t===Infinity?null:t)}
  var f=fin(vals);if(f.length<2)return null;
  var mn=Math.min.apply(null,f),mx=Math.min(Math.max.apply(null,f),median(f)*1.8),W=300,H=64,P=6;
  if(mx-mn<1)mx=mn+1;
  var pts=[],NS='http://www.w3.org/2000/svg';
  vals.forEach(function(v,k){if(v==null)return;var x=P+(W-2*P)*(vals.length>1?k/(vals.length-1):0),y=P+(H-2*P)*(clamp(v,mn,mx)-mn)/(mx-mn);pts.push([x,y,v,k])});
  var svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('preserveAspectRatio','none');
  var defs='<defs><linearGradient id="gmSg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fd0ff" stop-opacity=".55"/><stop offset="1" stop-color="#6fd0ff" stop-opacity="0"/></linearGradient></defs>';
  var line=pts.map(function(p,k){return(k?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}).join(' ');
  var area=line+' L'+pts[pts.length-1][0].toFixed(1)+' '+H+' L'+pts[0][0].toFixed(1)+' '+H+' Z';
  var best=pts.reduce(function(a,b){return b[2]<a[2]?b:a}),last=pts[pts.length-1];
  svg.innerHTML=defs+'<path d="'+area+'" fill="url(#gmSg)"/><path d="'+line+'" fill="none" stroke="#6fd0ff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>'
   +'<circle cx="'+best[0].toFixed(1)+'" cy="'+best[1].toFixed(1)+'" r="3.4" fill="#ffe08a"/><circle cx="'+last[0].toFixed(1)+'" cy="'+last[1].toFixed(1)+'" r="3.4" fill="#7dffb0"/>';
  var w=el('div','gspark');w.appendChild(svg);var cap=el('small');cap.appendChild(el('span',null,'\u25CF BEST '+fmt(mn)));cap.appendChild(el('span',null,'LAST '+vals.length+' SOLVES'));cap.appendChild(el('span',null,'\u25CF NOW '+fmt(last[2])));w.appendChild(cap);return w}

function home(){
  GM.step='home';clear();TITLE.textContent='GRADE ME';
  var s=sess(),list=s.solves,n=list.length,pz=T.puzName?T.puzName(s.puzzle):s.puzzle;
  var hero=el('div','hero'),hr=el('div','hr');hr.appendChild(el('div','gav big','N'));
  var ht=el('div');ht.appendChild(el('h3',null,COACH));ht.appendChild(el('p',null,'Pick a solve or an Ao5. I grade it against your own PB and averages, ask a few questions, then give you my verdict, a practice plan and a rating out of 10.'));hr.appendChild(ht);hero.appendChild(hr);
  var ch=el('div','chips');ch.appendChild(el('span',null,'\uD83E\uDDE9 '+pz));ch.appendChild(el('span',null,'\u23F1 '+n+(n===1?' SOLVE':' SOLVES')));ch.appendChild(el('span',null,'\uD83D\uDD12 OFFLINE'));if(BANK)ch.appendChild(el('span',null,'\uD83E\uDDE0 '+BANK.nq+' Q \u00B7 '+BANK.na+' A'));hero.appendChild(ch);BODY.appendChild(hero);
  var sp=spark(list);if(sp)BODY.appendChild(sp);
  var last=factsSolve(list,n-1),b1=el('button','gbig');b1.appendChild(lchip(last.letter));
  var t1=el('div');t1.appendChild(el('b',null,'GRADE MY LAST SOLVE'));t1.appendChild(el('small',null,'Time '+fmt(last.t)+' \u00B7 PB '+fmt(last.pb)+' \u00B7 Ao5 '+(last.ao5==null?'--':fmt(last.ao5))));b1.appendChild(t1);b1.appendChild(el('span','go','\u203A'));
  b1.onclick=function(){start(last)};BODY.appendChild(b1);
  var b2=el('button','gbig'+(n<5?' off':''));
  if(n>=5){var la=factsAo5(list,n-1);b2.appendChild(lchip(la.letter));var t2=el('div');t2.appendChild(el('b',null,'GRADE MY LAST AO5'));t2.appendChild(el('small',null,'Ao5 '+fmt(la.ao5)+' \u00B7 best Ao5 '+fmt(la.ao5Best)));b2.appendChild(t2);b2.appendChild(el('span','go','\u203A'));b2.onclick=function(){start(la)}}
  else{var gl=el('div','gl','?');gl.style.color='#9db8ff';b2.appendChild(gl);var t3=el('div');t3.appendChild(el('b',null,'GRADE MY LAST AO5'));t3.appendChild(el('small',null,'Needs 5 solves ('+n+' so far)'));b2.appendChild(t3);b2.onclick=function(){T.toast('You need 5 solves for an Ao5')}}
  BODY.appendChild(b2);
  BODY.appendChild(el('div','gsec','EVERY SOLVE, GRADED (TAP ONE)'));
  for(var i=n-1,c=0;i>=0&&c<15;i--,c++){(function(i){var F=factsSolve(list,i),r=el('button','grow');r.appendChild(lchip(F.letter));
    var sp2=el('span',null,'#'+(i+1)+'  '+fmt(F.t));var sm=el('small',null,F.isPB?'\u2B50 NEW PB':F.ao5!=null?'Ao5 '+fmt(F.ao5):'');r.appendChild(sp2);r.appendChild(sm);
    var mb=el('i','mb');mb.style.width=F.pct+'%';mb.style.background=LCOL[F.letter];r.appendChild(mb);
    r.onclick=function(){start(F)};BODY.appendChild(r)})(i)}
  var H=store('tca_grades')||[];
  if(H.length){BODY.appendChild(el('div','gsec','YOUR RECENT RATINGS'));
    var avg=H.reduce(function(a,b){return a+b.rating},0)/H.length;var ap=el('p',null,'Average rating: '+avg.toFixed(1)+'/10 over '+H.length+' graded '+(H.length===1?'attempt':'attempts'));ap.style.cssText='margin:.2rem 0 .4rem;font-size:.8rem;color:#c4d3ff';BODY.appendChild(ap);
    H.slice(-5).reverse().forEach(function(h){var r=el('div','grow');r.appendChild(lchip(h.grade));r.appendChild(el('span',null,(h.kind==='ao5'?'Ao5 ':'Solve ')+h.t+' \u00B7 '+h.rating.toFixed(1)+'/10 ('+h.pct+'%)'));r.appendChild(el('small',null,new Date(h.ts).toLocaleDateString()));BODY.appendChild(r)})}}

/* the interview */
function start(F){
  var s=sess();F.puz=s.puzzle;GM.F=F;GM.A={};GM.Q=BANK?bankQuestions(F):questions(F);GM.qi=0;GM.step='ask';GM.answered=-1;clear();TITLE.textContent=F.kind==='ao5'?'GRADING YOUR AO5':'GRADING YOUR SOLVE';
  var pr=el('div','gprog');pr.appendChild(el('i'));BODY.appendChild(pr);GM.pr=pr.firstChild;
  var th=el('div');GM.th=th;BODY.appendChild(th);
  say('c','Hi, I am '+COACH+'. '+(F.kind==='ao5'?'Your Ao5 is '+fmt(F.ao5):'Your time is '+fmt(F.t))+'. First look: grade '+F.letter+' ('+LTXT[F.letter]+'), '+F.pct+'%. '+(F.kind==='solve'?'PB '+fmt(F.pb)+(F.ao5!=null?', Ao5 '+fmt(F.ao5):''):'Best Ao5 '+fmt(F.ao5Best))+'. Let me ask you a few quick questions so my advice fits YOUR solve.');
  setTimeout(function(){ask('')},700)}
function say(who,text,reaction){
  var row=el('div','gmr '+who);
  if(who==='c')row.appendChild(el('div','gav sm','N'));
  var m=el('div','gm '+who);
  if(reaction){m.appendChild(el('span','re',reaction))}
  if(text!=null)m.appendChild(document.createTextNode(text));
  row.appendChild(m);GM.th.appendChild(row);
  setTimeout(function(){row.scrollIntoView&&row.scrollIntoView({block:'end',behavior:'smooth'})},30);return m}
function ask(reaction){
  if(GM.step!=='ask')return;
  var q=GM.Q[GM.qi];if(!q){return think()}
  GM.pr.style.width=Math.round(GM.qi/GM.Q.length*100)+'%';
  /* typing dots first, then the question */
  var m=say('c',null),dots=el('div','gdots');dots.innerHTML='<span></span><span></span><span></span>';m.appendChild(dots);
  var myQ=GM.qi;
  setTimeout(function(){
    if(GM.step!=='ask'||GM.qi!==myQ)return;
    m.innerHTML='';
    if(reaction)m.appendChild(el('span','re',reaction));
    m.appendChild(el('span','qn',(GM.qi+1)+'/'+GM.Q.length));m.appendChild(document.createTextNode(q.text));
    var box=el('div');m.appendChild(box);
    function answer(v,label,textVal,sev){
      if(GM.answered===GM.qi)return;GM.answered=GM.qi;
      GM.A[q.id]={v:v,text:textVal||'',label:label,s:sev||2};box.remove();say('u',label);GM.qi++;
      var rx=react(q,v,label,textVal);setTimeout(function(){ask(rx)},350)}
    var opts=el('div','gopts');
    q.opts.forEach(function(o){var b=el('button',null,o[1]);b.onclick=function(){
      if(q.id==='goal'&&o[0]==='sub'){inp.focus();inp.placeholder='Type the time, like 20';return}
      answer(o[0],o[1],o[1],o[2])};opts.appendChild(b)});
    box.appendChild(opts);
    var ty=el('div','gtype'),inp=document.createElement('input');inp.type='text';inp.placeholder=q.ph;inp.maxLength=140;inp.setAttribute('autocomplete','off');inp.setAttribute('enterkeyhint','send');
    var ok=el('button','gbtn fill','SEND');ty.appendChild(inp);ty.appendChild(ok);box.appendChild(ty);
    var go=function(){var tx=inp.value.trim();if(!tx){T.toast('Type something or tap an answer');return}answer(q.id==='goal'?'sub':'typed',tx,tx)};
    ok.onclick=go;inp.onkeydown=function(e){if(e.key==='Enter')go()};
    var sk=el('button','gbtn','SKIP');sk.style.marginTop='.2rem';sk.onclick=function(){answer('skip','Skip','')};box.appendChild(sk);
    try{m.parentNode.scrollIntoView({block:'end',behavior:'smooth'})}catch(e){}
  },reaction?650:450)}
function think(){
  GM.step='think';GM.pr.style.width='100%';var m=say('c','Putting it all together');var d=el('span','gdots');d.innerHTML=' <span></span><span></span><span></span>';m.appendChild(d);
  setTimeout(function(){if(GM.step==='think')results()},1500)}

/* confetti for S / A grades and new PBs */
function stopCf(){if(CF){cancelAnimationFrame(CF.raf);if(CF.cv.parentNode)CF.cv.parentNode.removeChild(CF.cv);CF=null}}
function confetti(){
  if(calm()||!ROOT)return;stopCf();
  var cv=document.createElement('canvas');cv.className='cf';ROOT.appendChild(cv);var w=cv.width=ROOT.clientWidth,h=cv.height=ROOT.clientHeight,cx=cv.getContext('2d');if(!cx){cv.remove();return}
  var cols=['#ffe08a','#7dffb0','#6fd0ff','#c9b6ff','#ff6b86','#ffb35c'],P=[],i;
  for(i=0;i<70;i++)P.push({x:w*Math.random(),y:-20-Math.random()*h*.5,vx:(Math.random()-.5)*2.4,vy:2+Math.random()*3.2,r:3+Math.random()*4,a:Math.random()*6,va:(Math.random()-.5)*.3,c:cols[i%cols.length]});
  var t0=Date.now();CF={cv:cv,raf:0};
  (function tick(){
    var age=Date.now()-t0;cx.clearRect(0,0,w,h);
    P.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.a+=p.va;cx.save();cx.globalAlpha=clamp(1-(age-2200)/900,0,1);cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;cx.fillRect(-p.r,-p.r/2,p.r*2,p.r);cx.restore()});
    if(age<3200&&CF)CF.raf=requestAnimationFrame(tick);else stopCf()})()}

function results(){
  GM.step='result';var F=GM.F,A=GM.A,R=analyze(F,A),C=compose(F,R,A),L=letter(R.final);
  var hist=store('tca_grades')||[];hist.push({ts:Date.now(),kind:F.kind,t:F.kind==='ao5'?fmt(F.ao5):fmt(F.t),grade:L,rating:R.rating,pct:R.final});store('tca_grades',hist.slice(-30));
  clear();TITLE.textContent='YOUR GRADE';
  var k=0;
  /* the big result */
  var res=el('div','gres');res.style.setProperty('--lc',rgb(LCOL[L]));
  res.appendChild(lchip(L,'xl'));
  res.appendChild(el('div','vd',C.verdict));
  var ring=el('div','ring'),NS='http://www.w3.org/2000/svg',sv=document.createElementNS(NS,'svg');sv.setAttribute('viewBox','0 0 120 120');
  sv.innerHTML='<circle class="tr" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52"/>';ring.appendChild(sv);
  var mid=el('div','mid'),num=el('div','num','0.0');num.appendChild(el('small','','/10'));mid.appendChild(num);mid.appendChild(el('div','pc','0%'));ring.appendChild(mid);res.appendChild(ring);
  var lt=el('div','lt',LTXT[L]);if(F.isPB)lt.appendChild(el('span','pbtag','NEW PB'));res.appendChild(lt);
  var mt=el('div','meters');
  function meter(nm,v,col){var d=el('div'),s=el('small');s.appendChild(el('span',null,nm));s.appendChild(el('b',null,Math.round(v)+'%'));d.appendChild(s);var t=el('div','mt'),i=el('i');i.style.background=col;t.appendChild(i);d.appendChild(t);mt.appendChild(d);return i}
  var m1=meter('SPEED VS YOU',F.pct,'linear-gradient(90deg,#6fd0ff,#c9b6ff)'),m2=meter('CLEAN SOLVE',R.att,'linear-gradient(90deg,#7dffb0,#ffe08a)');
  res.appendChild(mt);BODY.appendChild(res);
  requestAnimationFrame(function(){requestAnimationFrame(function(){
    var fg=ring.querySelector('.fg');if(fg)fg.style.strokeDashoffset=String(326.7*(1-R.final/100));
    m1.style.width=clamp(F.pct,0,100)+'%';m2.style.width=clamp(R.att,0,100)+'%'})});
  /* count up the number */
  (function(){var t0=Date.now(),D=calm()?1:1100;(function step(){var p=clamp((Date.now()-t0)/D,0,1),e=1-Math.pow(1-p,3);
    num.firstChild.nodeValue=(R.rating*e).toFixed(1);mid.lastChild.textContent=Math.round(R.final*e)+'%';if(p<1&&isOpen()&&GM.step==='result')requestAnimationFrame(step)})()})();
  if(L==='S'||L==='A'||F.isPB)setTimeout(confetti,500);
  /* stats */
  var st=el('div','gst');function pill(ic,kk,v){var d=el('div');d.setAttribute('data-i',ic);d.appendChild(el('small',null,kk));d.appendChild(el('b',null,v));reveal(d,k++);st.appendChild(d)}
  if(F.kind==='solve'){pill('\u23F1','TIME',fmt(F.t));pill('\uD83C\uDFC6','PB',fmt(F.pb));pill('\uD83D\uDCC9','AO5 OF IT',F.ao5==null?'--':fmt(F.ao5));pill('\uD83D\uDD25','BEST AO5',F.ao5Best==null?'--':fmt(F.ao5Best))}
  else{pill('\u23F1','AO5',fmt(F.ao5));pill('\uD83D\uDD25','BEST AO5',fmt(F.ao5Best));pill('\uD83C\uDFC6','PB SINGLE',fmt(F.pb));pill('\u2194','SPREAD',F.sd?sec(F.sd)+' s':'--')}
  BODY.appendChild(st);
  function card(title,ic,col,node,cls){var c=el('div','gcard'+(cls?' '+cls:''));c.style.setProperty('--ac',col);var h=el('h4');h.appendChild(document.createTextNode(ic+'  '+title));c.appendChild(h);c.appendChild(node);reveal(c,k++);BODY.appendChild(c);return c}
  /* the coach's read */
  var rd=el('div');C.read.forEach(function(x){rd.appendChild(el('p',null,x))});
  card(COACH+"'S READ",'\uD83C\uDFAF','#ffe08a',rd);
  var XC=crossCheck(F,R,A);
  if(XC.notes.length){var xd=el('div');XC.notes.forEach(function(x){var li=el('div','li');li.style.setProperty('--ac','#6fd0ff');li.appendChild(el('div','ic','\u2194'));var t=el('div');t.appendChild(el('b',null,x[0]));t.appendChild(el('span',null,x[1]));li.appendChild(t);xd.appendChild(li)});card('EXPERT CROSS-CHECK','\uD83D\uDD0E','#6fd0ff',xd)}
  /* good / bad */
  function items(arr,ic,col){var d=el('div');arr.forEach(function(x){var li=el('div','li');li.style.setProperty('--ac',col);li.appendChild(el('div','ic',ic));var t=el('div');t.appendChild(el('b',null,x[0]));t.appendChild(el('span',null,x[1]));li.appendChild(t);d.appendChild(li)});return d}
  card('WHAT YOU DID WELL','\uD83D\uDCAA','#7dffb0',items(C.good,'\u2713','#7dffb0'));
  if(C.bad.length)card('WHAT HELD YOU BACK','\u26A0\uFE0F','#ffb35c',items(C.bad,'!','#ffb35c'));
  /* priority */
  var pr=el('div');pr.appendChild(el('p',null,C.prio.t));
  var pc=card(C.prio.h,'\uD83E\uDD47','#ffd75e',pr,'gold');
  /* practice plan */
  var pl=el('div'),tot=0;C.plan.forEach(function(p){tot+=p.m;var s=el('div','step'),mn=el('div','mn',String(p.m));mn.appendChild(el('small',null,'MIN'));s.appendChild(mn);var t=el('div');t.appendChild(el('b',null,p.h));t.appendChild(el('span',null,p.t));s.appendChild(t);pl.appendChild(s)});
  card('YOUR PRACTICE PLAN \u00B7 '+tot+' MIN','\uD83D\uDCCB','#6fd0ff',pl);
  /* target */
  if(C.tgt){var tg=el('div','tgt');tg.appendChild(el('div','tv',C.tgt[1]));var tt=el('div');tt.appendChild(el('b',null,F.kind==='ao5'?'Beat this next set':'Beat this next solve'));tt.appendChild(el('small',null,C.tgt[2]));tg.appendChild(tt);card(C.tgt[0],'\uD83C\uDFAF','#7dffb0',tg)}
  /* more tips */
  var ul2=el('ul');C.more.forEach(function(x){ul2.appendChild(el('li',null,x))});card('MORE TIPS','\uD83D\uDCA1','#c9b6ff',ul2);
  /* sign-off */
  var sg=el('div','sign');sg.appendChild(el('div','gav sm','N'));var sd=el('div');sd.appendChild(el('p',null,'"'+C.sign+'"'));sd.appendChild(el('small',null,'\u2014 '+COACH));sg.appendChild(sd);BODY.appendChild(sg);
  var cn=el('p',null,'Rating = 75% how fast you were against your own history + 25% how clean your solve was (your answers). Grade confidence: '+XC.conf+'% ('+XC.confText+'). The more questions you answer, and the more your answers match your times, the surer the coach is.');cn.style.cssText='font-size:.66rem;color:#9db8ff;margin:.4rem 0';BODY.appendChild(cn);
  var row=el('div','gopts'),a=el('button','gbtn fill','GRADE ANOTHER'),b=el('button','gbtn','DONE');a.onclick=home;b.onclick=close;row.appendChild(a);row.appendChild(b);BODY.appendChild(row)}

/* keep SPACE from starting the timer behind this screen */
document.addEventListener('keydown',function(e){if(!isOpen())return;var t=e.target,tag=t&&t.tagName;if(tag==='INPUT'||tag==='TEXTAREA')return;if(e.code==='Space'||e.key===' '){e.preventDefault();e.stopImmediatePropagation()}if(e.key==='Escape'){e.stopImmediatePropagation();back()}},true);
document.addEventListener('keyup',function(e){if(isOpen()&&(e.code==='Space'||e.key===' '))e.stopImmediatePropagation()},true);

window.TCA_GRADE={open:open,close:close,back:back,isOpen:isOpen,logic:{score:score,letter:letter,factsSolve:factsSolve,factsAo5:factsAo5,questions:questions,analyze:analyze,compose:compose}};
var oldBack=window.tcaBack;
window.tcaBack=function(){if(isOpen()){back();return'y'}return oldBack?oldBack():'n'};
var btn=document.getElementById('mGrade');if(btn)btn.onclick=function(){var cm=T.isCam&&T.isCam();open()};
})();
