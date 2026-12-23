/* ONLINE CUBE (2.23.1): Bluetooth smart cube + 3D cube + timer + 1v1 online + history. Protocols follow the public work of csTimer and gan-web-bluetooth (see CREDITS in CHANGES.md). */
(function(){
'use strict';
var FACES='URFDLB',CLR={U:'#f6f8ff',R:'#e53945',F:'#1fbf63',D:'#ffd92a',L:'#ff8d1f',B:'#2f6df6'};
/* ===================== 54 stickers, Kociemba order U R F D L B ===================== */
var ST=[],IDX={};
(function(){
  var P={U:function(r,c){return[c-1,1,r-1]},R:function(r,c){return[1,1-r,1-c]},F:function(r,c){return[c-1,1-r,1]},D:function(r,c){return[c-1,-1,1-r]},L:function(r,c){return[-1,1-r,c-1]},B:function(r,c){return[1-c,1-r,-1]}};
  var N={U:[0,1,0],R:[1,0,0],F:[0,0,1],D:[0,-1,0],L:[-1,0,0],B:[0,0,-1]};
  FACES.split('').forEach(function(k){for(var r=0;r<3;r++)for(var c=0;c<3;c++){ST.push({p:P[k](r,c),n:N[k].slice(),f:k})}});
  ST.forEach(function(s,i){IDX[s.p.join()+'|'+s.n.join()]=i});
})();
function rot(v,ax,k){k=((k%4)+4)%4;var x=v[0],y=v[1],z=v[2],t;while(k--){if(ax===0){t=y;y=-z;z=t}else if(ax===1){t=x;x=z;z=-t}else{t=x;x=-y;y=t}}return[x,y,z]}
var MV={U:[1,1,-1],R:[0,1,-1],F:[2,1,-1],D:[1,-1,1],L:[0,-1,1],B:[2,-1,1]};   /* axis, layer, quarter turns (right hand) for a clockwise turn */
var PC={};
function perm(face,q){var key=face+q;if(PC[key])return PC[key];var m=MV[face],ax=m[0],lay=m[1],k=m[2]*q,P=[],i,s;
  for(i=0;i<54;i++){s=ST[i];if(s.p[ax]===lay)P[i]=IDX[rot(s.p,ax,k).join()+'|'+rot(s.n,ax,k).join()];else P[i]=i}return PC[key]=P}
function parseTok(t){t=String(t||'').trim();var f=t.charAt(0);if(FACES.indexOf(f)<0)return null;var q=t.length>1?(t.charAt(1)==="'"?-1:t.charAt(1)==='2'?2:1):1;return{f:f,q:q}}
function tokStr(f,q){return f+(q===-1?"'":q===2?'2':'')}
function invTok(t){var o=parseTok(t);return o?tokStr(o.f,o.q===2?2:-o.q):''}
function solvedCols(){var a=[],i;for(i=0;i<54;i++)a.push(ST[i].f);return a}
function applyTok(cols,t){var o=parseTok(t);if(!o)return cols;var P=perm(o.f,o.q),n=cols.slice(),i;for(i=0;i<54;i++)n[P[i]]=cols[i];return n}
function applyAlg(cols,alg){String(alg||'').split(/\s+/).forEach(function(t){if(t)cols=applyTok(cols,t)});return cols}
function isSolved(cols){var i,f=0;for(f=0;f<6;f++){for(i=1;i<9;i++)if(cols[f*9+i]!==cols[f*9])return false}return true}
function colsStr(c){return c.join('')}
function genScramble(n){var a=[],last='',prev='',ax={U:0,D:0,R:1,L:1,F:2,B:2},suf=['',"'",'2'],f,tries;n=n||20;
  while(a.length<n){tries=0;do{f=FACES.charAt(Math.floor(Math.random()*6));tries++}while((f===last||(prev&&ax[f]===ax[last]&&f===prev))&&tries<50);
    a.push(f+suf[Math.floor(Math.random()*3)]);prev=last;last=f}return a.join(' ')}

/* ===================== 3D renderer (canvas) ===================== */
function Cube3(cv,opt){
  opt=opt||{};var me=this,ctx=cv.getContext('2d'),cols=solvedCols(),q=[],anim=null,yaw=-0.62,pitch=0.52,raf=0,drag=null,w=0,h=0,dpr=1,quiet=!!opt.quiet,onMoveDone=null,speed=1;
  this.cv=cv;
  function size(){var r=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);var W=Math.max(40,Math.round(r.width)),H=Math.max(40,Math.round(r.height));if(W!==w||H!==h||cv.width!==Math.round(W*dpr)){w=W;h=H;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}}
  function view(p){var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),x=p[0]*cy+p[2]*sy,z=-p[0]*sy+p[2]*cy,y=p[1],y2=y*cp-z*sp,z2=y*sp+z*cp;return[x,y2,z2]}
  function rotGen(v,ax,a){var c=Math.cos(a),s=Math.sin(a),x=v[0],y=v[1],z=v[2];
    if(ax===0)return[x,y*c-z*s,y*s+z*c];if(ax===1)return[x*c+z*s,y,-x*s+z*c];return[x*c-y*s,x*s+y*c,z]}
  function tang(n){return n[0]?[[0,1,0],[0,0,1]]:n[1]?[[1,0,0],[0,0,1]]:[[1,0,0],[0,1,0]]}
  function draw(){
    size();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    var D=7.2,F=Math.min(w,h)*1.02,i,j,list=[],ang=0,an=anim,m=null;
    if(an){var pr=Math.min(1,(performance.now()-an.t0)/an.dur);pr=pr<.5?2*pr*pr:1-Math.pow(-2*pr+2,2)/2;m=MV[an.f];ang=m[2]*an.q*(Math.PI/2)*pr}
    for(i=0;i<54;i++){var s=ST[i],layer=m&&s.p[m[0]]===m[1],tg=tang(s.n),cc=[s.p[0]+.5*s.n[0],s.p[1]+.5*s.n[1],s.p[2]+.5*s.n[2]],nn=s.n.slice(),k;
      if(layer){cc=rotGen(cc,m[0],ang);nn=rotGen(nn,m[0],ang);tg=[rotGen(tg[0],m[0],ang),rotGen(tg[1],m[0],ang)]}
      var vc=view(cc),vn=view(nn),vt1=view(tg[0]),vt2=view(tg[1]);
      list.push({i:i,c:vc,n:vn,t1:vt1,t2:vt2})}
    list.sort(function(a,b){return a.c[2]-b.c[2]});
    function proj(v){var k=F/(D-v[2]);return[w/2+v[0]*k,h/2-v[1]*k]}
    function quad(c,t1,t2,a,b,r){var o=[[-1,-1],[1,-1],[1,1],[-1,1]],pts=[];for(var u=0;u<4;u++){var vx=c[0]+(o[u][0]*t1[0]*r)+(o[u][1]*t2[0]*r),vy=c[1]+(o[u][0]*t1[1]*r)+(o[u][1]*t2[1]*r),vz=c[2]+(o[u][0]*t1[2]*r)+(o[u][1]*t2[2]*r);pts.push(proj([vx,vy,vz]))}return pts}
    function poly(p){ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(var u=1;u<4;u++)ctx.lineTo(p[u][0],p[u][1]);ctx.closePath()}
    for(j=0;j<list.length;j++){var e=list[j],front=e.n[2]>0.02;
      poly(quad(e.c,e.t1,e.t2,0,0,.5));ctx.fillStyle=front?'#0a0f1f':'#070b17';ctx.fill();
      if(front){var sp=quad(e.c,e.t1,e.t2,0,0,.435);poly(sp);ctx.fillStyle=CLR[cols[e.i]];ctx.fill();
        var sh=1-Math.max(0,Math.min(1,e.n[2]));ctx.fillStyle='rgba(2,6,20,'+(.03+.3*sh).toFixed(3)+')';ctx.fill();
        ctx.lineWidth=1;ctx.strokeStyle='rgba(255,255,255,.18)';ctx.stroke()}}
  }
  function loop(){raf=0;if(anim){var n=performance.now();if(n-anim.t0>=anim.dur){cols=applyTok(cols,tokStr(anim.f,anim.q));var cb=anim.cb;anim=null;if(cb)cb();if(onMoveDone)onMoveDone()}}
    if(!anim&&q.length){var t=q.shift(),o=parseTok(t.tok);if(o){var dur=Math.max(50,Math.round((o.q===2?260:170)/ (1+q.length*.55)/speed));anim={f:o.f,q:o.q,t0:performance.now(),dur:dur,cb:t.cb}}}
    draw();if(anim||q.length||drag)raf=requestAnimationFrame(loop)}
  function kick(){if(!raf)raf=requestAnimationFrame(loop)}
  this.redraw=function(){draw()};
  this.move=function(tok,instant,cb){if(instant){cols=applyTok(cols,tok);draw();if(cb)cb();return}q.push({tok:tok,cb:cb});kick()};
  this.flush=function(){while(q.length)cols=applyTok(cols,q.shift().tok);if(anim){cols=applyTok(cols,tokStr(anim.f,anim.q));anim=null}draw()};
  this.set=function(c){q.length=0;anim=null;cols=c.slice();draw()};
  this.reset=function(){this.set(solvedCols())};
  this.cols=function(){return cols.slice()};
  this.busy=function(){return !!anim||q.length>0};
  this.setSpeed=function(v){speed=v||1};
  this.setFacelets=function(s){if(typeof s==='string'&&s.length===54){this.set(s.split(''))}};
  this.resetView=function(){yaw=-0.62;pitch=0.52;draw()};
  this.onTurnDone=function(f){onMoveDone=f};
  if(!quiet){
    cv.style.touchAction='none';
    cv.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,t:Date.now()};try{cv.setPointerCapture(e.pointerId)}catch(_){}kick()});
    cv.addEventListener('pointermove',function(e){if(!drag)return;yaw+=(e.clientX-drag.x)*0.011;pitch=Math.max(-1.4,Math.min(1.4,pitch+(e.clientY-drag.y)*0.011));drag.x=e.clientX;drag.y=e.clientY});
    var end=function(){if(drag){var tap=Date.now()-drag.t<220;drag=null;if(tap&&Date.now()-(me._lt||0)<350)me.resetView();if(tap)me._lt=Date.now()}};
    cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end)}
  draw();
  if(window.ResizeObserver){try{new ResizeObserver(function(){draw()}).observe(cv)}catch(_){}}
}

/* ===================== AES-128 (small, synchronous) ===================== */
var SB=new Uint8Array(256),IS=new Uint8Array(256);
(function(){var p=1,q=1,x;do{p=(p^(p<<1)^((p&0x80)?0x1b:0))&255;q=(q^(q<<1))&255;q=(q^(q<<2))&255;q=(q^(q<<4))&255;if(q&0x80)q^=0x09;
  x=q^(((q<<1)|(q>>7))&255)^(((q<<2)|(q>>6))&255)^(((q<<3)|(q>>5))&255)^(((q<<4)|(q>>4))&255);SB[p]=(x^0x63)&255}while(p!==1);SB[0]=0x63;for(var i=0;i<256;i++)IS[SB[i]]=i})();
function xt(a){return((a<<1)^((a&0x80)?0x1b:0))&255}
function mul(a,b){var r=0;while(b){if(b&1)r^=a;a=xt(a);b>>=1}return r}
function expandKey(k){var w=[],i,t,RC=1;for(i=0;i<16;i++)w[i]=k[i];
  for(i=16;i<176;i+=4){t=[w[i-4],w[i-3],w[i-2],w[i-1]];if(i%16===0){t=[SB[t[1]]^RC,SB[t[2]],SB[t[3]],SB[t[0]]];RC=xt(RC)}for(var j=0;j<4;j++)w[i+j]=w[i-16+j]^t[j]}return w}
function addRk(s,w,r){for(var i=0;i<16;i++)s[i]^=w[r*16+i]}
function aesEnc(blk,w){var s=blk.slice(),r,i,t;addRk(s,w,0);
  for(r=1;r<=10;r++){for(i=0;i<16;i++)s[i]=SB[s[i]];
    t=s.slice();s[1]=t[5];s[5]=t[9];s[9]=t[13];s[13]=t[1];s[2]=t[10];s[6]=t[14];s[10]=t[2];s[14]=t[6];s[3]=t[15];s[7]=t[3];s[11]=t[7];s[15]=t[11];
    if(r<10){for(i=0;i<16;i+=4){var a0=s[i],a1=s[i+1],a2=s[i+2],a3=s[i+3];s[i]=xt(a0)^(xt(a1)^a1)^a2^a3;s[i+1]=a0^xt(a1)^(xt(a2)^a2)^a3;s[i+2]=a0^a1^xt(a2)^(xt(a3)^a3);s[i+3]=(xt(a0)^a0)^a1^a2^xt(a3)}}
    addRk(s,w,r)}return s}
function aesDec(blk,w){var s=blk.slice(),r,i,t;addRk(s,w,10);
  for(r=9;r>=0;r--){t=s.slice();s[1]=t[13];s[5]=t[1];s[9]=t[5];s[13]=t[9];s[2]=t[10];s[6]=t[14];s[10]=t[2];s[14]=t[6];s[3]=t[7];s[7]=t[11];s[11]=t[15];s[15]=t[3];
    for(i=0;i<16;i++)s[i]=IS[s[i]];addRk(s,w,r);
    if(r>0){for(i=0;i<16;i+=4){var a0=s[i],a1=s[i+1],a2=s[i+2],a3=s[i+3];s[i]=mul(a0,14)^mul(a1,11)^mul(a2,13)^mul(a3,9);s[i+1]=mul(a0,9)^mul(a1,14)^mul(a2,11)^mul(a3,13);s[i+2]=mul(a0,13)^mul(a1,9)^mul(a2,14)^mul(a3,11);s[i+3]=mul(a0,11)^mul(a1,13)^mul(a2,9)^mul(a3,14)}}}return s}
/* GAN: AES-128 with a key and IV made from fixed bases plus the cube's MAC (mod 255), two overlapping CBC blocks */
var KEY0=[0x01,0x02,0x42,0x28,0x31,0x91,0x16,0x07,0x20,0x05,0x18,0x54,0x42,0x11,0x12,0x53],IV0=[0x11,0x03,0x32,0x28,0x21,0x01,0x76,0x27,0x20,0x95,0x78,0x14,0x32,0x12,0x02,0x43];
function ganCrypt(mac){var m=String(mac).replace(/[^0-9a-fA-F]/g,'');if(m.length!==12)return null;var b=[],i;for(i=0;i<6;i++)b.push(parseInt(m.substr(i*2,2),16));
  var key=KEY0.slice(),iv=IV0.slice();for(i=0;i<6;i++){key[i]=(key[i]+b[5-i])%255;iv[i]=(iv[i]+b[5-i])%255}var w=expandKey(key);
  function dblk(a){var o=aesDec(a,w);for(var j=0;j<16;j++)o[j]^=iv[j];return o}
  function eblk(a){var x=a.slice();for(var j=0;j<16;j++)x[j]^=iv[j];return aesEnc(x,w)}
  return{dec:function(d){var r=d.slice(),o,blk,j;if(r.length>16){o=r.length-16;blk=dblk(r.slice(o));for(j=0;j<16;j++)r[o+j]=blk[j]}blk=dblk(r.slice(0,16));for(j=0;j<16;j++)r[j]=blk[j];return r},
    enc:function(d){var r=d.slice(),o,blk,j;blk=eblk(r.slice(0,16));for(j=0;j<16;j++)r[j]=blk[j];if(r.length>16){o=r.length-16;blk=eblk(r.slice(o));for(j=0;j<16;j++)r[o+j]=blk[j]}return r}}}
function hex2b(h){var o=[],i;for(i=0;i+1<h.length;i+=2)o.push(parseInt(h.substr(i,2),16));return o}
function b2hex(b){var s='',i;for(i=0;i<b.length;i++)s+=('0'+(b[i]&255).toString(16)).slice(-2);return s}
function bitsOf(b){var s='',i;for(i=0;i<b.length;i++)s+=('0000000'+(b[i]&255).toString(2)).slice(-8);return s}
function getBits(bits,st,n,le){if(!le)return parseInt(bits.substr(st,n),2);var v=0,i,by=n>>3;for(i=0;i<by;i++)v+=parseInt(bits.substr(st+8*i,8),2)*Math.pow(2,8*i);return v}

/* cubie state (as GAN sends it) to a facelet string */
var CF=[[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]],EF=[[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
var CC=['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'],EC=['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
function cubieToFacelets(cp,co,ep,eo){var f=[],i,n,j,o;
  for(i=0;i<54;i++)f.push('?');for(i=0;i<6;i++)f[i*9+4]=FACES.charAt(i);
  for(i=0;i<8;i++){j=cp[i];o=co[i];for(n=0;n<3;n++)f[CF[i][(n+o)%3]]=CC[j].charAt(n)}
  for(i=0;i<12;i++){j=ep[i];o=eo[i];for(n=0;n<2;n++)f[EF[i][(n+o)%2]]=EC[j].charAt(n)}
  var s=f.join(''),cnt={},k;for(k=0;k<54;k++){cnt[s.charAt(k)]=(cnt[s.charAt(k)]||0)+1}
  for(k=0;k<6;k++)if(cnt[FACES.charAt(k)]!==9)return null;return s}
function faceletsFromCubies(bits,o){var cp=[],co=[],ep=[],eo=[],i,sc=0,so=0,se=0,sf=0;
  for(i=0;i<7;i++){cp.push(getBits(bits,o.cp+i*3,3));sc+=cp[i]}cp.push(28-sc);
  for(i=0;i<7;i++){co.push(getBits(bits,o.co+i*2,2));so+=co[i]}co.push((3-so%3)%3);
  for(i=0;i<11;i++){ep.push(getBits(bits,o.ep+i*4,4));se+=ep[i]}ep.push(66-se);
  for(i=0;i<11;i++){eo.push(getBits(bits,o.eo+i,1));sf+=eo[i]}eo.push((2-sf%2)%2);
  for(i=0;i<8;i++)if(cp[i]<0||cp[i]>7||co[i]>2)return null;for(i=0;i<12;i++)if(ep[i]<0||ep[i]>11)return null;
  return cubieToFacelets(cp,co,ep,eo)}

/* ===================== protocol drivers ===================== */
var SVC={
  g2:{svc:'6e400001-b5a3-f393-e0a9-e50e24dc4179',nt:'28be4cb6-cd67-11e9-a32f-2a2be576fe35',wr:'28be4a4a-cd67-11e9-a32f-2a2be576fe35'},
  g3:{svc:'8653000a-43e6-47b7-9cb0-5fc21d4ae340',nt:'8653000b-43e6-47b7-9cb0-5fc21d4ae340',wr:'8653000c-43e6-47b7-9cb0-5fc21d4ae340'},
  g4:{svc:'00000010-0000-fff7-fff6-fff5fff4fff0',nt:'0000fff6-0000-1000-8000-00805f9b34fb',wr:'0000fff5-0000-1000-8000-00805f9b34fb'},
  gk:{svc:'0000aadb-0000-1000-8000-00805f9b34fb',nt:'0000aadc-0000-1000-8000-00805f9b34fb',wr:''}};
function protoFor(uuids){var s=(uuids||[]).map(function(x){return String(x).toLowerCase()}),k;for(k in SVC)if(s.indexOf(SVC[k].svc)>=0)return k;return null}
var PNAME={g2:'GAN gen 2 (356 i, i Carry, Mini, 12 ui)',g3:'GAN gen 3 (356 i3)',g4:'GAN gen 4 (12 ui Maglev, 13, 14)',gk:'GiiKER / Mi Smart Cube'};
function isCubeName(n){return /^(GAN|MG|AiCube|Gi[0-9]|GiC|Mi Smart|Hi-|GoCube|Rubiks|MHC|WCU_|QY-|XMD|MY)/i.test(n||'')}
function newDriver(kind,mac,emit){
  var cr=kind==='gk'?null:ganCrypt(mac),last=null,cnt=0;
  function mv(face,dir){emit.move(FACES.charAt(face)+(dir?"'":''))}
  var D={kind:kind,ok:kind==='gk'||!!cr,
    feed:function(hexs){var raw=hex2b(hexs),b,bits;
      try{
        if(kind==='gk'){if(raw.length<17)return;var v=raw[16],f=(v>>4),a=v&15;if(f<1||f>6||!a)return;var g='BDLURF'.charAt(f-1);emit.move(g+(a===1?'':a===3?"'":a===2?'2':''));return}
        b=cr.dec(raw);bits=bitsOf(b);
        if(kind==='g2'){var t=getBits(bits,0,4);
          if(t===2){var c=getBits(bits,4,8);if(last===null){last=c;return}var d=(c-last)&255;if(d===0)return;if(d>7){last=c;emit.sync();return}
            var arr=[],i;for(i=0;i<7;i++){var m=getBits(bits,12+i*5,5);arr.push(m)}
            for(i=d-1;i>=0;i--){var mm=arr[i],fc=mm>>1;if(fc>5){emit.bad();continue}mv(fc,mm&1)}last=c}
          else if(t===4){var fl=faceletsFromCubies(bits,{cp:12,co:33,ep:47,eo:91});if(fl)emit.facelets(fl);else emit.bad()}
          else if(t===9){var bt=getBits(bits,8,8);if(bt<=100)emit.battery(bt)}}
        else if(kind==='g3'){if(getBits(bits,0,8)!==0x55)return;var t3=getBits(bits,8,8);
          if(t3===1){var c3=getBits(bits,56,16,true),dr=getBits(bits,72,2),f3=[2,32,8,1,16,4].indexOf(getBits(bits,74,6));if(f3<0){emit.bad();return}
            if(last===null){last=c3;mv(f3,dr===1);return}var d3=(c3-last)&65535;if(d3===0)return;if(d3>1)emit.sync();last=c3;mv(f3,dr===1)}
          else if(t3===2){var fl3=faceletsFromCubies(bits,{cp:40,co:61,ep:77,eo:121});if(fl3)emit.facelets(fl3)}
          else if(t3===16){var b3=getBits(bits,24,8);if(b3<=100)emit.battery(b3)}}
        else if(kind==='g4'){var t4=getBits(bits,0,8);
          if(t4===1){var c4=getBits(bits,48,16,true),dr4=getBits(bits,64,2),f4=[2,32,8,1,16,4].indexOf(getBits(bits,66,6));if(f4<0){emit.bad();return}
            if(last===null){last=c4;mv(f4,dr4===1);return}var d4=(c4-last)&65535;if(d4===0)return;if(d4>1)emit.sync();last=c4;mv(f4,dr4===1)}
          else if(t4===0xED){var fl4=faceletsFromCubies(bits,{cp:32,co:53,ep:69,eo:113});if(fl4)emit.facelets(fl4)}
          else if(t4===0xEF){var b4=getBits(bits,8+8,8);if(b4<=100)emit.battery(b4)}}
      }catch(e){emit.bad()}},
    /* ask the cube for its state / battery */
    req:function(what){if(!cr)return null;var m=new Array(20).fill(0);
      if(kind==='g2')m[0]=what==='bat'?9:4;else if(kind==='g3'){m[0]=0x68;m[1]=what==='bat'?7:1}else if(kind==='g4'){m[0]=0xDD;m[1]=4;m[2]=0;m[3]=what==='bat'?0xEF:0xED}else return null;
      return b2hex(cr.enc(m))}};
  return D}

/* ===================== state, helpers ===================== */
var S={tab:'connect',link:'off',dev:null,drv:null,battery:null,devs:{},scanning:false,demo:false,bad:0,firstFl:true,web:null,pad:false,spec:false};
var R=null,K=null,LS=solvedCols(),TM={st:'idle',mode:'scr',scr:'',target:null,guide:[],gi:0,pend:'',off:false,t0:0,moves:[],raf:0,res:null};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function mk(t,c,h){var d=document.createElement(t);if(c)d.className=c;if(h!=null)d.innerHTML=h;return d}
function $q(s){return R?R.querySelector(s):null}
function toast(m){try{TCA.toast(m)}catch(e){}}
function buzz(ms){try{if(window.CubeNative&&CubeNative.haptic)CubeNative.haptic(ms)}catch(e){}}
function fmt(ms){if(ms==null||!(ms>=0))return '--';var s=ms/1000;if(s>=60){var m=Math.floor(s/60);return m+':'+('0'+(s-m*60).toFixed(2)).slice(-5)}return s.toFixed(2)}
function nat(){try{return window.CubeNative&&window.CubeNative.bleOp?window.CubeNative:null}catch(e){return null}}
function bleOp(op,a,b,c){var n=nat();if(n){try{n.bleOp(op,a||'',b||'',c||'')}catch(e){}}}

/* ===================== history (kept on the phone) ===================== */
var HK='tca_oc_hist_v1';
function hLoad(){try{var a=JSON.parse(localStorage.getItem(HK)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function hSave(a){try{localStorage.setItem(HK,JSON.stringify(a.slice(0,400)))}catch(e){}}
function hAdd(r){var a=hLoad();a.unshift(r);hSave(a);return a}
function avgN(list,n){if(list.length<n)return null;var a=list.slice(0,n).slice().sort(function(x,y){return x-y}),cut=n>=12?1:1,s=0,i;a=a.slice(cut,n-cut);for(i=0;i<a.length;i++)s+=a[i];return s/a.length}
function stats(){var a=hLoad(),t=a.filter(function(x){return x.t>0}).map(function(x){return x.t}),best=t.length?Math.min.apply(null,t):null,m=t.length?t.reduce(function(x,y){return x+y},0)/t.length:null,w=a.filter(function(x){return x.o&&x.o.r==='W'}).length,l=a.filter(function(x){return x.o&&x.o.r==='L'}).length;
  return{n:t.length,best:best,mean:m,ao5:avgN(t,5),ao12:avgN(t,12),w:w,l:l}}

/* ===================== the cube: every move comes through here ===================== */
function onMove(tok,fromCube){
  if(!tok)return;LS=applyTok(LS,tok);if(K)K.move(tok);
  if(fromCube)buzz(8);
  tmMove(tok);if(window.__ocOnline)window.__ocOnline.move(tok);paintPad()}
function resetCube(){LS=solvedCols();if(K)K.set(LS);tmReset();}
function setLS(c){LS=c.slice();if(K)K.set(LS)}

/* ===================== bluetooth ===================== */
var EM={move:function(t){onMove(t,true)},
  facelets:function(f){if(S.firstFl&&TM.st!=='run'){S.firstFl=false;setLS(f.split(''));tmRecheck()}else if(S.wantSync&&TM.st!=='run'){S.wantSync=false;setLS(f.split(''));tmRecheck();toast('Synced with the cube')}},
  battery:function(b){S.battery=b;hdr()},
  sync:function(){reqCube('fl')},
  bad:function(){S.bad++;if(S.bad===4)toast('The cube data looks wrong: if this is a GAN cube the address (MAC) may be wrong')}};
function reqCube(w){if(!S.drv)return;var h=S.drv.req(w);if(h)send(h)}
function send(h){if(S.web)webWrite(h);else bleOp('write',h)}
function startScan(){S.devs={};S.scanning=true;if(nat())bleOp('scan');else webPick();paintConn()}
function stopScan(){bleOp('stop');S.scanning=false;paintConn()}
function connect(a){S.link='connecting';S.firstFl=true;S.bad=0;paintConn();hdr();bleOp('connect',a)}
function disconnect(){if(S.web)webDisc();else bleOp('disc');cubeLost(true)}
function cubeLost(quiet){var was=S.link==='on';S.link='off';S.dev=null;S.drv=null;S.web=null;S.battery=null;hdr();paintConn();if(was&&!quiet)toast('Cube disconnected')}
window.tcaBle=function(type,data){
  try{
    if(type==='scan'){S.scanning=data==='on';paintConn()}
    else if(type==='dev'){var j=JSON.parse(data);S.devs[j.a]=j;paintConn()}
    else if(type==='link'){if(data==='lost')cubeLost();else if(data==='connecting'){S.link='connecting';hdr()}}
    else if(type==='svc'){var j2=JSON.parse(data),pr=protoFor(j2.s);
      if(!pr){toast('This cube is not supported yet ('+(j2.n||'?')+')');disconnect();return}
      S.dev={n:j2.n||'Smart cube',a:j2.a,p:pr};S.drv=newDriver(pr,j2.a,EM);
      if(!S.drv.ok){toast('Could not make the cube key');disconnect();return}
      bleOp('sub',SVC[pr].svc,SVC[pr].nt,SVC[pr].wr)}
    else if(type==='sub'){if(data==='ok'){S.link='on';hdr();paintConn();toast('Cube connected');buzz(30);setTimeout(function(){reqCube('fl')},350);setTimeout(function(){reqCube('bat')},900)}else{toast('Could not start the cube data');disconnect()}}
    else if(type==='data'){if(S.drv)S.drv.feed(data)}
    else if(type==='err'){S.scanning=false;toast(data);paintConn()}
  }catch(e){}};
/* in a browser (not the app): Web Bluetooth, the address (MAC) is typed once */
function webPick(){
  if(!navigator.bluetooth){toast('Bluetooth needs the Android app or Chrome');S.scanning=false;return}
  var all=[];for(var k in SVC)all.push(SVC[k].svc);
  navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:all}).then(function(d){
    S.scanning=false;S.link='connecting';hdr();paintConn();return d.gatt.connect().then(function(g){return g.getPrimaryServices().then(function(ss){
      var uu=ss.map(function(x){return x.uuid}),pr=protoFor(uu);if(!pr)throw Error('This cube is not supported yet');
      var MK='tca_oc_mac_'+d.name,mac=localStorage.getItem(MK)||'';
      if(pr!=='gk'&&!/^([0-9a-f]{2}[:\-]?){5}[0-9a-f]{2}$/i.test(mac)){mac=prompt('Type the Bluetooth address (MAC) of your cube, like AA:BB:CC:DD:EE:FF\n(cstimer or the cube box shows it)','')||'';if(!/^([0-9a-f]{2}[:\-]?){5}[0-9a-f]{2}$/i.test(mac))throw Error('No address typed');localStorage.setItem(MK,mac)}
      S.dev={n:d.name||'Smart cube',a:mac,p:pr};S.drv=newDriver(pr,mac,EM);
      return g.getPrimaryService(SVC[pr].svc).then(function(sv){return sv.getCharacteristic(SVC[pr].nt).then(function(ch){
        S.web={ch:null,g:g};if(SVC[pr].wr)sv.getCharacteristic(SVC[pr].wr).then(function(w){S.web.ch=w}).catch(function(){});
        ch.addEventListener('characteristicvaluechanged',function(e){var v=new Uint8Array(e.target.value.buffer);S.drv&&S.drv.feed(b2hex(Array.prototype.slice.call(v)))});
        d.addEventListener('gattserverdisconnected',function(){cubeLost()});
        return ch.startNotifications().then(function(){window.tcaBle('sub','ok')})})})})})}).catch(function(e){S.scanning=false;S.link='off';hdr();paintConn();if(e&&e.name!=='NotFoundError')toast(String(e.message||e).slice(0,80))})}
function webWrite(h){try{if(S.web&&S.web.ch)S.web.ch.writeValue(new Uint8Array(hex2b(h)))}catch(e){}}
function webDisc(){try{S.web&&S.web.g&&S.web.g.disconnect()}catch(e){}}

/* ===================== timer (starts on the first move, stops when solved) ===================== */
function tmGuideInit(){TM.guide=TM.scr.split(/\s+/).filter(Boolean);TM.gi=0;TM.pend='';TM.off=false;TM.target=applyAlg(solvedCols(),TM.scr)}
function tmNew(scr){TM.scr=scr||genScramble(20);TM.mode='scr';tmGuideInit();TM.st='scr';TM.moves=[];TM.res=null;tmRecheck();paintTm()}
function tmReset(){TM.st='idle';TM.moves=[];TM.res=null;if(TM.scr){tmRecheck()}paintTm()}
function tmRecheck(){if(TM.st==='run'||TM.st==='done')return;
  if(TM.mode==='scr'&&TM.target){if(colsStr(LS)===colsStr(TM.target)){TM.st='ready'}else TM.st='scr'}
  else if(TM.mode==='free'){TM.st=isSolved(LS)?'ready':'scr'}
  paintTm()}
function tmMove(tok){
  var now=performance.now();
  if(TM.st==='run'){TM.moves.push({m:tok,t:Math.round(now-TM.t0)});if(isSolved(LS))tmFinish();else paintTmLive();return}
  if(TM.st==='ready'){if(window.__ocOnline&&window.__ocOnline.locked())return;TM.st='run';TM.t0=now;TM.moves=[{m:tok,t:0}];buzz(20);if(TM.raf)cancelAnimationFrame(TM.raf);tickTm();paintTm();if(window.__ocOnline)window.__ocOnline.start();if(isSolved(LS))tmFinish();return}
  if(TM.st==='scr'&&TM.mode==='scr'){
    var ex=TM.guide[TM.gi],o=parseTok(ex);
    if(ex&&tok===ex){TM.gi++;TM.pend=''}
    else if(TM.gi>0&&tok===invTok(TM.guide[TM.gi-1])){TM.gi--;TM.pend=''}
    else if(o&&o.q===2&&tok.charAt(0)===o.f&&tok.length<=2&&tok.charAt(1)!=='2'){if(TM.pend===o.f){TM.gi++;TM.pend=''}else TM.pend=o.f}
    else TM.off=true;
    tmRecheck()}
  else if(TM.st==='scr'||TM.st==='idle'){tmRecheck()}}
function tmFinish(){
  var t=Math.round(performance.now()-TM.t0);TM.st='done';if(TM.raf){cancelAnimationFrame(TM.raf);TM.raf=0}
  var mv=TM.moves.length,tps=t>0?mv/(t/1000):0;
  TM.res={t:t,mv:mv,tps:tps};buzz(60);
  var rec={id:'s'+Date.now(),t:t,mv:mv,d:Date.now(),scr:TM.mode==='scr'?TM.scr:'',sol:TM.moves.map(function(x){return x.m+':'+x.t}).join(' '),c:(S.dev&&S.dev.n)||(S.demo?'Demo cube':'')};
  var online=window.__ocOnline&&window.__ocOnline.finish(rec);
  if(!online){hAdd(rec);TM.res.best=false;var s=stats();if(s.best===t&&s.n>1)TM.res.best=true;else if(s.n===1)TM.res.best=true}
  paintTm();
  if(!online)setTimeout(function(){if(TM.st==='done'&&S.tab==='timer'&&R&&R.classList.contains('on'))tmNew()},6500)}
function tickTm(){if(TM.st!=='run')return;var e=$q('#ocTm');if(e)e.textContent=fmt(performance.now()-TM.t0);paintTmLive();TM.raf=requestAnimationFrame(tickTm)}
function tmReadyNow(){if(TM.st==='done'||TM.st==='run')return;TM.mode='free';TM.scr='';TM.guide=[];TM.target=null;TM.st='ready';paintTm()}
function paintTmLive(){var e=$q('#ocMv'),t=$q('#ocTps');if(!e)return;var n=TM.moves.length,el=(performance.now()-TM.t0)/1000;e.textContent=n+' moves';if(t)t.textContent=(el>0.3?(n/el):0).toFixed(1)+' tps'}
function paintTm(){
  if(!R)return;var tm=$q('#ocTm');if(!tm)return;
  var st=TM.st,cls={idle:'',scr:'scr',ready:'rdy',run:'run',done:'dn'}[st]||'';
  var box=$q('#ocTmBox');box.className='ocTmBox '+cls;
  var msg={idle:'Connect your cube, or use the demo pad, then tap NEW SCRAMBLE',scr:TM.mode==='scr'?(TM.off?'Off track: keep going, it counts when the cube matches':'Do the scramble on your cube'):'Solve the cube once, then turn it to start',ready:'READY: turn any face to start',run:'SOLVING... it stops when the cube is solved',done:'SOLVED!'}[st];
  $q('#ocTmSt').textContent=msg;
  if(st==='done'&&TM.res){tm.textContent=fmt(TM.res.t);$q('#ocMv').textContent=TM.res.mv+' moves';$q('#ocTps').textContent=TM.res.tps.toFixed(1)+' tps'}
  else if(st!=='run'){tm.textContent='0.00';$q('#ocMv').textContent='0 moves';$q('#ocTps').textContent='0.0 tps'}
  var sl=$q('#ocScrL');if(sl){if(TM.mode==='scr'&&TM.guide.length){sl.innerHTML=TM.guide.map(function(g,i){return '<span class="'+(i<TM.gi?'dn':i===TM.gi?'nx':'')+'">'+ESC(g)+'</span>'}).join('')}else sl.innerHTML='<i>No scramble. Tap NEW SCRAMBLE for one.</i>'}
  var lb=$q('#ocBest');if(lb)lb.style.display=st==='done'&&TM.res&&TM.res.best?'':'none'}

/* ===================== UI ===================== */
function hdr(){if(!R)return;var b=$q('#ocBat'),l=$q('#ocLink');
  if(b)b.textContent=S.battery!=null?'\ud83d\udd0b '+S.battery+'%':'';
  if(l){l.className='ocLink '+(S.link==='on'?'on':S.link==='connecting'?'wt':S.demo?'dm':'');l.textContent=S.link==='on'?(S.dev?S.dev.n:'CONNECTED'):S.link==='connecting'?'CONNECTING...':S.demo?'DEMO PAD':'NO CUBE'}}
var PADS=['U',"U'",'R',"R'",'F',"F'",'D',"D'",'L',"L'",'B',"B'"];
function paintPad(){}
function pageHtml(){
  return '<div class="ocHd"><button class="ocX" id="ocBack">\u2039 BACK</button><div class="ocTt"><b>ONLINE</b> CUBE<small>SMART CUBE LAB</small></div><div class="ocHr"><span id="ocBat" class="ocBat"></span><span id="ocLink" class="ocLink">NO CUBE</span></div></div>'+
  '<div class="ocBody"><div class="ocStage" id="ocStage"><div class="ocFloor"></div><canvas id="ocCv"></canvas><div class="ocTools"><button id="ocBView" title="Reset view">\u27f2 VIEW</button><button id="ocBSolved" title="The cube in my hand is solved">\u2714 IS SOLVED</button><button id="ocBPad">\u2328 PAD</button></div><div class="ocPad" id="ocPad"></div></div>'+
  '<div class="ocPanel"><div class="ocTabs" id="ocTabs"></div><div class="ocPn" id="ocPn"></div></div></div>'}
var TABS=[['connect','\ud83d\udce1','CONNECT'],['timer','\u23f1','TIMER'],['duel','\u2694','1V1'],['live','\ud83d\udc41','LIVE'],['hist','\ud83d\udcdc','HISTORY']];
function build(){
  if(R)return;R=mk('div');R.id='oc';R.innerHTML=pageHtml();document.body.appendChild(R);
  K=new Cube3($q('#ocCv'));K.set(LS);
  $q('#ocBack').onclick=function(){back()};
  $q('#ocBView').onclick=function(){K.resetView()};
  $q('#ocBSolved').onclick=function(){TCA.confirmSheet('Is the cube in your hand solved? The 3D cube will be set to solved.',function(){resetCube();toast('Set to solved')})};
  $q('#ocBPad').onclick=function(){S.pad=!S.pad;$q('#ocPad').classList.toggle('on',S.pad)};
  var pd=$q('#ocPad');PADS.forEach(function(p){var b=mk('button','',ESC(p));b.onclick=function(){if(!S.demo&&S.link!=='on'){S.demo=true;hdr();toast('Demo pad on: no real cube needed')}onMove(p,false)};pd.appendChild(b)});
  var tb=$q('#ocTabs');TABS.forEach(function(t){var b=mk('button','','<span>'+t[1]+'</span>'+t[2]);b.dataset.t=t[0];b.onclick=function(){setTab(t[0])};tb.appendChild(b)});
  window.addEventListener('resize',function(){if(K&&R.classList.contains('on'))K.redraw()});
  hdr();setTab('connect')}
function setTab(t){S.tab=t;if(!R)return;[].forEach.call($q('#ocTabs').children,function(b){b.classList.toggle('on',b.dataset.t===t)});
  R.classList.toggle('spec',t==='live'&&!!S.spec);
  var pn=$q('#ocPn');pn.innerHTML='';pn.scrollTop=0;
  if(t==='connect')buildConn(pn);else if(t==='timer')buildTm(pn);else if(t==='duel'&&window.__ocOnline)window.__ocOnline.buildDuel(pn);else if(t==='live'&&window.__ocOnline)window.__ocOnline.buildLive(pn);else if(t==='hist')buildHist(pn);
  setTimeout(function(){if(K)K.redraw()},60)}

/* CONNECT */
function paintConn(){if(S.tab==='connect'&&R)buildConn($q('#ocPn'))}
function buildConn(pn){
  var keep=pn.scrollTop;pn.innerHTML='';
  var on=S.link==='on';
  var top=mk('div','ocCard ocConn'+(S.scanning?' scan':''));
  if(on&&S.dev){
    top.innerHTML='<div class="ocRadar ok"><i></i><i></i><i></i><b>\ud83e\uddca</b></div><div class="ocCT"><h3>'+ESC(S.dev.n)+'</h3><p>'+ESC(PNAME[S.dev.p]||'')+'</p><p class="mu">'+ESC(S.dev.a||'')+(S.battery!=null?' \u00b7 \ud83d\udd0b '+S.battery+'%':'')+'</p></div>';
    var bt=mk('div','ocBtns');
    [['RESET MY 3D CUBE',function(){TCA.confirmSheet('Set the 3D cube to solved?',function(){resetCube()})}],['SYNC FROM CUBE',function(){S.wantSync=true;reqCube('fl');toast('Asking the cube...')}],['BATTERY',function(){reqCube('bat')}],['DISCONNECT',disconnect]].forEach(function(x,i){var b=mk('button','ocB'+(i===3?' red':''),x[0]);b.onclick=x[1];bt.appendChild(b)});top.appendChild(bt)}
  else{
    top.innerHTML='<div class="ocRadar'+(S.scanning||S.link==='connecting'?' go':'')+'"><i></i><i></i><i></i><b>\ud83d\udce1</b></div><div class="ocCT"><h3>'+(S.link==='connecting'?'CONNECTING...':S.scanning?'LOOKING FOR CUBES...':'CONNECT A SMART CUBE')+'</h3><p>Turn the cube a little to wake it up, then tap SCAN. GAN and GiiKER cubes work. Bluetooth must be on.</p></div>';
    var b2=mk('button','ocB big',S.scanning?'STOP':'\u26a1 SCAN FOR CUBES');b2.onclick=function(){S.scanning?stopScan():startScan()};top.appendChild(b2)}
  pn.appendChild(top);
  if(!on){
    var ds=Object.keys(S.devs).map(function(k){return S.devs[k]}).sort(function(a,b){return (isCubeName(b.n)?1:0)-(isCubeName(a.n)?1:0)||b.r-a.r});
    if(ds.length){var lst=mk('div','ocList');ds.forEach(function(d){var c=isCubeName(d.n),r=mk('div','ocDev'+(c?' cube':''),'<span class="ic">'+(c?'\ud83e\uddca':'\u00b7')+'</span><div><b>'+ESC(d.n)+'</b><small>'+ESC(d.a)+'  \u00b7  '+d.r+' dBm</small></div>'+(c?'<em>CUBE</em>':''));r.onclick=function(){connect(d.a)};lst.appendChild(r)});pn.appendChild(lst)}
    else if(S.scanning)pn.appendChild(mk('div','ocNote','Searching... if nothing shows, turn the cube a bit so it wakes up. A cube that is connected to another app cannot be found.'))}
  var dm=mk('div','ocCard ocDemo');dm.innerHTML='<h4>\ud83c\udfae NO CUBE? TRY THE DEMO PAD</h4><p>The pad lets you turn the 3D cube by hand, so you can try the timer, the scramble guide and the 1v1 without a smart cube.</p>';
  var bd=mk('button','ocB',S.demo?'DEMO PAD IS ON (tap to turn off)':'USE THE DEMO PAD');bd.onclick=function(){S.demo=!S.demo;S.pad=S.demo;$q('#ocPad').classList.toggle('on',S.pad);hdr();paintConn()};dm.appendChild(bd);pn.appendChild(dm);
  var sp=mk('div','ocNote','<b>Cubes that work:</b> GAN 356 i / i Carry / i Play / i3, GAN Mini ui, GAN 12 ui, 13, 14 and MoYu AI 2023 (GAN protocol is untested on the newest firmware), GiiKER / Mi Smart Cube. More brands (GoCube, MoYu MHC, QiYi) are planned.');pn.appendChild(sp);
  pn.scrollTop=keep}

/* TIMER */
function buildTm(pn){
  pn.innerHTML='<div class="ocTmBox" id="ocTmBox"><div class="ocBestTag" id="ocBest" style="display:none">\u2605 NEW BEST</div><div class="ocTm" id="ocTm">0.00</div><div class="ocSt" id="ocTmSt"></div><div class="ocMeta"><span id="ocMv">0 moves</span><span id="ocTps">0.0 tps</span></div></div>'+
  '<div class="ocCard ocScr"><div class="ocScrHd"><b>SCRAMBLE</b><span>do these moves on your cube</span></div><div class="ocScrL" id="ocScrL"></div></div><div class="ocBtns" id="ocTmB"></div><div id="ocLast"></div>';
  var bt=pn.querySelector('#ocTmB');
  [['NEW SCRAMBLE',function(){if(TM.st==='run')return;tmNew()}],['I SCRAMBLED IT: READY',tmReadyNow],['RESET 3D CUBE',function(){TCA.confirmSheet('Set the 3D cube to solved?',function(){resetCube()})}]].forEach(function(x){var b=mk('button','ocB',x[0]);b.onclick=x[1];bt.appendChild(b)});
  if(!TM.scr&&TM.st==='idle')tmNew();else tmRecheck();paintTm();paintLast(pn.querySelector('#ocLast'))}
function paintLast(box){if(!box)return;var a=hLoad().slice(0,5);if(!a.length){box.innerHTML='';return}box.innerHTML='<div class="ocCard"><div class="ocScrHd"><b>LAST SOLVES</b></div>'+a.map(function(x){return '<div class="ocRow"><b>'+fmt(x.t)+'</b><small>'+x.mv+' moves \u00b7 '+(x.mv/(x.t/1000)).toFixed(1)+' tps'+(x.o?' \u00b7 1V1 '+ESC(x.o.r)+' vs '+ESC(x.o.n):'')+'</small></div>'}).join('')+'</div>'}

/* HISTORY */
function buildHist(pn){
  var a=hLoad(),s=stats();
  pn.innerHTML='<div class="ocStats"><div><small>SOLVES</small><b>'+s.n+'</b></div><div><small>BEST</small><b>'+fmt(s.best)+'</b></div><div><small>MEAN</small><b>'+fmt(s.mean)+'</b></div><div><small>AO5</small><b>'+fmt(s.ao5)+'</b></div><div><small>AO12</small><b>'+fmt(s.ao12)+'</b></div><div><small>1V1</small><b>'+s.w+'W '+s.l+'L</b></div></div>';
  if(!a.length){pn.appendChild(mk('div','ocNote','No solves yet. Solve with a smart cube (or the demo pad) and it is saved here, with every move, so you can replay it.'));return}
  var lst=mk('div','ocList');a.slice(0,80).forEach(function(x){var r=mk('div','ocHist'+(x.o?' vs':''),'<b>'+fmt(x.t)+'</b><div><small>'+new Date(x.d).toLocaleString()+'</small><small>'+x.mv+' moves \u00b7 '+(x.mv/(x.t/1000)).toFixed(1)+' tps'+(x.c?' \u00b7 '+ESC(x.c):'')+'</small></div>'+(x.o?'<em class="'+(x.o.r==='W'?'w':'l')+'">'+ESC(x.o.r)+' vs '+ESC(x.o.n)+'</em>':''));r.onclick=function(){histDetail(pn,x)};lst.appendChild(r)});pn.appendChild(lst)}
function histDetail(pn,x){
  pn.innerHTML='';var d=mk('div','ocCard');
  d.innerHTML='<h3 class="ocBig">'+fmt(x.t)+'</h3><p class="mu">'+new Date(x.d).toLocaleString()+'</p><div class="ocStats sm"><div><small>MOVES</small><b>'+x.mv+'</b></div><div><small>TPS</small><b>'+(x.mv/(x.t/1000)).toFixed(2)+'</b></div><div><small>CUBE</small><b>'+ESC(x.c||'-')+'</b></div></div>'+(x.o?'<p>1V1 vs <b>'+ESC(x.o.n)+'</b>: '+ESC(x.o.r)+(x.o.t?' ('+fmt(x.o.t)+')':'')+'</p>':'')+(x.scr?'<div class="ocScrHd"><b>SCRAMBLE</b></div><div class="ocScrL st">'+ESC(x.scr)+'</div>':'')+
   '<div class="ocScrHd"><b>SOLUTION</b></div><div class="ocScrL st">'+ESC(String(x.sol||'').split(' ').map(function(m){return m.split(':')[0]}).join(' '))+'</div>';
  var bt=mk('div','ocBtns');
  [['\u25b6 REPLAY ON THE 3D CUBE',function(){replay(x,1)}],['\u25b6\u25b6 FAST',function(){replay(x,3)}],['COPY',function(){var t='Time '+fmt(x.t)+'  Moves '+x.mv+'\nScramble: '+(x.scr||'-')+'\nSolution: '+String(x.sol||'').split(' ').map(function(m){return m.split(':')[0]}).join(' ');try{navigator.clipboard.writeText(t);toast('Copied')}catch(e){toast('Could not copy')}}],['DELETE',function(){TCA.confirmSheet('Delete this solve?',function(){hSave(hLoad().filter(function(y){return y.id!==x.id}));buildHist(pn)})}],['\u2039 BACK',function(){buildHist(pn)}]].forEach(function(z,i){var b=mk('button','ocB'+(i===3?' red':''),z[0]);b.onclick=z[1];bt.appendChild(b)});
  d.appendChild(bt);pn.appendChild(d)}
var RP={timers:[]};
function replay(x,sp){RP.timers.forEach(clearTimeout);RP.timers=[];if(TM.st==='run'){toast('Finish your solve first');return}
  var c=x.scr?applyAlg(solvedCols(),x.scr):solvedCols();K.set(c);R.classList.remove('spec');
  var ms=String(x.sol||'').split(' ').filter(Boolean).map(function(m){var p=m.split(':');return{m:p[0],t:+p[1]||0}});
  toast('Replay...');
  ms.forEach(function(o){RP.timers.push(setTimeout(function(){K.move(o.m)},500+o.t/sp))});
  RP.timers.push(setTimeout(function(){K.set(LS)},900+(ms.length?ms[ms.length-1].t/sp:0)+400))}

/* ===================== open / close ===================== */
function open(){build();R.classList.add('on');document.documentElement.classList.add('ocOpen');if(S.tab==='timer')paintTm();setTimeout(function(){K.redraw()},80);
  if(window.__ocOnline)window.__ocOnline.opened()}
function close(){if(!R)return;R.classList.remove('on');document.documentElement.classList.remove('ocOpen');if(window.__ocOnline)window.__ocOnline.closed()}
function back(){if(S.tab==='live'&&S.spec&&window.__ocOnline){window.__ocOnline.stopWatch();return}close()}

/* ===================== 1V1 ONLINE + LIVE WATCH (Firestore: ocrooms/{code}) ===================== */
var ON={rm:null,code:'',unsub:null,lob:null,lobUnsub:null,u:null,lock:false,cdT:0,cdRound:-1,lastPush:0,myRec:'',resDone:'',watchU:null,watchRm:null,wk:[null,null]};
function acct(){return String(localStorage.getItem('tca_acct')||'')}
async function fbx(){if(!TCA.fb)throw Error('no firebase');var F=await TCA.fb();await F.auth.authStateReady();return{F:F,S:F.S,db:F.db,u:F.auth.currentUser}}
function rcode(){return String(Math.floor(10000+Math.random()*90000))}
function myRole(){var r=ON.rm,u=ON.u;if(!r||!u)return'v';return r.host===u.uid?'h':r.guest===u.uid?'g':'v'}
function oppName(){var r=ON.rm;return r?(myRole()==='h'?r.gn:r.hn):''}
async function dbOp(fn){try{var c=await fbx();if(!c.u){toast('Log in to your TCA account first');return null}ON.u=c.u;return await fn(c)}catch(e){var m=String(e&&e.code||e&&e.message||e);toast(m.indexOf('permission')>=0?'Online needs the new firestore.rules (owner: publish them)':'Online error: '+m.slice(0,60));return null}}
async function createRoom(){
  await dbOp(async function(c){var code=rcode(),scr=genScramble(20);
    await c.S.setDoc(c.S.doc(c.db,'ocrooms',code),{host:c.u.uid,hn:acct()||'Player',guest:'',gn:'',scr:scr,st:'wait',hr:false,gr:false,ht:0,gt:0,hm:0,gm:0,hf:'',gf:'',hd:false,gd:false,w:'',open:true,ts:Date.now(),vw:[],rn:1});
    enterRoom(code)})}
async function joinRoom(code){
  code=String(code||'').replace(/\D/g,'');if(code.length<4){toast('Type the room code');return}
  await dbOp(async function(c){var ref=c.S.doc(c.db,'ocrooms',code),sn=await c.S.getDoc(ref);if(!sn.exists()){toast('No room with that code');return}
    var r=sn.data();if(r.host!==c.u.uid&&r.guest!==c.u.uid){if(r.guest){toast('That room is full: you can WATCH it in the LIVE tab');return}
      await c.S.updateDoc(ref,{guest:c.u.uid,gn:acct()||'Player',st:'set',gr:false,hr:false})}
    enterRoom(code)})}
function enterRoom(code){
  leaveSnap();ON.code=code;ON.cdRound=-1;ON.resDone='';ON.myRec='';
  fbx().then(function(c){ON.u=c.u;ON.unsub=c.S.onSnapshot(c.S.doc(c.db,'ocrooms',code),function(sn){if(!sn.exists()){roomGone();return}ON.rm=sn.data();onRoom()},function(e){toast('Room error')})});
  setTab('duel')}
function leaveSnap(){if(ON.unsub){try{ON.unsub()}catch(e){}ON.unsub=null}}
function roomGone(){leaveSnap();ON.rm=null;ON.code='';ON.lock=false;clearTimeout(ON.cdT);toast('The room was closed');if(S.tab==='duel')setTab('duel')}
async function leaveRoom(){var rm=ON.rm,code=ON.code;leaveSnap();ON.rm=null;ON.code='';ON.lock=false;clearTimeout(ON.cdT);
  if(rm&&code)await dbOp(async function(c){var ref=c.S.doc(c.db,'ocrooms',code);if(rm.host===c.u.uid)await c.S.deleteDoc(ref);else if(rm.guest===c.u.uid)await c.S.updateDoc(ref,{guest:'',gn:'',st:'wait',gr:false,hr:false,ht:0,gt:0,hd:false,gd:false})});
  tmReset();if(S.tab==='duel')setTab('duel')}
function upd(p){if(!ON.code)return;return dbOp(async function(c){await c.S.updateDoc(c.S.doc(c.db,'ocrooms',ON.code),p)})}
function startCountdown(){
  clearTimeout(ON.cdT);ON.lock=true;var n=3,e=function(){return $q('#ocCd')};
  (function step(){var d=e();if(d){d.className='ocCd on';d.textContent=n>0?n:'GO!';}if(n>0){buzz(15);n--;ON.cdT=setTimeout(step,1000)}else{ON.lock=false;buzz(60);ON.cdT=setTimeout(function(){var d2=e();if(d2){d2.className='ocCd'}},900)}})()}
/* every snapshot of my room */
function onRoom(){
  var r=ON.rm;if(!r)return;var me=myRole();
  if(me==='v')return;
  if(r.st==='set'||r.st==='go'){
    if(TM.scr!==r.scr||(TM.st==='done'&&ON.resDone!==r.rn+':'+'x'&&r.st==='set')){if(TM.scr!==r.scr){tmNew(r.scr)}}
    if(r.st==='set'){ON.lock=true;if(TM.st==='done')tmNew(r.scr);
      if(TM.st==='ready'&&!r[me+'r'])upd(oC(me+'r',true));
      if(r.hr&&r.gr&&me==='h')upd({st:'go',go:Date.now()})}
    if(r.st==='go'&&ON.cdRound!==r.rn){ON.cdRound=r.rn;ON.resDone='';startCountdown()}}
  if(r.st==='wait'){ON.lock=false}
  /* result */
  var oth=me==='h'?'g':'h',iDone=r[me+'d'],oDone=r[oth+'d'];
  if(r.st==='go'&&iDone&&oDone&&ON.resDone!==String(r.rn)){ON.resDone=String(r.rn);finishMatch()}
  if(S.tab==='duel')paintDuel()}
function oC(k,v){var o={};o[k]=v;return o}
function finishMatch(){var r=ON.rm,me=myRole(),oth=me==='h'?'g':'h',mt=r[me+'t'],ot=r[oth+'t'],res;
  if(mt>0&&(ot<=0||mt<ot))res='W';else if(ot>0&&(mt<=0||ot<mt))res='L';else res='D';
  var a=hLoad(),i;for(i=0;i<a.length;i++)if(a[i].id===ON.myRec){a[i].o={n:oppName(),r:res,t:ot>0?ot:0};break}
  if(ON.myRec&&i<a.length)hSave(a);else if(res!=='D'||mt>0){}
  if(me==='h'&&r.w===''){upd({w:res==='W'?r.host:res==='L'?r.guest:'draw',st:'done'})}
  buzz(res==='W'?90:30)}
/* hooks called by the timer */
window.__ocOnline={
  move:function(tok){var r=ON.rm;if(!r||myRole()==='v')return;var me=myRole();
    if(r.st==='set'){if(TM.st==='ready'&&!r[me+'r'])upd(oC(me+'r',true))}
    else if(r.st==='go'&&TM.st==='run'){var n=Date.now();if(n-ON.lastPush>650){ON.lastPush=n;var p={};p[me+'f']=colsStr(LS);p[me+'m']=TM.moves.length;upd(p)}}},
  start:function(){},
  locked:function(){var r=ON.rm;return !!(r&&myRole()!=='v'&&(r.st==='set'||(r.st==='go'&&ON.lock)))},
  finish:function(rec){var r=ON.rm;if(!r||r.st!=='go'||myRole()==='v')return false;var me=myRole(),p={};
    p[me+'t']=rec.t;p[me+'m']=rec.mv;p[me+'d']=true;p[me+'f']=colsStr(LS);rec.o={n:oppName(),r:'?',t:0};hAdd(rec);ON.myRec=rec.id;upd(p);
    var d=$q('#ocCd');if(d){d.className='ocCd on fin';d.textContent='FINISHED '+fmt(rec.t)}return true},
  buildDuel:function(pn){buildDuel(pn)},buildLive:function(pn){buildLive(pn)},
  opened:function(){lobbyOn()},closed:function(){lobbyOff()},stopWatch:function(){stopWatch()}};
/* lobby (open rooms) */
function lobbyOn(){if(ON.lobUnsub||!acct())return;fbx().then(function(c){ON.u=c.u;if(!c.u)return;ON.lobUnsub=c.S.onSnapshot(c.S.query(c.S.collection(c.db,'ocrooms'),c.S.where('open','==',true),c.S.limit(40)),function(sn){var a=[];sn.forEach(function(d){var x=d.data();x.code=d.id;if(Date.now()-(x.ts||0)<3*3600e3)a.push(x)});ON.lob=a;if(S.tab==='duel'&&!ON.code)paintLobby();if(S.tab==='live'&&!S.spec)paintLiveList()},function(){})}).catch(function(){})}
function lobbyOff(){if(ON.lobUnsub){try{ON.lobUnsub()}catch(e){}ON.lobUnsub=null}}
function paintLobby(){var b=$q('#ocLob');if(!b)return;var a=(ON.lob||[]).filter(function(x){return x.st==='wait'&&!x.guest&&x.host!==(ON.u&&ON.u.uid)});
  b.innerHTML=a.length?'':'<div class="ocNote">No open rooms right now. Create one and wait for a friend.</div>';
  a.forEach(function(x){var r=mk('div','ocDev cube','<span class="ic">\u2694</span><div><b>'+ESC(x.hn)+'</b><small>ROOM '+ESC(x.code)+' \u00b7 waiting for a rival</small></div><em>JOIN</em>');r.onclick=function(){joinRoom(x.code)};b.appendChild(r)})}
/* DUEL tab */
function buildDuel(pn){
  if(!acct()){pn.innerHTML='<div class="ocCard"><h3>\u2694 1V1 ONLINE</h3><p>Race another cuber on the same scramble with your smart cubes. Log in to your TCA account first (the online login of the app), then come back here.</p></div>';return}
  lobbyOn();
  if(!ON.code){
    pn.innerHTML='<div class="ocCard ocHero"><h3>\u2694 1V1 ONLINE</h3><p>Both cubers get the same scramble. Do it on your smart cube. When both are ready a 3-2-1 starts. First to solve wins. Anyone can watch in the LIVE tab.</p></div>';
    var bt=mk('div','ocBtns');var c=mk('button','ocB big','\u26a1 CREATE A ROOM');c.onclick=createRoom;bt.appendChild(c);pn.appendChild(bt);
    var jr=mk('div','ocJoin','<input id="ocCode" inputmode="numeric" maxlength="6" placeholder="ROOM CODE"><button class="ocB">JOIN</button>');jr.querySelector('button').onclick=function(){joinRoom(jr.querySelector('input').value)};pn.appendChild(jr);
    pn.appendChild(mk('div','ocScrHd','<b>OPEN ROOMS</b>'));var lb=mk('div','ocList');lb.id='ocLob';pn.appendChild(lb);paintLobby();return}
  pn.innerHTML='<div class="ocVs"><div class="ocPl" id="ocPlA"></div><div class="ocVsMid">VS</div><div class="ocPl" id="ocPlB"></div></div><div class="ocCd" id="ocCd"></div><div class="ocRoomCode" id="ocRc"></div>'+
   '<div class="ocTmBox" id="ocTmBox"><div class="ocBestTag" id="ocBest" style="display:none">\u2605 NEW BEST</div><div class="ocTm" id="ocTm">0.00</div><div class="ocSt" id="ocTmSt"></div><div class="ocMeta"><span id="ocMv">0 moves</span><span id="ocTps">0.0 tps</span></div></div>'+
   '<div class="ocCard ocScr"><div class="ocScrHd"><b>SCRAMBLE</b><span>same for both</span></div><div class="ocScrL" id="ocScrL"></div></div><div id="ocRes"></div><div class="ocBtns" id="ocDB"></div>';
  var db=pn.querySelector('#ocDB');
  var gu=mk('button','ocB','GIVE UP (DNF)');gu.onclick=function(){TCA.confirmSheet('Give up this round?',function(){var me=myRole(),p={};p[me+'t']=-1;p[me+'d']=true;upd(p)})};db.appendChild(gu);
  var lv=mk('button','ocB red','LEAVE ROOM');lv.onclick=function(){TCA.confirmSheet('Leave the room?',leaveRoom)};db.appendChild(lv);
  paintDuel();if(ON.rm&&(ON.rm.st==='set'||ON.rm.st==='go')){if(TM.scr!==ON.rm.scr)tmNew(ON.rm.scr);else tmRecheck()}}
function plCard(side,name,ready,t,m,done,me){return '<b>'+ESC(name||'...')+(me?' (you)':'')+'</b><small>'+(done?(t>0?'\u2714 '+fmt(t):'DNF'):ready?'READY':'not ready')+'</small>'}
function paintDuel(){var r=ON.rm;if(!r||!$q('#ocPlA'))return;var me=myRole(),oth=me==='h'?'g':'h',nm={h:r.hn,g:r.gn};
  $q('#ocPlA').innerHTML=plCard('a',nm[me],r[me+'r'],r[me+'t'],r[me+'m'],r[me+'d'],true);
  $q('#ocPlB').innerHTML=r.guest||me==='g'?plCard('b',nm[oth],r[oth+'r'],r[oth+'t'],r[oth+'m'],r[oth+'d'],false):'<b>...</b><small>waiting for a rival</small>';
  $q('#ocPlA').classList.toggle('rdy',!!r[me+'r']);$q('#ocPlB').classList.toggle('rdy',!!r[oth+'r']);
  var rc=$q('#ocRc');rc.innerHTML='ROOM <b>'+ESC(ON.code)+'</b> '+(r.st==='wait'?'\u00b7 tell your friend this code':'\u00b7 '+(r.vw&&r.vw.length?'\ud83d\udc41 '+r.vw.length+' watching':''));
  var rs=$q('#ocRes');rs.innerHTML='';
  if(r.st==='done'||(r.hd&&r.gd)){var mt=r[me+'t'],ot=r[oth+'t'],w=mt>0&&(ot<=0||mt<ot)?'W':ot>0&&(mt<=0||ot<mt)?'L':'D';
    var cd=mk('div','ocCard ocWin '+w,'<h2>'+(w==='W'?'\ud83c\udfc6 YOU WIN!':w==='L'?'YOU LOST':'DRAW')+'</h2><p>You '+(mt>0?fmt(mt):'DNF')+'  \u00b7  '+ESC(nm[oth]||'rival')+' '+(ot>0?fmt(ot):'DNF')+'</p>');
    if(me==='h'){var rb=mk('button','ocB big','\u21bb REMATCH');rb.onclick=function(){upd({st:r.guest?'set':'wait',hr:false,gr:false,ht:0,gt:0,hm:0,gm:0,hf:'',gf:'',hd:false,gd:false,w:'',scr:genScramble(20),rn:(r.rn||1)+1,go:0});tmReset()};cd.appendChild(rb)}else cd.appendChild(mk('p','mu','The host can start a rematch.'));
    rs.appendChild(cd)}}
/* LIVE tab: watch rooms */
function buildLive(pn){
  if(!acct()){pn.innerHTML='<div class="ocCard"><h3>\ud83d\udc41 WATCH LIVE</h3><p>Log in to your TCA account to watch other cubers solve live.</p></div>';return}
  lobbyOn();
  if(S.spec){buildWatch(pn);return}
  pn.innerHTML='<div class="ocCard ocHero"><h3>\ud83d\udc41 WATCH LIVE</h3><p>See two cubers race in real time with their 3D cubes.</p></div><div class="ocList" id="ocLiveL"></div>';paintLiveList()}
function paintLiveList(){var b=$q('#ocLiveL');if(!b)return;var a=(ON.lob||[]).filter(function(x){return x.guest&&(x.st==='set'||x.st==='go'||x.st==='done')}).sort(function(x,y){return (y.st==='go')-(x.st==='go')});
  b.innerHTML=a.length?'':'<div class="ocNote">Nobody is playing right now. Create a room in the 1V1 tab and invite a friend!</div>';
  a.forEach(function(x){var r=mk('div','ocDev cube','<span class="ic">'+(x.st==='go'?'\ud83d\udd34':'\u26aa')+'</span><div><b>'+ESC(x.hn)+' vs '+ESC(x.gn)+'</b><small>ROOM '+ESC(x.code)+' \u00b7 '+(x.st==='go'?'SOLVING NOW':x.st==='set'?'scrambling':'finished')+(x.vw&&x.vw.length?' \u00b7 \ud83d\udc41 '+x.vw.length:'')+'</small></div><em>WATCH</em>');r.onclick=function(){watch(x.code)};b.appendChild(r)})}
function watch(code){S.spec=true;ON.watchCode=code;setTab('live');
  fbx().then(function(c){ON.u=c.u;try{c.S.updateDoc(c.S.doc(c.db,'ocrooms',code),{vw:c.S.arrayUnion(c.u.uid)})}catch(e){}
    ON.watchU=c.S.onSnapshot(c.S.doc(c.db,'ocrooms',code),function(sn){if(!sn.exists()){toast('The room closed');stopWatch();return}ON.watchRm=sn.data();paintWatch()},function(){})})}
function stopWatch(){if(ON.watchU){try{ON.watchU()}catch(e){}ON.watchU=null}S.spec=false;ON.watchRm=null;ON.wk=[null,null];if(R)R.classList.remove('spec');if(S.tab==='live')setTab('live')}
function buildWatch(pn){
  pn.innerHTML='<div class="ocWatch"><div class="ocWb"><div class="ocWn" id="ocWnA"></div><canvas id="ocWA"></canvas><div class="ocWt" id="ocWtA"></div></div><div class="ocWb"><div class="ocWn" id="ocWnB"></div><canvas id="ocWB"></canvas><div class="ocWt" id="ocWtB"></div></div></div><div class="ocRoomCode" id="ocWr"></div><div class="ocBtns"><button class="ocB red" id="ocWStop">\u2039 STOP WATCHING</button></div>';
  pn.querySelector('#ocWStop').onclick=stopWatch;
  setTimeout(function(){ON.wk=[new Cube3(pn.querySelector('#ocWA'),{quiet:true}),new Cube3(pn.querySelector('#ocWB'),{quiet:true})];paintWatch()},30)}
function paintWatch(){var r=ON.watchRm;if(!r||!$q('#ocWnA'))return;
  $q('#ocWnA').textContent=r.hn;$q('#ocWnB').textContent=r.gn;
  $q('#ocWtA').textContent=r.hd?(r.ht>0?fmt(r.ht):'DNF'):r.st==='go'?(r.hm||0)+' moves':r.hr?'READY':'scrambling';
  $q('#ocWtB').textContent=r.gd?(r.gt>0?fmt(r.gt):'DNF'):r.st==='go'?(r.gm||0)+' moves':r.gr?'READY':'scrambling';
  var sc=applyAlg(solvedCols(),r.scr||'');
  if(ON.wk[0]){var a=r.hf&&r.st!=='set'?r.hf:colsStr(sc),b=r.gf&&r.st!=='set'?r.gf:colsStr(sc);ON.wk[0].setFacelets(a);ON.wk[1].setFacelets(b)}
  $q('#ocWr').innerHTML='ROOM <b>'+ESC(ON.watchCode)+'</b> \u00b7 '+(r.st==='go'?'\ud83d\udd34 LIVE':r.st==='done'?'finished':'scrambling')+(r.st==='done'&&r.w?' \u00b7 winner: <b>'+ESC(r.w===r.host?r.hn:r.w===r.guest?r.gn:'draw')+'</b>':'')}

/* ===================== style ===================== */
var CSS='\
#oc{position:fixed;inset:0;z-index:15;display:none;flex-direction:column;color:#e9f0ff;font-family:inherit;background:radial-gradient(120% 80% at 50% 0%,#12285a 0%,#08122e 45%,#030818 100%);overflow:hidden}\
#oc.on{display:flex}\
#oc button{font-family:inherit;cursor:pointer;border:0;color:inherit;background:none}\
.ocHd{display:flex;align-items:center;gap:.5rem;padding:.5rem .7rem;border-bottom:1px solid rgba(80,160,255,.25);background:linear-gradient(180deg,rgba(20,40,90,.7),rgba(5,12,34,.4));flex:none}\
.ocX{padding:.4rem .7rem;border:1px solid rgba(255,255,255,.2)!important;border-radius:.6rem;font-weight:800;font-size:.7rem;letter-spacing:.06em}\
.ocTt{flex:1;text-align:center;font-weight:900;letter-spacing:.18em;font-size:1rem;color:#cfe6ff;text-shadow:0 0 .8em rgba(80,170,255,.8)}.ocTt b{color:#ffd23f;text-shadow:0 0 .8em rgba(255,190,40,.9)}\
.ocTt small{display:block;font-size:.5rem;letter-spacing:.35em;color:#6f89c9;text-shadow:none;margin-top:.1rem}\
.ocHr{display:flex;flex-direction:column;align-items:flex-end;gap:.15rem;min-width:5.2rem}\
.ocBat{font-size:.62rem;color:#9fe8b8;font-weight:800}\
.ocLink{font-size:.58rem;font-weight:900;letter-spacing:.08em;padding:.18rem .5rem;border-radius:2rem;border:1px solid rgba(255,255,255,.2);color:#8aa0d6;max-width:8rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\
.ocLink.on{color:#06231a;background:linear-gradient(180deg,#5dffb4,#14c97c);border-color:#5dffb4;box-shadow:0 0 .8em rgba(60,255,160,.6)}.ocLink.wt{color:#ffd23f;border-color:#ffd23f;animation:ocBl 1s infinite}.ocLink.dm{color:#d9a8ff;border-color:#b070ff}\
@keyframes ocBl{50%{opacity:.4}}\
.ocBody{flex:1;min-height:0;display:flex;flex-direction:column}\
.ocStage{position:relative;flex:none;height:42%;min-height:170px;overflow:hidden;border-bottom:1px solid rgba(80,160,255,.2)}\
.ocStage canvas{position:absolute;inset:0;width:100%;height:100%;z-index:2}\
.ocFloor{position:absolute;left:-30%;right:-30%;bottom:-10%;height:60%;z-index:1;background:linear-gradient(rgba(60,140,255,.28) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(60,140,255,.28) 1px,transparent 1px) 0 0/34px 100%;transform:perspective(260px) rotateX(62deg);transform-origin:50% 100%;mask-image:linear-gradient(transparent,#000 70%);-webkit-mask-image:linear-gradient(transparent,#000 70%);animation:ocFl 3s linear infinite}\
@keyframes ocFl{to{background-position:0 26px,34px 0}}\
.ocStage::before{content:"";position:absolute;left:50%;top:48%;width:60%;aspect-ratio:1;transform:translate(-50%,-50%);background:radial-gradient(circle,rgba(70,150,255,.35),transparent 65%);z-index:1;filter:blur(8px)}\
.ocTools{position:absolute;left:.4rem;bottom:.4rem;z-index:4;display:flex;gap:.3rem;flex-wrap:wrap}\
.ocTools button{padding:.3rem .55rem;font-size:.56rem;font-weight:900;letter-spacing:.06em;border:1px solid rgba(120,180,255,.4)!important;border-radius:.5rem;background:rgba(6,16,46,.75)!important;backdrop-filter:blur(4px)}\
.ocPad{position:absolute;right:.4rem;bottom:.4rem;z-index:4;display:none;grid-template-columns:repeat(4,2.1rem);gap:.25rem}.ocPad.on{display:grid}\
.ocPad button{height:1.85rem;font-weight:900;font-size:.72rem;border:1px solid rgba(255,210,63,.5)!important;border-radius:.45rem;background:rgba(40,28,0,.7)!important;color:#ffd23f}\
.ocPanel{flex:1;min-height:0;display:flex;flex-direction:column}\
.ocTabs{display:flex;flex:none;gap:.25rem;padding:.4rem .5rem;overflow-x:auto;scrollbar-width:none}.ocTabs::-webkit-scrollbar{display:none}\
.ocTabs button{flex:1;min-width:3.6rem;display:flex;flex-direction:column;align-items:center;gap:.1rem;padding:.35rem .3rem;font-size:.5rem;font-weight:900;letter-spacing:.1em;border:1px solid rgba(120,160,255,.25)!important;border-radius:.7rem;color:#8aa0d6;background:rgba(8,18,50,.6)!important}\
.ocTabs button span{font-size:1rem;line-height:1}\
.ocTabs button.on{color:#07102a;background:linear-gradient(180deg,#ffe27a,#f0a81c)!important;border-color:#ffe27a!important;box-shadow:0 0 1em rgba(255,200,60,.45)}\
.ocPn{flex:1;min-height:0;overflow-y:auto;padding:.3rem .6rem 1.2rem;-webkit-overflow-scrolling:touch}\
.ocCard{margin:.45rem 0;padding:.7rem .8rem;border-radius:.9rem;border:1px solid rgba(110,170,255,.28);background:linear-gradient(160deg,rgba(24,44,100,.55),rgba(6,14,40,.7));box-shadow:0 .4rem 1.4rem rgba(0,0,0,.35)}\
.ocCard h3,.ocCard h4{margin:0 0 .25rem;letter-spacing:.08em;color:#fff}.ocCard p{margin:.2rem 0;font-size:.74rem;color:#a9bbe6;line-height:1.35}.mu{color:#6f89c9!important;font-size:.66rem!important}\
.ocHero{border-color:rgba(255,210,63,.4);background:linear-gradient(160deg,rgba(60,40,10,.45),rgba(6,14,40,.7))}\
.ocConn{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap}.ocCT{flex:1;min-width:9rem}\
.ocRadar{position:relative;width:4.4rem;height:4.4rem;display:flex;align-items:center;justify-content:center;flex:none}.ocRadar b{font-size:1.7rem;z-index:2}\
.ocRadar i{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(80,170,255,.55);opacity:.5}.ocRadar.go i{animation:ocRd 1.8s infinite}.ocRadar.go i:nth-child(2){animation-delay:.6s}.ocRadar.go i:nth-child(3){animation-delay:1.2s}.ocRadar.ok i{border-color:rgba(70,255,160,.7);box-shadow:0 0 .8em rgba(70,255,160,.5)}\
@keyframes ocRd{0%{transform:scale(.35);opacity:.9}100%{transform:scale(1.25);opacity:0}}\
.ocB{padding:.55rem .9rem;border-radius:.7rem;font-weight:900;font-size:.68rem;letter-spacing:.07em;border:1px solid rgba(130,180,255,.45)!important;background:linear-gradient(180deg,rgba(40,70,150,.7),rgba(14,28,80,.8))!important;color:#dbe8ff;box-shadow:0 0 .8em rgba(60,130,255,.25)}\
.ocB.big{width:100%;padding:.85rem;font-size:.85rem;color:#07102a;background:linear-gradient(180deg,#ffe27a,#f0a81c)!important;border-color:#ffe27a!important;box-shadow:0 0 1.2em rgba(255,200,60,.4)}\
.ocB.red{border-color:rgba(255,100,120,.6)!important;color:#ffb3c1}\
.ocBtns{display:flex;flex-wrap:wrap;gap:.4rem;margin:.45rem 0}.ocBtns .ocB{flex:1 1 7rem}\
.ocList{display:flex;flex-direction:column;gap:.35rem;margin:.4rem 0}\
.ocDev{display:flex;align-items:center;gap:.6rem;padding:.55rem .7rem;border-radius:.8rem;border:1px solid rgba(110,150,255,.2);background:rgba(10,20,56,.6)}.ocDev .ic{font-size:1.3rem;width:1.6rem;text-align:center}.ocDev div{flex:1;min-width:0}.ocDev b{display:block;font-size:.82rem}.ocDev small{display:block;font-size:.6rem;color:#7d93cc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\
.ocDev em{font-style:normal;font-size:.55rem;font-weight:900;letter-spacing:.1em;padding:.2rem .45rem;border-radius:.4rem;background:rgba(60,255,160,.15);color:#6dffb8;border:1px solid rgba(60,255,160,.4)}\
.ocDev.cube{border-color:rgba(255,210,63,.5);background:linear-gradient(90deg,rgba(60,44,8,.55),rgba(10,20,56,.6));box-shadow:0 0 1em rgba(255,200,60,.15)}\
.ocNote{margin:.5rem 0;font-size:.68rem;color:#8da2d8;line-height:1.4}\
.ocTmBox{margin:.4rem 0;padding:.7rem .5rem .6rem;text-align:center;border-radius:1rem;border:1px solid rgba(110,170,255,.3);background:linear-gradient(180deg,rgba(14,30,76,.7),rgba(4,10,30,.8));position:relative}\
.ocTm{font-size:3.6rem;font-weight:900;font-variant-numeric:tabular-nums;font-family:ui-monospace,Menlo,Consolas,monospace;color:#8aa0d6;line-height:1.05;text-shadow:0 0 .5em rgba(100,160,255,.3)}\
.ocSt{font-size:.66rem;letter-spacing:.06em;color:#8aa0d6;margin:.2rem 0}.ocMeta{display:flex;justify-content:center;gap:1.2rem;font-size:.7rem;font-weight:800;color:#6f89c9}\
.ocTmBox.scr .ocTm{color:#ffb35c;text-shadow:0 0 .6em rgba(255,150,40,.5)}.ocTmBox.rdy .ocTm{color:#5dffb4;text-shadow:0 0 .7em rgba(60,255,160,.7)}.ocTmBox.rdy{border-color:#3dff9f;box-shadow:0 0 1.6em rgba(60,255,160,.35)}\
.ocTmBox.run .ocTm{color:#fff;text-shadow:0 0 .7em rgba(255,255,255,.55)}.ocTmBox.dn .ocTm{color:#5fe6ff;text-shadow:0 0 .8em rgba(60,220,255,.7)}.ocTmBox.dn{border-color:#5fe6ff;box-shadow:0 0 1.6em rgba(60,220,255,.35)}\
.ocBestTag{position:absolute;top:.4rem;right:.5rem;font-size:.55rem;font-weight:900;letter-spacing:.1em;padding:.2rem .5rem;border-radius:2rem;background:linear-gradient(180deg,#ffe27a,#f0a81c);color:#07102a}\
.ocScrHd{display:flex;justify-content:space-between;align-items:baseline;gap:.5rem;font-size:.62rem;letter-spacing:.1em;color:#8aa0d6;margin:.25rem 0}.ocScrHd b{color:#cfe0ff}\
.ocScrL{display:flex;flex-wrap:wrap;gap:.3rem .45rem;font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:800;font-size:.95rem;line-height:1.5}.ocScrL span{color:#7d93cc;padding:0 .15rem;border-radius:.25rem}.ocScrL span.dn{color:#38d98a;text-decoration:line-through;opacity:.55}.ocScrL span.nx{color:#07102a;background:#ffd23f;box-shadow:0 0 .7em rgba(255,200,60,.7)}.ocScrL.st{font-size:.76rem;color:#b9c9ee;word-break:break-word}\
.ocRow{display:flex;align-items:baseline;gap:.6rem;padding:.25rem 0;border-top:1px solid rgba(255,255,255,.06)}.ocRow b{font-size:1rem;font-variant-numeric:tabular-nums;color:#fff}.ocRow small{color:#7d93cc;font-size:.62rem}\
.ocStats{display:grid;grid-template-columns:repeat(3,1fr);gap:.35rem;margin:.4rem 0}.ocStats>div{padding:.45rem .3rem;text-align:center;border-radius:.7rem;border:1px solid rgba(110,170,255,.25);background:rgba(10,22,60,.6)}.ocStats small{display:block;font-size:.5rem;letter-spacing:.12em;color:#7d93cc}.ocStats b{font-size:.95rem;font-variant-numeric:tabular-nums;color:#ffd23f}.ocStats.sm b{font-size:.8rem;color:#fff}\
.ocBig{font-size:2.2rem!important;color:#5fe6ff!important;font-variant-numeric:tabular-nums;text-shadow:0 0 .6em rgba(60,220,255,.6)}\
.ocHist{display:flex;align-items:center;gap:.7rem;padding:.5rem .7rem;border-radius:.8rem;border:1px solid rgba(110,150,255,.2);background:rgba(10,20,56,.6)}.ocHist b{font-size:1.1rem;min-width:4.3rem;font-variant-numeric:tabular-nums}.ocHist div{flex:1;min-width:0}.ocHist small{display:block;font-size:.58rem;color:#7d93cc}.ocHist em{font-style:normal;font-size:.55rem;font-weight:900;padding:.2rem .4rem;border-radius:.4rem}.ocHist em.w{background:rgba(60,255,160,.15);color:#6dffb8}.ocHist em.l{background:rgba(255,80,110,.15);color:#ff9db0}\
.ocJoin{display:flex;gap:.4rem;margin:.4rem 0}.ocJoin input{flex:1;min-width:0;padding:.6rem;border-radius:.7rem;border:1px solid rgba(110,170,255,.4);background:rgba(6,14,40,.8);color:#fff;font-size:1rem;letter-spacing:.3em;text-align:center;font-family:ui-monospace,Menlo,monospace}\
.ocVs{display:flex;align-items:stretch;gap:.4rem;margin:.4rem 0}.ocPl{flex:1;padding:.55rem .4rem;text-align:center;border-radius:.8rem;border:1px solid rgba(110,170,255,.3);background:rgba(10,22,60,.7)}.ocPl b{display:block;font-size:.85rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ocPl small{font-size:.62rem;color:#7d93cc;font-weight:800}.ocPl.rdy{border-color:#3dff9f;box-shadow:0 0 1em rgba(60,255,160,.3)}.ocPl.rdy small{color:#6dffb8}\
.ocVsMid{align-self:center;font-weight:900;color:#ff6b86;letter-spacing:.1em;text-shadow:0 0 .8em rgba(255,70,110,.7)}\
.ocRoomCode{text-align:center;font-size:.7rem;color:#8aa0d6;letter-spacing:.08em}.ocRoomCode b{font-size:1.3rem;color:#ffd23f;letter-spacing:.3em;text-shadow:0 0 .6em rgba(255,200,60,.6)}\
.ocCd{display:none;text-align:center;font-size:3.2rem;font-weight:900;color:#ffd23f;text-shadow:0 0 .8em rgba(255,190,40,.9)}.ocCd.on{display:block;animation:ocPop .5s}.ocCd.fin{font-size:1.2rem;color:#5fe6ff}\
@keyframes ocPop{0%{transform:scale(1.8);opacity:0}100%{transform:scale(1);opacity:1}}\
.ocWin{text-align:center}.ocWin.W{border-color:#ffd23f;box-shadow:0 0 2rem rgba(255,200,60,.4)}.ocWin h2{margin:0;font-size:1.5rem}.ocWin.W h2{color:#ffd23f}.ocWin.L h2{color:#ff9db0}\
.ocWatch{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-top:.4rem}.ocWb{border-radius:.9rem;border:1px solid rgba(110,170,255,.3);background:linear-gradient(180deg,rgba(14,30,76,.6),rgba(4,10,30,.8));padding:.4rem;text-align:center}.ocWb canvas{width:100%;aspect-ratio:1;display:block}.ocWn{font-weight:900;font-size:.8rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ocWt{font-weight:900;font-size:1rem;color:#5fe6ff}\
#oc.spec .ocStage{display:none}\
html.ocOpen #mode{visibility:hidden}\
@media (orientation:landscape){\
.ocBody{flex-direction:row}.ocStage{width:46%;height:auto;min-height:0;border-bottom:0;border-right:1px solid rgba(80,160,255,.2)}.ocPanel{flex:1}\
.ocHd{padding:.3rem .6rem}.ocTt{font-size:.85rem}.ocTm{font-size:2.8rem}.ocTabs button{flex-direction:row;gap:.3rem;justify-content:center;font-size:.55rem}.ocTabs button span{font-size:.85rem}\
.ocStage canvas{max-height:100%}#oc.spec .ocStage{display:none}\
}';
function injectCss(){if(document.getElementById('ocCss'))return;var s=document.createElement('style');s.id='ocCss';s.textContent=CSS;document.head.appendChild(s)}
injectCss();
window.TCA_OC={open:function(){injectCss();open()},close:close,isOpen:function(){return !!R&&R.classList.contains('on')},back:back};
var oldBack=window.tcaBack;window.tcaBack=function(){if(window.TCA_OC.isOpen()){back();return'y'}return oldBack?oldBack():'n'};
})();
