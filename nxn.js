/* TCA TIMER - NxN ENGINE + BIG CUBE SOLVER (v2.20). 2x2 to 7x7, fully offline, no libraries.
   TCA_NXN_FACTORY() is one self contained function (so the solver can also run it inside a Web Worker through .toString()).
   - model(n): sticker model of an NxN cube. Sticker i = face*n*n + row*n + col, faces in the order U R F D L B (same as the flat net).
   - moves: "R", "R'", "R2", slices "2R" (the 2nd layer from the R face), wide "Rw" (2 layers) and "3Rw" (3 layers).
   - solveBig(n, faces): REDUCTION for 4x4..7x7: 1) CENTRES, 2) pair the EDGES, 3) solve it like a 3x3 (the outer turns are given by a
     callback), 4) fix the parity of even cubes. Every step is found by search over short commutators and is verified by simulation. */
function TCA_NXN_FACTORY(){
'use strict';
var FD={U:{n:[0,1,0],r:[1,0,0],d:[0,0,1]},R:{n:[1,0,0],r:[0,0,-1],d:[0,-1,0]},F:{n:[0,0,1],r:[1,0,0],d:[0,-1,0]},
        D:{n:[0,-1,0],r:[1,0,0],d:[0,0,-1]},L:{n:[-1,0,0],r:[0,0,1],d:[0,-1,0]},B:{n:[0,0,-1],r:[-1,0,0],d:[0,-1,0]}};
var FL='URFDLB',OPP={U:'D',D:'U',R:'L',L:'R',F:'B',B:'F'};
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function rot90(v,k,dir){var c=cross(k,v),d=dot(k,v);return[Math.round(dir*c[0]+k[0]*d),Math.round(dir*c[1]+k[1]*d),Math.round(dir*c[2]+k[2]*d)]}

var MODELS={};
function model(n){
  if(MODELS[n])return MODELS[n];
  var T=6*n*n,P=[],key={},f,r,c,i;
  for(f=0;f<6;f++){var F=FD[FL[f]];for(r=0;r<n;r++)for(c=0;c<n;c++){
    var a=2*c-(n-1),b=2*r-(n-1);i=f*n*n+r*n+c;
    var p=[F.n[0]*n+F.r[0]*a+F.d[0]*b,F.n[1]*n+F.r[1]*a+F.d[1]*b,F.n[2]*n+F.r[2]*a+F.d[2]*b];
    P[i]=p;key[p.join()]=i}}
  var M={n:n,T:T,P:P,idx:key,pc:{}};
  MODELS[n]=M;return M}
function faceOf(M,i){return Math.floor(i/(M.n*M.n))}

/* a move: {f:'R', lo:0, hi:0, d:1}  f = face the layers are counted from, lo..hi = layer depths (0 = outer), d = 1 clockwise (seen from the face), -1 counter clockwise, 2 half */
function mkey(m){return m.f+m.lo+'.'+m.hi+'.'+m.d}
function movePerm(M,m){
  var k=mkey(m),hit=M.pc[k];if(hit)return hit;
  var n=M.n,kv=FD[m.f].n,perm=new Int16Array(M.T),i,dir=m.d===-1?1:-1,times=m.d===2?2:1;
  for(i=0;i<M.T;i++){
    var p=M.P[i],v=Math.max(-(n-1),Math.min(n-1,dot(p,kv))),depth=(n-1-v)/2;
    if(depth>=m.lo&&depth<=m.hi){for(var t=0;t<times;t++)p=rot90(p,kv,dir);perm[i]=M.idx[p.join()]}else perm[i]=i}
  M.pc[k]=perm;return perm}
function applyPerm(col,perm){var out=new Uint8Array(col.length);for(var i=0;i<col.length;i++)out[perm[i]]=col[i];return out}
function applyMove(M,col,m){return applyPerm(col,movePerm(M,m))}
function invMove(m){return{f:m.f,lo:m.lo,hi:m.hi,d:m.d===2?2:-m.d}}
function invSeq(s){var o=[];for(var i=s.length-1;i>=0;i--)o.push(invMove(s[i]));return o}
function applySeq(M,col,seq){for(var i=0;i<seq.length;i++)col=applyMove(M,col,seq[i]);return col}

/* text <-> move */
function parseMove(tok,n){
  var b=/^([MES])(['2]?)$/.exec(tok);
  if(b){if(!n)return null;var bd=b[2]==="'"?-1:b[2]==='2'?2:1;return{f:b[1]==='M'?'L':b[1]==='E'?'D':'F',lo:1,hi:n-2,d:bd}}
  var m=/^(\d*)([UDLRFB])(w?)(['2]?)$/.exec(tok);if(!m)return null;
  var d=m[4]==="'"?-1:m[4]==='2'?2:1;
  if(m[3]){var w=m[1]?parseInt(m[1],10):2;return{f:m[2],lo:0,hi:w-1,d:d}}
  var l=m[1]?parseInt(m[1],10):1;return{f:m[2],lo:l-1,hi:l-1,d:d}}
function normMove(n,m){   /* a single layer deeper than the middle is named from the opposite face; the block of all the inner layers is M / E / S */
  if(n>3&&m.lo===1&&m.hi===n-2||n===3&&m.lo===1&&m.hi===1&&0){
    var f=m.f,d=m.d;if(f==='R'||f==='U'||f==='B'){f=OPP[f];d=d===2?2:-d}return{f:f,lo:1,hi:n-2,d:d}}
  if(m.lo===m.hi&&m.lo>(n-1)/2)return{f:OPP[m.f],lo:n-1-m.lo,hi:n-1-m.lo,d:m.d===2?2:-m.d};
  return m}
function moveName(n,m){
  m=normMove(n,m);var s;
  if(m.lo===1&&m.hi===n-2&&n>3)s=m.f==='L'?'M':m.f==='D'?'E':'S';
  else if(m.lo===0&&m.hi===0)s=m.f;
  else if(m.lo===0)s=(m.hi>1?(m.hi+1):'')+m.f+'w';
  else s=(m.lo+1)+m.f;
  return s+(m.d===-1?"'":m.d===2?'2':'')}
function parseSeq(txt,n){var o=[],t=String(txt).trim().split(/\s+/),i;for(i=0;i<t.length;i++){if(!t[i])continue;var m=parseMove(t[i],n);if(!m)return null;o.push(m)}return o}
function seqName(n,seq){return seq.map(function(m){return moveName(n,m)}).join(' ')}
/* merge neighbours that turn the same layers, drop the ones that cancel */
function simplify(seq){
  var o=[],i;
  for(i=0;i<seq.length;i++){var m=seq[i],l=o[o.length-1];
    if(l&&l.f===m.f&&l.lo===m.lo&&l.hi===m.hi){var q=((l.d===2?2:l.d)+(m.d===2?2:m.d)+8)%4;o.pop();if(q!==0)o.push({f:m.f,lo:m.lo,hi:m.hi,d:q===1?1:q===2?2:-1})}
    else o.push(m)}
  return o}

/* ---------------------------------------------------------------- geometry of the pieces */
function pieces(n){
  var M=model(n),corners=[],edges=[],f1,f2,f3,s1,s2,s3;
  var AX=[[1,0,0],[0,1,0],[0,0,1]],i;
  function sc(v,k){return[v[0]*k,v[1]*k,v[2]*k]}
  function add(a,b){return[a[0]+b[0],a[1]+b[1],a[2]+b[2]]}
  for(s1=-1;s1<=1;s1+=2)for(s2=-1;s2<=1;s2+=2)for(s3=-1;s3<=1;s3+=2){
    var k1=sc(AX[0],s1),k2=sc(AX[1],s2),k3=sc(AX[2],s3),ks=[k1,k2,k3],st=[];
    for(i=0;i<3;i++){var p=sc(ks[i],n),o;for(o=0;o<3;o++)if(o!==i)p=add(p,sc(ks[o],n-1));st.push(M.idx[p.join()])}
    corners.push(st)}
  var pairs=[[0,1],[0,2],[1,2]];
  pairs.forEach(function(pr){
    for(s1=-1;s1<=1;s1+=2)for(s2=-1;s2<=1;s2+=2){
      var ka=sc(AX[pr[0]],s1),kb=sc(AX[pr[1]],s2),e=AX[3-pr[0]-pr[1]],wings=[];
      for(var t=-(n-3);t<=n-3;t+=2){
        var pa=add(add(sc(ka,n),sc(kb,n-1)),sc(e,t)),pb=add(add(sc(kb,n),sc(ka,n-1)),sc(e,t));
        wings.push([M.idx[pa.join()],M.idx[pb.join()]])}
      edges.push({w:wings})}});
  return{corners:corners,edges:edges}}

/* ---------------------------------------------------------------- candidate algorithms (commutators with a setup), built ONCE per size */
function unitMoves(n){
  var out={outer:[],slice:[],slice2:[],wide:[]},fs='URFDLB',a,k,w;
  for(a=0;a<6;a++){[1,-1,2].forEach(function(d){out.outer.push({f:fs[a],lo:0,hi:0,d:d})})}
  ['R','U','F'].forEach(function(f){for(k=1;k<=n-2;k++){[1,-1].forEach(function(d){out.slice.push({f:f,lo:k,hi:k,d:d})});out.slice2.push({f:f,lo:k,hi:k,d:2})}});
  fs.split('').forEach(function(f){for(w=2;w<=n-1;w++){[1,-1].forEach(function(d){out.wide.push({f:f,lo:0,hi:w-1,d:d})})}});
  return out}
function axisOf(f){return f==='U'||f==='D'?1:f==='R'||f==='L'?0:2}
function isCentreIdx(n,j){var r=Math.floor((j%(n*n))/n),c=j%n;return r>0&&r<n-1&&c>0&&c<n-1}
function isMiddleIdx(n,j){var r=Math.floor((j%(n*n))/n),c=j%n;return n%2===1&&r===(n-1)/2&&c===(n-1)/2}
function build(n,As,Bs,setups,keep){
  var M=model(n),T=M.T,list=[],seen={},id=new Int16Array(T),i;
  for(i=0;i<T;i++)id[i]=i;
  As.forEach(function(ma){Bs.forEach(function(mb){
    if(axisOf(ma.f)===axisOf(mb.f))return;
    var core=[ma,mb,invMove(ma),invMove(mb)];
    setups.forEach(function(su){
      var seq=simplify(su.concat(core,invSeq(su)));if(!seq.length)return;
      var L=id,tmp;
      for(var q=0;q<seq.length;q++){var pm=movePerm(M,seq[q]);tmp=new Int16Array(T);for(i=0;i<T;i++)tmp[pm[i]]=L[i];L=tmp}
      var to=[],from=[];for(i=0;i<T;i++)if(L[i]!==i){to.push(i);from.push(L[i])}
      if(!to.length||to.length>T/2)return;
      if(keep&&!keep(to))return;
      var k2=to.join()+'|'+from.join();
      if(seen[k2]!==undefined){var o=list[seen[k2]];if(o.seq.length<=seq.length)return;list[seen[k2]]=null}
      seen[k2]=list.length;
      list.push({seq:seq,len:seq.length,to:Int16Array.from(to),from:Int16Array.from(from)})})})});
  return list.filter(function(x){return x})}
/* kind 'pair': slice / wide turn against a face turn (moves lines of wings + centres around)   kind 'cen': two slices = pure centre 3-cycles */
function candidates(n,kind){
  var M=model(n),key='cand_'+kind;if(M[key])return M[key];
  var um=unitMoves(n),setups=[[]],res;
  um.outer.forEach(function(m){setups.push([m])});
  if(kind==='pair')res=build(n,um.slice,um.outer,setups);
  else if(kind==='cen')res=build(n,um.slice.concat(um.slice2),um.slice.concat(um.slice2),setups,function(to){for(var i=0;i<to.length;i++)if(!isCentreIdx(n,to[i])||isMiddleIdx(n,to[i]))return false;return true});
  else{ /* centre, deeper setups */
    var s2=setups.slice();um.outer.forEach(function(a){um.outer.forEach(function(b){if(a.f!==b.f)s2.push([a,b])})});
    res=build(n,um.slice,um.slice,s2,function(to){for(var i=0;i<to.length;i++)if(!isCentreIdx(n,to[i])||isMiddleIdx(n,to[i]))return false;return true})}
  M[key]=res;return res}

/* ---------------------------------------------------------------- reduction solver */
function slots(n){var M=model(n);if(M.slots)return M.slots;
  var pc=pieces(n),owner=new Int16Array(M.T).fill(-1),wid=0,wingOf=new Int16Array(M.T).fill(-1),W=[];
  pc.edges.forEach(function(e,si){e.w.forEach(function(w){W.push({s:si,a:w[0],b:w[1]});wingOf[w[0]]=wid;wingOf[w[1]]=wid;wid++})});
  M.slots={edges:pc.edges,corners:pc.corners,W:W,wingOf:wingOf};return M.slots}
var TGT=null,WIDE=false;
function slotScore(n,col,si,cnt){
  var S=slots(n),e=S.edges[si].w,best=0,i;
  if(TGT){var mw=e[(n-3)/2],tk=col[mw[0]]*6+col[mw[1]];for(i=0;i<e.length;i++)if(col[e[i][0]]*6+col[e[i][1]]===tk)best++;return best}
  cnt.fill(0);
  for(i=0;i<e.length;i++){var k=col[e[i][0]]*6+col[e[i][1]];if(++cnt[k]>best)best=cnt[k]}
  return best}
function totalScore(n,col){var cnt=new Uint8Array(36),t=0,S=slots(n);for(var s=0;s<12;s++)t+=slotScore(n,col,s,cnt);return t}
function pairIndex(n){
  var M=model(n);if(M.pidx)return M.pidx;
  var S=slots(n),list=candidates(n,'pair'),idx=[],i,k;
  for(i=0;i<M.T;i++)idx.push([]);
  var midW={};if(n%2===1)S.edges.forEach(function(e){var w=e.w[(n-3)/2];midW[w[0]]=1;midW[w[1]]=1});
  list.forEach(function(c,ci){
    var m={},bad=false;for(i=0;i<c.to.length;i++){var w=S.wingOf[c.to[i]];if(midW[c.to[i]])bad=true;if(w>=0)m[S.W[w].s]=1}
    c.sl=Object.keys(m).map(Number);c.mid=bad;
    if(!bad)for(i=0;i<c.to.length;i++){if(S.wingOf[c.to[i]]>=0)idx[c.to[i]].push(ci)}});
  M.pidx=idx;return idx}
/* wings whose key is not the majority key of their slot */
function badWings(n,col,res){
  var S=slots(n),cnt=new Uint8Array(36),bad=[],s,i;
  for(s=0;s<12;s++){var e=S.edges[s].w,bk=-1,bc=0;cnt.fill(0);
    if(TGT){var mw=e[(n-3)/2];bk=col[mw[0]]*6+col[mw[1]];for(i=0;i<e.length;i++)if(col[e[i][0]]*6+col[e[i][1]]===bk)bc++}
    else for(i=0;i<e.length;i++){var k=col[e[i][0]]*6+col[e[i][1]];if(++cnt[k]>bc){bc=cnt[k];bk=k}}
    res.base[s]=bc;
    for(i=0;i<e.length;i++)if(col[e[i][0]]*6+col[e[i][1]]!==bk){bad.push(e[i][0]);bad.push(e[i][1])}}
  return bad}
function greedyPair(n,col,out,look){
  var S=slots(n),want=12*(n-2),cnt=new Uint8Array(36),guard=0,list=candidates(n,'pair'),idx=pairIndex(n),M=model(n),i,k;
  var tmp=new Uint8Array(col),stamp=new Int32Array(list.length),st=0,res={base:new Int16Array(12)};
  function gather(bad){st++;var o=[];for(var q=0;q<bad.length;q++){var l=idx[bad[q]];for(var z=0;z<l.length;z++){var ci=l[z];if(stamp[ci]!==st){stamp[ci]=st;o.push(ci)}}}return o}
  while(guard++<300){
    var bad=badWings(n,col,res),tot=0;for(i=0;i<12;i++)tot+=res.base[i];
    if(tot>=want)return{col:col,done:true,score:tot};
    var base=res.base,cands=gather(bad),best=null,bs=-1e9;tmp.set(col);
    for(k=0;k<cands.length;k++){var c=list[cands[k]],to=c.to,from=c.from,j;
      for(j=0;j<to.length;j++)tmp[to[j]]=col[from[j]];
      var d=0;for(j=0;j<c.sl.length;j++)d+=slotScore(n,tmp,c.sl[j],cnt)-base[c.sl[j]];
      for(j=0;j<to.length;j++)tmp[to[j]]=col[to[j]];
      if(d>0){var sc=d*12-c.len;if(sc>bs){bs=sc;best=c}}}
    if(!best&&!look)return{col:col,done:false,score:tot};
    if(!best){
      /* two algorithms in a row: the first may break a pair, the second repairs it and gains */
      var b1=null,b2=null,bt=-1e9,t1=new Uint8Array(col),res2={base:new Int16Array(12)};
      var order=cands.slice(),LIM=WIDE?400:(look>1?look:(n>=7?90:140));
      if(order.length>LIM){for(i=order.length-1;i>0;i--){var jj=Math.floor(Math.random()*(i+1)),tt=order[i];order[i]=order[jj];order[jj]=tt}order.length=LIM}
      for(k=0;k<order.length;k++){var c1=list[order[k]],to1=c1.to,from1=c1.from,j2;
        for(j2=0;j2<to1.length;j2++)t1[to1[j2]]=col[from1[j2]];
        var bad2=badWings(n,t1,res2),tot1=0;for(i=0;i<12;i++)tot1+=res2.base[i];
        var c2s=gather(bad2),t2=new Uint8Array(t1);
        for(var q=0;q<c2s.length;q++){var cc=list[c2s[q]],y,dd=0;
          for(y=0;y<cc.to.length;y++)t2[cc.to[y]]=t1[cc.from[y]];
          for(y=0;y<cc.sl.length;y++)dd+=slotScore(n,t2,cc.sl[y],cnt)-res2.base[cc.sl[y]];
          for(y=0;y<cc.to.length;y++)t2[cc.to[y]]=t1[cc.to[y]];
          var gain=tot1+dd-tot;if(gain>0){var sc2=gain*12-c1.len-cc.len;if(sc2>bt){bt=sc2;b1=c1;b2=cc}}}
        for(j2=0;j2<to1.length;j2++)t1[to1[j2]]=col[to1[j2]]}
      if(!b1)return{col:col,done:false,score:tot};
      col=applySeq(M,col,b1.seq);b1.seq.forEach(function(m){out.push({m:m,ph:'EDGES'})});
      col=applySeq(M,col,b2.seq);b2.seq.forEach(function(m){out.push({m:m,ph:'EDGES'})});continue}
    col=applySeq(M,col,best.seq);best.seq.forEach(function(m){out.push({m:m,ph:'EDGES'})})}
  return{col:col,done:false,score:0}}
/* pairs all the wings. When the 3-cycles get stuck (a parity of the wings) a quarter turn of a slice (with a setup) changes the parity, then it goes on */
function singlesList(n){
  var M=model(n);if(M.singles)return M.singles;
  var um=unitMoves(n),setups=[[]],res=[],T=M.T,i;
  um.outer.forEach(function(m){if(m.d!==2)setups.push([m])});
  um.slice.concat(um.wide).forEach(function(m){setups.forEach(function(su){
    var seq=simplify(su.concat([m],invSeq(su)));if(!seq.length)return;
    if(n%2===1){var mid=(n-1)/2;for(var q=0;q<seq.length;q++){var x=seq[q];if(x.lo<=mid&&x.hi>=mid&&!(x.lo===0&&x.hi===0)&&!(x.lo===0&&x.hi===n-1))return}}
    res.push(seq)})});
  M.singles=res;return res}
function pairEdges(n,col,out,opt){
  opt=opt||{};var M=model(n),singles=singlesList(n),o1=[],seed=777,k;
  TGT=null;WIDE=!!opt.wide;
  if(n%2===1)TGT=true;
  function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff}
  var r=greedyPair(n,col,o1,true),round=0;
  if(!M.singleSets){M.singleSets=singles.map(function(sq){var L=new Int16Array(M.T),i;for(i=0;i<M.T;i++)L[i]=i;
    sq.forEach(function(m){var pm=movePerm(M,m),t=new Int16Array(M.T);for(i=0;i<M.T;i++)t[pm[i]]=L[i];L=t});
    var set=[];for(i=0;i<M.T;i++)if(L[i]!==i)set.push(i);return set})}
  while(!r.done&&round++<(opt.wide?10:4)){
    var res={base:new Int16Array(12)},bad=badWings(n,r.col,res),isBad={},i;
    bad.forEach(function(x){isBad[x]=1});
    var near=[],rest=[];
    for(k=0;k<singles.length;k++){var hit=false,set=M.singleSets[k];for(i=0;i<set.length;i++)if(isBad[set[i]]){hit=true;break}(hit?near:rest).push(k)}
    for(i=near.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=near[i];near[i]=near[j];near[j]=t}
    var pool=near.concat(rest.slice(0,40)),found=null,bestR=r,bestO=null;
    for(i=0;i<pool.length&&i<(opt.wide?160:50);i++){
      var sq=singles[pool[i]],c3=applySeq(M,r.col,sq),o2=sq.map(function(m){return{m:m,ph:'EDGES'}}),r2=greedyPair(n,c3,o2,30);
      if(r2.done){found=r2;bestO=o2;break}
      if(r2.score>bestR.score){bestR=r2;bestO=o2}}
    if(found){r=found}else if(bestO){r=bestR}else break;
    bestO.forEach(function(x){o1.push(x)})}
  if(!r.done){var o3=[],r3=greedyPair(n,r.col,o3,true);if(r3.score>=r.score){r=r3;o3.forEach(function(x){o1.push(x)})}}
  o1.forEach(function(x){out.push(x)});opt.cur=r.col;TGT=null;WIDE=false;return r.done}
function centresDone(n,col){var M=model(n);for(var j=0;j<M.T;j++)if(isCentreIdx(n,j)&&col[j]!==Math.floor(j/(n*n)))return false;return true}
function solveCentres(n,col,out,opt){
  opt=opt||{};var M=model(n),T=M.T,tgt=new Uint8Array(T),k,j,seed=12345;
  function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff}
  for(j=0;j<T;j++)tgt[j]=Math.floor(j/(n*n));
  var list=candidates(n,'cen'),guard=0,stuck=0;
  while(guard++<900){
    var bad=0;for(j=0;j<T;j++)if(isCentreIdx(n,j)&&!isMiddleIdx(n,j)&&col[j]!==tgt[j])bad++;
    if(!bad){opt.cur=col;return true}
    var best=null,bs=-1e9,pool=[];
    for(k=0;k<list.length;k++){var c=list[k],d=0,to=c.to,from=c.from;
      for(j=0;j<to.length;j++){var t=to[j];d+=(col[from[j]]===tgt[t]?1:0)-(col[t]===tgt[t]?1:0)}
      if(d>0){var sc=d*10-c.len;if(sc>bs){bs=sc;best=c}}
      else if(d>=-2&&d<=0)pool.push(c)}
    if(!best){
      /* stuck: look two algorithms ahead (the first one may break something, the second must repair it and gain) */
      var tmp=new Uint8Array(col),bt=0,b1=null,b2=null;
      if(!M.cidx){var ci=[];for(var ii=0;ii<T;ii++)ci.push([]);list.forEach(function(c,x){for(var y=0;y<c.to.length;y++)ci[c.to[y]].push(x)});M.cidx=ci}
      var ci2=M.cidx,wrong=[];for(j=0;j<T;j++)if(isCentreIdx(n,j)&&col[j]!==tgt[j])wrong.push(j);
      var seen=new Int32Array(list.length),stp=0;
      function gatherC(ws){stp++;var o=[];for(var q=0;q<ws.length;q++){var l=ci2[ws[q]];for(var z=0;z<l.length;z++)if(seen[l[z]]!==stp){seen[l[z]]=stp;o.push(l[z])}}return o}
      var first=gatherC(wrong),cap=(opt.wideC?100000:200);
      if(first.length>cap){for(k=first.length-1;k>0;k--){var jj=Math.floor(rnd()*(k+1)),tt=first[k];first[k]=first[jj];first[jj]=tt}first.length=cap}
      for(var fk=0;fk<first.length;fk++){var c1=list[first[fk]],t1=c1.to,f1=c1.from,d1=0,z;
        for(z=0;z<t1.length;z++){d1+=(col[f1[z]]===tgt[t1[z]]?1:0)-(col[t1[z]]===tgt[t1[z]]?1:0);tmp[t1[z]]=col[f1[z]]}
        var w2=[];for(j=0;j<T;j++)if(isCentreIdx(n,j)&&tmp[j]!==tgt[j])w2.push(j);
        var second=gatherC(w2);
        for(var q=0;q<second.length;q++){var c2=list[second[q]],d2=0,t2=c2.to,f2=c2.from,y;
          for(y=0;y<t2.length;y++)d2+=(tmp[f2[y]]===tgt[t2[y]]?1:0)-(tmp[t2[y]]===tgt[t2[y]]?1:0);
          var tot=d1+d2;if(tot>0){var sc2=tot*10-c1.len-c2.len;if(!b1||sc2>bt){bt=sc2;b1=c1;b2=c2}}}
        for(z=0;z<t1.length;z++)tmp[t1[z]]=col[t1[z]]}
      if(!b1&&!opt.wideC){opt.wideC=true;guard--;continue}
      if(!b1){
        /* three algorithms in a row */
        var b3=null,bt3=0,tA=new Uint8Array(col),tB=new Uint8Array(col);
        var first3=gatherC(wrong);
        if(first3.length>120){for(k=first3.length-1;k>0;k--){var j3=Math.floor(rnd()*(k+1)),t3=first3[k];first3[k]=first3[j3];first3[j3]=t3}first3.length=120}
        for(var a1=0;a1<first3.length&&!b3;a1++){var ca=list[first3[a1]],da=0,za;
          for(za=0;za<ca.to.length;za++){da+=(col[ca.from[za]]===tgt[ca.to[za]]?1:0)-(col[ca.to[za]]===tgt[ca.to[za]]?1:0);tA[ca.to[za]]=col[ca.from[za]]}
          var wA=[];for(j=0;j<T;j++)if(isCentreIdx(n,j)&&tA[j]!==tgt[j])wA.push(j);
          var secA=gatherC(wA);if(secA.length>120){for(k=secA.length-1;k>0;k--){var j4=Math.floor(rnd()*(k+1)),t4=secA[k];secA[k]=secA[j4];secA[j4]=t4}secA.length=120}
          for(var a2=0;a2<secA.length&&!b3;a2++){var cb=list[secA[a2]],db=0,zb;
            tB.set(tA);
            for(zb=0;zb<cb.to.length;zb++){db+=(tA[cb.from[zb]]===tgt[cb.to[zb]]?1:0)-(tA[cb.to[zb]]===tgt[cb.to[zb]]?1:0);tB[cb.to[zb]]=tA[cb.from[zb]]}
            var wB=[];for(j=0;j<T;j++)if(isCentreIdx(n,j)&&tB[j]!==tgt[j])wB.push(j);
            var thr=gatherC(wB);
            for(var a3=0;a3<thr.length;a3++){var cc3=list[thr[a3]],dc=0,zc;
              for(zc=0;zc<cc3.to.length;zc++)dc+=(tB[cc3.from[zc]]===tgt[cc3.to[zc]]?1:0)-(tB[cc3.to[zc]]===tgt[cc3.to[zc]]?1:0);
              if(da+db+dc>0){b3=[ca,cb,cc3];break}}}
          for(za=0;za<ca.to.length;za++)tA[ca.to[za]]=col[ca.to[za]]}
        if(b3){b3.forEach(function(c){col=applySeq(M,col,c.seq);c.seq.forEach(function(m){out.push({m:m,ph:'CENTRES'})})});opt.cur=col;opt.wideC=false;continue}
      }
      if(b1){col=applySeq(M,col,b1.seq);b1.seq.forEach(function(m){out.push({m:m,ph:'CENTRES'})});col=applySeq(M,col,b2.seq);b2.seq.forEach(function(m){out.push({m:m,ph:'CENTRES'})});opt.cur=col;opt.wideC=false;continue}
      /* nothing: take a random harmless-looking step sideways and try again */
      if(++stuck>60||!pool.length)break;
      best=pool[Math.floor(rnd()*pool.length)]}
    col=applySeq(M,col,best.seq);best.seq.forEach(function(m){out.push({m:m,ph:'CENTRES'})});opt.cur=col}
  opt.cur=col;return false}

/* the reduced 3x3: corners and one wing per edge slot, centres = their faces. Returns the 54 faces list of the 3x3 (engine order) */
function reduce3(n,col){
  var M=model(n),S=slots(n),M3=model(3),st=new Array(54),i;
  function to3(idx){var p=M.P[idx],q=[0,0,0];for(var a=0;a<3;a++){var v=p[a];q[a]=Math.abs(v)===n?(v>0?3:-3):Math.abs(v)===n-1?(v>0?2:-2):0}return M3.idx[q.join()]}
  for(i=0;i<54;i++)st[i]=-1;
  for(var f=0;f<6;f++)st[f*9+4]=f;
  S.corners.forEach(function(c){c.forEach(function(idx){st[to3(idx)]=col[idx]})});
  var ok=true;
  S.edges.forEach(function(e){var w=e.w[0],k0=col[w[0]]*6+col[w[1]];e.w.forEach(function(x){if(col[x[0]]*6+col[x[1]]!==k0)ok=false});st[to3(w[0])]=col[w[0]];st[to3(w[1])]=col[w[1]]});
  return{st:st,paired:ok}}
function isSolved(n,col){for(var j=0;j<col.length;j++)if(col[j]!==Math.floor(j/(n*n)))return false;return true}

/* parity algorithms of even cubes (tried one after the other, every try is simulated) */
function parityAlgs(n){
  var out=[],ws=[],w,names=[];
  for(w=2;w<=n/2;w++)ws.push(w);
  function r(w){return(w>2?w:'')+'Rw'}function l(w){return(w>2?w:'')+'Lw'}function u(w){return(w>2?w:'')+'Uw'}
  function oll(w){return(r(w)+"2 B2 U2 "+l(w)+" U2 "+r(w)+"' U2 "+r(w)+" U2 F2 "+r(w)+" F2 "+l(w)+"' B2 "+r(w)+"2")}
  function pll(w){return(r(w)+"2 U2 "+r(w)+"2 "+u(w)+"2 "+r(w)+"2 "+u(w)+"2")}
  var subsets=[],i;
  for(i=1;i<(1<<ws.length);i++){var s=[];for(var k=0;k<ws.length;k++)if(i&(1<<k))s.push(ws[k]);subsets.push(s)}
  subsets.sort(function(a,b){return a.length-b.length});
  subsets.forEach(function(s){out.push({n:'OLL '+s.join('+'),t:'flip',txt:s.map(oll).join(' ')})});
  subsets.forEach(function(s){out.push({n:'PLL '+s.join('+'),t:'swap',txt:s.map(pll).join(' ')})});
  subsets.forEach(function(s){out.push({n:'BOTH '+s.join('+'),t:'both',txt:s.map(oll).concat(s.map(pll)).join(' ')})});
  return out}


/* The colours the person taps are turned into FACE labels. Odd cubes: the middle sticker of a face names that face.
   Even cubes have no fixed centres, so the D, L and B colours of the down-left-back corner name D, L and B and the opposite colours (opp) name U, R and F. */
function relabel(n,col,opp){
  var M=model(n),map=new Array(6),used={},f,i;
  if(n%2===1){var h=(n-1)/2;for(f=0;f<6;f++)map[f]=col[f*n*n+h*n+h]}
  else{
    var pc=pieces(n),cor=null;
    pc.corners.forEach(function(c){var fs=c.map(function(x){return Math.floor(x/(n*n))}).sort().join();if(fs==='3,4,5')cor=c});
    cor.forEach(function(idx){map[Math.floor(idx/(n*n))]=col[idx]});
    map[0]=opp(map[3]);map[1]=opp(map[4]);map[2]=opp(map[5])}
  for(f=0;f<6;f++){if(map[f]===undefined||map[f]>5||used[map[f]])return null;used[map[f]]=1}
  var inv=[];for(f=0;f<6;f++)inv[map[f]]=f;
  var out=new Uint8Array(col.length);for(i=0;i<col.length;i++){if(inv[col[i]]===undefined)return null;out[i]=inv[col[i]]}
  return out}

/* the whole solve. solve3(st54) -> {sol:[{m:'R',ph:'CROSS'},...]} | {err:'flip'|'swap'|'bad'} ; returns {sol:[{m:token,ph}], ...} or {err} */
function solveBig(n,col0,solve3,progress){
  progress=progress||function(){};
  var M=model(n),col=new Uint8Array(col0),out=[],opt={},tries=0,fixes=n%2===0?parityAlgs(n):[],fi=0,i;
  for(i=0;i<M.T;i++)if(col[i]>5)return{err:'Colour every sticker first.'};
  /* when pairEdges changed col we must read it back: pairEdges / solveCentres return the new state in opt.cur */
  var o=[];
  opt.cur=col;progress('EDGES');
  if(!pairEdges(n,col,o,opt)){opt.wide=true;if(!pairEdges(n,opt.cur,o,opt))return{err:'edges'}}opt.wide=false;col=opt.cur;
  progress('CENTRES');
  if(!solveCentres(n,col,o,opt))return{err:'centres'};col=opt.cur;
  progress('REDUCED');
  var r3,attempt=0,cyc={flip:0,swap:0,bad:0};
  for(;;){
    var red=reduce3(n,col);
    if(!red.paired)return{err:'pairing'};
    r3=solve3(red.st);
    if(r3&&r3.sol)break;
    if(!r3||!fixes.length||attempt++>=14)return{err:r3&&r3.err||'bad'};
    /* parity of an even cube: try a parity algorithm that matches, re-pair, re-do the centres, look again */
    var kind=r3.err==='flip'||r3.err==='swap'?r3.err:'bad',pool=fixes.filter(function(c){return kind==='bad'?true:c.t===kind||c.t==='both'});
    progress('PARITY');var fx=pool[cyc[kind]++%pool.length];
    var seq=parseSeq(fx.txt,n),c2=applySeq(M,col,seq),o2=[];
    seq.forEach(function(m){o2.push({m:m,ph:'PARITY'})});
    opt.cur=c2;opt.wide=false;
    if(!pairEdges(n,c2,o2,opt)){opt.wide=true;if(!pairEdges(n,opt.cur,o2,opt)){opt.wide=false;continue}opt.wide=false}
    c2=opt.cur;
    if(!solveCentres(n,c2,o2,opt))continue;c2=opt.cur;
    col=c2;o2.forEach(function(x){o.push(x)})}
  /* apply the 3x3 solution (outer turns) */
  var sol3=r3.sol;
  sol3.forEach(function(s){var mv=parseMove(s.m,n);col=applyMove(M,col,mv);o.push({m:mv,ph:s.ph})});
  if(!isSolved(n,col))return{err:'verify'};
  /* merge neighbours */
  var res=[],last=null;
  o.forEach(function(x){var l=res[res.length-1];
    if(l&&l.ph===x.ph&&l.m.f===x.m.f&&l.m.lo===x.m.lo&&l.m.hi===x.m.hi){var q=((l.m.d===2?2:l.m.d)+(x.m.d===2?2:x.m.d)+8)%4;res.pop();if(q!==0)res.push({m:{f:x.m.f,lo:x.m.lo,hi:x.m.hi,d:q===1?1:q===2?2:-1},ph:x.ph})}
    else res.push(x)});
  return{sol:res.map(function(x){return{m:moveName(n,x.m),ph:x.ph}})}}

return{relabel:relabel,solveBig:solveBig,reduce3:reduce3,pairEdges:pairEdges,solveCentres:solveCentres,isSolved:isSolved,totalScore:totalScore,centresDone:centresDone,FL:FL,FD:FD,OPP:OPP,model:model,movePerm:movePerm,applyMove:applyMove,applySeq:applySeq,applyPerm:applyPerm,invMove:invMove,invSeq:invSeq,
  parseMove:parseMove,parseSeq:parseSeq,moveName:moveName,seqName:seqName,simplify:simplify,normMove:normMove,pieces:pieces,candidates:candidates,unitMoves:unitMoves,faceOf:faceOf,axisOf:axisOf}}
if(typeof module!=='undefined'&&module.exports)module.exports=TCA_NXN_FACTORY;
if(typeof window!=='undefined')window.TCA_NXN_FACTORY=TCA_NXN_FACTORY;
