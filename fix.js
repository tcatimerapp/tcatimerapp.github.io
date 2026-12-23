/* v2.23: picture saving in the app, card design, update preview */
(function(){
var M=new Map(),mk=URL.createObjectURL,ck=HTMLAnchorElement.prototype.click;
URL.createObjectURL=function(b){var u=mk.call(URL,b);if(b instanceof Blob){M.set(u,b);if(M.size>8)M.delete(M.keys().next().value)}return u};
HTMLAnchorElement.prototype.click=function(){var N=window.CubeNative,b=M.get(this.href),n=this.download;
  if(N&&N.saveMedia&&b&&n){var r=new FileReader();r.onload=function(){N.saveMedia(n,b.type||'application/octet-stream',String(r.result).split(',')[1])};r.readAsDataURL(b);return}
  return ck.call(this)};
window.tcaFx=function(c){var x=c.getContext('2d'),W=c.width,H=c.height,i,g;x.save();x.setTransform(1,0,0,1,0,0);
  x.globalCompositeOperation='screen';
  for(i=0;i<18;i++){x.beginPath();x.moveTo(W/2,H/2);x.arc(W/2,H/2,W+H,i*.349,i*.349+.09);x.fillStyle='rgba(90,120,255,.07)';x.fill()}
  [[0,0,'255,60,200'],[W,0,'0,220,255'],[0,H,'0,255,170'],[W,H,'255,190,40']].forEach(function(p){g=x.createRadialGradient(p[0],p[1],0,p[0],p[1],W*.45);g.addColorStop(0,'rgba('+p[2]+',.38)');g.addColorStop(1,'rgba('+p[2]+',0)');x.fillStyle=g;x.fillRect(0,0,W,H)});
  x.globalCompositeOperation='source-over';
  g=x.createLinearGradient(0,0,W,H);['#ff3cc8','#ffd54a','#2ff3c0','#38b6ff','#a46bff','#ff3cc8'].forEach(function(k,j){g.addColorStop(j/5,k)});
  x.strokeStyle=g;x.lineWidth=18;x.strokeRect(9,9,W-18,H-18);
  var col=['#ff4d4d','#ffd500','#00c46a','#2f7bff','#ff8a00','#fff'],s=Math.round(W/70);
  [[30,30,1,1],[W-30,30,-1,1],[30,H-30,1,-1],[W-30,H-30,-1,-1]].forEach(function(p){for(var a=0;a<3;a++)for(var b=0;a+b<3;b++){x.fillStyle=col[(a*2+b)%6];x.fillRect(p[0]+p[2]*a*(s+4)-(p[2]<0?s:0),p[1]+p[3]*b*(s+4)-(p[3]<0?s:0),s,s)}});
  x.restore()};
function prev(){['upNt','anT'].forEach(function(id){var t=document.getElementById(id);if(!t)return;var p=t.nextElementSibling;
  if(!p||p.className!=='updPrev'){p=document.createElement('div');p.className='updPrev';t.after(p);t.addEventListener('input',prev)}
  p.textContent=(id==='upNt'?'👁 PREVIEW · WHAT’S NEW\n':'👁 PREVIEW · ANNOUNCEMENT\n')+(t.value.trim()?(id==='upNt'?t.value.trim().split('\n').map(function(l){return '✦ '+l}).join('\n'):t.value):'(start typing)')+'\n'+t.value.length+' letters'})}
document.addEventListener('click',function(){setTimeout(prev,350);setTimeout(prev,1500)});
var st=document.createElement('style');st.textContent='.updPrev{white-space:pre-wrap;overflow-wrap:anywhere;margin:.5rem 0;padding:.8rem;border-radius:14px;border:1px solid #f5c542;background:linear-gradient(135deg,#14214f,#2a1450);color:#fff;font-weight:700}'
+'.setBody .grp{margin:.55rem 0 .25rem!important;padding:.75rem .8rem!important;border-radius:12px;background:rgba(61,139,255,.16);border:1px solid rgba(120,170,255,.3)}'
+'@media (orientation:portrait){.setTabs{display:grid!important;grid-template-columns:repeat(4,1fr);gap:.3rem;overflow:visible!important;flex:none}.setTabs .stab{min-width:0;font-size:.6rem;padding:.35rem .1rem}}'
+'.planPick{display:grid;grid-template-columns:repeat(3,1fr);gap:.4rem;margin:.5rem 0}.planPick button{padding:.6rem .2rem;border-radius:12px;border:2px solid var(--pc);background:rgba(3,8,34,.6);color:#fff;font-weight:800}.planPick button.on{background:var(--pc);color:#000}.planPick small{display:block}'
+'html.tmrun body *{animation-play-state:paused!important}';
document.head.appendChild(st);
})();
