/* TCA TIMER - CUBE SOLVER (v2.18). Fully offline, no libraries, nothing is sent online.
   Tap the colours of your own puzzle (3x3 or 2x2), the app checks them and then solves the puzzle SLOWLY, one move at a time,
   so you can follow it with your hands. It reuses the offline engine of AI BATTLE (battle.js). */
(function(){
'use strict';
var NAMES6=['WHITE','RED','GREEN','YELLOW','ORANGE','BLUE'];
var HEX=['#f6f6f1','#d8222d','#12b455','#ffd10a','#ff7a10','#1b5fe0'];
var FACE_L='URFDLB';
var FN={U:'TOP',D:'BOTTOM',L:'LEFT',R:'RIGHT',F:'FRONT',B:'BACK'};
var E=null;
function eng(){if(!E&&window.TCA_BATTLE)E=window.TCA_BATTLE.engine;return E}

/* ====================================================================== 2x2 SOLVER (runs inside the worker too, so it must stay self contained)
   The 2x2 is the 8 corners of the engine cube. The back-bottom-left corner never moves (U, R, F turns only), so 7 corners are free:
   5040 arrangements x 729 twists = 3,674,160 states. One breadth first search from the solved state gives the exact distance of every
   state, then we walk down the table: the answer is a shortest solution (at most 11 turns). */
function SOLVE2(E,cube){
  var PC=E.PIECES,SN=E.SN,i,j,m,C=[],pieceOfRef=[];
  PC.forEach(function(p){if(p.t==='c')C.push(p);p.refs.forEach(function(r){pieceOfRef[r]=p})});
  var fx=-1;for(i=0;i<8;i++)if(C[i].pos.join()==='-1,-1,-1')fx=i;
  var ord=C.map(function(p){var u=0,k;for(k=0;k<3;k++){var f=Math.floor(p.refs[k]/9);if(f===0||f===3)u=k}
    var a=(u+1)%3,b=(u+2)%3,n0=SN[p.refs[u]],n1=SN[p.refs[a]],n2=SN[p.refs[b]];
    var cr=[n1[1]*n2[2]-n1[2]*n2[1],n1[2]*n2[0]-n1[0]*n2[2],n1[0]*n2[1]-n1[1]*n2[0]];
    return (n0[0]*cr[0]+n0[1]*cr[1]+n0[2]*cr[2])>0?[u,a,b]:[u,b,a]});
  function cs(cu){var cp=[],co=[];
    for(i=0;i<8;i++){var p=C[i];cp.push(C.indexOf(pieceOfRef[cu.cur[p.refs[0]]]));
      var k=0;for(j=0;j<3;j++){var f=Math.floor(cu.cur[p.refs[j]]/9);if(f===0||f===3)k=j}
      co.push(ord[i].indexOf(k))}
    return{cp:cp,co:co}}
  var MV=['U',"U'",'U2','R',"R'",'R2','F',"F'",'F2'],src=[],dco=[];
  for(m=0;m<9;m++){var s=cs(new E.Cube().move(MV[m]));src.push(s.cp);dco.push(s.co)}
  var T=SOLVE2.T;
  if(!T){
    T={};var perms=[],pm=Object.create(null),idp=[0,1,2,3,4,5,6,7],qi,np,k;
    perms.push(idp);pm[idp.join('')]=0;
    for(qi=0;qi<perms.length;qi++){var p=perms[qi];for(m=0;m<9;m++){np=[];for(i=0;i<8;i++)np.push(p[src[m][i]]);k=np.join('');if(!(k in pm)){pm[k]=perms.length;perms.push(np)}}}
    var NP=perms.length,MPt=[];
    for(m=0;m<9;m++){var a=new Int16Array(NP);for(qi=0;qi<NP;qi++){np=[];for(i=0;i<8;i++)np.push(perms[qi][src[m][i]]);a[qi]=pm[np.join('')]}MPt.push(a)}
    var FP=[];for(i=0;i<8;i++)if(i!==fx)FP.push(i);
    function oriIdx(o){var v=0,q=1;for(var z=0;z<6;z++){v+=o[FP[z]]*q;q*=3}return v}
    function oriDec(v){var o=[0,0,0,0,0,0,0,0],sum=0;for(var z=0;z<6;z++){o[FP[z]]=v%3;sum+=v%3;v=(v-v%3)/3}o[FP[6]]=(3-sum%3)%3;return o}
    var MOt=[];
    for(m=0;m<9;m++){var b=new Int16Array(729);for(var oi=0;oi<729;oi++){var o=oriDec(oi),no=[];for(i=0;i<8;i++)no.push((o[src[m][i]]+dco[m][i])%3);b[oi]=oriIdx(no)}MOt.push(b)}
    var dist=new Uint8Array(NP*729).fill(255),q=new Int32Array(NP*729),h=0,t=1;dist[0]=0;q[0]=0;
    while(h<t){var s0=q[h++],pi=(s0/729)|0,oj=s0-pi*729,d=dist[s0]+1;
      for(m=0;m<9;m++){var s1=MPt[m][pi]*729+MOt[m][oj];if(dist[s1]===255){dist[s1]=d;q[t++]=s1}}}
    T={pm:pm,MPt:MPt,MOt:MOt,dist:dist,oriIdx:oriIdx};SOLVE2.T=T}
  var st=cs(cube),pi0=T.pm[st.cp.join('')];
  if(pi0===undefined||st.co[fx]!==0)return null;
  var sum=0;for(i=0;i<8;i++)sum+=st.co[i];if(sum%3!==0)return null;
  var pi=pi0,oi=T.oriIdx(st.co),d0=T.dist[pi*729+oi],out=[];
  if(d0===255)return null;
  while(d0>0){var moved=false;
    for(m=0;m<9;m++){var p2=T.MPt[m][pi],o2=T.MOt[m][oi];if(T.dist[p2*729+o2]===d0-1){out.push({m:MV[m],ph:'SOLUTION'});pi=p2;oi=o2;d0--;moved=true;break}}
    if(!moved)return null}
  return out}

/* ====================================================================== colours -> engine cube (with a friendly check)
   st: 54 numbers, the colour (0-5 = face of its centre) of every sticker in the engine order (U R F D L B, 9 each, row by row).
   Returns {cube} or {err:[texts],bad:{stickerIndex:1}}. opt.two = 2x2 (edges and centres are filled in as solved, no permutation parity rule). */
function toCube(st,opt){
  opt=opt||{};var En=eng(),PC=En.PIECES,SN=En.SN,i,j,k,errs=[],bad={};
  var missing=0;for(i=0;i<54;i++)if(st[i]<0||st[i]===undefined){missing++;bad[i]=1}
  if(missing)return{err:['Colour every sticker first. '+missing+' still empty.'],bad:bad};
  var pieceOfRef=[];PC.forEach(function(p,ix){p.refs.forEach(function(r){pieceOfRef[r]=ix})});
  var per=opt.two?4:9,cnt=[0,0,0,0,0,0],wrongCnt=false;
  if(opt.two){for(i=0;i<54;i++){if(PC[pieceOfRef[i]].t==='c')cnt[st[i]]++}}else for(i=0;i<54;i++)cnt[st[i]]++;
  for(i=0;i<6;i++)if(cnt[i]!==per){errs.push(NAMES6[i]+' has '+cnt[i]+' stickers, but it must have exactly '+per+'.');wrongCnt=true}
  if(wrongCnt)return{err:errs,bad:{},cnt:cnt};
  var keyHome={};PC.forEach(function(p,ix){if(p.t==='m')return;keyHome[p.refs.map(function(r){return Math.floor(r/9)}).sort().join()]=ix});
  var cur=new Uint8Array(54),used={};
  PC.forEach(function(p,ix){
    if(p.t==='m'){cur[p.refs[0]]=p.refs[0];return}
    var cols=p.refs.map(function(r){return st[r]}),key=cols.slice().sort().join(),q=keyHome[key];
    if(q===undefined){p.refs.forEach(function(r){bad[r]=1});errs.push('A '+(p.t==='e'?'2':'3')+'-colour piece ('+cols.map(function(c){return NAMES6[c]}).join(' + ')+') cannot exist on a real cube (two touching stickers can never be the same colour or opposite colours).');return}
    (used[q]=used[q]||[]).push(ix);
    cols.forEach(function(c,n){var hr=PC[q].refs.filter(function(r){return Math.floor(r/9)===c})[0];cur[p.refs[n]]=hr})});
  Object.keys(used).forEach(function(q){if(used[q].length>1){used[q].forEach(function(ix){PC[ix].refs.forEach(function(r){bad[r]=1})});
    errs.push('The same piece ('+PC[q].refs.map(function(r){return NAMES6[Math.floor(r/9)]}).join(' + ')+') shows up '+used[q].length+' times. Every piece exists only once.')}});
  if(errs.length)return{err:dedupe(errs),bad:bad};
  /* twists, flips and permutation parity */
  var corners=[],edges=[];PC.forEach(function(p,ix){if(p.t==='c')corners.push(ix);else if(p.t==='e')edges.push(ix)});
  var ord={};corners.forEach(function(ix){var p=PC[ix],u=0;for(k=0;k<3;k++){var f=Math.floor(p.refs[k]/9);if(f===0||f===3)u=k}
    var a=(u+1)%3,b=(u+2)%3,n0=SN[p.refs[u]],n1=SN[p.refs[a]],n2=SN[p.refs[b]];
    var cr=[n1[1]*n2[2]-n1[2]*n2[1],n1[2]*n2[0]-n1[0]*n2[2],n1[0]*n2[1]-n1[1]*n2[0]];
    ord[ix]=(n0[0]*cr[0]+n0[1]*cr[1]+n0[2]*cr[2])>0?[u,a,b]:[u,b,a]});
  var tw=0,fl=0,cperm=[],eperm=[];
  corners.forEach(function(ix){var p=PC[ix],h=pieceOfRef[cur[p.refs[0]]];cperm.push(corners.indexOf(h));
    var kk=0;for(j=0;j<3;j++){var f=Math.floor(cur[p.refs[j]]/9);if(f===0||f===3)kk=j}tw+=ord[ix].indexOf(kk)});
  edges.forEach(function(ix){var p=PC[ix],h=pieceOfRef[cur[p.refs[0]]];eperm.push(edges.indexOf(h));
    /* standard edge orientation: the piece's good colour (U/D colour, else F/B colour) must sit on the position's good slot (U/D face, else F/B face) */
    var hf=PC[h].refs.map(function(r){return Math.floor(r/9)}),pg=(hf.indexOf(0)>=0||hf.indexOf(3)>=0)?[0,3]:[2,5];
    var pf=p.refs.map(function(r){return Math.floor(r/9)}),sg=(pf.indexOf(0)>=0||pf.indexOf(3)>=0)?[0,3]:[2,5],kk=0,sl=0;
    for(j=0;j<2;j++){if(pg.indexOf(Math.floor(cur[p.refs[j]]/9))>=0)kk=j;if(sg.indexOf(pf[j])>=0)sl=j}
    fl+=kk===sl?0:1});
  function parity(a){var seen=[],par=0;for(var z=0;z<a.length;z++){if(seen[z])continue;var l=0,y=z;while(!seen[y]){seen[y]=1;y=a[y];l++}par+=l-1}return par%2}
  if(tw%3!==0)errs.push('One corner is twisted. On a real cube the corners can never be turned alone, so check the corner colours you tapped.');
  if(!opt.two){
    if(fl%2!==0)errs.push('One edge is flipped. On a real cube a single edge can never be flipped alone, so check the edge colours you tapped.');
    if(parity(cperm)!==parity(eperm))errs.push('Two pieces look swapped. Check that you did not mix up two edges or two corners.')}
  if(errs.length)return{err:errs,bad:{}};
  var c=new En.Cube();c.cur.set(cur);return{cube:c}}
function dedupe(a){var o=[];a.forEach(function(x){if(o.indexOf(x)<0)o.push(x)});return o.slice(0,4)}

/* 2x2 colours (24, own colours) -> a 54 face list of the engine frame + the colour scheme found from the back-bottom-left corner */
var ID2=[];(function(){for(var f=0;f<6;f++)for(var r=0;r<2;r++)for(var c=0;c<2;c++)ID2.push(f*9+r*6+c*2)})();
function twoTo54(st2){
  var En=eng(),SP=En.SP,dlb=[];for(var i=0;i<54;i++)if(SP[i].join()==='-1,-1,-1')dlb.push(i);
  var col={};dlb.forEach(function(id){col[Math.floor(id/9)]=st2[ID2.indexOf(id)]});
  var cD=col[3],cL=col[4],cB=col[5];
  if(cD<0||cL<0||cB<0)return{err:['Colour all 24 stickers first.']};
  var opp=function(c){return(c+3)%6};
  var scheme=[opp(cD),opp(cL),opp(cB),cD,cL,cB];   /* face index -> the colour that belongs on it */
  var okc=true,seen={};scheme.forEach(function(c){if(seen[c])okc=false;seen[c]=1});
  if(!okc)return{err:['The three colours of the back-bottom-left corner must be three different colours that are not opposite each other (white-yellow, red-orange and green-blue are opposites).'],bad:{}};
  var faceOf={};scheme.forEach(function(c,f){faceOf[c]=f});
  var st=new Array(54);for(i=0;i<54;i++)st[i]=Math.floor(i/9);
  for(var j=0;j<24;j++){if(st2[j]<0)return{err:['Colour all 24 stickers first.']};st[ID2[j]]=faceOf[st2[j]]}
  return{st:st,scheme:scheme}}

/* ====================================================================== the screen */
var ROOT=null,built=false,G=null;
var KEY='tca_solver_v2';
function $(id){return document.getElementById(id)}
function toast(m){try{if(window.TCA&&TCA.toast)TCA.toast(m)}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var NXm=null;function NX(){if(!NXm&&window.TCA_NXN_FACTORY)NXm=window.TCA_NXN_FACTORY();return NXm}
var SIZES=[2,3,4,5,6,7];
function cnt0(n){return 6*n*n}
function blank(n){var a=[],h=(n-1)/2;for(var i=0;i<cnt0(n);i++){var f=Math.floor(i/(n*n)),r=Math.floor((i%(n*n))/n),c=i%n;a.push(n%2===1&&r===h&&c===h?f:-1)}return a}
function isFixed(n,i){if(n%2===0)return false;var r=Math.floor((i%(n*n))/n),c=i%n,h=(n-1)/2;return r===h&&c===h}
function load(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.s)return o}catch(e){}return null}
function persist(){try{localStorage.setItem(KEY,JSON.stringify({p:G.p,s:G.s}))}catch(e){}}
function newG(){
  var o=load(),s={};
  SIZES.forEach(function(n){var a=o&&o.s&&o.s[n];s[n]=a&&a.length===cnt0(n)?a:blank(n)});
  /* older saves (v1) held the 3x3 and 2x2 */
  try{var v1=JSON.parse(localStorage.getItem('tca_solver_v1')||'null');if(v1&&!o){if(v1.st3&&v1.st3.length===54)s[3]=v1.st3;if(v1.st2&&v1.st2.length===24)s[2]=v1.st2}}catch(e){}
  var p=o&&SIZES.indexOf(+o.p)>=0?+o.p:3;
  G={p:p,s:s,sel:0,mode:'in',errs:[],bad:{},sol:[],idx:0,cur:null,auto:false,spd:2400,timer:0,reqId:0,list:false,view:'3d',prog:'',t0:0,doneSent:false}}
function st(){return G.s[G.p]}
function per(n){return n*n}

/* ---- the folded-out picture ---- */
var POS=[[0,1],[1,2],[1,1],[2,1],[1,0],[1,3]];   /* U R F D L B -> row, column of the net */
function netHTML(n,cellFn,opt){
  opt=opt||{};var h='<div class="cs-net n'+n+'" style="--n:'+n+'">';
  for(var f=0;f<6;f++){
    h+='<div class="cs-f" style="grid-row:'+(POS[f][0]+1)+';grid-column:'+(POS[f][1]+1)+'"'+(opt.hlFace===f?' data-ar="'+esc(opt.arrow)+'"':'')+'><u'+(opt.fillTag?' data-act="fillface" data-f="'+f+'"':'')+'>'+FACE_L[f]+'</u>';
    for(var r=0;r<n;r++)for(var c=0;c<n;c++){var i=f*n*n+r*n+c,cell=cellFn(i,f);
      h+='<i class="c'+(cell.cls?' '+cell.cls:'')+(opt.hlFace===f?' hl':'')+'" data-i="'+i+'" style="background:'+cell.bg+'">'+(cell.t||'')+'</i>'}
    h+='</div>'}
  return h+'</div>'}
function cellsIn(){
  var n=G.p,a=st();
  return netHTML(n,function(i){var c=a[i],fixed=isFixed(n,i);
    return{bg:c<0?'#1a2350':HEX[c],cls:(c<0?'empty':'')+(fixed?' fx':'')+(G.bad[i]?' bad':''),t:fixed?'•':''}},{fillTag:n>=4})}
function cellsGuide(){
  var n=G.p,mv=G.sol[G.idx],hl=-1,arrow='';
  if(mv){var m=NX().parseMove(mv.m,n);if(m&&m.lo===0&&m.hi===0)hl=FACE_L.indexOf(m.f);arrow=m&&m.d===-1?'↺':m&&m.d===2?'↻2':'↻'}
  return netHTML(n,function(i){return{bg:V.st&&V.st[i]<6?HEX[V.st[i]]:'#1a2350'}},{hlFace:hl,arrow:arrow})}

/* ---- text ---- */
var ORD=['','1st','2nd','3rd','4th','5th','6th','7th'];
function dirText(d){return d===2?'a HALF turn (180°)':d===-1?'a quarter turn COUNTER-CLOCKWISE':'a quarter turn CLOCKWISE'}
function moveText(tok,n){
  var m=NX().parseMove(tok,n);if(!m)return tok;
  var f=FN[m.f],dt=dirText(m.d),look=' (as if you look straight at that face)';
  if(m.lo===0&&m.hi===0)return'Turn the '+f+' face '+dt+'.'+(m.d===2?' Either direction is the same.':'');
  if(m.lo===1&&m.hi===n-2&&n>=3&&(m.f==='L'||m.f==='D'||m.f==='F'))
    return'Turn ALL the middle layers together (everything between the two outer '+(m.f==='L'?'LEFT and RIGHT':m.f==='D'?'TOP and BOTTOM':'FRONT and BACK')+' layers), '+dt+', in the direction of the '+f+' face'+look+'.';
  if(m.lo===0)return'Turn the outer '+(m.hi+1)+' layers on the '+f+' side together (the face plus the '+(m.hi)+' layer'+(m.hi>1?'s':'')+' under it), '+dt+look+'.';
  return'Turn ONLY the '+ORD[m.lo+1]+' layer from the '+f+' face (one slice, not the face itself), '+dt+look+'.'}
var PHTIP={'CROSS':'Make the + cross on the BOTTOM face (the YELLOW side).','OLL':'Make the whole TOP face one colour (WHITE).','PLL':'Move the top pieces into their places.','SOLUTION':'Follow every move in order.',
  'EDGES':'Join the edge wings in pairs, so every edge looks like ONE piece.','CENTRES':'Build one big square of a single colour in the middle of every face.','PARITY':'Special moves that only even cubes need. They fix one flipped or swapped edge.'};
function phTip(n){return PHTIP[n]||(/^F2L/.test(n)?'Pair a corner with its edge and put the pair in the bottom two layers.':'')}
function phases(sol){var o=[],last=null;sol.forEach(function(s,i){if(!last||last.name!==s.ph){last={name:s.ph,from:i,n:0};o.push(last)}last.n++});return o}
function counts(){var c=[0,0,0,0,0,0];st().forEach(function(x){if(x>=0)c[x]++});return c}
function shown(m){return String(m).replace("'","′")}

/* ====================================================================== the 3D cube (any size 2..7, animated turns) */
var V={cv:null,n:3,st:null,start:null,rx:0.52,ry:-0.62,anim:null,raf:0,hl:null,drag:null};
function setView(n,arr){V.n=n;V.st=arr}
function rot3(v,k,th){var c=Math.cos(th),s=Math.sin(th),d=k[0]*v[0]+k[1]*v[1]+k[2]*v[2];
  var cr=[k[1]*v[2]-k[2]*v[1],k[2]*v[0]-k[0]*v[2],k[0]*v[1]-k[1]*v[0]];
  return[v[0]*c+cr[0]*s+k[0]*d*(1-c),v[1]*c+cr[1]*s+k[1]*d*(1-c),v[2]*c+cr[2]*s+k[2]*d*(1-c)]}
function inLayer(n,p,k,m){var v=Math.max(-(n-1),Math.min(n-1,p[0]*k[0]+p[1]*k[1]+p[2]*k[2])),d=(n-1-v)/2;return d>=m.lo&&d<=m.hi}
function draw3(){
  var cv=V.cv;if(!cv||!V.st||!NX())return;
  var dpr=Math.min(window.devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  var c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
  var n=V.n,X=NX(),M=X.model(n),P=M.P,FD=X.FD,FL=X.FL,i,q;
  var cy=Math.cos(V.ry),sy=Math.sin(V.ry),cx=Math.cos(V.rx),sx=Math.sin(V.rx);
  var D=n*5.4,K=Math.min(w,h)*0.5*0.93/(n*1.72);
  function view(p){var x1=p[0]*cy+p[2]*sy,z1=-p[0]*sy+p[2]*cy,y2=p[1]*cx-z1*sx,z2=p[1]*sx+z1*cx;return[x1,y2,z2]}
  function proj(v){var d=D-v[2],s=D*K/d;return[w/2+v[0]*s,h/2-v[1]*s]}
  var an=V.anim,mk=null,th=0,kv=null;
  if(an){mk=an.m;kv=FD[mk.f].n;var t=Math.min(1,(performance.now()-an.t0)/an.dur);t=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    th=(mk.d===-1?1:mk.d===2?2:-1)*(Math.PI/2)*t}
  var hlm=!an&&V.hl?V.hl:null,hk=hlm?FD[hlm.f].n:null;
  /* caps: the dark inside of the cube that shows while a layer turns */
  if(an&&!(mk.lo===0&&mk.hi===n-1)){
    var u0,w0;if(kv[0]){u0=[0,1,0];w0=[0,0,1]}else if(kv[1]){u0=[1,0,0];w0=[0,0,1]}else{u0=[1,0,0];w0=[0,1,0]}
    var planes=[n-2*(mk.hi+1)];if(mk.lo>0)planes.push(n-2*mk.lo);
    [false,true].forEach(function(rotating){planes.forEach(function(pl){
      var pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(function(s){var p=[kv[0]*pl+u0[0]*n*s[0]+w0[0]*n*s[1],kv[1]*pl+u0[1]*n*s[0]+w0[1]*n*s[1],kv[2]*pl+u0[2]*n*s[0]+w0[2]*n*s[1]];
        if(rotating)p=rot3(p,kv,th);return proj(view(p))});
      c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(i=1;i<4;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fillStyle=rotating?'#0d1428':'#141c38';c.fill()})})}
  var polys=[];
  for(i=0;i<M.T;i++){
    var f=Math.floor(i/(n*n)),F=FD[FL[f]],p0=P[i],nv=F.n,rv=F.r,dv=F.d,mov=false;
    if(an&&inLayer(n,p0,kv,mk))mov=true;
    function mk3(a,b,s){var p=[p0[0]+rv[0]*a*s+dv[0]*b*s,p0[1]+rv[1]*a*s+dv[1]*b*s,p0[2]+rv[2]*a*s+dv[2]*b*s];if(mov)p=rot3(p,kv,th);return p}
    var cen=p0,nn=nv;if(mov){cen=rot3(p0,kv,th);nn=rot3(nv,kv,th)}
    var vc=view(cen),vn=view([nn[0]+0,nn[1]+0,nn[2]+0]),o=view([0,0,0]);
    var nx=[vn[0]-o[0],vn[1]-o[1],vn[2]-o[2]];
    if(nx[0]*(0-vc[0])+nx[1]*(0-vc[1])+nx[2]*(D-vc[2])<=0)continue;
    var big=[],sm=[];[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(s){big.push(proj(view(mk3(s[0],s[1],1.0))));sm.push(proj(view(mk3(s[0],s[1],0.88))))});
    polys.push({z:vc[2],big:big,sm:sm,col:V.st[i],lay:hlm?inLayer(n,p0,hk,hlm):true})}
  polys.sort(function(a,b){return a.z-b.z});
  for(q=0;q<polys.length;q++){var pl=polys[q];
    c.globalAlpha=hlm&&!pl.lay?0.45:1;
    c.beginPath();c.moveTo(pl.big[0][0],pl.big[0][1]);for(i=1;i<4;i++)c.lineTo(pl.big[i][0],pl.big[i][1]);c.closePath();c.fillStyle='#0a0f20';c.fill();
    c.beginPath();c.moveTo(pl.sm[0][0],pl.sm[0][1]);for(i=1;i<4;i++)c.lineTo(pl.sm[i][0],pl.sm[i][1]);c.closePath();
    c.fillStyle=pl.col>=0&&pl.col<6?HEX[pl.col]:'#26325f';c.fill();
    if(hlm&&pl.lay){c.lineWidth=1.6;c.strokeStyle='#fff';c.stroke()}}
  c.globalAlpha=1}
function loop3(){
  V.raf=0;if(!V.cv||!document.body.contains(V.cv)){V.anim=null;return}
  draw3();
  if(V.anim){if(performance.now()-V.anim.t0>=V.anim.dur)finishAnim();else V.raf=requestAnimationFrame(loop3)}}
function finishAnim(){
  var an=V.anim;if(!an)return;V.anim=null;
  var X=NX();V.st=X.applyMove(X.model(V.n),V.st,an.m);draw3();if(an.cb)an.cb()}
function playMove(m,dur,cb){
  if(V.anim)finishAnim();
  if(dur<=0){var X=NX();V.st=X.applyMove(X.model(V.n),V.st,m);draw3();if(cb)cb();return}
  V.anim={m:m,t0:performance.now(),dur:dur,cb:cb};if(!V.raf)V.raf=requestAnimationFrame(loop3)}
function attach3(cv){
  V.cv=cv;
  cv.addEventListener('pointerdown',function(e){V.drag={x:e.clientX,y:e.clientY,rx:V.rx,ry:V.ry,t:Date.now(),moved:false};try{cv.setPointerCapture(e.pointerId)}catch(x){}});
  cv.addEventListener('pointermove',function(e){var d=V.drag;if(!d)return;var dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>3)d.moved=true;
    V.ry=d.ry+dx*0.011;V.rx=Math.max(-1.45,Math.min(1.45,d.rx+dy*0.011));draw3()});
  function up(){var d=V.drag;V.drag=null;if(d&&!d.moved&&Date.now()-d.t<300){var now=Date.now();if(attach3.last&&now-attach3.last<420){V.rx=0.52;V.ry=-0.62;draw3();attach3.last=0}else attach3.last=now}}
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}

/* ---- the solve (in a worker, so the screen stays smooth) ---- */
var WK=null,WKOK=false,WCB={},WID=0;
function workerBody(){
  return'var ENGINE='+window.TCA_ENGINE_FN.toString()+';var SOLVE2='+SOLVE2.toString()+';var NAMES6='+JSON.stringify(NAMES6)+';var dedupe='+dedupe.toString()+';var toCube='+toCube.toString()+
    ';var TCA_NXN_FACTORY='+window.TCA_NXN_FACTORY.toString()+';var NX=null;var E=null;function eng(){return E}'+
    ';function solve3(s){var r=toCube(s);if(r.err){var t=r.err.join(" ");return{err:/flipped/.test(t)?"flip":/swapped/.test(t)?"swap":"bad"}}var q=E.solveCFOP(r.cube);return q?{sol:q}:{err:"bad"}}'+
    ';self.onmessage=function(ev){var d=ev.data;if(d.algs){self.TCA_ALGS=d.algs;E=ENGINE(self);E.prepAlgs();return}'+
    'if(d.k>=4){if(!NX)NX=TCA_NXN_FACTORY();var b=null;try{b=NX.solveBig(d.k,new Uint8Array(d.col),solve3,function(p){self.postMessage({id:d.id,prog:p})})}catch(x){b={err:"crash"}}self.postMessage({id:d.id,big:b});return}'+
    'var cu=new E.Cube();cu.cur.set(d.cur);var r=null;try{r=d.k===2?SOLVE2(E,cu):E.solveCFOP(cu)}catch(x){r=null}self.postMessage({id:d.id,sol:r})};'}
function initWorker(){
  try{
    var url=URL.createObjectURL(new Blob([workerBody()],{type:'application/javascript'}));WK=new Worker(url);
    WK.onmessage=function(ev){var d=ev.data,cb=WCB[d.id];if(!cb)return;if(d.prog!==undefined){if(cb.prog)cb.prog(d.prog);return}delete WCB[d.id];cb(d.big!==undefined?d.big:d.sol)};
    WK.onerror=function(){WKOK=false;try{WK.terminate()}catch(e){}WK=null;var ks=Object.keys(WCB);ks.forEach(function(k){var cb=WCB[k];delete WCB[k];if(cb.args)syncSolve(cb.args,cb)})};
    WK.postMessage({algs:window.TCA_ALGS});WKOK=true}catch(e){WK=null;WKOK=false}}
function solve3main(s){var r=toCube(s);if(r.err){var t=r.err.join(' ');return{err:/flipped/.test(t)?'flip':/swapped/.test(t)?'swap':'bad'}}var q=eng().solveCFOP(r.cube);return q?{sol:q}:{err:'bad'}}
function syncSolve(a,cb){setTimeout(function(){var r=null;try{
  if(a.k>=4)r=NX().solveBig(a.k,new Uint8Array(a.col),solve3main,function(p){if(cb.prog)cb.prog(p)});
  else{var cu=new (eng().Cube)();cu.cur.set(a.cur);r=a.k===2?SOLVE2(eng(),cu):eng().solveCFOP(cu)}}catch(x){r=a.k>=4?{err:'crash'}:null}cb(r)},40)}
function solveAsync(job,cb,prog){
  var id=++WID,done=false;function fin(r){if(done)return;done=true;delete WCB[id];cb(r)}
  fin.prog=prog;
  /* the 3x3 is quick: no need for a worker */
  if(job.k===3){syncSolve(job,fin);return}
  if(!WK&&!WKOK&&!solveAsync.w){solveAsync.w=1;initWorker()}
  if(WK&&WKOK){var f=function(r){fin(r)};f.args=job;f.prog=prog;WCB[id]=f;WK.postMessage(Object.assign({id:id},job));
    if(job.k<4)setTimeout(function(){if(!done)syncSolve(job,fin)},15000)}
  else syncSolve(job,fin)}

/* ---- checking big cubes before the solve ---- */
function opp(c){return(c+3)%6}
function validateBig(n,a){
  var errs=[],bad={},X=NX(),i,miss=0;
  for(i=0;i<a.length;i++)if(a[i]<0||a[i]===undefined){miss++;bad[i]=1}
  if(miss)return{err:['Colour every sticker first. '+miss+' still empty.'],bad:bad};
  var cn=[0,0,0,0,0,0];a.forEach(function(x){cn[x]++});
  var wrong=false;for(i=0;i<6;i++)if(cn[i]!==n*n){errs.push(NAMES6[i]+' has '+cn[i]+' stickers, but it must have exactly '+n*n+'.');wrong=true}
  if(wrong)return{err:errs,bad:{}};
  var pc=X.pieces(n),seen={};
  pc.corners.forEach(function(cr){
    var cs=cr.map(function(x){return a[x]}),srt=cs.slice().sort().join(),okc=cs[0]!==cs[1]&&cs[1]!==cs[2]&&cs[0]!==cs[2]&&opp(cs[0])!==cs[1]&&opp(cs[0])!==cs[2]&&opp(cs[1])!==cs[2];
    if(!okc){cr.forEach(function(x){bad[x]=1});errs.push('A corner ('+cs.map(function(c){return NAMES6[c]}).join(' + ')+') cannot exist on a real cube. Touching stickers are never the same colour or opposite colours.')}
    else if(seen[srt]){cr.forEach(function(x){bad[x]=1});errs.push('The corner '+cs.map(function(c){return NAMES6[c]}).join(' + ')+' shows up twice. Every corner exists only once.')}
    seen[srt]=1});
  var wc={};
  pc.edges.forEach(function(e){e.w.forEach(function(w){var c0=a[w[0]],c1=a[w[1]];
    if(c0===c1||opp(c0)===c1){bad[w[0]]=1;bad[w[1]]=1;errs.push('An edge piece ('+NAMES6[c0]+' + '+NAMES6[c1]+') cannot exist on a real cube.')}
    else{var k=Math.min(c0,c1)+'-'+Math.max(c0,c1);wc[k]=(wc[k]||0)+1}})});
  if(!errs.length){Object.keys(wc).forEach(function(k){if(wc[k]!==n-2)errs.push('The edge colours '+k.split('-').map(function(c){return NAMES6[+c]}).join(' + ')+' appear '+wc[k]+' times, it must be '+(n-2)+'. Some edge stickers were tapped wrongly.')})}
  if(errs.length)return{err:dedupe(errs),bad:bad};
  return{ok:true}}

function startSolve(){
  var En=eng();if(!En){toast('Cube Solver did not load');return}
  if(!NX()){toast('Cube Solver did not load (nxn.js)');return}
  var n=G.p,a=st(),job,start;
  G.errs=[];G.bad={};
  if(n===3||n===2){
    var res;
    if(n===3)res=toCube(a);
    else{var t=twoTo54(a);if(t.err){G.errs=t.err;G.bad=t.bad||{};render();return}res=toCube(t.st,{two:true})}
    if(res.err){G.errs=res.err;G.bad=res.bad||{};
      if(n===2){var b2={};Object.keys(G.bad).forEach(function(id){var j=ID2.indexOf(+id);if(j>=0)b2[j]=1});G.bad=b2}
      render();return}
    var cube=res.cube;
    if(n===2?cornersDone(cube):cube.solved()){G.errs=['Your '+(n===3?'cube':'2x2')+' is already solved. Nothing to do.'];render();return}
    job={k:n,cur:Array.prototype.slice.call(cube.cur)}}
  else{
    var v=validateBig(n,a);if(v.err){G.errs=v.err;G.bad=v.bad||{};render();return}
    var col=NX().relabel(n,a,opp);
    if(!col){G.errs=['The centre colours do not make sense. '+(n%2?'The six middle stickers must be six different colours.':'The down-left-back corner needs three different colours that are not opposite each other.')];render();return}
    if(NX().isSolved(n,col)){G.errs=['Your '+n+'x'+n+' is already solved. Nothing to do.'];render();return}
    job={k:n,col:Array.prototype.slice.call(col)}}
  G.mode='busy';G.prog='';G.t0=Date.now();var rid=++G.reqId;V.start=Uint8Array.from(a);render();
  solveAsync(job,function(sol){
    if(rid!==G.reqId||G.mode!=='busy')return;
    if(n>=4){
      if(!sol||sol.err||!sol.sol||!sol.sol.length){G.mode='in';G.errs=[bigErr(n,sol&&sol.err)];render();return}
      sol=sol.sol}
    if(!sol||!sol.length){G.mode='in';G.errs=['The solver could not solve this one. Most likely a colour was tapped wrongly. Check every face and try again.'];render();return}
    G.sol=sol;G.idx=0;setView(n,Uint8Array.from(V.start));G.mode='guide';G.auto=false;G.doneSent=false;G.spd=n>=6?450:n>=4?1200:2400;persist();render()},
    function(p){G.prog=p;var e=$('csProg');if(e)e.textContent=progText(p)})}
function bigErr(n,code){
  if(code==='flip')return'One edge looks flipped, which a real cube can never do alone. Check the edge colours you tapped.';
  if(code==='swap')return'Two pieces look swapped, which a real cube can never do alone. Check the edge and corner colours you tapped.';
  return'The solver could not finish this one. Most likely a colour was tapped wrongly, or two stickers were swapped. Check every face (especially the edges and corners) and try again.'}
function progText(p){return p==='EDGES'?'Pairing the edges...':p==='CENTRES'?'Building the centres...':p==='REDUCED'?'Now solving it like a 3x3...':p==='PARITY'?'Fixing the parity of an even cube...':''}
function cornersDone(cube){var En=eng(),i;for(i=0;i<54;i++){var p=En.PIECES[pieceIndexOf(i)];if(p.t==='c'&&Math.floor(cube.cur[i]/9)!==Math.floor(i/9))return false}return true}
function pieceIndexOf(r){var En=eng(),PC=En.PIECES;if(!pieceIndexOf.m){pieceIndexOf.m=[];PC.forEach(function(p,ix){p.refs.forEach(function(x){pieceIndexOf.m[x]=ix})})}return pieceIndexOf.m[r]}

/* ---- guide controls ---- */
function stopAuto(){G.auto=false;clearInterval(G.timer);G.timer=0}
function mvOf(k){return NX().parseMove(G.sol[k].m,G.p)}
function animDur(){return G.view==='3d'?Math.max(0,Math.min(850,G.spd*0.4)):0}
function setHl(){var m=G.mode==='guide'&&G.idx<G.sol.length?mvOf(G.idx):null;V.hl=m}
function goTo(k){
  if(V.anim){V.anim=null}
  k=Math.max(0,Math.min(G.sol.length,k));var X=NX(),M=X.model(G.p),s=Uint8Array.from(V.start);
  for(var i=0;i<k;i++)s=X.applyMove(M,s,mvOf(i));
  V.st=s;G.idx=k;setHl();draw3()}
function afterStep(){if(G.idx>=G.sol.length){stopAuto();finished();}setHl();draw3();render()}
function step(d){
  if(V.anim)finishAnim();
  var m;
  if(d>0&&G.idx<G.sol.length){m=mvOf(G.idx);G.idx++}
  else if(d<0&&G.idx>0){G.idx--;m=NX().invMove(mvOf(G.idx))}
  else return;
  V.hl=null;render();
  playMove(m,animDur(),afterStep)}
function finished(){
  if(G.doneSent)return;G.doneSent=true;
  try{if(window.TCA_XP&&TCA_XP.solverDone)TCA_XP.solverDone(G.p,G.sol.length)}catch(e){}}
function toggleAuto(){
  if(G.auto){stopAuto();render();return}
  if(G.idx>=G.sol.length)goTo(0);
  G.auto=true;clearInterval(G.timer);G.timer=setInterval(function(){if(!ROOT||!ROOT.classList.contains('on')){stopAuto();return}step(1)},G.spd);render();step(1)}
function setSpeed(ms){G.spd=ms;if(G.auto){clearInterval(G.timer);G.timer=setInterval(function(){step(1)},G.spd)}render()}

/* ---- fill helpers ---- */
function fillFromScramble(txt){
  var n=G.p,X=NX(),seq=X.parseSeq(txt.replace(/[’′]/g,"'"),n);
  if(!seq||(!seq.length&&txt.trim())){toast('Type a scramble like R U R\' F2'+(n>3?' 2R Rw 3Fw\'':''));return false}
  var M=X.model(n),a=new Uint8Array(M.T);for(var i=0;i<M.T;i++)a[i]=Math.floor(i/(n*n));
  a=X.applySeq(M,a,seq);G.s[n]=Array.prototype.slice.call(a);G.errs=[];G.bad={};persist();return true}
function randScr(n){
  var X=NX(),um=X.unitMoves(n),f='URFDLB',o=[],l=-1,len=n===2?12:n===3?22:n*8+10,set=n===2?'URF':f;
  if(n<=3){var ll=-1;while(o.length<len){var x=set[Math.floor(Math.random()*set.length)],fi=f.indexOf(x);if(fi===l)continue;if(ll>=0&&fi%3===l%3&&fi%3===ll%3)continue;o.push(x+['','2',"'"][Math.floor(Math.random()*3)]);ll=l;l=fi}return o.join(' ')}
  var pool=um.outer.concat(um.slice,um.wide.filter(function(m){return m.hi<=Math.floor(n/2)}));
  while(o.length<len){var m=pool[Math.floor(Math.random()*pool.length)],ax=X.axisOf(m.f);if(ax===l)continue;l=ax;o.push(X.moveName(n,m))}
  return o.join(' ')}

/* ---- render ---- */
function show3(on,cls){var w=$('cs3w');if(!w)return;w.style.display=on?'block':'none';w.className='cs-3w'+(cls?' '+cls:'')}
function render(){
  if(!ROOT)return;var b=$('csDyn'),h='',n=G.p;
  SIZES.forEach(function(p){var e=$('csT'+p);if(e)e.classList.toggle('on',G.p===p)});
  if(G.mode==='busy'){
    show3(false);
    b.innerHTML='<div class="cs-busy"><div class="cs-spin"></div><b>THINKING...</b><small id="csProg">'+esc(progText(G.prog)||'Working out your solution.')+'</small><small>This stays on your phone, no internet.'+(n>=6?' A big cube can take up to a minute.':n>=4?' A big cube can take several seconds.':'')+'</small><button class="cs-btn" data-act="cancel">CANCEL</button></div>';return}
  if(G.mode==='in'){
    var cnt=counts(),pr=per(n);
    setView(n,st());V.hl=null;V.anim=null;show3(true,'in');
    h+='<div class="cs-hint">'+(n===3?'Hold the cube with the <b>WHITE centre on top</b> and the <b>GREEN centre in front</b>. Pick a colour below, then tap the stickers on the picture. The centres are fixed.':
      n%2===1?'Hold the cube with the <b>WHITE centre on top</b> and the <b>GREEN centre in front</b>. The middle sticker of each face is fixed. Pick a colour, then tap the stickers. <b>Tip:</b> tap a face letter (U R F D L B) to paint the whole face with the chosen colour, then fix the few that are different.':
      n===2?'Hold the 2x2 any way you like. Pick a colour, then tap the stickers. Letters show the face: <b>U</b> top, <b>F</b> front, <b>R</b> right, <b>L</b> left, <b>B</b> back, <b>D</b> bottom.':
      'Hold the '+n+'x'+n+' any way you like (it has no fixed centres). Pick a colour, then tap the stickers. <b>Tip:</b> tap a face letter (U R F D L B) to paint the whole face, then fix the few that are different. Stickers touching the same corner must be 3 different colours.')+'</div>';
    h+='<div class="cs-pal">';
    for(var c=0;c<6;c++)h+='<button class="cs-col'+(G.sel===c?' on':'')+(cnt[c]>pr?' over':'')+'" data-act="col" data-c="'+c+'" style="--c:'+HEX[c]+'" aria-label="'+NAMES6[c]+'"><span>'+cnt[c]+'/'+pr+'</span></button>';
    h+='</div><div class="cs-netw">'+cellsIn()+'</div>';
    h+='<div class="cs-row"><button class="cs-btn sm" data-act="clear">CLEAR</button><button class="cs-btn sm" data-act="solved">SOLVED</button><button class="cs-btn sm" data-act="rand">RANDOM</button><button class="cs-btn sm" data-act="timer">TIMER SCRAMBLE</button></div>';
    h+='<div class="cs-scr"><input id="csScr" type="text" placeholder="or type a scramble: R U R\' F2 ..." autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="cs-btn sm" data-act="fill">FILL</button></div>';
    if(G.errs.length){h+='<div class="cs-err">';G.errs.forEach(function(e){h+='<p>⚠ '+esc(e)+'</p>'});h+='</div>'}
    h+='<button class="cs-btn big" data-act="solve">SOLVE IT, STEP BY STEP</button>';
    h+='<div class="cs-note">Works offline. Every colour you tap is saved on this phone. A 3D cube shows the solution turning. The Pyraminx and Skewb solvers are coming in a next update.</div>';
    b.innerHTML=h;setTimeout(draw3,0);return}
  /* guide */
  var N=G.sol.length,mv=G.sol[G.idx],ph=phases(G.sol);
  show3(G.view==='3d','guide');setHl();
  h+='<div class="cs-ph">';ph.forEach(function(p){var on=G.idx>=p.from&&G.idx<p.from+p.n,dn=G.idx>=p.from+p.n;h+='<button class="'+(on?'on':dn?'dn':'')+'" data-act="goto" data-k="'+p.from+'">'+esc(p.name)+(dn?' ✓':'')+'</button>'});h+='</div>';
  h+='<div class="cs-row"><button class="cs-btn sm'+(G.view==='3d'?' sel':'')+'" data-act="view" data-v="3d">3D CUBE</button><button class="cs-btn sm'+(G.view==='flat'?' sel':'')+'" data-act="view" data-v="flat">FLAT PICTURE</button></div>';
  if(G.view==='flat')h+='<div class="cs-netw">'+cellsGuide()+'</div>';
  if(mv){
    h+='<div class="cs-mv"><div class="cs-big">'+esc(shown(mv.m))+'</div><div class="cs-tx"><b>'+esc(moveText(mv.m,n))+'</b><small>'+esc(phTip(mv.ph))+'</small></div></div>';
    h+='<div class="cs-prog"><i style="width:'+(100*G.idx/N)+'%"></i></div><div class="cs-cnt">MOVE '+(G.idx+1)+' OF '+N+'</div>';
    var nx=G.sol.slice(G.idx+1,G.idx+5);
    if(nx.length){h+='<div class="cs-nx"><span>NEXT:</span>';nx.forEach(function(x){h+='<em>'+esc(shown(x.m))+'</em>'});h+='</div>'}
  }else{
    h+='<div class="cs-done"><b>SOLVED! 🎉</b><small>'+(n===3?'Your cube':'Your '+n+'x'+n)+' should look just like the cube above now.</small></div>'}
  h+='<div class="cs-ctl"><button class="cs-btn" data-act="back"'+(G.idx?'':' disabled')+'>◀ BACK</button><button class="cs-btn gold" data-act="auto">'+(G.auto?'⏸ PAUSE':G.idx>=N?'↻ REPLAY':'▶ AUTO')+'</button><button class="cs-btn" data-act="next"'+(G.idx<N?'':' disabled')+'>NEXT ▶</button></div>';
  h+='<div class="cs-spd"><span>AUTO SPEED</span>';[['SLOW',4200],['NORMAL',2400],['FAST',1200],['TURBO',450]].forEach(function(s){h+='<button class="'+(G.spd===s[1]?'on':'')+'" data-act="spd" data-ms="'+s[1]+'">'+s[0]+'</button>'});h+='</div>';
  h+='<div class="cs-row"><button class="cs-btn sm" data-act="edit">EDIT COLOURS</button><button class="cs-btn sm" data-act="list">'+(G.list?'HIDE':'SHOW')+' ALL MOVES</button></div>';
  if(G.list){h+='<div class="cs-all">';var last='';G.sol.forEach(function(s,i){if(s.ph!==last){h+='<div class="cs-lp">'+esc(s.ph)+'</div>';last=s.ph}h+='<button class="'+(i<G.idx?'dn':i===G.idx?'on':'')+'" data-act="goto" data-k="'+i+'">'+esc(shown(s.m))+'</button>'});h+='</div>'}
  h+='<div class="cs-note">'+(n===3||n%2===1?'Keep the cube held with WHITE on top and GREEN in front, exactly like when you tapped the colours. ':'Keep the cube held exactly the way you held it when you tapped the colours. ')+'Drag the 3D cube to look around, double tap it to reset. Lost your place? Tap EDIT COLOURS: it opens the colours of the current step, fix them and solve again.</div>';
  b.innerHTML=h;setTimeout(draw3,0)}

/* ---- events ---- */
function onClick(e){
  var t=e.target;if(t.nodeType!==1)t=t.parentNode;
  var cell=t.closest&&t.closest('.cs-net .c');
  if(cell&&G.mode==='in'){
    var i=+cell.getAttribute('data-i'),n=G.p;
    if(isFixed(n,i)){toast('Centres never move on a cube. They are fixed.');return}
    st()[i]=G.sel;G.errs=[];G.bad={};persist();render();return}
  var a=t.closest&&t.closest('[data-act]');if(!a)return;
  var act=a.getAttribute('data-act');
  if(act==='col'){G.sel=+a.getAttribute('data-c');render()}
  else if(act==='clear'){G.s[G.p]=blank(G.p);G.errs=[];G.bad={};persist();render()}
  else if(act==='solved'){var n1=G.p,arr=[];for(var i2=0;i2<cnt0(n1);i2++)arr.push(Math.floor(i2/(n1*n1)));G.s[n1]=arr;G.errs=[];G.bad={};persist();render()}
  else if(act==='rand'){fillFromScramble(randScr(G.p));render()}
  else if(act==='timer'){var sc=window.tcaCurScramble&&window.tcaCurScramble();if(sc&&fillFromScramble(sc)){toast('Timer scramble loaded');render()}else toast('No scramble from the timer for this puzzle')}
  else if(act==='fill'){var inp=$('csScr');if(inp&&fillFromScramble(inp.value))render()}
  else if(act==='fillface'){var f=+a.getAttribute('data-f'),nn=G.p;for(var q=0;q<nn*nn;q++){var ix=f*nn*nn+q;if(!isFixed(nn,ix))st()[ix]=G.sel}G.errs=[];G.bad={};persist();render()}
  else if(act==='solve')startSolve();
  else if(act==='cancel'){G.reqId++;G.mode='in';render()}
  else if(act==='next'){stopAuto();step(1)}
  else if(act==='back'){stopAuto();step(-1)}
  else if(act==='auto')toggleAuto();
  else if(act==='spd')setSpeed(+a.getAttribute('data-ms'));
  else if(act==='goto'){stopAuto();goTo(+a.getAttribute('data-k'));render()}
  else if(act==='list'){G.list=!G.list;render()}
  else if(act==='view'){G.view=a.getAttribute('data-v');render()}
  else if(act==='edit'){stopAuto();if(V.anim)finishAnim();
    G.s[G.p]=Array.prototype.slice.call(V.st);
    G.mode='in';G.errs=[];G.bad={};persist();render()}
  else if(act==='puz'){var p=a.getAttribute('data-p');if(p==='soon'){toast('Coming in a next update');return}p=+p;if(p!==G.p){stopAuto();G.reqId++;G.p=p;G.mode='in';G.errs=[];G.bad={};persist();render()}}
  else if(act==='close')close()}

var CSS='\
#cs{position:fixed;inset:0;z-index:25;display:none;flex-direction:column;color:#eef4ff;font-family:system-ui,Roboto,"Segoe UI",sans-serif;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;background:radial-gradient(120% 70% at 50% -10%,#14215a 0%,#070d26 45%,#02040c 100%);padding:env(safe-area-inset-top,0) env(safe-area-inset-right,0) env(safe-area-inset-bottom,0) env(safe-area-inset-left,0);touch-action:manipulation}\
#cs.on{display:flex}#cs *{box-sizing:border-box}\
:where(#cs) :where(button){font-family:inherit;font-size:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}\
.cs-hd{display:flex;align-items:center;gap:.6rem;padding:.55rem .7rem .4rem}\
.cs-x{width:2.3rem;height:2.3rem;border-radius:.8rem;border:1px solid rgba(120,160,255,.35)!important;display:flex;align-items:center;justify-content:center;background:rgba(10,20,60,.6)!important;font-size:1.1rem}\
.cs-ttl{line-height:1.1}.cs-ttl b{display:block;font-size:1.15rem;font-weight:900;letter-spacing:.16em;background:linear-gradient(90deg,#9dffd8,#4fd6ff 45%,#8d7bff);-webkit-background-clip:text;background-clip:text;color:transparent}\
.cs-ttl small{font-size:.55rem;letter-spacing:.16em;color:#7f90c4;font-weight:700}\
.cs-tabs{display:flex;gap:.35rem;padding:.2rem .7rem .45rem;overflow-x:auto;scrollbar-width:none}.cs-tabs::-webkit-scrollbar{display:none}\
.cs-tabs button{flex:none;padding:.38rem .8rem;border-radius:99px;font-weight:800;font-size:.7rem;letter-spacing:.08em;color:#8d9cc6;border:1px solid rgba(120,160,255,.25)!important;background:rgba(10,20,60,.5)!important}\
.cs-tabs button.on{background:linear-gradient(180deg,#ffd75e,#e6a216)!important;color:#07102a;border-color:transparent!important}.cs-tabs button.soon{opacity:.5}\
#csBody{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:.2rem .75rem 1.2rem;display:flex;flex-direction:column;align-items:center;gap:.65rem}\
#csBody>*{width:100%;max-width:30rem}#csDyn{display:flex;flex-direction:column;align-items:center;gap:.65rem}#csDyn>*{width:100%}\
.cs-3w{flex:none;position:relative;height:min(44vh,22rem);border-radius:1rem;background:radial-gradient(90% 80% at 50% 35%,rgba(60,90,200,.22),rgba(5,10,35,.6));border:1px solid rgba(120,160,255,.22);overflow:hidden}\
.cs-3w.in{height:11.5rem}.cs-3w canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}\
.cs-3w:after{content:"DRAG TO TURN · DOUBLE TAP TO RESET";position:absolute;left:0;right:0;bottom:.35rem;text-align:center;font-size:.5rem;letter-spacing:.14em;color:#6f80b4;font-weight:800;pointer-events:none}\
.cs-netw{overflow-x:auto;scrollbar-width:thin;padding-top:.2rem}.cs-netw .cs-net{width:max-content;min-width:100%}\
.cs-hint,.cs-note{font-size:.7rem;line-height:1.45;color:#9fb0dd;text-align:center}.cs-note{font-size:.62rem;color:#6f80b4}.cs-hint b{color:#eef4ff}\
.cs-pal{display:flex;justify-content:center;gap:.5rem;padding-bottom:.6rem}\
.cs-col{position:relative;width:2.6rem;height:2.6rem;border-radius:50%;background:var(--c)!important;border:3px solid rgba(255,255,255,.15)!important;box-shadow:inset 0 -.3rem .5rem rgba(0,0,0,.25)}\
.cs-col.on{border-color:#fff!important;transform:scale(1.12);box-shadow:0 0 0 3px rgba(255,215,94,.7),inset 0 -.3rem .5rem rgba(0,0,0,.25)}\
.cs-col span{position:absolute;left:50%;bottom:-.95rem;transform:translateX(-50%);font-size:.55rem;font-weight:800;color:#8d9cc6;letter-spacing:.04em}.cs-col.over span{color:#ff6b86}\
.cs-net{display:grid;justify-content:center;margin:1rem auto .3rem;grid-template-columns:repeat(4,auto);grid-template-rows:repeat(3,auto);gap:.28rem;--cs:min(calc((100vw - 2.2rem) / 15),2.5rem)}\
.cs-net.n2{--cs:min(calc((100vw - 2.2rem) / 10.6),3.4rem)}\
.cs-net.n4{--cs:max(min(calc((100vw - 2.2rem) / 20.6),2rem),1rem)}.cs-net.n5{--cs:max(min(calc((100vw - 2.2rem) / 25.2),1.7rem),1.15rem)}\
.cs-net.n6{--cs:max(min(calc((100vw - 2.2rem) / 29.2),1.5rem),1.1rem)}.cs-net.n7{--cs:max(min(calc((100vw - 2.2rem) / 33.4),1.3rem),1.05rem)}\
.cs-f{position:relative;display:grid;grid-template-columns:repeat(var(--n),var(--cs));gap:.12rem;padding:.14rem;border-radius:.35rem;background:rgba(0,0,0,.35)}\
.cs-f u{position:absolute;top:-.62rem;left:.1rem;font-size:.5rem;font-weight:900;letter-spacing:.1em;color:#6f80b4;text-decoration:none}\
.cs-f u[data-act]{top:-.9rem;left:0;padding:.12rem .4rem;border-radius:.4rem;background:rgba(79,214,255,.16);color:#9fe4ff;font-size:.62rem;z-index:2;cursor:pointer}\
.cs-net .c{display:flex;align-items:center;justify-content:center;width:var(--cs);height:var(--cs);border-radius:.22rem;font-style:normal;font-size:.5rem;color:rgba(0,0,0,.45);box-shadow:inset 0 -.12rem .2rem rgba(0,0,0,.22),inset 0 .08rem .12rem rgba(255,255,255,.3)}\
.cs-net .c.empty{box-shadow:inset 0 0 0 1px rgba(120,160,255,.3)}.cs-net .c.bad{outline:2px solid #ff4d6d;outline-offset:-2px;animation:csb .8s ease-in-out infinite alternate}\
@keyframes csb{to{outline-color:#ffb3c0}}\
.cs-net .c.hl{outline:2px solid #fff;outline-offset:-2px;animation:csh .9s ease-in-out infinite alternate;z-index:1}@keyframes csh{from{filter:brightness(1)}to{filter:brightness(1.35);box-shadow:0 0 .5rem #fff}}\
.cs-f[data-ar]:after{content:attr(data-ar);position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--cs)*1.9);font-weight:900;color:rgba(20,30,70,.8);text-shadow:0 0 .4rem rgba(255,255,255,.85);pointer-events:none}\
.cs-row,.cs-scr,.cs-ctl,.cs-spd{display:flex;gap:.5rem;justify-content:center;align-items:center;flex-wrap:wrap}\
.cs-scr input{flex:1;min-width:0;padding:.55rem .7rem;border-radius:.7rem;border:1px solid rgba(120,160,255,.3);background:rgba(10,20,60,.7);color:#eef4ff;font:700 .78rem ui-monospace,Menlo,Consolas,monospace;-webkit-user-select:text;user-select:text}\
.cs-btn{padding:.7rem .9rem;border-radius:.85rem;font-weight:900;font-size:.78rem;letter-spacing:.08em;background:rgba(14,26,70,.9)!important;border:1px solid rgba(120,160,255,.35)!important;flex:1}\
.cs-btn.sm{flex:none;padding:.5rem .8rem;font-size:.68rem}.cs-btn.sel{background:#4fd6ff!important;color:#021a24;border-color:transparent!important}.cs-btn.gold{background:linear-gradient(180deg,#ffd75e,#e6a216)!important;color:#07102a;border-color:transparent!important}\
.cs-btn.big{padding:.95rem;font-size:.9rem;background:linear-gradient(180deg,#38e0a6,#12a67a)!important;color:#03221a;border-color:transparent!important;box-shadow:0 .3rem 1.2rem rgba(25,211,162,.25)}\
.cs-btn:disabled{opacity:.35}.cs-btn:active{filter:brightness(1.2)}\
.cs-err{padding:.55rem .7rem;border-radius:.8rem;background:rgba(255,77,109,.12);border:1px solid rgba(255,77,109,.4);font-size:.72rem;line-height:1.4;color:#ffc2cd}.cs-err p{margin:.15rem 0}\
.cs-busy{display:flex;flex-direction:column;align-items:center;gap:.7rem;padding:3rem 1rem;text-align:center}.cs-busy b{letter-spacing:.2em}.cs-busy small{color:#8d9cc6;font-size:.7rem;line-height:1.4}\
.cs-spin{width:3rem;height:3rem;border-radius:50%;border:4px solid rgba(120,160,255,.2);border-top-color:#4fd6ff;animation:css 0.9s linear infinite}@keyframes css{to{transform:rotate(360deg)}}\
.cs-ph{display:flex;gap:.3rem;overflow-x:auto;scrollbar-width:none;padding:.1rem 0}.cs-ph::-webkit-scrollbar{display:none}\
.cs-ph button{flex:none;padding:.3rem .65rem;border-radius:99px;font-size:.62rem;font-weight:800;letter-spacing:.08em;color:#8d9cc6;border:1px solid rgba(120,160,255,.25)!important}\
.cs-ph button.on{background:#4fd6ff!important;color:#021a24;border-color:transparent!important}.cs-ph button.dn{color:#19d3a2;border-color:rgba(25,211,162,.5)!important}\
.cs-mv{display:flex;align-items:center;gap:.8rem;padding:.7rem .8rem;border-radius:1rem;background:linear-gradient(180deg,rgba(20,36,90,.95),rgba(8,16,48,.95));border:1px solid rgba(120,160,255,.35)}\
.cs-big{flex:none;min-width:4.2rem;text-align:center;font:900 2.6rem/1 ui-monospace,Menlo,Consolas,monospace;color:#ffd75e;text-shadow:0 0 1rem rgba(255,215,94,.4)}\
.cs-tx b{display:block;font-size:.78rem;line-height:1.35}.cs-tx small{display:block;margin-top:.25rem;font-size:.66rem;color:#8d9cc6;line-height:1.35}\
.cs-prog{height:.3rem;border-radius:9px;background:rgba(120,160,255,.18);overflow:hidden}.cs-prog i{display:block;height:100%;background:linear-gradient(90deg,#4fd6ff,#19d3a2)}\
.cs-cnt{font-size:.6rem;letter-spacing:.16em;color:#8d9cc6;font-weight:800;text-align:center;margin-top:-.3rem}\
.cs-nx{display:flex;align-items:center;gap:.4rem;justify-content:center}.cs-nx span{font-size:.6rem;letter-spacing:.14em;color:#6f80b4;font-weight:800}\
.cs-nx em{font:800 .85rem ui-monospace,Menlo,Consolas,monospace;font-style:normal;padding:.2rem .5rem;border-radius:.5rem;background:rgba(255,255,255,.07)}\
.cs-done{text-align:center;padding:1rem;border-radius:1rem;background:rgba(25,211,162,.12);border:1px solid rgba(25,211,162,.5)}.cs-done b{display:block;font-size:1.3rem;letter-spacing:.12em;color:#19d3a2}.cs-done small{color:#9fe8d0;font-size:.7rem}\
.cs-spd span{font-size:.58rem;letter-spacing:.14em;color:#6f80b4;font-weight:800;margin-right:.2rem}\
.cs-spd button{padding:.3rem .65rem;border-radius:99px;font-size:.62rem;font-weight:800;letter-spacing:.08em;color:#8d9cc6;border:1px solid rgba(120,160,255,.25)!important}.cs-spd button.on{background:#ffd75e!important;color:#07102a;border-color:transparent!important}\
.cs-all{display:flex;flex-wrap:wrap;gap:.3rem;justify-content:center}.cs-lp{width:100%;font-size:.58rem;letter-spacing:.14em;color:#6f80b4;font-weight:800;margin-top:.3rem}\
.cs-all button{font:800 .8rem ui-monospace,Menlo,Consolas,monospace;padding:.3rem .5rem;border-radius:.5rem;background:rgba(255,255,255,.07)!important}.cs-all button.dn{color:#19d3a2;opacity:.7}.cs-all button.on{background:#ffd75e!important;color:#07102a}\
@media (max-height:560px) and (orientation:landscape){.cs-net{margin-top:.6rem}.cs-3w{height:70vh}}';

function build(){
  if(built)return;built=true;newG();
  var st0=document.createElement('style');st0.id='tcaSolverCss';st0.textContent=CSS;document.head.appendChild(st0);
  ROOT=document.createElement('div');ROOT.id='cs';
  var tabs='';SIZES.forEach(function(p){tabs+='<button id="csT'+p+'" data-act="puz" data-p="'+p+'">'+p+'x'+p+'</button>'});
  ROOT.innerHTML='<div class="cs-hd"><button class="cs-x" data-act="close" aria-label="Close">✕</button><div class="cs-ttl"><b>CUBE SOLVER</b><small>OFFLINE · 2x2 TO 7x7 · 3D · SOLVED SLOWLY</small></div></div>'+
    '<div class="cs-tabs">'+tabs+'<button class="soon" data-act="puz" data-p="soon">PYRAMINX</button><button class="soon" data-act="puz" data-p="soon">SKEWB</button></div>'+
    '<div id="csBody"><div id="cs3w" class="cs-3w"><canvas id="cs3d"></canvas></div><div id="csDyn"></div></div>';
  ROOT.addEventListener('click',onClick);
  document.body.appendChild(ROOT);attach3($('cs3d'));
  window.addEventListener('resize',function(){if(ROOT&&ROOT.classList.contains('on'))draw3()})}
function open(){
  if(!eng()){toast('Cube Solver did not load');return}
  build();
  try{if(window.cubeSetPaused)window.cubeSetPaused(true);if(window.xbgPause)window.xbgPause(true)}catch(e){}
  ROOT.classList.add('on');render()}
function close(){
  if(!ROOT)return;stopAuto();G.reqId++;if(G.mode==='busy')G.mode='in';
  ROOT.classList.remove('on');
  try{if(!document.documentElement.classList.contains('cam')&&window.cubeSetPaused)window.cubeSetPaused(false);if(window.xbgPause)window.xbgPause(document.hidden)}catch(e){}}
function back(){
  if(!ROOT||!ROOT.classList.contains('on'))return false;
  if(G.mode==='busy'){G.reqId++;G.mode='in';render();return true}
  close();return true}
document.addEventListener('visibilitychange',function(){if(document.hidden&&G&&G.auto){stopAuto();render()}});

window.TCA_SOLVER={open:open,close:close,back:back,isOpen:function(){return!!ROOT&&ROOT.classList.contains('on')},logic:{SOLVE2:SOLVE2,toCube:toCube,twoTo54:twoTo54,ID2:ID2}};
var oldBack=window.tcaBack;
window.tcaBack=function(){if(window.TCA_SOLVER.isOpen()){back();return'y'}return oldBack?oldBack():'n'};
})();
