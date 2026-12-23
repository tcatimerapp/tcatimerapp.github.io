/* TCA TIMER - SHOP: items are unlocked by completing QUESTS (no payment). Borders, name effects, banners, titles, extras. */
(function(){'use strict';
var TCA=window.TCA;if(!TCA)return;
var h=TCA.h;

/* ====================================================================== CSS (pure CSS animations: transform / opacity only) */
var CSS='\
.shAv{position:relative;width:var(--s,5.4rem);height:var(--s,5.4rem);flex:none;display:inline-block;--t:calc(var(--s,5.4rem)*.075)}\
.shPic{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:#0b1830;display:flex;align-items:center;justify-content:center}\
.shPic img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}\
.shPic svg{width:58%;height:58%;color:var(--mu)}\
.shRing,.shExt{position:absolute;pointer-events:none}\
.shRing{inset:calc(var(--t)*-1);contain:layout style}\
.shExt{inset:0}\
.shHalo{position:absolute;inset:calc(var(--t)*.4);border-radius:50%;box-shadow:0 0 calc(var(--s)*.2) calc(var(--s)*.02) var(--hc,transparent)}\
.shBand{position:absolute;inset:0;border-radius:50%;-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - var(--t)),#000 calc(100% - var(--t) + 1px));mask:radial-gradient(farthest-side,transparent calc(100% - var(--t)),#000 calc(100% - var(--t) + 1px));animation:shSpin var(--sp,8s) linear infinite;will-change:transform}\
.shBand.shRev,.shOrb.shRev{animation-direction:reverse}\
.shBand.shSt{animation:none;will-change:auto}\
.shOrb{position:absolute;inset:0;animation:shSpin var(--sp,10s) linear infinite;will-change:transform}\
.shDot{position:absolute;inset:0;transform:rotate(var(--r))}\
.shDot::before{content:"";position:absolute;left:50%;top:calc(var(--t)/2);width:var(--d);height:var(--d);margin:calc(var(--d)/-2) 0 0 calc(var(--d)/-2);background:var(--c,#fff);animation:shTw var(--tw,2.2s) ease-in-out infinite;animation-delay:var(--dl,0s)}\
.shDot.shNT::before{animation:none}\
.shpS::before{clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)}\
.shpD::before{border-radius:50%}\
.shpQ::before{border-radius:20%}\
.shpP::before{border-radius:70% 0 70% 0}\
.shPulse{animation:shPulse var(--pp,1.8s) ease-in-out infinite alternate}\
.shFlick{animation:shFlick 2.4s steps(1) infinite}\
.shAv:not(.shOn) .shRing *,.shAv:not(.shOn) .shRing *::before,.shAv:not(.shOn) .shExt *,.shAv:not(.shOn) .shExt{animation-play-state:paused!important}\
.shSaver .shRing *,.shSaver .shRing *::before,.shSaver .shExt,.shSaver .shExt *,.shSaver .shBnT::before,.shSaver .shBnT::after,.shSaver .shfxA{animation:none!important}\
@keyframes shSpin{to{transform:rotate(360deg)}}\
@keyframes shTw{0%,100%{opacity:.25;transform:scale(.55)}50%{opacity:1;transform:scale(1.2)}}\
@keyframes shPulse{from{opacity:.3}to{opacity:1}}\
@keyframes shFlick{0%,100%{opacity:1}8%{opacity:.25}12%{opacity:1}40%{opacity:.5}44%{opacity:1}70%{opacity:.35}74%{opacity:1}}\
@keyframes shBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-9%)}}\
@keyframes shShim{to{background-position:-200% 0}}\
@keyframes shGl{0%,100%{transform:translate(0)}20%{transform:translate(.06em,0)}22%{transform:translate(-.08em,.02em)}24%{transform:translate(0)}70%{transform:translate(-.05em,0)}72%{transform:translate(.07em,0)}74%{transform:translate(0)}}\
@keyframes shFall{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--x),var(--y)) rotate(var(--rt));opacity:0}}\
@keyframes shBtn{0%,100%{opacity:1}50%{opacity:.7}}\
@keyframes shFade{from{opacity:0}to{opacity:1}}\
.shExt .shCrown{position:absolute;left:50%;top:calc(var(--s)*-.3);width:calc(var(--s)*.52);height:calc(var(--s)*.4);margin-left:calc(var(--s)*-.26);animation:shBob 2.6s ease-in-out infinite}\
.shExt .shAngel{position:absolute;left:50%;top:calc(var(--s)*-.17);width:calc(var(--s)*.56);height:calc(var(--s)*.15);margin-left:calc(var(--s)*-.28);border:calc(var(--s)*.035) solid #ffe9a0;border-radius:50%;box-shadow:0 0 calc(var(--s)*.1) rgba(255,214,90,.9);animation:shBob 3s ease-in-out infinite}\
.shExt .shSp{position:absolute;width:calc(var(--s)*.15);height:calc(var(--s)*.15);background:#fff;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);animation:shTw 2s ease-in-out infinite}\
/* name effects */\
.shfx-glow{color:#ffe9a8!important;text-shadow:0 0 .35em rgba(255,194,51,.95),0 0 .9em rgba(255,194,51,.55)}\
.shfx-neon{color:#d6efff!important;text-shadow:0 0 .2em #5fb4ff,0 0 .6em #2f7dff,0 0 1.1em #2f7dff}\
.shfx-shimmer,.shfx-fire,.shfx-rainbow,.shfx-ice{color:transparent!important;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}\
.shfx-shimmer{background-image:linear-gradient(100deg,#ffb41f 20%,#fff8d6 40%,#ffd36b 50%,#fff8d6 60%,#ffb41f 80%);background-size:200% 100%;animation:shShim 2.6s linear infinite}\
.shfx-fire{background-image:linear-gradient(180deg,#fff3a0,#ffb21f 40%,#ff5a1f 75%,#d81f10)}\
.shfx-rainbow{background-image:linear-gradient(90deg,#ff4d6d,#ffb41f,#f4ff4d,#2bff88,#3dd5ff,#8a6bff,#ff4dd2,#ff4d6d);background-size:200% 100%;animation:shShim 4s linear infinite}\
.shfx-ice{background-image:linear-gradient(180deg,#ffffff,#bfe6ff 55%,#6fb7ff)}\
.shfx-glitch{color:#fff!important;text-shadow:.07em 0 #ff2d6f,-.07em 0 #00e5ff;animation:shGl 3s steps(1) infinite;display:inline-block}\
/* banners */\
.shBnT{position:relative}\
.shBnT>*{position:relative;z-index:1}\
.shBnT::before,.shBnT::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0}\
.shbn-royal{background:linear-gradient(135deg,#0c2a78,#1a46c8 45%,#c8921a)!important}\
.shbn-sunset{background:linear-gradient(135deg,#3a0f6e,#c2336b 55%,#ff9a3c)!important}\
.shbn-cubes{background:#0a1430!important}\
.shbn-cubes::before{background:conic-gradient(from 90deg at 50% 50%,#e8283a 0 25%,#1ed760 0 50%,#1f6fff 0 75%,#ffd500 0);background-size:1.2rem 1.2rem;opacity:.22;-webkit-mask:linear-gradient(135deg,#000,transparent 85%);mask:linear-gradient(135deg,#000,transparent 85%)}\
.shbn-grid{background:linear-gradient(180deg,#14043a,#2a0a66)!important}\
.shbn-grid::before{background:repeating-linear-gradient(90deg,rgba(255,60,220,.38) 0 1px,transparent 1px 1.3rem),repeating-linear-gradient(0deg,rgba(0,229,255,.38) 0 1px,transparent 1px 1.3rem);-webkit-mask:linear-gradient(180deg,transparent,#000);mask:linear-gradient(180deg,transparent,#000)}\
.shbn-stars{background:radial-gradient(ellipse at 30% 0,#14307a,#050a24 70%)!important}\
.shbn-stars::before{background-image:radial-gradient(1.5px 1.5px at 12% 30%,#fff,transparent),radial-gradient(1px 1px at 28% 70%,#cfe0ff,transparent),radial-gradient(1.5px 1.5px at 47% 22%,#ffe39a,transparent),radial-gradient(1px 1px at 63% 62%,#fff,transparent),radial-gradient(1.5px 1.5px at 81% 28%,#fff,transparent),radial-gradient(1px 1px at 92% 74%,#ffe39a,transparent);animation:shPulse 2.2s ease-in-out infinite alternate}\
.shbn-stars::after{background-image:radial-gradient(1px 1px at 6% 66%,#fff,transparent),radial-gradient(1.5px 1.5px at 20% 14%,#cfe0ff,transparent),radial-gradient(1px 1px at 39% 48%,#fff,transparent),radial-gradient(1.5px 1.5px at 57% 84%,#ffe39a,transparent),radial-gradient(1px 1px at 72% 16%,#fff,transparent),radial-gradient(1.5px 1.5px at 88% 52%,#cfe0ff,transparent);animation:shPulse 3.1s ease-in-out infinite alternate-reverse}\
.shbn-aurora{background:#04122e!important}\
.shbn-aurora::before{background:radial-gradient(ellipse at 20% 100%,rgba(0,255,157,.55),transparent 60%),radial-gradient(ellipse at 75% 0,rgba(154,92,255,.55),transparent 60%);animation:shPulse 3.4s ease-in-out infinite alternate}\
.shbn-aurora::after{background:radial-gradient(ellipse at 80% 100%,rgba(25,211,255,.5),transparent 60%),radial-gradient(ellipse at 15% 0,rgba(0,255,157,.45),transparent 60%);animation:shPulse 3.4s ease-in-out infinite alternate-reverse}\
.shbn-matrix{background:#021208!important}\
.shbn-matrix::before{background:repeating-linear-gradient(90deg,rgba(0,255,102,.32) 0 2px,transparent 2px .9rem);-webkit-mask:linear-gradient(180deg,#000,transparent);mask:linear-gradient(180deg,#000,transparent);animation:shPulse 1.6s steps(4) infinite alternate}\
.shTitle{display:inline-block;margin-top:.3rem;margin-left:.35rem;font-size:.6rem;font-weight:900;letter-spacing:.14em;color:var(--a);border:1px solid rgba(var(--ar),.55);border-radius:.4rem;padding:.12rem .45rem;background:rgba(var(--ar),.1);vertical-align:top}\
/* shop UI */\
.shTop{display:flex;gap:.8rem;align-items:center;margin:.5rem;padding:.8rem .8rem .8rem 1rem;border:1px solid var(--ln);border-radius:.9rem;background:linear-gradient(135deg,rgba(var(--ar),.12),rgba(var(--br),.14))}\
.shTop .shTx{flex:1;min-width:0}\
.shTop b{display:block;font-size:.95rem;letter-spacing:.06em}\
.shTop small{display:block;color:var(--mu);font-size:.68rem;line-height:1.4;margin-top:.2rem}\
.shEq{display:flex;gap:.25rem;flex-wrap:wrap;margin-top:.4rem}\
.shEq .chip{font-size:.58rem;padding:.2rem .4rem;max-width:none}\
.shTabs{display:flex;gap:.3rem;overflow-x:auto;padding:.1rem .5rem .4rem;scrollbar-width:none;-webkit-overflow-scrolling:touch}\
.shTabs::-webkit-scrollbar{display:none}\
.shTabs .chip{flex:none;max-width:none}\
.shGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(9.2rem,1fr));gap:.5rem;padding:.2rem .5rem .8rem}\
.shCard{position:relative;display:flex;flex-direction:column;align-items:center;gap:.28rem;text-align:center;min-width:0;padding:.55rem .45rem .5rem;border:1px solid rgba(var(--rr),.5);border-radius:.8rem;background:var(--pan);cursor:pointer}\
.shCard.eq{border-color:var(--grn);box-shadow:0 0 .8rem rgba(0,255,102,.25)}\
.shCard.rdy{border-color:var(--a);box-shadow:0 0 .9rem rgba(var(--ar),.4)}\
.shPrev{height:5.2rem;width:100%;display:flex;align-items:center;justify-content:center;position:relative}\
.shCard.lock .shPrev{opacity:.55}\
.shLk{position:absolute;top:.3rem;right:.4rem;font-size:.9rem;opacity:.9}\
.shNm{font-size:.78rem;font-weight:900;letter-spacing:.05em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}\
.shRar{font-size:.55rem;font-weight:900;letter-spacing:.16em;color:rgb(var(--rr))}\
.shQt{font-size:.62rem;color:var(--mu);line-height:1.3;min-height:1.6em}\
.shCard .pbar{width:100%;margin-top:.1rem}\
.shCard .chip,.shRow .chip{font-size:.7rem;padding:.3rem .6rem}\
.shBadge{font-size:.55rem;font-weight:900;letter-spacing:.14em;color:#03170a;background:var(--grn);border-radius:.3rem;padding:.08rem .35rem}\
.shGo{animation:shBtn 1.1s ease-in-out infinite}\
.shSamp{font-size:1.15rem;font-weight:900;letter-spacing:.05em;white-space:nowrap}\
.shSw{width:100%;height:3.4rem;border:1px solid var(--ln);border-radius:.6rem;display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:900;letter-spacing:.14em;color:#fff}\
.shRow{display:flex;gap:.6rem;align-items:center;margin:.3rem .5rem;padding:.5rem .6rem;border:1px solid rgba(var(--rr),.45);border-radius:.8rem;background:var(--pan)}\
.shRow.rdy{border-color:var(--a)}\
.shRow .shPrev{width:4.2rem;height:4.2rem;flex:none}\
.shRow .shTx{flex:1;min-width:0}\
.shRow b{display:block;font-size:.82rem}\
.shRow small{display:block;color:var(--mu);font-size:.66rem;line-height:1.3}\
.shDet{display:flex;flex-direction:column;align-items:center;gap:.4rem;text-align:center;padding:.3rem 0}\
.shDet .shPrev{height:8rem}\
.shConf{position:absolute;left:50%;top:40%;width:.45rem;height:.7rem;background:var(--c);animation:shFall 1.5s ease-out forwards;pointer-events:none}\
.shCel{position:relative;overflow:hidden}\
';
CSS+=[".shW{position:relative;display:inline-block;white-space:nowrap;line-height:1.15}", ".shT{display:inline-block;color:transparent;-webkit-text-fill-color:transparent;-webkit-background-clip:text;background-clip:text;background-size:300% 100%;transform-origin:50% 100%}", ".shSk{position:absolute;pointer-events:none;font-style:normal;line-height:1;font-size:.55em;color:var(--sc,#fff);-webkit-text-fill-color:var(--sc,#fff);left:var(--sx);top:var(--sy);text-shadow:0 0 .45em var(--sc,#fff);animation:shTw2 var(--st,2s) ease-in-out infinite;animation-delay:var(--sd,0s);opacity:0}", ".shSk.fall{animation-name:shPetF2}.shSk.up{animation-name:shEmb}", ".shSaver .shSk{animation:none!important;opacity:.7}", "@keyframes shTw2{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:1;transform:scale(1.2) rotate(25deg)}}", "@keyframes shPetF2{0%{opacity:0;transform:translate(0,-.3em) rotate(0)}15%{opacity:1}100%{opacity:0;transform:translate(.4em,1.2em) rotate(220deg)}}", "@keyframes shEmb{0%{opacity:0;transform:translateY(.3em) scale(.6)}25%{opacity:1}100%{opacity:0;transform:translateY(-1em) scale(.2)}}", "@keyframes shS3{to{background-position:-150% 0}}", "@keyframes shS4{to{background-position:-133.333% 0}}", "@keyframes shFlame{from{background-position:0 0;transform:scaleY(1)}to{background-position:0 100%;transform:scaleY(1.06)}}", "@keyframes shBob2{0%,100%{transform:translateY(0) rotate(-12deg)}50%{transform:translateY(-.12em) rotate(-6deg)}}", "@keyframes shHol{0%,100%{transform:translate(0)}6%{transform:translate(.04em,0)}7%{transform:translate(-.05em,.02em)}8%{transform:translate(0)}61%{transform:translate(-.03em,0)}62%{transform:translate(.05em,-.02em)}63%{transform:translate(0)}}", "@keyframes shScan{from{background-position:0 0}to{background-position:0 .4em}}", "@keyframes shThu{0%{opacity:1}8%{opacity:.35}10%{opacity:1}14%{opacity:.5}16%{opacity:1}62%{opacity:1}64%{opacity:.3}66%{opacity:1}70%{opacity:.6}72%{opacity:1}}", "@keyframes shVoid{from{text-shadow:0 0 .2em #7a2cff,0 0 .6em #4a12b8}to{text-shadow:0 0 .35em #c58cff,0 0 1.1em #7a2cff,0 0 1.8em #4a12b8}}", "@keyframes shNeon{0%{opacity:1}93%{opacity:.3}94%{opacity:1}96%{opacity:.4}97%{opacity:1}}", "@keyframes shGal{from{background-position:0 0,0 0,0 0,0 0,0 0}to{background-position:0 0,0 0,0 0,0 0,-150% 0}}", "@keyframes shEmp{from{background-position:200% 0,0 0}to{background-position:-100% 0,-150% 0}}", ".shf-chrome .shT{background-image:linear-gradient(100deg,#fff 0,#9aa6b8 12%,#fff 24%,#5c6a80 40%,#e8eef9 52%,#7a879c 64%,#fff 76%,#9aa6b8 88%,#fff 100%);animation:shS3 3s linear infinite;filter:drop-shadow(0 .06em .02em rgba(0,0,0,.7))}", ".shf-plasma .shT{background-image:linear-gradient(90deg,#ff2dd2,#7a5cff,#00e5ff,#2bff88,#ffe36b,#ff2dd2);background-size:400% 100%;animation:shS4 2.2s linear infinite;filter:drop-shadow(0 0 .3em rgba(255,45,210,.6))}", ".shf-liquidgold .shT{background-image:linear-gradient(100deg,#7a4b00 0,#ffd36b 18%,#fff6c0 30%,#ffd36b 42%,#9c6400 60%,#ffd36b 78%,#fff6c0 90%,#7a4b00 100%);animation:shS3 3.2s linear infinite;filter:drop-shadow(0 0 .35em rgba(255,194,51,.55)) drop-shadow(0 .05em 0 rgba(90,50,0,.7))}", ".shf-sakurabloom .shT{background-image:linear-gradient(100deg,#ffc2dc,#fff,#ff8fbf,#ffd9ea,#ffc2dc);animation:shS3 4s linear infinite;filter:drop-shadow(0 0 .3em rgba(255,130,190,.6))}", ".shf-neontokyo .shT{background:none;color:#fff;-webkit-text-fill-color:#fff;text-shadow:0 0 .08em #fff,0 0 .3em #ff2dd2,0 0 .8em #ff2dd2,.05em .05em 0 #00e5ff;animation:shNeon 4s steps(1) infinite}", ".shf-hologram .shT{background:none;color:#aef6ff;-webkit-text-fill-color:#aef6ff;text-shadow:-.035em 0 rgba(255,0,110,.75),.035em 0 rgba(0,255,255,.8),0 0 .4em rgba(0,229,255,.7);animation:shHol 3.2s steps(1) infinite}", ".shf-hologram::after{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.3) 0 1px,transparent 1px .2em);animation:shScan 1.4s linear infinite;pointer-events:none}", ".shf-thunderfx .shT{background:none;color:#e8f4ff;-webkit-text-fill-color:#e8f4ff;text-shadow:0 0 .15em #fff,0 0 .5em #4aa3ff,0 0 1em #2f7dff;animation:shThu 2.8s steps(1) infinite}", ".shf-infernofx .shT{background-image:linear-gradient(0deg,#b81408 0,#ff4a12 28%,#ff9a1f 55%,#ffe27a 80%,#fff6c0 100%);background-size:100% 220%;animation:shFlame 1.1s ease-in-out infinite alternate;filter:drop-shadow(0 0 .3em rgba(255,90,20,.8))}", ".shf-royalvelvet .shT{background-image:linear-gradient(100deg,#5b1a8a 0,#a35cff 18%,#ffd36b 36%,#fff6c0 44%,#ffd36b 52%,#a35cff 70%,#5b1a8a 100%);animation:shS3 3.6s linear infinite;filter:drop-shadow(0 0 .3em rgba(255,194,51,.6))}", ".shf-royalvelvet::before,.shf-emperor::before{content:\"\\1F451\";position:absolute;left:-.15em;top:-.85em;font-size:.7em;animation:shBob2 2.4s ease-in-out infinite;transform:rotate(-12deg)}", ".shf-jadedragon .shT{background-image:linear-gradient(100deg,#0b6b3a,#35e08f 20%,#e8ffd0 30%,#ffd36b 42%,#35e08f 56%,#0b6b3a 70%,#9bffd0 85%,#0b6b3a);animation:shS3 3.4s linear infinite;filter:drop-shadow(0 0 .35em rgba(40,220,140,.6))}", ".shf-galaxytext .shT{background-image:radial-gradient(1px 1px at 12% 30%,#fff,transparent),radial-gradient(1px 1px at 40% 70%,#fff,transparent),radial-gradient(1.2px 1.2px at 65% 25%,#fff,transparent),radial-gradient(1px 1px at 85% 60%,#fff,transparent),linear-gradient(100deg,#3a8bff,#9a5cff 25%,#ff4de0 50%,#52e0ff 75%,#3a8bff);background-size:auto,auto,auto,auto,300% 100%;animation:shGal 4s linear infinite;filter:drop-shadow(0 0 .4em rgba(150,70,255,.7))}", ".shf-voidwalker .shT{background:none;color:#12001f;-webkit-text-fill-color:#12001f;-webkit-text-stroke:.03em #b46bff;animation:shVoid 2.6s ease-in-out infinite alternate}", ".shf-celestialfx .shT{background-image:linear-gradient(100deg,#fff,#cfe4ff 20%,#ffe9a8 34%,#fff 48%,#bcd8ff 64%,#ffe9a8 80%,#fff);animation:shS3 3s linear infinite;filter:drop-shadow(0 0 .35em rgba(255,255,255,.8)) drop-shadow(0 0 .9em rgba(120,170,255,.6))}", ".shf-diamondprism .shT{background-image:linear-gradient(110deg,#fff 0,#9ff4ff 14%,#d6b3ff 28%,#fff 42%,#a9ffd9 56%,#ffd1f3 70%,#9ff4ff 84%,#fff 100%);animation:shS3 2.8s linear infinite;filter:drop-shadow(0 0 .35em rgba(120,230,255,.7)) drop-shadow(0 0 .08em #fff)}", ".shf-emperor .shT{background-image:linear-gradient(110deg,transparent 40%,rgba(255,255,255,.95) 50%,transparent 60%),linear-gradient(100deg,#7a4b00,#ffd36b 20%,#fff6c0 32%,#ffd36b 44%,#c9831a 60%,#ffd36b 76%,#7a4b00);background-size:250% 100%,300% 100%;animation:shEmp 3s linear infinite;filter:drop-shadow(0 0 .3em rgba(255,194,51,.9)) drop-shadow(0 0 .8em rgba(160,60,255,.6))}", ".shbn-sakuranight{background:linear-gradient(180deg,#1a0a3a,#7a2a7a 60%,#ff9f8a)!important}", ".shbn-sakuranight::before{background-image:radial-gradient(circle,#ffc2dc 0 2px,transparent 3px),radial-gradient(circle,#fff 0 1.5px,transparent 2.5px);background-size:2.2rem 2.2rem,3.1rem 3.1rem;animation:shBnFall 6s linear infinite}", ".shbn-sakuranight::after{background:radial-gradient(circle at 82% 28%,#fff0f6 0 9%,rgba(255,200,230,.35) 10%,transparent 32%)}", "@keyframes shBnFall{from{background-position:0 0,0 0}to{background-position:-1rem 2.2rem,-.6rem 3.1rem}}", ".shbn-neoncity{background:linear-gradient(180deg,#0b0520,#3a0a5a)!important}", ".shbn-neoncity::before{background:repeating-linear-gradient(90deg,rgba(255,45,210,.55) 0 .22rem,transparent .22rem 1.1rem);-webkit-mask:linear-gradient(0deg,#000,transparent 70%);mask:linear-gradient(0deg,#000,transparent 70%);animation:shPulse 1.8s ease-in-out infinite alternate}", ".shbn-neoncity::after{background:linear-gradient(180deg,transparent 40%,rgba(0,229,255,.3) 50%,transparent 60%);background-size:100% 220%;animation:shScanY 3s linear infinite}", "@keyframes shScanY{from{background-position:0 100%}to{background-position:0 -100%}}", ".shbn-dragonfire{background:#2a0606!important}", ".shbn-dragonfire::before{background:radial-gradient(ellipse at 50% 120%,#ff6a1a,transparent 62%),radial-gradient(ellipse at 18% 130%,#ffd23a,transparent 50%),radial-gradient(ellipse at 85% 125%,#ff3a1a,transparent 52%);animation:shPulse 1.1s ease-in-out infinite alternate}", ".shbn-dragonfire::after{background:linear-gradient(100deg,transparent 40%,rgba(255,220,120,.4) 50%,transparent 60%);background-size:250% 100%;animation:shShim 3s linear infinite}", ".shbn-galaxybn{background:radial-gradient(ellipse at 50% 30%,#2a0a5a,#05030f 75%)!important}", ".shbn-galaxybn::before{background:radial-gradient(ellipse at 30% 40%,rgba(154,92,255,.55),transparent 55%),radial-gradient(ellipse at 75% 60%,rgba(255,77,224,.45),transparent 55%);animation:shPulse 3.2s ease-in-out infinite alternate}", ".shbn-galaxybn::after{background-image:radial-gradient(1.5px 1.5px at 12% 30%,#fff,transparent),radial-gradient(1px 1px at 28% 70%,#cfe0ff,transparent),radial-gradient(1.5px 1.5px at 47% 22%,#ffe39a,transparent),radial-gradient(1px 1px at 63% 62%,#fff,transparent),radial-gradient(1.5px 1.5px at 82% 38%,#ffd1f3,transparent);animation:shPulse 2s ease-in-out infinite alternate}", ".shbn-storm{background:linear-gradient(180deg,#07102a,#1a2850)!important}", ".shbn-storm::before{background:radial-gradient(ellipse at 25% 0,#3a4a7a,transparent 55%),radial-gradient(ellipse at 75% 0,#2a3a66,transparent 55%)}", ".shbn-storm::after{background:rgba(190,230,255,.7);opacity:0;animation:shFlashB 5s steps(1) infinite}", "@keyframes shFlashB{0%{opacity:0}6%{opacity:.7}8%{opacity:0}10%{opacity:.5}12%{opacity:0}100%{opacity:0}}", ".shbn-lava{background:linear-gradient(180deg,#1a0500,#5a1200)!important}", ".shbn-lava::before{background:radial-gradient(circle at 20% 115%,#ff7a1a 0 34%,transparent 35%),radial-gradient(circle at 68% 125%,#ffd23a 0 30%,transparent 31%),radial-gradient(circle at 92% 110%,#ff4a12 0 26%,transparent 27%);animation:shPulse 2s ease-in-out infinite alternate}", ".shbn-deepocean{background:linear-gradient(180deg,#02255a,#0a6fb8)!important}", ".shbn-deepocean::before{background:repeating-linear-gradient(100deg,rgba(255,255,255,.14) 0 .6rem,transparent .6rem 1.5rem);background-size:200% 100%;animation:shShim 6s linear infinite}", ".shbn-deepocean::after{background:linear-gradient(0deg,rgba(120,220,255,.35),transparent 50%)}", ".shbn-snow{background:linear-gradient(180deg,#0d1b3a,#2a4a7a)!important}", ".shbn-snow::before{background-image:radial-gradient(circle,#fff 0 1.6px,transparent 2.6px),radial-gradient(circle,#dbeaff 0 1px,transparent 2px);background-size:1.8rem 1.8rem,2.7rem 2.7rem;animation:shBnFall 7s linear infinite}", ".shbn-legendgold{background:linear-gradient(135deg,#5a3a00,#c8921a 40%,#ffe9a0 55%,#c8921a 70%,#5a3a00)!important}", ".shbn-legendgold::before{background:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.6) 50%,transparent 60%);background-size:250% 100%;animation:shShim 2.8s linear infinite}", ".shbn-cyberbn{background:#060a1a!important}", ".shbn-cyberbn::before{background:repeating-linear-gradient(135deg,rgba(255,226,0,.2) 0 .5rem,transparent .5rem 1rem),repeating-linear-gradient(0deg,rgba(0,229,255,.25) 0 1px,transparent 1px 1rem);background-size:200% 100%,auto;animation:shShim 5s linear infinite}", ".shbn-cyberbn::after{background:linear-gradient(180deg,transparent 42%,rgba(255,226,0,.3) 50%,transparent 58%);background-size:100% 220%;animation:shScanY 2.4s linear infinite}", ".shSaver .shBnT::before,.shSaver .shBnT::after{animation:none!important}", ".shExt .shWing{position:absolute;top:calc(var(--s)*.05);width:calc(var(--s)*.52);height:calc(var(--s)*.62);background:linear-gradient(160deg,#fff,#cfe4ff 60%,rgba(190,215,255,0));filter:drop-shadow(0 0 calc(var(--s)*.08) rgba(190,220,255,.9))}", ".shExt .shWing.l{left:calc(var(--s)*-.4);clip-path:polygon(100% 20%,70% 0,40% 15%,30% 40%,5% 45%,25% 62%,10% 85%,45% 80%,100% 100%);transform-origin:100% 60%;animation:shFlap 1.6s ease-in-out infinite alternate}", ".shExt .shWing.r{right:calc(var(--s)*-.4);clip-path:polygon(0 20%,30% 0,60% 15%,70% 40%,95% 45%,75% 62%,90% 85%,55% 80%,0 100%);transform-origin:0 60%;animation:shFlapR 1.6s ease-in-out infinite alternate}", "@keyframes shFlap{from{transform:rotate(8deg)}to{transform:rotate(-14deg)}}", "@keyframes shFlapR{from{transform:rotate(-8deg)}to{transform:rotate(14deg)}}", ".shExt .shSat{position:absolute;inset:calc(var(--s)*-.14);animation:shSpin 6s linear infinite}", ".shExt .shSatO{position:absolute;inset:0;transform:rotate(var(--r))}", ".shExt .shSatO i{position:absolute;left:50%;top:0;width:calc(var(--s)*.14);height:calc(var(--s)*.14);margin:calc(var(--s)*-.07) 0 0 calc(var(--s)*-.07);border-radius:22%;background:var(--c);box-shadow:0 0 calc(var(--s)*.08) var(--c)}", ".shExt .shPet{position:absolute;top:-8%;width:calc(var(--s)*.11);height:calc(var(--s)*.075);background:#ffb3d3;border-radius:70% 0 70% 0;opacity:0;animation:shPetF 4s linear infinite}", "@keyframes shPetF{0%{transform:translate(0,0) rotate(0);opacity:0}10%{opacity:1}100%{transform:translate(calc(var(--s)*.25),calc(var(--s)*1.15)) rotate(300deg);opacity:0}}", ".shExt .shStorm{position:absolute;left:50%;top:calc(var(--s)*-.3);width:calc(var(--s)*.74);height:calc(var(--s)*.3);margin-left:calc(var(--s)*-.37);background:radial-gradient(circle at 28% 62%,#6b7aa8 0 27%,transparent 28%),radial-gradient(circle at 52% 45%,#8d9cc6 0 33%,transparent 34%),radial-gradient(circle at 78% 62%,#6b7aa8 0 26%,transparent 27%);animation:shBob 3s ease-in-out infinite}", ".shExt .shStorm::after{content:\"\";position:absolute;left:46%;top:68%;width:12%;height:75%;background:#ffe36b;clip-path:polygon(60% 0,0 55%,40% 55%,20% 100%,100% 40%,55% 40%);filter:drop-shadow(0 0 4px #ffe36b);animation:shBolt 2.4s steps(1) infinite}", "@keyframes shBolt{0%{opacity:0}10%{opacity:1}14%{opacity:0}18%{opacity:1}22%{opacity:0}100%{opacity:0}}", ".shExt .shFl{position:absolute;bottom:90%;width:calc(var(--s)*.15);height:calc(var(--s)*.28);background:linear-gradient(0deg,#ff4a12,#ffb21f 55%,#fff3a0);border-radius:50% 50% 50% 50%/65% 65% 35% 35%;transform-origin:50% 100%;animation:shFlm .5s ease-in-out infinite alternate}", "@keyframes shFlm{from{transform:scale(1,1) rotate(-5deg)}to{transform:scale(.88,1.2) rotate(6deg)}}", ".lgCard{position:relative;width:100%;height:5.2rem;border-radius:.7rem;overflow:hidden;display:flex;align-items:center;gap:.55rem;padding:.4rem .65rem;color:#fff;text-align:left;background:linear-gradient(135deg,var(--c1,#ffc233),var(--c2,#b46bff));border:1px solid rgba(255,255,255,.45);box-shadow:0 0 .9rem rgba(255,255,255,.12)}", ".lgCard::before{content:\"\";position:absolute;inset:-70%;background:conic-gradient(rgba(255,255,255,0),rgba(255,255,255,.4),rgba(255,255,255,0) 30%,rgba(255,255,255,.22) 60%,rgba(255,255,255,0));animation:shSpin 7s linear infinite;mix-blend-mode:overlay;pointer-events:none}", ".lgCard::after{content:\"\";position:absolute;inset:0;background:linear-gradient(100deg,transparent 38%,rgba(255,255,255,.5) 50%,transparent 62%);background-size:250% 100%;animation:shShim 3.4s linear infinite;pointer-events:none}", ".lgEm{position:relative;z-index:1;font-size:2.4rem;line-height:1;filter:drop-shadow(0 0 .5rem rgba(255,255,255,.9));animation:shBob 3s ease-in-out infinite}", ".lgTx{position:relative;z-index:1;min-width:0}", ".lgTx b{display:block;font-size:.85rem;letter-spacing:.12em;text-shadow:0 1px 5px rgba(0,0,0,.65)}", ".lgTx small{display:block;font-size:.55rem;letter-spacing:.12em;opacity:.92;text-shadow:0 1px 4px rgba(0,0,0,.6)}", ".shRow .lgCard{height:4.2rem;justify-content:center;padding:0}.shRow .lgTx{display:none}.shRow .lgEm{font-size:2rem}", ".shDet .lgCard{height:8rem;flex-direction:column;justify-content:center;text-align:center;gap:.2rem}.shDet .lgEm{font-size:3.4rem}", ".lgBar .lgCard{height:3.6rem}.lgBar{margin:.5rem .5rem 0}", ".lgSt{display:flex;gap:.4rem;justify-content:center;flex-wrap:wrap;margin:.2rem 0}.lgSt span{font-size:.62rem;font-weight:900;letter-spacing:.08em;border:1px solid var(--ln,#24407e);border-radius:.5rem;padding:.2rem .5rem}", ".shCard.shMy{border-color:#ff4d6d;box-shadow:0 0 1rem rgba(255,77,109,.5)}", ".shSaver .lgCard::before,.shSaver .lgCard::after,.shSaver .lgEm,.shSaver .shExt *{animation:none!important}", ".shbn-sunsetbn{background:linear-gradient(180deg,#2b1055,#d4506b 62%,#ffb36b)!important}", ".shbn-sunsetbn::before{background:radial-gradient(circle at 50% 100%,rgba(255,240,170,.75) 0 14%,transparent 40%)}", ".shbn-aurorabn{background:linear-gradient(180deg,#030b1f,#0a2a3a)!important}", ".shbn-aurorabn::before{background:linear-gradient(100deg,transparent 0 15%,rgba(80,255,180,.4) 32%,rgba(130,120,255,.4) 55%,transparent 75%);background-size:200% 100%;animation:shShim 8s linear infinite}", ".shbn-sakurabn{background:linear-gradient(180deg,#2a0f2e,#6b2a55)!important}", ".shbn-sakurabn::before{background-image:radial-gradient(circle,#ffc2dc 0 1.8px,transparent 2.8px),radial-gradient(circle,#fff0f6 0 1px,transparent 2px);background-size:2rem 2rem,3rem 3rem;animation:shBnFall 9s linear infinite}", ".shbn-matrixbn{background:#000a04!important}", ".shbn-matrixbn::before{background-image:repeating-linear-gradient(90deg,rgba(0,255,110,.32) 0 2px,transparent 2px .9rem),repeating-linear-gradient(0deg,rgba(0,255,110,.22) 0 .45rem,transparent .45rem 1rem);background-size:auto,auto;animation:shBnFall 4s linear infinite}", ".shbn-goldrushbn{background:linear-gradient(135deg,#3a2600,#b8860b 50%,#3a2600)!important}", ".shbn-goldrushbn::before{background:linear-gradient(110deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%);background-size:250% 100%;animation:shShim 2.8s linear infinite}"].join('');
CSS+='.shbn-cb_ember{background:linear-gradient(135deg,#3a0a05,#b3260b 55%,#ff8a2a)!important}.shbn-cb_ice{background:linear-gradient(135deg,#0a2a52,#3aa0e8 55%,#d5f3ff)!important}.shbn-cb_neonpink{background:linear-gradient(110deg,#ff2d95,#7a3cff,#18c8ff,#ff2d95)!important;background-size:300% 100%!important;animation:cnFlow 7s linear infinite}.shbn-cb_candy{background:linear-gradient(110deg,#ff7ac8,#ffd36b,#7af0c4,#8aa0ff,#ff7ac8)!important;background-size:300% 100%!important;animation:cnFlow 9s linear infinite}.shbn-cb_forest{background:linear-gradient(135deg,#04140c,#0d5a3a 60%,#7de0a0)!important}.shbn-cb_forest::before{background:radial-gradient(ellipse at 20% 100%,rgba(190,255,200,.35),transparent 60%);animation:shPulse 3.6s ease-in-out infinite alternate}.shbn-cb_toxic{background:linear-gradient(120deg,#06210a,#2bd62b,#c6ff3a,#2bd62b,#06210a)!important;background-size:300% 100%!important;animation:cnFlow 6s linear infinite}.shbn-cb_royalpur{background:linear-gradient(135deg,#1a0640,#5b2bd1 60%,#b98cff)!important}.shbn-cb_royalpur::before{background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.5) 48%,transparent 62%);background-size:250% 100%;animation:cnSweep 3.4s ease-in-out infinite}.shbn-cb_sunrise{background:linear-gradient(180deg,#1a0a3a,#b23a6a 45%,#ff9a3c 75%,#ffe27a)!important}.shbn-cb_sunrise::before{background:radial-gradient(ellipse at 50% 100%,rgba(255,240,160,.55),transparent 60%);animation:shPulse 3s ease-in-out infinite alternate}.shbn-cb_cyberpunk{background:linear-gradient(135deg,#0a0220,#3a0a6a 50%,#ff2bd1)!important}.shbn-cb_cyberpunk::before{background:repeating-linear-gradient(0deg,rgba(255,255,0,.12) 0 2px,transparent 2px 6px);animation:shPulse 1.6s ease-in-out infinite alternate}.shbn-cb_blackgold{background:linear-gradient(135deg,#050505,#1c1608 55%,#3a2c0a)!important}.shbn-cb_blackgold::before{background:linear-gradient(105deg,transparent 35%,rgba(255,205,70,.65) 48%,transparent 62%);background-size:250% 100%;animation:cnSweep 3s ease-in-out infinite}.shbn-cb_diamond{background:linear-gradient(135deg,#1a2c52,#7fb6ff 40%,#ffffff 52%,#7fb6ff 64%,#1a2c52)!important}.shbn-cb_diamond::before{background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.85) 50%,transparent 60%);background-size:250% 100%;animation:cnSweep 2.4s ease-in-out infinite}.shbn-cb_rainbow{background:linear-gradient(100deg,#ff3b3b,#ffb02e,#f6ff3b,#3bff7a,#3bb8ff,#8a3bff,#ff3b3b)!important;background-size:400% 100%!important;animation:cnFlow 8s linear infinite}.shbn-cb_void{background:radial-gradient(ellipse at 50% 50%,#2a0a5a,#07021a 70%)!important}.shbn-cb_void::before{background:radial-gradient(circle at 30% 40%,rgba(180,90,255,.5),transparent 40%),radial-gradient(circle at 75% 65%,rgba(80,200,255,.4),transparent 40%);animation:shPulse 2.2s ease-in-out infinite alternate}.shbn-cb_inferno{background:linear-gradient(180deg,#1a0402,#a8180a 55%,#ff8a1a)!important}.shbn-cb_inferno::before{background:radial-gradient(ellipse at 50% 100%,rgba(255,230,120,.7),transparent 60%),repeating-linear-gradient(100deg,transparent 0 14px,rgba(255,200,60,.18) 14px 18px);animation:shPulse 1.4s ease-in-out infinite alternate}.shbn-custom{background:linear-gradient(135deg,#16224a,#5a34e0 60%,#b68cff)!important}.cnPop{position:fixed;left:50%;bottom:calc(5.2rem + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9000;padding:.35rem .8rem;border-radius:999px;background:rgba(10,18,44,.92);border:1px solid #f5c542;color:#ffe08a;font-weight:900;letter-spacing:.06em;font-size:.95rem;box-shadow:0 0 1rem rgba(245,197,66,.45);animation:cnPop 1.9s ease-out forwards;pointer-events:none}@keyframes cnPop{0%{opacity:0;transform:translate(-50%,10px) scale(.85)}12%{opacity:1;transform:translate(-50%,0) scale(1.08)}22%{transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-22px) scale(1)}}@keyframes cnFlow{0%{background-position:0% 50%}100%{background-position:300% 50%}}@keyframes cnSweep{0%{background-position:150% 0}100%{background-position:-50% 0}}.shSaver .shBnT{animation:none!important}.shCbn{position:absolute!important;inset:0;width:100%;height:100%;object-fit:cover;background-size:cover;background-position:center;border-radius:inherit;z-index:0!important;pointer-events:none}.shbn-custom::after{background:linear-gradient(transparent,rgba(0,0,0,.4))}.shBuy{border-color:#f5c542!important;color:#ffe08a!important;margin-top:.3rem;max-width:none!important;width:auto!important;overflow:visible!important;text-overflow:clip!important;white-space:nowrap!important;padding-left:.7rem!important;padding-right:.7rem!important}.shCoin{border:1px solid #f5c542;background:linear-gradient(160deg,rgba(80,60,10,.35),rgba(10,18,44,.6));border-radius:.8rem;padding:.6rem .7rem;margin:.5rem .1rem}.shCoin b{color:#ffe08a;letter-spacing:.06em}.shCoin small{display:block;opacity:.85;line-height:1.35;margin:.2rem 0 .4rem}.shBgG{display:grid;grid-template-columns:repeat(2,1fr);gap:.55rem;margin:.4rem 0}.shBgC{border:1px solid var(--ln);border-radius:.7rem;overflow:hidden;background:rgba(10,18,44,.6);display:flex;flex-direction:column}.shBgC .im{aspect-ratio:9/12;background-size:cover;background-position:center;position:relative}.shBgC .im i{position:absolute;left:.3rem;top:.3rem;font-style:normal;font-size:.6rem;font-weight:900;letter-spacing:.08em;padding:.1rem .35rem;border-radius:.4rem;background:rgba(0,0,0,.65);color:#fff}.shBgC .tx{padding:.35rem .45rem;display:flex;flex-direction:column;gap:.15rem;font-size:.72rem}.shBgC .tx b{letter-spacing:.05em}.shBgC.on{border-color:#2fd47a;box-shadow:0 0 .8rem rgba(47,212,122,.35)}';
CSS+=".shPbT{position:relative;overflow:hidden;border-radius:.9rem}.shPbT::before{content:'';position:absolute;inset:0;background:rgba(4,8,22,.42);z-index:0;pointer-events:none}.shPbT>*:not(.shPbg){position:relative;z-index:1}.shPbg,.shCbn{background-color:#050b1e}.shPbg{position:absolute!important;inset:0;width:100%;height:100%;object-fit:cover;background-size:cover;background-position:center;z-index:0!important;pointer-events:none;border-radius:inherit}";
CSS+=".shbn-vp_starter{background:linear-gradient(135deg,#0b2a66,#2f7bff 60%,#9fd0ff)!important}.shbn-vp_starter::before{background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.45) 50%,transparent 62%);background-size:250% 100%;animation:cnSweep 3.6s ease-in-out infinite}.shbn-vp_mint{background:linear-gradient(110deg,#0a3a35,#2fd6b0,#c8fff0,#2fd6b0,#0a3a35)!important;background-size:300% 100%!important;animation:cnFlow 9s linear infinite}.shbn-vp_ocean{background:linear-gradient(110deg,#021a3a,#0b5fa8,#38c0ff,#0b5fa8,#021a3a)!important;background-size:300% 100%!important;animation:cnFlow 7s linear infinite}.shbn-vp_arctic{background:linear-gradient(120deg,#05102a,#1fbf8a,#7a5cff,#1fbf8a,#05102a)!important;background-size:300% 100%!important;animation:cnFlow 8s linear infinite}.shbn-vp_sakuraflow{background:linear-gradient(135deg,#3a0a2a,#d6568f 55%,#ffd1e6)!important}.shbn-vp_sakuraflow::before{background:radial-gradient(circle at 25% 40%,rgba(255,255,255,.5),transparent 35%),radial-gradient(circle at 75% 60%,rgba(255,200,230,.5),transparent 35%);animation:shPulse 3s ease-in-out infinite alternate}.shbn-vp_volt{background:linear-gradient(135deg,#06102a,#1a2f7a 55%,#ffe94a)!important}.shbn-vp_volt::before{background:repeating-linear-gradient(115deg,transparent 0 16px,rgba(255,240,90,.22) 16px 20px);animation:shPulse 1.2s ease-in-out infinite alternate}.shbn-vp_royalgold{background:linear-gradient(135deg,#3a2400,#b88a12 45%,#ffe58a 55%,#b88a12)!important}.shbn-vp_royalgold::before{background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.7) 48%,transparent 62%);background-size:250% 100%;animation:cnSweep 2.8s ease-in-out infinite}.shbn-vp_diamondx{background:linear-gradient(135deg,#0e1f4a,#6fb4ff 40%,#ffffff 52%,#6fb4ff 64%,#0e1f4a)!important}.shbn-vp_diamondx::before{background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.9) 50%,transparent 60%);background-size:250% 100%;animation:cnSweep 2.2s ease-in-out infinite}.shbn-vp_galaxycrown{background:radial-gradient(ellipse at 50% 50%,#5a1fa8,#12062e 70%)!important}.shbn-vp_galaxycrown::before{background:radial-gradient(circle at 25% 45%,rgba(255,120,220,.55),transparent 38%),radial-gradient(circle at 78% 55%,rgba(110,170,255,.5),transparent 38%);animation:shPulse 2s ease-in-out infinite alternate}.shbn-vp_phoenix{background:linear-gradient(180deg,#240402,#b82a0a 50%,#ff9a1a 80%,#ffe27a)!important}.shbn-vp_phoenix::before{background:radial-gradient(ellipse at 50% 100%,rgba(255,240,140,.75),transparent 60%),repeating-linear-gradient(100deg,transparent 0 12px,rgba(255,200,60,.2) 12px 16px);animation:shPulse 1.2s ease-in-out infinite alternate}.shbn-vp_prismpro{background:linear-gradient(100deg,#ff3b3b,#ffb02e,#f6ff3b,#3bff7a,#3bb8ff,#8a3bff,#ff3b3b)!important;background-size:400% 100%!important;animation:cnFlow 5s linear infinite}.shbn-vp_prismpro::before{background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%);background-size:250% 100%;animation:cnSweep 3s ease-in-out infinite}.shVipHd{border:1px solid #f5c542;border-radius:1rem;padding:.8rem .9rem;margin:.4rem 0;background:radial-gradient(ellipse at 20% 0,rgba(245,197,66,.22),transparent 60%),linear-gradient(160deg,rgba(40,28,6,.75),rgba(8,14,40,.9))}.shVipHd h3{margin:0 0 .2rem;color:#ffe08a;letter-spacing:.12em;font-size:1rem}.shVipHd p{margin:.2rem 0;font-size:.74rem;color:#cdd9ff;line-height:1.45}.shPlan{border:1px solid rgba(var(--pc),.7);border-radius:1rem;padding:.75rem .8rem;margin:.55rem 0;background:linear-gradient(160deg,rgba(var(--pc),.16),rgba(8,14,40,.88));position:relative;overflow:hidden}.shPlan.pop::after{content:'BEST VALUE';position:absolute;right:-1.6rem;top:.7rem;transform:rotate(35deg);background:#f5c542;color:#1a1200;font-size:.55rem;font-weight:900;letter-spacing:.1em;padding:.15rem 1.8rem}.shPlan h4{margin:0;letter-spacing:.12em;font-size:.95rem;color:rgb(var(--pc))}.shPlan .pr{font-size:1.5rem;font-weight:900;color:#fff;margin:.2rem 0}.shPlan .pr small{font-size:.65rem;font-weight:700;color:#9db8ff;letter-spacing:.08em}.shPlan .tg{font-size:.72rem;color:#cdd9ff;margin-bottom:.35rem}.shPlan ul{margin:.3rem 0;padding-left:1rem;font-size:.72rem;color:#e6eeff;line-height:1.5}.shPlan .nm{display:flex;flex-wrap:wrap;gap:.25rem;margin:.3rem 0}.shPlan .nm span{font-size:.6rem;border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:.1rem .45rem;color:#cdd9ff}.shVipBtn{border-color:#f5c542!important;background:linear-gradient(180deg,#ffe58a,#f5c542 60%,#c9961a)!important;color:#1a1200!important;font-weight:900!important;white-space:nowrap!important;max-width:none!important}.shVipGrid{display:grid;grid-template-columns:repeat(2,1fr);gap:.55rem;margin:.4rem 0}.shVipC{border:1px solid var(--ln);border-radius:.8rem;padding:.45rem;background:rgba(10,18,44,.65);display:flex;flex-direction:column;gap:.25rem;align-items:center;text-align:center}.shVipC b{font-size:.72rem;letter-spacing:.05em}.shVipC small{font-size:.6rem;color:#9db8ff}.shVipC .th{width:100%;aspect-ratio:16/9;background-size:cover;background-position:center;border-radius:.5rem;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:.7rem;overflow:hidden}.shOrd{border:1px solid var(--ln);border-radius:.7rem;padding:.5rem .6rem;margin:.35rem 0;font-size:.72rem;background:rgba(10,18,44,.6)}.shOrd b{letter-spacing:.05em}.shOrd .st{float:right;font-weight:900;font-size:.62rem;letter-spacing:.1em}.ckBox{border:1px solid #f5c542;border-radius:.8rem;padding:.7rem;background:rgba(8,14,40,.6);font-size:.78rem;line-height:1.5}.ckBox .am{font-size:1.9rem;font-weight:900;color:#ffe08a;text-align:center;margin:.1rem 0}.ckBox .cp{display:flex;align-items:center;gap:.4rem;border:1px dashed rgba(245,197,66,.6);border-radius:.6rem;padding:.35rem .5rem;margin:.3rem 0;font-weight:900;letter-spacing:.06em}.ckBox .cp span{flex:1;word-break:break-all}.ckBox ol{margin:.4rem 0;padding-left:1.1rem;color:#cdd9ff;font-size:.72rem}.ckShot{max-width:100%;max-height:11rem;border-radius:.5rem;margin-top:.4rem;display:block}";
var stEl=document.createElement('style');stEl.textContent=CSS;document.head.appendChild(stEl);
function motion(){document.documentElement.classList.toggle('shSaver',!!(TCA.ST&&(TCA.ST.motion==='saver'||TCA.ST.opt)))}
motion();

/* ====================================================================== border descriptors
   b: bands (conic gradients, spin seconds, rev), o: orbiting groups (n dots, sz = x ring thickness, shape S/D/Q/P, cols, spin, tw twinkle), hc: halo colour, pulse/flick: halo animation */
var CUBE6=['#f4f4f4','#e8283a','#1ed760','#ffd500','#ff7a1a','#1f6fff'];
var BD={
 bronze:{b:[{g:'conic-gradient(#7a4217,#e0a064,#7a4217 30%,#c9803f 55%,#7a4217 80%,#7a4217)'}],hc:'rgba(205,127,50,.3)'},
 silver:{b:[{g:'conic-gradient(#8591a8,#f6f8fc,#8591a8 30%,#d7deea 55%,#8591a8 80%,#8591a8)'}],hc:'rgba(205,220,245,.3)'},
 tca:{b:[{g:'conic-gradient(from 20deg,#ffc233,#ffe08a 18%,#ffc233 36%,#3d8bff 55%,#8cc0ff 72%,#3d8bff 88%,#ffc233)'}],hc:'rgba(61,139,255,.4)'},
 emerald:{b:[{g:'conic-gradient(#0b6b3a,#35e08f 16%,#0b6b3a 34%,#9bffd0 48%,#0b6b3a 62%,#1fae66 82%,#0b6b3a)'}],hc:'rgba(40,220,140,.45)'},
 starlight:{hc:'rgba(70,110,255,.6)',pulse:2.4,b:[{g:'conic-gradient(#07124a,#2c4fe0 18%,#0a1a66 32%,#ffd36b 50%,#0a1a66 62%,#3a63ff 82%,#07124a)',sp:14}],
   o:[{n:9,sz:1.9,sh:'S',cols:['#ffffff','#ffe39a','#cfe0ff'],sp:11,tw:1},{n:7,sz:.8,sh:'D',cols:['#fff','#9fc0ff'],sp:17,rev:1,tw:1}]},
 aurora:{hc:'rgba(40,255,190,.5)',pulse:2.2,b:[{g:'conic-gradient(#00ff9d,#19d3ff 25%,#9a5cff 50%,#19d3ff 75%,#00ff9d)',sp:6},{g:'conic-gradient(#9a5cff,transparent 30%,#00ff9d 55%,transparent 80%,#9a5cff)',sp:9,rev:1,op:.7}]},
 golden:{hc:'rgba(255,190,40,.55)',pulse:2,b:[{g:'conic-gradient(#7a5200,#ffd36b 15%,#fff6c0 25%,#ffd36b 35%,#7a5200 55%,#b87a08 75%,#7a5200)',sp:4}],
   o:[{n:5,sz:1.5,sh:'S',cols:['#fffbe0','#ffe9a0'],sp:7,tw:1}]},
 fire:{hc:'rgba(255,90,20,.6)',pulse:.9,b:[{g:'conic-gradient(#b81408,#ff6a1a 20%,#ffd23a 35%,#ff6a1a 50%,#b81408 65%,#ff4a12 85%,#b81408)',sp:2.6}],
   o:[{n:7,sz:1,sh:'D',cols:['#ffd23a','#ff8a1f','#fff0a0'],sp:3.4,tw:1,tws:.9}]},
 frost:{hc:'rgba(120,200,255,.55)',b:[{g:'conic-gradient(#e8f6ff,#6fb7ff 20%,#bfe6ff 40%,#ffffff 52%,#6fb7ff 72%,#e8f6ff)',sp:9}],
   o:[{n:8,sz:1.3,sh:'S',cols:['#fff','#cdeaff'],sp:13,tw:1}]},
 neon:{hc:'rgba(0,229,255,.75)',pulse:.8,b:[{g:'conic-gradient(#00e5ff,#7a5cff 35%,#ff2dd2 65%,#00e5ff)',sp:7}]},
 rainbow:{hc:'rgba(255,255,255,.2)',b:[{g:'conic-gradient(#ff4d6d,#ffb41f,#f4ff4d,#2bff88,#3dd5ff,#8a6bff,#ff4dd2,#ff4d6d)',sp:3}]},
 galaxy:{hc:'rgba(150,70,255,.6)',pulse:3,b:[{g:'conic-gradient(#12033a,#6a2cff 22%,#ff4de0 40%,#2a1a8a 60%,#6a2cff 80%,#12033a)',sp:10},{g:'conic-gradient(transparent,#3a8bff 25%,transparent 50%,#ff4de0 75%,transparent)',sp:16,rev:1,op:.6}],
   o:[{n:10,sz:.7,sh:'D',cols:['#fff','#d8c4ff'],sp:12,tw:1},{n:3,sz:1.5,sh:'D',cols:['#ff7ad9','#52e0ff','#ffd36b'],sp:20,rev:1}]},
 lightning:{hc:'rgba(110,190,255,.65)',flick:1,b:[{g:'conic-gradient(#0a1a4a,#16327a)',st:1},{g:'conic-gradient(transparent 0 8%,#bfe9ff 12%,#fff 14%,transparent 19% 48%,#7fd0ff 53%,#fff 55%,transparent 60% 100%)',sp:1.7}]},
 cube:{hc:'rgba(61,139,255,.3)',b:[{g:'conic-gradient(#0b1536,#1b2d66,#0b1536)',st:1}],o:[{n:6,sz:1.55,sh:'Q',cols:CUBE6,sp:8,seq:1}]},
 sakura:{hc:'rgba(255,150,200,.45)',b:[{g:'conic-gradient(#ffd0e4,#ff8fbf 30%,#fff0f6 50%,#ff8fbf 75%,#ffd0e4)',sp:22}],
   o:[{n:7,sz:1.6,sh:'P',cols:['#ffc2dc','#ff9ec8','#fff'],sp:12,tw:1,tws:3},{n:5,sz:1.1,sh:'P',cols:['#ffb3d3','#fff'],sp:19,rev:1,tw:1,tws:3.4}]},
 diamond:{hc:'rgba(160,235,255,.55)',b:[{g:'conic-gradient(#ffffff 0 12%,#7fe3ff 0 25%,#d6f6ff 0 37%,#3fb8ee 0 50%,#ffffff 0 62%,#9ae9ff 0 75%,#4cc6f5 0 87%,#e6fbff 0)',sp:6}],
   o:[{n:6,sz:1.7,sh:'S',cols:['#fff','#bff3ff'],sp:9,rev:1,tw:1}]},
 ocean:{hc:'rgba(40,160,255,.5)',pulse:2.6,b:[{g:'conic-gradient(#043a7a,#18b4ff 25%,#2fe6d0 45%,#18b4ff 65%,#043a7a)',sp:7}],o:[{n:5,sz:.9,sh:'D',cols:['#fff','#bff0ff'],sp:10,rev:1,tw:1}]}
};

/* ====================================================================== items */
var RAR={C:{n:'COMMON',r:'159,176,214'},R:{n:'RARE',r:'77,163,255'},E:{n:'EPIC',r:'180,107,255'},L:{n:'LEGEND',r:'255,194,51'}};
var ITEMS=[];
function I(kind,id,name,rar,desc,q){ITEMS.push({id:id,kind:kind,name:name,rar:rar,desc:desc,q:q})}
var Q={free:{t:'free'}};
function qn(v){return{t:'n',v:v}}
/* borders */
I('border','bronze','BRONZE','C','A simple bronze ring. Your free starter gift.',Q.free);
I('border','silver','SILVER','C','A polished silver ring.',qn(10));
I('border','tca','TCA GOLD & BLUE','C','The academy colours, gold and blue.',qn(20));
I('border','emerald','EMERALD','C','A glossy green gem ring.',qn(50));
I('border','starlight','STARLIGHT','E','Twinkling stars orbit around your avatar in a deep blue and gold glow.',qn(30));
I('border','golden','GOLDEN HALO','R','A shimmering golden halo with drifting sparkles.',{t:'day',v:20});
I('border','frost','FROST','R','Icy blue light with falling snow crystals.',{t:'streak',v:3});
I('border','fire','FIRE RING','R','A burning ring with flying embers.',{t:'sub',v:45000});
I('border','neon','NEON PULSE','R','A pulsing cyan and magenta neon tube.',{t:'pn',p:'222',v:25});
I('border','ocean','OCEAN WAVE','R','Deep blue water flowing around you.',{t:'time',v:1800});
I('border','sakura','SAKURA','R','Pink petals drifting around a soft ring.',{t:'pn',p:'pyra',v:25});
I('border','aurora','AURORA','E','Northern lights flowing in green, blue and purple.',qn(100));
I('border','rainbow','RAINBOW SPIN','E','All the colours of the cube spinning fast.',{t:'puz',v:6});
I('border','cube','CUBE SPIN','E','Six cube-coloured stickers orbit your avatar.',qn(250));
I('border','lightning','LIGHTNING','E','Electric arcs crack around the ring.',{t:'sub',v:20000});
I('border','diamond','DIAMOND','L','A faceted diamond ring with bright sparkles.',qn(500));
I('border','galaxy','GALAXY','L','A violet nebula with planets and stars in orbit.',qn(1000));
/* name effects */
I('effect','glow','GOLD GLOW','C','Your name glows gold.',{t:'name'});
I('effect','ice','ICE TEXT','C','Frosty white and blue name.',{t:'n',v:40});
I('effect','neon','NEON BLUE','R','A bright blue neon sign name.',{t:'ach',v:3});
I('effect','shimmer','SHIMMER','R','A shine sweeps across your name.',{t:'streak',v:7});
I('effect','fire','FIRE TEXT','R','Your name burns from yellow to red.',{t:'ao5',v:30000});
I('effect','rainbow','RAINBOW','E','Your name flows through every colour.',{t:'ach',v:10});
I('effect','glitch','GLITCH','E','A digital glitch on your name.',{t:'clean',v:25});
/* banners */
I('banner','royal','ROYAL','C','Blue and gold profile card.',{t:'logo'});
I('banner','sunset','SUNSET','C','Purple to orange sunset.',qn(15));
I('banner','cubes','CUBE PATTERN','C','Cube stickers across the card.',{t:'puz',v:3});
I('banner','grid','NEON GRID','R','A retro neon grid.',{t:'day',v:30});
I('banner','stars','STARFIELD','R','Twinkling night sky.',qn(75));
I('banner','aurora','AURORA SKY','E','Soft northern lights behind your name.',{t:'streak',v:14});
I('banner','matrix','CODE RAIN','E','Green algorithm lines.',qn(300));
/* titles */
I('title','t1','ROOKIE CUBER','C','A title under your name.',qn(5));
I('title','t2','PYRAMINX FAN','R','For pyramid lovers.',{t:'pn',p:'pyra',v:25});
I('title','t3','PUZZLE HOPPER','R','You try every puzzle.',{t:'puz',v:6});
I('title','t4','ALGORITHM NERD','R','Practice makes algorithms.',qn(150));
I('title','t5','SPEEDSTER','R','Fast hands.',{t:'sub',v:20000});
I('title','t6','UNBREAKABLE','E','No DNF in sight.',{t:'clean',v:50});
I('title','t7','CFOP PRO','E','Consistent and quick.',{t:'ao5',v:20000});
I('title','t8','ROUX MASTER','E','A long streak of dedication.',{t:'streak',v:14});
I('title','t9','ZB WIZARD','L','The last-layer wizard.',qn(750));
I('title','t10','LEGEND OF THE ACADEMY','L','The highest honour.',qn(2000));
/* extras */
I('extra','sparkle','SPARKLE AURA','R','Stars twinkle around your avatar.',qn(40));
I('extra','angel','ANGEL HALO','E','A glowing halo above your head.',{t:'ach',v:15});
I('extra','crown','GOLD CROWN','L','A crown floating over your avatar.',{t:'streak',v:30});
/* ====================================================================== v2.15: more borders / legends / effects (see CSS above) */
RAR.M={n:'MYTHIC',r:'255,77,109'};
Object.assign(BD,{
 ruby:{b:[{g:'conic-gradient(#5a0614,#ff3a5a 18%,#8a0c24 34%,#ffb0bf 48%,#8a0c24 62%,#ff2a4a 82%,#5a0614)',sp:9}],hc:'rgba(255,50,90,.5)'},
 sapphire:{b:[{g:'conic-gradient(#06134a,#2f6bff 18%,#0a1f7a 34%,#a8c8ff 48%,#0a1f7a 62%,#3a7bff 82%,#06134a)',sp:9}],hc:'rgba(60,120,255,.5)'},
 amethyst:{b:[{g:'conic-gradient(#2a0a52,#a35cff 18%,#4a1a8a 34%,#e0c4ff 48%,#4a1a8a 62%,#9a4cff 82%,#2a0a52)',sp:9}],hc:'rgba(160,90,255,.5)',pulse:2.6},
 toxic:{hc:'rgba(120,255,60,.6)',pulse:1.2,b:[{g:'conic-gradient(#0a3a05,#7aff2a 25%,#0a3a05 50%,#c8ff5a 75%,#0a3a05)',sp:5}],o:[{n:6,sz:1,sh:'D',cols:['#d8ff7a','#7aff2a','#fff'],sp:7,rev:1,tw:1}]},
 sunburst:{hc:'rgba(255,170,30,.65)',pulse:1.1,b:[{g:'conic-gradient(#ff7a00,#ffe27a 12%,#ff7a00 25%,#ffe27a 37%,#ff7a00 50%,#ffe27a 62%,#ff7a00 75%,#ffe27a 87%,#ff7a00)',sp:3.4},{g:'conic-gradient(transparent,#fff 8%,transparent 16% 50%,#fff 58%,transparent 66%)',sp:2.2,rev:1,op:.6}],o:[{n:8,sz:1.2,sh:'S',cols:['#fff6c0','#ffd36b'],sp:6,tw:1}]},
 moonlight:{hc:'rgba(170,200,255,.5)',pulse:3,b:[{g:'conic-gradient(#0a1230,#8aa4e8 25%,#dfe9ff 40%,#8aa4e8 55%,#0a1230 80%)',sp:16}],o:[{n:7,sz:1.3,sh:'S',cols:['#fff','#cfe0ff','#ffe9a8'],sp:14,tw:1},{n:3,sz:2,sh:'D',cols:['#eef4ff'],sp:24,rev:1}]},
 thunder:{hc:'rgba(170,110,255,.7)',flick:1,b:[{g:'conic-gradient(#12082e,#2a1060)',st:1},{g:'conic-gradient(transparent 0 6%,#e0c4ff 10%,#fff 12%,transparent 17% 36%,#b88aff 40%,#fff 42%,transparent 47% 70%,#c9a0ff 74%,#fff 76%,transparent 81% 100%)',sp:1.3}],o:[{n:4,sz:1.1,sh:'S',cols:['#fff','#d8b8ff'],sp:4,tw:1,tws:.8}]},
 cyber:{hc:'rgba(255,226,0,.5)',flick:1,b:[{g:'conic-gradient(#ffe200 0 10%,#0b0f2a 0 20%,#00e5ff 0 30%,#0b0f2a 0 40%,#ffe200 0 50%,#0b0f2a 0 60%,#00e5ff 0 70%,#0b0f2a 0 80%,#ffe200 0 90%,#0b0f2a 0)',sp:5}],o:[{n:6,sz:1.2,sh:'Q',cols:['#ffe200','#00e5ff'],sp:7,rev:1,tw:1}]},
 koi:{hc:'rgba(255,140,60,.45)',pulse:2.8,b:[{g:'conic-gradient(#ff7a1a,#fff 18%,#ff7a1a 30%,#1a1a1a 42%,#ff7a1a 54%,#fff 70%,#ff7a1a)',sp:12}],o:[{n:3,sz:2,sh:'D',cols:['#ff8a2a','#fff','#ff5a1a'],sp:9},{n:6,sz:.8,sh:'D',cols:['#bfe9ff','#fff'],sp:15,rev:1,tw:1}]},
 prism:{hc:'rgba(255,255,255,.35)',pulse:2,b:[{g:'conic-gradient(#ff4d6d,#ffb41f,#f4ff4d,#2bff88,#3dd5ff,#8a6bff,#ff4dd2,#ff4d6d)',sp:3},{g:'conic-gradient(#fff,transparent 20%,#fff 40%,transparent 60%,#fff 80%,transparent)',sp:6,rev:1,op:.5}],o:[{n:8,sz:1.5,sh:'S',cols:['#fff','#ffe9a8','#cfeaff'],sp:8,tw:1}]},
 phoenix:{hc:'rgba(255,110,20,.7)',pulse:.9,b:[{g:'conic-gradient(#8a0a05,#ff4a12 14%,#ffb21f 28%,#fff3a0 36%,#ff6a1a 50%,#b81408 64%,#ff9a1f 80%,#8a0a05)',sp:2.4},{g:'conic-gradient(transparent,#ffd23a 25%,transparent 50%,#ff5a1a 75%,transparent)',sp:4,rev:1,op:.7}],o:[{n:9,sz:1.1,sh:'D',cols:['#fff0a0','#ffb21f','#ff6a1a'],sp:3.2,tw:1,tws:.9},{n:4,sz:2,sh:'S',cols:['#fff3a0','#ffd23a'],sp:5.5,rev:1,tw:1}]},
 dragon:{hc:'rgba(40,230,140,.6)',pulse:1.8,b:[{g:'conic-gradient(#06361c,#2fe08a 16%,#06361c 30%,#ffd36b 42%,#06361c 54%,#1fae66 72%,#e8ffd0 82%,#06361c)',sp:6},{g:'conic-gradient(transparent,#ffd36b 20%,transparent 45%,#9bffd0 70%,transparent)',sp:9,rev:1,op:.6}],o:[{n:6,sz:1.5,sh:'D',cols:['#ffd36b','#9bffd0'],sp:8,tw:1},{n:3,sz:2.2,sh:'S',cols:['#fff6c0'],sp:12,rev:1,tw:1}]},
 void:{hc:'rgba(140,60,255,.7)',pulse:2,b:[{g:'conic-gradient(#000,#3a0a7a 20%,#000 38%,#8a3cff 52%,#000 66%,#2a0a5a 84%,#000)',sp:7},{g:'conic-gradient(transparent,#b46bff 15%,transparent 35% 60%,#6a2cff 75%,transparent)',sp:3.5,rev:1,op:.8}],o:[{n:8,sz:.8,sh:'D',cols:['#d8b8ff','#8a3cff'],sp:5,rev:1,tw:1},{n:3,sz:1.8,sh:'D',cols:['#1a0033'],sp:9}]},
 celestial:{hc:'rgba(255,240,200,.7)',pulse:2.2,b:[{g:'conic-gradient(#fff6c0,#ffe9a8 14%,#bcd8ff 28%,#fff 42%,#ffe9a8 58%,#cfe4ff 72%,#fff6c0)',sp:12},{g:'conic-gradient(transparent,#fff 10%,transparent 20% 50%,#fff 60%,transparent 70%)',sp:5,rev:1,op:.7}],o:[{n:10,sz:1.7,sh:'S',cols:['#fff','#ffe9a8','#cfe4ff'],sp:10,tw:1},{n:5,sz:2.3,sh:'S',cols:['#fffbe0'],sp:17,rev:1,tw:1}]},
 inferno:{hc:'rgba(255,60,10,.8)',pulse:.7,b:[{g:'conic-gradient(#1a0000,#ff2a0a 14%,#ff9a1f 28%,#ffe27a 34%,#ff2a0a 48%,#2a0000 62%,#ff4a12 78%,#1a0000)',sp:1.8},{g:'conic-gradient(transparent,#ffd23a 20%,transparent 40%,#ff3a0a 70%,transparent)',sp:3,rev:1,op:.8},{g:'conic-gradient(transparent 0 30%,#fff 36%,transparent 42% 100%)',sp:1.2,op:.7}],o:[{n:12,sz:1.2,sh:'D',cols:['#fff0a0','#ffb21f','#ff4a12'],sp:2.6,tw:1,tws:.7},{n:5,sz:2.1,sh:'S',cols:['#fff3a0','#ffd23a'],sp:4.5,rev:1,tw:1}]}
});
var LG={
 lg_kitsune:['KITSUNE','NINE-TAILED SOLVER','\uD83E\uDD8A','#ff9a3c','#c2336b','Nine tails, nine algorithms.',[82,78,90]],
 lg_frostia:['FROSTIA','QUEEN OF THE ICE LAYER','\u2744\uFE0F','#7fd0ff','#3a4fd0','Calm hands, frozen nerves.',[76,95,84]],
 lg_blaze:['BLAZE','THE FLAME FINGERS','\uD83D\uDD25','#ff6a1a','#c01040','Burns through every scramble.',[94,70,66]],
 lg_luna:['LUNA','MOON PRINCESS','\uD83C\uDF19','#9fb4ff','#5a2a9a','She solves best at midnight.',[72,88,92]],
 lg_raiden:['RAIDEN','THUNDER CUBER','\u26A1','#ffe36b','#4a2ad0','Faster than the flash.',[97,72,70]],
 lg_phantom:['PHANTOM','THE SHADOW NINJA','\uD83E\uDD77','#6a5acd','#0b0b2a','Nobody sees the last layer.',[88,90,78]],
 lg_valkyrie:['VALKYRIE','SHIELD OF THE ACADEMY','\uD83D\uDEE1\uFE0F','#ffd36b','#7a2a5a','No DNF shall pass.',[78,97,80]],
 lg_samurai:['SAMURAI','BLADE OF CFOP','\u2694\uFE0F','#e8e8f4','#7a1030','One cut, one cross, one cube.',[85,86,88]],
 lg_oracle:['ORACLE','SEER OF ALGORITHMS','\uD83D\uDD2E','#d68cff','#2a1a7a','She saw your PLL before you did.',[70,80,99]],
 lg_ryujin:['RYUJIN','DRAGON GOD','\uD83D\uDC09','#35e08f','#0b4a6a','Scales of jade, hands of lightning.',[96,84,86]],
 lg_nova:['NOVA','STAR BORN','\uD83C\uDF20','#ffb3e8','#3a1a9a','Born from a supernova of practice.',[90,82,92]],
 lg_astra:['ASTRA','LORD OF THE COSMOS','\uD83C\uDF0C','#7a5cff','#ff4de0','The galaxy spins at her command.',[99,92,95]],
 lg_zero:['ZERO','THE FIRST CUBER','\uD83E\uDDCA','#00e5ff','#ff2dd2','Before the first scramble, there was Zero.',[99,99,99]],
 lg_emperor:['CUBE EMPEROR','RULER OF ALL PUZZLES','\uD83D\uDC51','#ffd36b','#a02ad0','Every cube bows to the Emperor.',[100,98,100]]};
var LGI=[['lg_kitsune','L',qn(300)],['lg_frostia','L',{t:'streak',v:20}],['lg_blaze','L',{t:'sub',v:14000}],['lg_luna','L',{t:'age',v:30}],['lg_raiden','L',{t:'ao5',v:15000}],['lg_phantom','L',{t:'clean',v:120}],['lg_valkyrie','L',{t:'items',v:35}],['lg_samurai','L',qn(1200)],['lg_oracle','L',{t:'ach',v:20}],['lg_ryujin','L',{t:'sub',v:11000}],['lg_nova','L',{t:'time',v:36000}],['lg_astra','M',{t:'tier',v:4}],['lg_zero','M',qn(3000)],['lg_emperor','M',{t:'items',v:70}]];
/* borders */
I('border','ruby','RUBY','R','A deep red gem ring.',qn(60));
I('border','sapphire','SAPPHIRE','R','A deep blue gem ring.',qn(90));
I('border','amethyst','AMETHYST','R','A glowing violet crystal ring.',{t:'day',v:35});
I('border','toxic','TOXIC GLOW','R','Radioactive green with floating bubbles.',{t:'clean',v:30});
I('border','sunburst','SUNBURST','E','A spinning sun with flying sparks.',{t:'streak',v:10});
I('border','moonlight','MOONLIGHT','E','Silver moonlight with drifting stars.',qn(400));
I('border','thunder','THUNDER GOD','E','Violet lightning cracking around you.',{t:'sub',v:15000});
I('border','cyber','CYBER GRID','E','Yellow and cyan cyber stripes.',{t:'ach',v:14});
I('border','koi','KOI POND','E','Orange and white koi swimming in circles.',{t:'pn',p:'222',v:100});
I('border','prism','PRISM','L','Rainbow light split by a crystal, with sparkles.',qn(1500));
I('border','phoenix','PHOENIX','L','A rising fire bird of flames and embers.',{t:'items',v:30});
I('border','dragon','DRAGON SCALE','L','Jade and gold dragon scales that glow.',{t:'sub',v:11000});
I('border','void','VOID','L','A black hole that bends the light.',{t:'tier',v:4});
I('border','celestial','CELESTIAL','L','Heavenly white and gold with big stars.',{t:'legends',v:3});
I('border','inferno','INFERNO','M','The hottest ring in the academy.',{t:'items',v:60});
/* name effects */
I('effect','chrome','CHROME','R','Shiny liquid metal with a moving reflection.',qn(120));
I('effect','plasma','PLASMA','R','Hot plasma colours flowing through your name.',{t:'streak',v:10});
I('effect','liquidgold','LIQUID GOLD','E','Molten gold that flows and sparkles.',qn(350));
I('effect','sakurabloom','SAKURA BLOOM','E','Pink petals fall around your name.',{t:'pn',p:'pyra',v:60});
I('effect','neontokyo','NEON TOKYO','E','A flickering pink and cyan night sign.',{t:'day',v:40});
I('effect','hologram','HOLOGRAM','E','A glitching hologram with scan lines.',{t:'ach',v:12});
I('effect','thunderfx','THUNDER','E','Your name flashes with lightning.',{t:'sub',v:16000});
I('effect','infernofx','INFERNO','E','Real flames climb through your name.',{t:'ao5',v:18000});
I('effect','royalvelvet','ROYAL VELVET','L','Purple velvet and gold with a floating crown.',qn(900));
I('effect','jadedragon','JADE DRAGON','L','Emerald and gold dragon light.',{t:'clean',v:100});
I('effect','galaxytext','GALAXY TEXT','L','A living galaxy inside your letters.',{t:'items',v:40});
I('effect','voidwalker','VOID WALKER','L','Dark matter with a pulsing purple edge.',{t:'age',v:60});
I('effect','celestialfx','CELESTIAL','L','Holy white light with glittering stars.',{t:'tier',v:3});
I('effect','diamondprism','DIAMOND PRISM','L','A diamond that splits light into every colour.',{t:'tier',v:4});
I('effect','emperor','EMPEROR','M','Gold, a crown, a royal glow. The most expensive name in the app.',{t:'items',v:80});
/* banners */
I('banner','sakuranight','SAKURA NIGHT','R','Petals falling under a pink moon.',qn(150));
I('banner','neoncity','NEON CITY','E','A rainy neon skyline at night.',{t:'streak',v:20});
I('banner','dragonfire','DRAGON FIRE','E','Roaring flames with golden light.',{t:'sub',v:13000});
I('banner','galaxybn','GALAXY','E','A nebula full of stars.',qn(600));
I('banner','storm','THUNDERSTORM','R','Dark clouds and flashes of lightning.',{t:'day',v:60});
I('banner','lava','LAVA','R','Glowing magma bubbling up.',{t:'time',v:7200});
I('banner','deepocean','DEEP OCEAN','R','Moving waves of blue water.',{t:'puz',v:8});
I('banner','snow','SNOWFALL','C','Quiet snow in a blue night.',qn(25));
I('banner','legendgold','LEGEND GOLD','L','A golden card with a sweeping shine.',{t:'items',v:50});
I('banner','cyberbn','CYBER ALERT','E','Hazard stripes and scan lines.',{t:'items',v:20});
I('banner','sunsetbn','SUNSET','C','A warm sky going down.',qn(75));
I('banner','aurorabn','AURORA','R','Green and violet lights moving across the night.',{t:'streak',v:10});
I('banner','sakurabn','CHERRY BLOSSOM','R','Soft pink petals drifting down.',qn(400));
I('banner','matrixbn','DIGITAL RAIN','E','Green code falling in the dark.',{t:'clean',v:60});
I('banner','goldrushbn','GOLD RUSH','L','Molten gold with a sweeping shine.',{t:'ach',v:25});
/* titles */
I('title','t11','SAKURA SPIRIT','R','Soft hands, pink petals.',qn(200));
I('title','t12','NIGHT OWL','C','You never stop.',{t:'day',v:15});
I('title','t13','SHOP HUNTER','R','You like new things.',{t:'items',v:10});
I('title','t14','COLLECTOR','E','A real collection.',{t:'items',v:25});
I('title','t15','TREASURE KING','L','Almost everything is yours.',{t:'items',v:60});
I('title','t16','GOLD MEMBER','R','A Gold membership.',{t:'tier',v:2});
I('title','t17','DIAMOND MEMBER','L','A Diamond membership.',{t:'tier',v:4});
I('title','t18','SPEED DEMON','E','Hands like lightning.',{t:'sub',v:12000});
I('title','t19','SUB-10 HERO','L','Under ten seconds.',{t:'sub',v:10000});
I('title','t20','MARATHONER','E','So many solves in one day.',{t:'day',v:100});
I('title','t21','IRON HANDS','L','100 clean solves in a row.',{t:'clean',v:100});
I('title','t22','LEGEND HUNTER','L','You collect legends.',{t:'legends',v:3});
I('title','t23','LEGEND LORD','M','Eight legends obey you.',{t:'legends',v:8});
I('title','t24','OLD FRIEND','R','A month with the academy.',{t:'age',v:30});
I('title','t25','THE ONE','M','The highest membership tier.',{t:'tier',v:5});
I('title','t26','FIRST STEPS','C','Every cuber starts somewhere.',qn(3));
I('title','t27','DAILY GRINDER','C','Ten solves in one day.',{t:'day',v:10});
I('title','t28','TINY CUBE FAN','C','Small cube, big heart.',{t:'pn',p:'222',v:10});
I('title','t29','SUB-30 CLUB','C','Under thirty seconds.',{t:'sub',v:30000});
I('title','t30','AVERAGE JOE','C','An ao5 under forty seconds.',{t:'ao5',v:40000});
I('title','t31','SHOP ROOKIE','C','Your first few shop items.',{t:'items',v:3});
I('title','t32','BIG CUBER','R','More layers, more fun.',{t:'pn',p:'444',v:25});
I('title','t33','MEGA EXPLORER','R','Twelve faces, no fear.',{t:'pn',p:'mega',v:15});
I('title','t34','SKEWB SPINNER','R','Corners and centres.',{t:'pn',p:'skewb',v:15});
I('title','t35','STEADY HANDS','R','An ao5 under thirty seconds.',{t:'ao5',v:30000});
I('title','t36','WEEK WARRIOR','R','Seven days in a row.',{t:'streak',v:7});
I('title','t37','ACHIEVER','R','Ten achievements unlocked.',{t:'ach',v:10});
I('title','t38','LEGEND SEEKER','R','Your first legend.',{t:'legends',v:1});
I('title','t39','VETERAN','R','Three months with the academy.',{t:'age',v:90});
I('title','t40','SUB-15 FLASH','E','Under fifteen seconds.',{t:'sub',v:15000});
I('title','t41','SMOOTH OPERATOR','E','An ao5 under fifteen seconds.',{t:'ao5',v:15000});
I('title','t42','CUBE ADDICT','E','A thousand solves.',qn(1000));
I('title','t43','TIME TRAVELER','E','Five hours of solving.',{t:'time',v:18000});
I('title','t44','HUNTER','E','Twenty achievements unlocked.',{t:'ach',v:20});
I('title','t45','PERFECT RUN','E','75 clean solves in a row.',{t:'clean',v:75});
I('title','t46','ALL-ROUNDER','E','Every puzzle, solved.',{t:'puz',v:9});
I('title','t47','MONTH MASTER','L','Thirty days in a row.',{t:'streak',v:30});
I('title','t48','CLOCKWORK','L','An ao5 under twelve seconds.',{t:'ao5',v:12000});
I('title','t49','SOLVE MACHINE','L','Five thousand solves.',qn(5000));
I('title','t50','ETERNAL SOLVER','L','A whole day of solving.',{t:'time',v:86400});
I('title','t51','COMPLETIONIST','L','Thirty-five achievements unlocked.',{t:'ach',v:35});
I('title','t52','ANCIENT ONE','L','Half a year with the academy.',{t:'age',v:180});
I('title','t53','FLAWLESS','M','200 clean solves in a row.',{t:'clean',v:200});
/* extras */
I('extra','wings','ANGEL WINGS','E','White wings that flap behind you.',{t:'items',v:15});
I('extra','satellites','CUBE SATELLITES','R','Three tiny cubes orbit your avatar.',qn(200));
I('extra','petals','FALLING PETALS','R','Sakura petals fall over your avatar.',{t:'streak',v:5});
I('extra','stormcloud','STORM CLOUD','E','A little cloud with flashing lightning.',{t:'sub',v:14000});
I('extra','flamecrown','FLAME CROWN','L','A crown of living fire.',{t:'streak',v:45});
/* legends */
LGI.forEach(function(a){var d=LG[a[0]];I('legend',a[0],d[0],a[1],d[1]+'. "'+d[5]+'"',a[2])});
function legendCard(it,compact){
  var d=LG[it.id];if(!d)return el('lgCard');
  var c=el('lgCard','--c1:'+d[3]+';--c2:'+d[4]),em=el('lgEm');em.textContent=d[2];c.appendChild(em);
  var t=el('lgTx');var b=document.createElement('b');b.textContent=d[0];var s=document.createElement('small');s.textContent=d[1];t.appendChild(b);t.appendChild(s);c.appendChild(t);return c}
/* name effects with real sparkles / flames / petals */
var GOLDSP=[['\u2726','-8%','-12%','#ffe9a0',0,2.2],['\u2726','96%','-18%','#fff',.7,2.6],['\u2727','48%','-34%','#ffd36b',1.3,2],['\u2726','104%','58%','#ffd36b',.4,2.4]];
var WHITESP=[['\u2726','-7%','-14%','#fff',0,2],['\u2727','97%','-22%','#bff3ff',.6,2.4],['\u2726','50%','-38%','#fff',1.1,2.2],['\u2727','103%','62%','#fff',.3,2.6],['\u2726','-3%','70%','#9fe8ff',.9,2.1]];
var FXP={
 chrome:[['\u2726','97%','-20%','#fff',0,2.4],['\u2727','-6%','60%','#cfd8e8',1,2.6]],
 plasma:[['\u2726','-6%','-14%','#ff2dd2',0,1.8],['\u2726','100%','60%','#00e5ff',.8,2]],
 liquidgold:GOLDSP,
 sakurabloom:[['\u273F','-4%','-30%','#ffc2dc',0,3.4,'fall'],['\u273F','38%','-34%','#fff',1.1,3.8,'fall'],['\u273F','80%','-32%','#ff9ec8',2.2,3.2,'fall'],['\u273F','102%','-26%','#ffd9ea',.6,3.6,'fall']],
 neontokyo:[['\u2726','-6%','-14%','#00e5ff',0,2.2],['\u2726','100%','64%','#ff2dd2',.9,2.4]],
 hologram:[['\u2022','-5%','20%','#7ff',0,1.6],['\u2022','101%','30%','#f6c',.7,1.8]],
 thunderfx:[['\u26A1','-9%','-30%','#ffe36b',0,2.4],['\u26A1','98%','-40%','#9fd0ff',1.2,2.8]],
 infernofx:[['\u2022','10%','10%','#ffb21f',0,1.5,'up'],['\u2022','35%','5%','#ff6a1a',.5,1.8,'up'],['\u2022','62%','8%','#ffe27a',1,1.4,'up'],['\u2022','88%','10%','#ff4a12',.3,1.7,'up']],
 royalvelvet:GOLDSP,
 jadedragon:[['\u2726','-7%','-14%','#9bffd0',0,2.2],['\u2726','97%','-20%','#ffd36b',.8,2.5],['\u2727','50%','-36%','#fff',1.4,2.1]],
 galaxytext:[['\u2726','-7%','-12%','#ff7ad9',0,2],['\u2726','97%','-20%','#52e0ff',.7,2.4],['\u2727','50%','-36%','#fff',1.2,2.1],['\u2726','103%','60%','#d8b8ff',.3,2.6]],
 voidwalker:[['\u2726','-6%','-14%','#b46bff',0,2.4],['\u2022','100%','64%','#8a3cff',1,2.1]],
 celestialfx:WHITESP,diamondprism:WHITESP,
 emperor:[['\u2726','-9%','-14%','#ffe9a0',0,2],['\u2726','96%','-22%','#fff',.5,2.3],['\u2727','48%','-40%','#ffd36b',1,2],['\u2726','104%','56%','#ffd36b',.3,2.5],['\u2727','-4%','74%','#fff',1.4,2.2],['\u2726','60%','90%','#c78cff',.8,2.4]]};
function fxApply(nm,id){
  var P=FXP[id];
  if(!P){nm.classList.add('shfx-'+id);if(id==='rainbow'||id==='shimmer')nm.classList.add('shfxA');return}
  var tn=null,i;for(i=0;i<nm.childNodes.length;i++)if(nm.childNodes[i].nodeType===3&&nm.childNodes[i].nodeValue){tn=nm.childNodes[i];break}
  if(!tn)return;
  var w=el('shW shf-'+id),t=el('shT shfxA');t.textContent=tn.nodeValue;w.appendChild(t);
  P.forEach(function(s){var e=document.createElement('i');e.className='shSk shfxA'+(s[6]?' '+s[6]:'');e.textContent=s[0];e.style.cssText='--sx:'+s[1]+';--sy:'+s[2]+';--sc:'+s[3]+';--sd:'+s[4]+'s;--st:'+s[5]+'s';w.appendChild(e)});
  nm.replaceChild(w,tn)}

/* ====================================================================== v2.16: NAME BORDERS (a frame + background behind your name) and more NAME EFFECTS */
var PCSS='@property --pa{syntax:"<angle>";inherits:false;initial-value:0deg}'+
'.shPl{--pa:0deg;display:inline-block!important;max-width:100%;box-sizing:border-box;position:relative;isolation:isolate;overflow:hidden!important;padding:.2em .8em;border:.14em solid transparent;border-radius:.7em;color:#fff;text-overflow:ellipsis;white-space:nowrap;vertical-align:middle}'+
'.shPl::before,.shPl::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1}'+
'@keyframes plSpin{to{--pa:360deg}}'+
'@keyframes plGl{from{box-shadow:0 0 .35em var(--gl,transparent)}to{box-shadow:0 0 1.1em var(--gl,transparent),0 0 .25em var(--gl,transparent)}}'+
'@keyframes plSw{from{background-position:0 0}to{background-position:100% 0}}'+
'@keyframes plSnow{from{background-position:0 0,0 0}to{background-position:-1.1em 1.1em,-1.7em 1.7em}}'+
'@keyframes plScale{from{background-position:0 0}to{background-position:.9em 0}}'+
'@keyframes plGhost{from{opacity:.35;text-shadow:0 0 .2em #9fc0ff,0 0 .5em #6a8bff;transform:translateY(.04em)}to{opacity:1;text-shadow:0 0 .35em #fff,0 0 1em #8fb0ff;transform:translateY(-.04em)}}'+
'.shSaver .shPl,.shSaver .shPl::before,.shSaver .shPl::after{animation:none!important}';
function PBG(f,stops){return 'background:'+f+' padding-box,conic-gradient(from var(--pa),'+stops+') border-box'}
var SHEEN='linear-gradient(100deg,transparent 40%,rgba(255,255,255,.34) 50%,transparent 60%)';
var SHEENG='linear-gradient(100deg,transparent 38%,rgba(255,246,200,.6) 50%,transparent 62%)';
var STARS1='radial-gradient(1.4px 1.4px at 8% 30%,#fff,transparent),radial-gradient(1px 1px at 22% 72%,#cfe0ff,transparent),radial-gradient(1.4px 1.4px at 38% 24%,#ffe39a,transparent),radial-gradient(1px 1px at 55% 68%,#fff,transparent),radial-gradient(1.4px 1.4px at 70% 30%,#fff,transparent),radial-gradient(1px 1px at 86% 62%,#ffe39a,transparent),radial-gradient(1.2px 1.2px at 95% 25%,#cfe0ff,transparent)';
var STARS2='radial-gradient(1px 1px at 15% 60%,#fff,transparent),radial-gradient(1.4px 1.4px at 30% 22%,#ffe39a,transparent),radial-gradient(1px 1px at 47% 80%,#cfe0ff,transparent),radial-gradient(1.4px 1.4px at 62% 20%,#fff,transparent),radial-gradient(1px 1px at 78% 70%,#fff,transparent),radial-gradient(1.4px 1.4px at 92% 48%,#ffe39a,transparent)';
var SNOW='radial-gradient(circle,#fff 0 1px,transparent 2px),radial-gradient(circle,#dbeaff 0 .8px,transparent 1.6px)';
var PETAL='radial-gradient(ellipse 3px 2px,#ffc2dc 0 60%,transparent 70%),radial-gradient(ellipse 2.4px 1.6px,#fff 0 60%,transparent 70%)';
PCSS+=[
/* COMMON */
'.shpl-pl_steel{'+PBG('linear-gradient(180deg,#252d3d,#131825)','#6b7790,#e8eef9 20%,#6b7790 40%,#aab6cc 60%,#6b7790 80%,#6b7790')+';--gl:rgba(200,215,240,.3);animation:plSpin 14s linear infinite,plGl 3s ease-in-out infinite alternate}',
'.shpl-pl_steel::after{background:'+SHEEN+';background-size:250% 100%;animation:plSw 4.5s linear infinite}',
'.shpl-pl_tca{'+PBG('linear-gradient(135deg,#0a1a4a,#0c2a78)','#ffc233,#ffe08a 15%,#ffc233 30%,#3d8bff 55%,#8cc0ff 70%,#3d8bff 85%,#ffc233')+';--gl:rgba(61,139,255,.4);animation:plSpin 8s linear infinite,plGl 2.6s ease-in-out infinite alternate}',
'.shpl-pl_tca::after{background:'+SHEENG+';background-size:250% 100%;animation:plSw 5s linear infinite;opacity:.5}',
'.shpl-pl_mint{'+PBG('linear-gradient(135deg,#052a22,#07443a)','#0b6b3a,#35e08f 18%,#0b6b3a 36%,#9bffd0 52%,#0b6b3a 70%,#1fae66 86%,#0b6b3a')+';--gl:rgba(40,220,140,.4);animation:plSpin 9s linear infinite,plGl 2.4s ease-in-out infinite alternate}',
'.shpl-pl_mint::after{background:'+SHEEN+';background-size:250% 100%;animation:plSw 5.5s linear infinite}',
/* RARE */
'.shpl-pl_ruby{'+PBG('linear-gradient(135deg,#2a0612,#4a0a1e)','#5a0614,#ff3a5a 18%,#8a0c24 34%,#ffb0bf 48%,#8a0c24 62%,#ff2a4a 82%,#5a0614')+';--gl:rgba(255,50,90,.7);animation:plSpin 6s linear infinite,plGl 1.6s ease-in-out infinite alternate}',
'.shpl-pl_ruby::after{background:'+SHEEN+';background-size:250% 100%;animation:plSw 3.6s linear infinite}',
'.shpl-pl_ocean{'+PBG('linear-gradient(180deg,#04274f,#06407a)','#043a7a,#18b4ff 25%,#2fe6d0 45%,#18b4ff 65%,#043a7a')+';--gl:rgba(40,160,255,.55);animation:plSpin 7s linear infinite,plGl 2.4s ease-in-out infinite alternate}',
'.shpl-pl_ocean::before{background:repeating-linear-gradient(100deg,rgba(255,255,255,.16) 0 .5em,transparent .5em 1.3em);background-size:200% 100%;animation:plSw 5s linear infinite}',
'.shpl-pl_ocean::after{background:linear-gradient(0deg,rgba(120,220,255,.38),transparent 55%)}',
'.shpl-pl_neon{'+PBG('#0a0420','#00e5ff,#7a5cff 35%,#ff2dd2 65%,#00e5ff')+';box-shadow:0 0 .5em #00e5ff,0 0 1em rgba(255,45,210,.55),inset 0 0 .6em rgba(255,45,210,.4);animation:plSpin 5s linear infinite,shNeon 4s steps(1) infinite}',
/* EPIC */
'.shpl-pl_frost{'+PBG('linear-gradient(180deg,#123a66,#1d5a92)','#e8f6ff,#6fb7ff 20%,#bfe6ff 40%,#fff 52%,#6fb7ff 72%,#e8f6ff')+';--gl:rgba(120,200,255,.6);animation:plSpin 9s linear infinite,plGl 2.8s ease-in-out infinite alternate}',
'.shpl-pl_frost::before{background-image:'+SNOW+';background-size:1.1em 1.1em,1.7em 1.7em;animation:plSnow 4s linear infinite}',
'.shpl-pl_frost::after{background:linear-gradient(180deg,rgba(255,255,255,.22),transparent 55%)}',
'.shpl-pl_aurora{'+PBG('#04122e','#00ff9d,#19d3ff 25%,#9a5cff 50%,#19d3ff 75%,#00ff9d')+';--gl:rgba(40,255,190,.55);animation:plSpin 4s linear infinite,plGl 2.2s ease-in-out infinite alternate}',
'.shpl-pl_aurora::before{background:radial-gradient(ellipse at 20% 100%,rgba(0,255,157,.6),transparent 60%),radial-gradient(ellipse at 75% 0,rgba(154,92,255,.6),transparent 60%);animation:shPulse 2.6s ease-in-out infinite alternate}',
'.shpl-pl_aurora::after{background:radial-gradient(ellipse at 80% 100%,rgba(25,211,255,.5),transparent 60%),radial-gradient(ellipse at 15% 0,rgba(0,255,157,.45),transparent 60%);animation:shPulse 2.6s ease-in-out infinite alternate-reverse}',
'.shpl-pl_cyber{'+PBG('#060a1a','#ffe200 0 10%,#0b0f2a 0 20%,#00e5ff 0 30%,#0b0f2a 0 40%,#ffe200 0 50%,#0b0f2a 0 60%,#00e5ff 0 70%,#0b0f2a 0 80%,#ffe200 0 90%,#0b0f2a 0')+';--gl:rgba(255,226,0,.5);animation:plSpin 4s linear infinite,plGl 1.4s ease-in-out infinite alternate}',
'.shpl-pl_cyber::before{background:repeating-linear-gradient(0deg,rgba(0,229,255,.22) 0 1px,transparent 1px .45em)}',
'.shpl-pl_cyber::after{background:linear-gradient(180deg,transparent 42%,rgba(255,226,0,.35) 50%,transparent 58%);background-size:100% 220%;animation:shScanY 2.4s linear infinite}',
'.shpl-pl_sakura{'+PBG('linear-gradient(135deg,#4a1448,#7a2468)','#ffd0e4,#ff8fbf 30%,#fff0f6 50%,#ff8fbf 75%,#ffd0e4')+';--gl:rgba(255,150,200,.55);animation:plSpin 10s linear infinite,plGl 2.8s ease-in-out infinite alternate}',
'.shpl-pl_sakura::before{background-image:'+PETAL+';background-size:1.1em 1.1em,1.7em 1.7em;animation:plSnow 5s linear infinite}',
/* LEGEND */
'.shpl-pl_starlight{'+PBG('radial-gradient(ellipse at 30% 0,#14307a,#050a24 75%)','#07124a,#2c4fe0 15%,#0a1a66 30%,#ffd36b 48%,#fff6c0 52%,#ffd36b 56%,#0a1a66 70%,#3a63ff 85%,#07124a')+';--gl:rgba(90,130,255,.75);animation:plSpin 7s linear infinite,plGl 2.2s ease-in-out infinite alternate}',
'.shpl-pl_starlight::before{background-image:'+STARS1+';animation:shPulse 1.7s ease-in-out infinite alternate}',
'.shpl-pl_starlight::after{background-image:'+STARS2+';animation:shPulse 2.2s ease-in-out infinite alternate-reverse}',
'.shpl-pl_royal{'+PBG('linear-gradient(135deg,#2a1a00,#5a3a00 60%,#2a1a00)','#7a5200,#ffd36b 15%,#fff6c0 25%,#ffd36b 35%,#7a5200 55%,#b87a08 75%,#7a5200')+';--gl:rgba(255,194,51,.8);animation:plSpin 3.5s linear infinite,plGl 1.8s ease-in-out infinite alternate}',
'.shpl-pl_royal::before{background:radial-gradient(ellipse at 50% 0,rgba(255,226,140,.45),transparent 65%)}',
'.shpl-pl_royal::after{background:'+SHEENG+';background-size:250% 100%;animation:plSw 2.6s linear infinite}',
'.shpl-pl_dragon{'+PBG('linear-gradient(135deg,#04281a,#0a3a2a)','#06361c,#2fe08a 16%,#06361c 30%,#ffd36b 42%,#06361c 54%,#1fae66 72%,#e8ffd0 82%,#06361c')+';--gl:rgba(40,230,140,.75);animation:plSpin 5s linear infinite,plGl 1.8s ease-in-out infinite alternate}',
'.shpl-pl_dragon::before{background:radial-gradient(circle at 50% 100%,transparent 0 52%,rgba(255,211,107,.42) 54% 58%,transparent 60%);background-size:.9em .6em;animation:plScale 7s linear infinite}',
'.shpl-pl_dragon::after{background:'+SHEENG+';background-size:250% 100%;animation:plSw 3.4s linear infinite;opacity:.7}',
/* MYTHIC */
'.shpl-pl_inferno{'+PBG('linear-gradient(180deg,#1a0000,#3a0500)','#1a0000,#ff2a0a 14%,#ff9a1f 28%,#ffe27a 34%,#ff2a0a 48%,#2a0000 62%,#ff4a12 78%,#1a0000')+';--gl:rgba(255,80,10,.9);animation:plSpin 1.8s linear infinite,plGl .8s ease-in-out infinite alternate}',
'.shpl-pl_inferno::before{background:radial-gradient(ellipse at 50% 130%,#ff6a1a,transparent 60%),radial-gradient(ellipse at 15% 130%,#ffd23a,transparent 50%),radial-gradient(ellipse at 85% 130%,#ff3a1a,transparent 50%);animation:shPulse .9s ease-in-out infinite alternate}',
'.shpl-pl_inferno::after{background:'+SHEENG+';background-size:250% 100%;animation:plSw 2.2s linear infinite;opacity:.6}',
'.shpl-pl_cosmic{'+PBG('radial-gradient(ellipse at 50% 50%,#1a0a3a,#000 80%)','#000,#6a2cff 12%,#ff4de0 26%,#000 38%,#00e5ff 52%,#8a3cff 66%,#ff4de0 80%,#000')+';--gl:rgba(160,80,255,.9);animation:plSpin 3s linear infinite,plGl 1.6s ease-in-out infinite alternate}',
'.shpl-pl_cosmic::before{background:radial-gradient(ellipse at 25% 40%,rgba(154,92,255,.6),transparent 55%),radial-gradient(ellipse at 78% 60%,rgba(255,77,224,.5),transparent 55%),radial-gradient(ellipse at 55% 20%,rgba(0,229,255,.35),transparent 50%);animation:shPulse 2.4s ease-in-out infinite alternate}',
'.shpl-pl_cosmic::after{background-image:'+STARS1+','+STARS2+';animation:shPulse 1.5s ease-in-out infinite alternate-reverse}'
].join('');
/* more name effects (use the same wrapper as the v2.15 ones) */
PCSS+=[
'.shf-fxsunset .shT{background-image:linear-gradient(90deg,#ff9a3c,#ff4d8f,#9a5cff,#ff4d8f,#ff9a3c);animation:shS3 4s linear infinite;filter:drop-shadow(0 0 .3em rgba(255,100,150,.55))}',
'.shf-fxocean .shT{background-image:linear-gradient(90deg,#0a6fb8,#2fe6d0,#b8f6ff,#2fe6d0,#0a6fb8);animation:shS3 3.4s linear infinite;filter:drop-shadow(0 0 .3em rgba(40,200,255,.6))}',
'.shf-fxcandy .shT{background-image:linear-gradient(90deg,#ff4d9e,#ffe36b,#4de8ff,#b46bff,#ff4d9e);animation:shS3 3s linear infinite;filter:drop-shadow(0 0 .25em rgba(255,120,200,.6))}',
'.shf-fxghost .shT{background:none;color:#eaf2ff;-webkit-text-fill-color:#eaf2ff;animation:plGhost 2.8s ease-in-out infinite alternate}',
'.shf-fxmatrix .shT{background:none;color:#2bff88;-webkit-text-fill-color:#2bff88;font-family:ui-monospace,Menlo,Consolas,monospace;text-shadow:0 0 .15em #2bff88,0 0 .6em #00c05a;animation:shNeon 5s steps(1) infinite}',
'.shf-fxauroratext .shT{background-image:linear-gradient(90deg,#00ff9d,#19d3ff,#9a5cff,#19d3ff,#00ff9d);animation:shS3 3.2s linear infinite;filter:drop-shadow(0 0 .3em rgba(40,255,190,.6)) drop-shadow(0 0 .6em rgba(154,92,255,.45))}',
'.shf-fxstarlight .shT{background-image:radial-gradient(1px 1px at 12% 30%,#fff,transparent),radial-gradient(1px 1px at 40% 70%,#fff,transparent),radial-gradient(1.2px 1.2px at 65% 25%,#fff,transparent),radial-gradient(1px 1px at 85% 60%,#fff,transparent),linear-gradient(100deg,#5a7bff,#cfe0ff 25%,#ffd36b 48%,#fff 56%,#ffd36b 64%,#5a7bff 100%);background-size:auto,auto,auto,auto,300% 100%;animation:shGal 4s linear infinite;filter:drop-shadow(0 0 .4em rgba(90,130,255,.8)) drop-shadow(0 0 .1em rgba(255,226,140,.8))}',
'.shf-fxruby .shT{background-image:linear-gradient(100deg,#6a0614,#ff3a5a 22%,#ffd0da 34%,#ff3a5a 46%,#8a0c24 66%,#ff2a4a 82%,#6a0614);animation:shS3 3s linear infinite;filter:drop-shadow(0 0 .35em rgba(255,50,90,.75))}',
'.shf-fxmythic .shT{background-image:linear-gradient(110deg,transparent 40%,rgba(255,255,255,.95) 50%,transparent 60%),linear-gradient(100deg,#7a0a2a,#ff4d6d 18%,#ffd36b 34%,#fff6c0 42%,#ffd36b 50%,#b46bff 68%,#ff4d6d 84%,#7a0a2a);background-size:250% 100%,300% 100%;animation:shEmp 3s linear infinite;filter:drop-shadow(0 0 .3em rgba(255,77,109,.9)) drop-shadow(0 0 .8em rgba(160,60,255,.6))}'
].join('');
var plEl=document.createElement('style');plEl.textContent=PCSS;document.head.appendChild(plEl);
var PLSP={
 pl_starlight:[['\u2726','6%','6%','#ffe9a0',0,2.2],['\u2727','90%','10%','#fff',.7,2.5],['\u2726','48%','58%','#cfe0ff',1.3,2],['\u2727','72%','52%','#ffd36b',.4,2.4],['\u2726','24%','48%','#fff',1,2.1]],
 pl_royal:[['\u2726','4%','8%','#ffe9a0',0,2.2],['\u2726','92%','10%','#fff',.7,2.6],['\u2727','50%','62%','#ffd36b',1.3,2],['\u2726','78%','55%','#ffd36b',.4,2.4]],
 pl_dragon:[['\u2726','5%','10%','#9bffd0',0,2.2],['\u2726','93%','12%','#ffd36b',.8,2.5],['\u2727','52%','60%','#fff',1.4,2.1]],
 pl_inferno:[['\u2022','10%','45%','#ffb21f',0,1.5,'up'],['\u2022','32%','50%','#ff6a1a',.5,1.8,'up'],['\u2022','58%','45%','#ffe27a',1,1.4,'up'],['\u2022','82%','50%','#ff4a12',.3,1.7,'up']],
 pl_cosmic:[['\u2726','5%','8%','#ff7ad9',0,2],['\u2726','93%','10%','#52e0ff',.7,2.4],['\u2727','50%','58%','#fff',1.2,2.1],['\u2726','76%','50%','#d8b8ff',.3,2.6],['\u2727','22%','50%','#ffd36b',.9,2.2]],
 pl_aurora:[['\u2726','8%','10%','#9bffd0',0,2.4],['\u2727','90%','55%','#d8b8ff',1,2.2]],
 pl_frost:[['\u2726','6%','12%','#fff',0,2],['\u2727','92%','50%','#bff3ff',.8,2.3]],
 pl_neon:[['\u2726','6%','12%','#00e5ff',0,2],['\u2726','93%','52%','#ff2dd2',.8,2.3]]};
function plateApply(nm,id){
  nm.classList.add('shPl','shpl-'+id);
  var P=PLSP[id];if(!P)return;
  P.forEach(function(s){var e=document.createElement('i');e.className='shSk shfxA'+(s[6]?' '+s[6]:'');e.textContent=s[0];e.style.cssText='--sx:'+s[1]+';--sy:'+s[2]+';--sc:'+s[3]+';--sd:'+s[4]+'s;--st:'+s[5]+'s';nm.appendChild(e)})}
Object.assign(FXP,{
 fxsunset:[['\u2726','-6%','-14%','#ffb36b',0,2.2],['\u2726','98%','60%','#ff7ad9',.8,2.4]],
 fxocean:[['\u2022','-4%','30%','#bff0ff',0,2,'up'],['\u2022','50%','60%','#fff',.7,2.4,'up'],['\u2022','102%','35%','#7fe3ff',1.2,2.1,'up']],
 fxcandy:[['\u2726','-7%','-14%','#ff4d9e',0,2],['\u2727','97%','-18%','#4de8ff',.6,2.4],['\u2726','103%','60%','#ffe36b',1.1,2.2]],
 fxghost:[['\u2022','-4%','50%','#cfe0ff',0,2.4,'up'],['\u2022','50%','70%','#fff',.9,2.8,'up'],['\u2022','102%','50%','#9fc0ff',1.6,2.6,'up']],
 fxmatrix:[['1','5%','-30%','#2bff88',0,2.6,'fall'],['0','30%','-34%','#2bff88',.9,3,'fall'],['1','58%','-30%','#7affb0',1.7,2.8,'fall'],['0','88%','-32%','#2bff88',.4,3.2,'fall']],
 fxauroratext:[['\u2726','-7%','-14%','#9bffd0',0,2.2],['\u2726','98%','-20%','#d8b8ff',.7,2.5],['\u2727','50%','-36%','#fff',1.3,2.1]],
 fxstarlight:[['\u2726','-7%','-14%','#ffe9a0',0,2],['\u2727','97%','-22%','#fff',.6,2.4],['\u2726','50%','-38%','#cfe0ff',1.1,2.2],['\u2727','103%','62%','#ffd36b',.3,2.6],['\u2726','-3%','72%','#fff',.9,2.1]],
 fxruby:[['\u2726','-6%','-14%','#ffd0da',0,2.2],['\u2727','98%','60%','#fff',.9,2.5]],
 fxmythic:[['\u2726','-9%','-14%','#ffd36b',0,2],['\u2726','96%','-22%','#fff',.5,2.3],['\u2727','48%','-40%','#ff4d6d',1,2],['\u2726','104%','56%','#b46bff',.3,2.5],['\u2727','-4%','74%','#fff',1.4,2.2],['\u2022','60%','90%','#ffb21f',.8,1.6,'up']]});
/* the 15 NAME BORDERS */
I('plate','pl_steel','STEEL FRAME','C','A brushed steel plate with a slow shine behind your name.',qn(5));
I('plate','pl_tca','TCA CREST','C','The academy colours in a gold and blue frame.',qn(15));
I('plate','pl_mint','MINT FRESH','C','A cool green plate with a glossy edge.',qn(35));
I('plate','pl_ruby','RUBY EDGE','R','A deep red gem frame that pulses.',{t:'streak',v:4});
I('plate','pl_ocean','OCEAN TIDE','R','Moving blue waves behind your name.',{t:'time',v:3600});
I('plate','pl_neon','NEON SIGN','R','A flickering cyan and magenta neon sign.',{t:'ach',v:5});
I('plate','pl_frost','FROST GLASS','E','Icy glass with snow falling inside.',{t:'day',v:30});
I('plate','pl_aurora','AURORA RIBBON','E','Northern lights flowing behind and around your name.',qn(220));
I('plate','pl_cyber','CYBER STRIPE','E','Yellow and cyan stripes with a scan line.',{t:'ach',v:9});
I('plate','pl_sakura','SAKURA GARDEN','E','A pink plate with petals drifting down.',{t:'pn',p:'pyra',v:40});
I('plate','pl_starlight','STARLIGHT','L','A deep night sky with twinkling stars and a golden orbiting edge.',qn(650));
I('plate','pl_royal','ROYAL GOLD','L','Pure gold with a sweeping shine and glittering sparks.',{t:'items',v:45});
I('plate','pl_dragon','DRAGON JADE','L','Jade dragon scales in a glowing gold and green frame.',{t:'sub',v:12000});
I('plate','pl_inferno','INFERNO FORGE','M','A burning frame with rising flames and flying embers.',{t:'items',v:70});
I('plate','pl_cosmic','COSMIC RIFT','M','A rift in space: nebula, stars and a spinning rainbow edge.',{t:'tier',v:5});
/* more NAME EFFECTS */
I('effect','fxsunset','SUNSET TEXT','R','Orange, pink and purple flowing through your name.',{t:'day',v:25});
I('effect','fxocean','OCEAN WAVE TEXT','R','Deep blue and teal water flowing in your letters.',{t:'time',v:5400});
I('effect','fxcandy','CANDY POP','R','Bubble-gum colours that pop with sparkles.',qn(160));
I('effect','fxghost','GHOST','E','Your name fades in and out like a ghost.',{t:'streak',v:12});
I('effect','fxmatrix','MATRIX','E','Green terminal text with falling code.',{t:'ach',v:11});
I('effect','fxauroratext','AURORA TEXT','E','Green, blue and purple northern lights in your name.',qn(450));
I('effect','fxstarlight','STARLIGHT TEXT','L','Stars twinkle inside blue and gold letters.',qn(1200));
I('effect','fxruby','RUBY SHINE','L','A red gem that catches the light.',{t:'sub',v:13000});
I('effect','fxmythic','MYTHIC FLARE','M','Red, gold and purple fire with a sweeping flash.',{t:'items',v:90});

/* ====================================================================== v2.17: MIRROR CUBE items + more titles, borders, banners and name effects */
BD.mirrorsilver={hc:'rgba(215,225,245,.5)',pulse:2.4,b:[{g:'conic-gradient(#7d8798,#f7f9fd 14%,#9aa4b6 30%,#ffffff 46%,#7d8798 62%,#dfe5f0 80%,#7d8798)',sp:5}],o:[{n:6,sz:1.5,sh:'Q',cols:['#ffffff','#cfd6e4','#aab4c6'],sp:9,tw:1}]};
BD.mirrorgold={hc:'rgba(255,200,70,.6)',pulse:2,b:[{g:'conic-gradient(#8a5d06,#ffe08a 14%,#c8921a 30%,#fff3c0 46%,#8a5d06 62%,#f2c14e 80%,#8a5d06)',sp:4.5}],o:[{n:6,sz:1.5,sh:'Q',cols:['#fff3c0','#ffd36b','#e2a92c'],sp:8,rev:1,tw:1}]};
BD.mirrorprism={hc:'rgba(190,220,255,.55)',pulse:2.8,b:[{g:'conic-gradient(#f4f6fb,#9ec9ff 16%,#ffd0f0 32%,#fff6b0 48%,#b8ffd8 64%,#9ec9ff 80%,#f4f6fb)',sp:6},{g:'conic-gradient(transparent,#ffffff 12%,transparent 26% 60%,#ffffff 72%,transparent 86%)',sp:3,rev:1,op:.7}]};
var MCSS=[
'.shbn-mirrorbn{background:linear-gradient(135deg,#59627a,#cdd4e2 38%,#f6f8fc 50%,#aab3c6 64%,#59627a)!important}',
'.shbn-mirrorbn::before{background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.65) 48%,transparent 62%);background-size:220% 100%;animation:shShim 3.4s linear infinite}',
'.shbn-goldblocks{background:linear-gradient(135deg,#6b4503,#e2a92c 36%,#fff0b0 50%,#c8921a 66%,#6b4503)!important}',
'.shbn-goldblocks::before{background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.6) 48%,transparent 62%);background-size:220% 100%;animation:shShim 3s linear infinite}',
'.shbn-silverwave{background:repeating-linear-gradient(115deg,#2a3246 0 .7rem,#46506a .7rem 1.4rem,#6d7894 1.4rem 2.1rem,#46506a 2.1rem 2.8rem)!important}',
'.shbn-midnightbn{background:linear-gradient(160deg,#050b1f,#0d1d4d 55%,#1a3a8a)!important}',
'.shbn-midnightbn::before{background:radial-gradient(circle at 20% 30%,rgba(255,255,255,.8) 0 1px,transparent 2px),radial-gradient(circle at 70% 60%,rgba(255,255,255,.7) 0 1px,transparent 2px),radial-gradient(circle at 85% 20%,rgba(255,226,140,.9) 0 1.5px,transparent 3px);animation:shFade 2.4s ease-in-out infinite alternate}',
'.shbn-cubepop{background:conic-gradient(from 45deg at 50% 50%,#e8283a 0 25%,#1ed760 0 50%,#1f6fff 0 75%,#ffd500 0)!important;background-size:2.2rem 2.2rem!important}',
'.shfx-fxmirror,.shfx-fxgangold,.shfx-fxpearl{color:transparent!important;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;background-size:220% 100%;animation:shShim 3s linear infinite}',
'.shfx-fxmirror{background-image:linear-gradient(100deg,#8e98ac 20%,#ffffff 40%,#c9d1e0 50%,#ffffff 60%,#8e98ac 80%)}',
'.shfx-fxgangold{background-image:linear-gradient(100deg,#b57a0a 20%,#fff1b0 40%,#f0b83a 50%,#fff1b0 60%,#b57a0a 80%)}',
'.shfx-fxpearl{background-image:linear-gradient(100deg,#ffd6ec 15%,#d7e8ff 35%,#e6ffe9 50%,#fff0c8 65%,#ffd6ec 85%)}'].join('\n');
var mcEl=document.createElement('style');mcEl.textContent=MCSS;document.head.appendChild(mcEl);
/* mirror cube quests */
I('title','t60','MIRROR MAKER','C','Ten Mirror Cube solves.',{t:'pn',p:'mirror',v:10});
I('title','t61','SHAPE SHIFTER','R','Fifty Mirror Cube solves.',{t:'pn',p:'mirror',v:50});
I('title','t62','BUMPY ROAD','E','One hundred Mirror Cube solves.',{t:'pn',p:'mirror',v:100});
I('title','t63','SILVER SURFER','L','Three hundred Mirror Cube solves.',{t:'pn',p:'mirror',v:300});
I('border','mirrorsilver','MIRROR SILVER','E','A polished silver ring with mirror blocks turning around it.',{t:'pn',p:'mirror',v:25});
I('border','mirrorgold','GAN GOLD','L','A gold mirror ring with gold blocks in orbit.',{t:'pn',p:'mirror',v:75});
I('border','mirrorprism','MIRROR PRISM','L','Silver glass that splits light into soft colours.',{t:'pn',p:'mirror',v:150});
I('banner','mirrorbn','MIRROR BLOCKS','E','Brushed silver with a light sweeping across.',{t:'pn',p:'mirror',v:40});
I('banner','goldblocks','GOLD BLOCKS','L','Molten gold blocks with a moving shine.',{t:'pn',p:'mirror',v:100});
I('effect','fxmirror','MIRROR SILVER TEXT','R','A silver shine sweeps across your name.',{t:'pn',p:'mirror',v:15});
I('effect','fxgangold','GAN GOLD TEXT','E','Gold letters with a moving shine.',{t:'pn',p:'mirror',v:60});
/* more titles */
I('title','t64','FIVE BY FIVE FAN','R','Twenty-five 5x5 solves.',{t:'pn',p:'555',v:25});
I('title','t65','SIX PACK','R','Fifteen 6x6 solves.',{t:'pn',p:'666',v:15});
I('title','t66','SEVEN WONDERS','E','Ten 7x7 solves.',{t:'pn',p:'777',v:10});
I('title','t67','THREE BY THREE FAN','C','One hundred 3x3 solves.',{t:'pn',p:'333',v:100});
I('title','t68','THREE BY THREE LOVER','R','Five hundred 3x3 solves.',{t:'pn',p:'333',v:500});
I('title','t69','POCKET ROCKET','R','One hundred 2x2 solves.',{t:'pn',p:'222',v:100});
I('title','t70','TRIANGLE TAMER','E','One hundred Pyraminx solves.',{t:'pn',p:'pyra',v:100});
I('title','t71','CORNER CRUSHER','E','One hundred Skewb solves.',{t:'pn',p:'skewb',v:100});
I('title','t72','TWELVE FACES','E','Fifty Megaminx solves.',{t:'pn',p:'mega',v:50});
I('title','t73','ACHIEVEMENT HUNTER','E','Thirty achievements unlocked.',{t:'ach',v:30});
I('title','t74','TROPHY CASE','L','Fifty achievements unlocked.',{t:'ach',v:50});
I('title','t75','COLLECTOR','R','Thirty shop items unlocked.',{t:'items',v:30});
I('title','t76','FIVE PUZZLES','R','Solve five different puzzles.',{t:'puz',v:5});
I('title','t77','FULL COLLECTION','L','Solve all ten puzzles.',{t:'puz',v:10});
I('title','t78','IRON HABIT','E','Sixty days in a row.',{t:'streak',v:60});
I('title','t79','CENTURY DAY','E','One hundred solves in one day.',{t:'day',v:100});
I('title','t80','SUB-12 STAR','E','Under twelve seconds.',{t:'sub',v:12000});
I('title','t81','SUB-10 ELITE','L','Under ten seconds.',{t:'sub',v:10000});
I('title','t82','CLEAN MACHINE','E','Fifty solves in a row without a DNF.',{t:'clean',v:50});
I('title','t83','TEN HOURS','R','Ten hours of solving.',{t:'time',v:36000});
I('border','coral','CORAL REEF','R','Warm coral and teal water around your avatar.',qn(130));
I('border','mirrorcube','CUBE MIRROR','E','Six cube-coloured blocks orbit a silver ring.',{t:'ach',v:20});
BD.coral={hc:'rgba(255,130,110,.5)',pulse:2.6,b:[{g:'conic-gradient(#ff7a6b,#ffc2a0 20%,#2fd0c0 45%,#0d7f8f 65%,#ff7a6b)',sp:8}],o:[{n:5,sz:1,sh:'D',cols:['#fff','#ffd9cf','#aef5ee'],sp:11,rev:1,tw:1}]};
BD.mirrorcube={hc:'rgba(200,215,245,.45)',b:[{g:'conic-gradient(#7d8798,#f2f5fb 20%,#9aa4b6 40%,#e3e8f2 60%,#7d8798 80%,#7d8798)',sp:12}],o:[{n:6,sz:1.55,sh:'Q',cols:CUBE6,sp:9,seq:1}]};
/* more banners and name effects */
I('banner','silverwave','SILVER WAVE','R','Slanted silver and steel stripes.',qn(200));
I('banner','midnightbn','MIDNIGHT','C','A deep blue night with a few stars.',qn(50));
I('banner','cubepop','CUBE POP','R','Big bright cube-coloured blocks.',{t:'puz',v:5});
I('effect','fxpearl','PEARL','R','Soft pink, blue and green pearl light in your name.',qn(280));

I('banner','cb_ember','EMBER GLOW','C','A warm glow like hot coals.',{t:'coin',v:1200});
I('banner','cb_ice','ICE CRYSTAL','C','Cold blue ice with a little shine.',{t:'coin',v:1500});
I('banner','cb_neonpink','NEON PINK WAVE','R','A pink and blue wave that keeps flowing.',{t:'coin',v:3500});
I('banner','cb_candy','CANDY SWIRL','R','Sweet colours sliding along the card.',{t:'coin',v:4800});
I('banner','cb_forest','MYSTIC FOREST','R','Deep green forest with drifting light.',{t:'coin',v:6500});
I('banner','cb_toxic','TOXIC SLIME','E','Glowing green slime that never stops moving.',{t:'coin',v:9000});
I('banner','cb_royalpur','ROYAL PURPLE SHINE','E','Purple velvet with a shine sweeping across.',{t:'coin',v:12000});
I('banner','cb_sunrise','GOLDEN SUNRISE','E','Sunrise colours rising behind your name.',{t:'coin',v:15500});
I('banner','cb_cyberpunk','CYBERPUNK PULSE','E','Neon yellow and magenta with a pulsing glow.',{t:'coin',v:19000});
I('banner','cb_blackgold','BLACK AND GOLD','L','Black card with a golden shine that sweeps across.',{t:'coin',v:26000});
I('banner','cb_diamond','DIAMOND SPARKLE','L','Ice white diamond with a moving sparkle.',{t:'coin',v:33000});
I('banner','cb_rainbow','RAINBOW FLOW','L','All colours flowing across the card.',{t:'coin',v:38000});
I('banner','cb_void','VOID RIFT','M','A dark rift with purple lightning.',{t:'coin',v:45000});
I('banner','cb_inferno','INFERNO CROWN','M','Flames and gold. The most expensive banner.',{t:'coin',v:50000});
I('banner','custom','MY GALLERY BANNER','L','Your own picture or MP4 video from the gallery as your profile banner.',{t:'coin',v:40000});
I('banner','vp_starter','STARTER SPARK','C','A fresh blue spark for new cubers.',{t:'plan',v:'beginner'});
I('banner','vp_mint','MINT BREEZE','C','Cool mint colours that move slowly.',{t:'plan',v:'beginner'});
I('banner','vp_ocean','OCEAN DEPTHS','R','Deep blue waves rolling across the card.',{t:'plan',v:'advanced'});
I('banner','vp_arctic','ARCTIC LIGHTS','R','Green and violet northern lights.',{t:'plan',v:'advanced'});
I('banner','vp_sakuraflow','SAKURA FLOW','E','Pink petals drifting in the light.',{t:'plan',v:'advanced'});
I('banner','vp_volt','VOLT STORM','E','Electric yellow lightning on dark blue.',{t:'plan',v:'advanced'});
I('banner','vp_royalgold','ROYAL GOLD','L','Pure gold with a shine that sweeps across.',{t:'plan',v:'pro'});
I('banner','vp_diamondx','DIAMOND X','L','Crystal white and blue with a sparkle.',{t:'plan',v:'pro'});
I('banner','vp_galaxycrown','GALAXY CROWN','M','A spinning galaxy of purple and pink.',{t:'plan',v:'pro'});
I('banner','vp_phoenix','PHOENIX FIRE','M','Fire and gold. Burning bright.',{t:'plan',v:'pro'});
I('banner','vp_prismpro','PRISM PRO','M','All colours of light moving through glass.',{t:'plan',v:'pro'});
I('title','vt_rookiestar','ROOKIE STAR','C','VIP title. Only from the developer.',{t:'plan',v:'beginner'});
I('title','vt_firststeps','FIRST STEPS','C','VIP title. Only from the developer.',{t:'plan',v:'beginner'});
I('title','vt_speedster','SPEEDSTER','R','VIP title. Only from the developer.',{t:'plan',v:'advanced'});
I('title','vt_cubemaster','CUBE MASTER','E','VIP title. Only from the developer.',{t:'plan',v:'advanced'});
I('title','vt_sharp','SHARP MIND','R','VIP title. Only from the developer.',{t:'plan',v:'advanced'});
I('title','vt_legendpro','PRO LEGEND','L','VIP title. Only from the developer.',{t:'plan',v:'pro'});
I('title','vt_grand','GRANDMASTER','L','VIP title. Only from the developer.',{t:'plan',v:'pro'});
I('title','vt_world','WORLD CLASS','M','VIP title. Only from the developer.',{t:'plan',v:'pro'});
I('title','vt_vip','VIP','M','VIP title. Only from the developer.',{t:'plan',v:'pro'});

/* ====================================================================== v2.22.0: MORE VIP ITEMS + CLOCK TIMER DESIGNS and ANIMATIONS (all sold by the developer) */
var VNB=[['vp_peach','PEACH FIZZ','C','beginner','Soft peach and pink with a little shine.','linear-gradient(135deg,#7a2a3a,#ff8a7a 55%,#ffd2b0)','s'],
 ['vp_lemon','LEMON POP','C','beginner','Bright lemon yellow with a sweeping shine.','linear-gradient(135deg,#4a4200,#ffe94a 55%,#fffbb0)','s'],
 ['vp_skyline','SKY LINE','C','beginner','A clear blue sky that keeps moving.','linear-gradient(110deg,#06204a,#2d7be0,#8fd3ff,#2d7be0,#06204a)','f'],
 ['vp_emerald','EMERALD WAVE','R','advanced','Green waves flowing across the card.','linear-gradient(110deg,#03281c,#0fa070,#6dffc0,#0fa070,#03281c)','f'],
 ['vp_crimson','CRIMSON NIGHT','E','advanced','A deep red night with a slow pulse.','linear-gradient(135deg,#1a0208,#b1122c 55%,#ff6a7e)','p'],
 ['vp_cosmic','COSMIC DUST','E','advanced','Purple space dust that glows and fades.','radial-gradient(ellipse at 50% 50%,#3c1fa8,#0a0630 75%)','p'],
 ['vp_aurorax','AURORA PRO','L','pro','Teal, violet and pink lights moving together.','linear-gradient(110deg,#041a2e,#18d6b0,#6a5cff,#ff5fd0,#18d6b0,#041a2e)','f'],
 ['vp_obsidian','OBSIDIAN GOLD','L','pro','Black glass with a thin gold shine sweeping by.','linear-gradient(135deg,#050505,#2a2a2e 45%,#d8b24a 52%,#2a2a2e 60%,#050505)','s'],
 ['vp_supernova','SUPERNOVA','M','pro','A star exploding in gold and red.','radial-gradient(circle at 50% 50%,#fff6c8,#ffb02e 25%,#e0301e 55%,#2a0830 90%)','p']];
VNB.forEach(function(a){I('banner',a[0],a[1],a[2],a[4],{t:'plan',v:a[3]})});
var VNT=[['vt_truecuber','TRUE CUBER','C','beginner'],['vt_swift','SWIFT HANDS','C','beginner'],['vt_rising','RISING STAR','C','beginner'],
 ['vt_lightning','LIGHTNING','R','advanced'],['vt_prodigy','PRODIGY','E','advanced'],['vt_elite','ELITE CUBER','E','advanced'],
 ['vt_champ','CHAMPION','L','pro'],['vt_immortal','IMMORTAL','L','pro'],['vt_cubeking','CUBE KING','M','pro']];
VNT.forEach(function(a){I('title',a[0],a[1],a[2],'VIP title. Only from the developer.',{t:'plan',v:a[3]})});
I('border','vb_mint','MINT HALO','C','A cool mint ring with a few white sparks.',{t:'plan',v:'beginner'});
I('border','vb_peach','PEACH RING','C','A warm peach ring that glows softly.',{t:'plan',v:'beginner'});
I('border','vb_aqua','AQUA SPIN','R','A fast blue and teal ring.',{t:'plan',v:'advanced'});
I('border','vb_neon','NEON DUO','E','Pink and cyan light racing round your avatar.',{t:'plan',v:'advanced'});
I('border','vb_royal','ROYAL CROWN','L','Gold and purple with sparkles.',{t:'plan',v:'pro'});
I('border','vb_solar','SOLAR FLARE','M','A burning ring of orange and gold.',{t:'plan',v:'pro'});
BD.vb_mint={hc:'rgba(110,255,200,.45)',b:[{g:'conic-gradient(#35e0a8,#c8ffe9 25%,#35e0a8 50%,#0a8f6a 75%,#35e0a8)',sp:9}],o:[{n:4,sz:1,sh:'D',cols:['#fff','#c8ffe9'],sp:12,tw:1}]};
BD.vb_peach={hc:'rgba(255,150,130,.45)',pulse:2.4,b:[{g:'conic-gradient(#ff8a7a,#ffd2b0 30%,#ff6a88 60%,#ff8a7a)',sp:10}],o:[{n:3,sz:1,sh:'D',cols:['#fff','#ffd9cf'],sp:14,rev:1}]};
BD.vb_aqua={hc:'rgba(70,200,255,.5)',b:[{g:'conic-gradient(#0b5fa8,#38e0ff 25%,#0b5fa8 50%,#2fd0c0 75%,#0b5fa8)',sp:5}],o:[{n:5,sz:1,sh:'D',cols:['#fff','#aef5ee'],sp:8,tw:1}]};
BD.vb_neon={hc:'rgba(255,79,216,.5)',pulse:1.8,b:[{g:'conic-gradient(#ff4fd8,#2fe6ff 25%,#ff4fd8 50%,#2fe6ff 75%,#ff4fd8)',sp:4},{g:'conic-gradient(transparent 0 70%,#fff 80%,transparent 90%)',sp:2.4,rev:1}],o:[{n:4,sz:1.3,sh:'Q',cols:['#ff4fd8','#2fe6ff'],sp:7,rev:1}]};
BD.vb_royal={hc:'rgba(255,194,51,.55)',pulse:2.2,b:[{g:'conic-gradient(#b88a12,#ffe58a 20%,#7a2fff 45%,#ffe58a 70%,#b88a12)',sp:7}],o:[{n:6,sz:1.4,sh:'S',cols:['#fff','#ffe58a','#d8b4ff'],sp:10,tw:1}]};
BD.vb_solar={hc:'rgba(255,140,30,.6)',pulse:1.4,b:[{g:'conic-gradient(#ff3b00,#ffb02e 25%,#fff3a0 40%,#ffb02e 55%,#ff3b00 80%,#ff3b00)',sp:3.6}],o:[{n:6,sz:1.5,sh:'S',cols:['#fff3a0','#ffb02e','#ff6a1a'],sp:6,tw:1}]};
/* CLOCK TIMER: DESIGN = colours / glow / letters of the big timer numbers, ANIMATION = how they move. Both are VIP items of the three plans. */
function CKG(grad,shadow){return 'background:'+grad+';-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow('+shadow+')'}
var CKD=[['vk_mint','MINT LCD','C','beginner','Soft mint green numbers like an old LCD.','color:#7dffc8;font-family:monospace;letter-spacing:.02em;text-shadow:0 0 .3em rgba(125,255,200,.7)'],
 ['vk_ice','ICE BLUE','C','beginner','Frosty white numbers with a blue glow.','color:#d6f0ff;text-shadow:0 0 .3em #4db8ff,0 0 .7em rgba(77,184,255,.5)'],
 ['vk_type','TYPEWRITER','C','beginner','Cream coloured typewriter numbers.',"color:#f5efe0;font-family:'Courier New',monospace;font-weight:700;text-shadow:.03em .03em 0 #7a6a4a"],
 ['vk_sunset','SUNSET','R','beginner','Gold to pink to violet like a sunset.',CKG('linear-gradient(180deg,#ffd36b,#ff6a88 55%,#b34dff)','0 0 .12em rgba(255,106,136,.6)')],
 ['vk_neon','NEON PINK','R','advanced','A bright neon sign in pink.','color:#ffe3fa;text-shadow:0 0 .12em #fff,0 0 .3em #ff4fd8,0 0 .7em #ff4fd8,0 0 1.2em #b0159a'],
 ['vk_gold','GOLD FOIL','E','advanced','Shiny gold foil numbers.',CKG('linear-gradient(180deg,#fff3b0,#f5c542 45%,#b07a10 70%,#ffe58a)','0 0 .1em rgba(245,197,66,.7)')],
 ['vk_matrix','MATRIX','E','advanced','Green code numbers from the matrix.','color:#00ff66;font-family:monospace;text-shadow:0 0 .25em #00ff66,0 0 .8em rgba(0,255,102,.5)'],
 ['vk_cyber','CYBER SPLIT','E','advanced','Yellow numbers with a pink and cyan split.','color:#fff200;text-shadow:.04em 0 0 #ff2bd6,-.04em 0 0 #00e5ff'],
 ['vk_rainbow','RAINBOW','L','pro','Every colour across the numbers.',CKG('linear-gradient(90deg,#ff3b3b,#ffb02e,#f6ff3b,#3bff7a,#3bb8ff,#8a3bff)','0 0 .1em rgba(255,255,255,.4)')],
 ['vk_diamond','DIAMOND','L','pro','Crystal white and ice blue with a sparkle.',CKG('linear-gradient(180deg,#ffffff,#9fd0ff 40%,#ffffff 55%,#6fb4ff)','0 0 .15em rgba(159,208,255,.8)')],
 ['vk_lava','LAVA','M','pro','Hot lava from yellow to deep red.',CKG('linear-gradient(180deg,#fff1a8,#ff9a1a 40%,#e0300a 80%,#7a0a00)','0 0 .2em rgba(255,90,0,.7)')],
 ['vk_royal','ROYAL','M','pro','Violet numbers with a thin gold outline.','color:#7a2fff;-webkit-text-stroke:.03em #ffe58a;text-shadow:0 0 .4em rgba(180,107,255,.8)']];
var CFD=[['vf_pulse','SOFT PULSE','C','beginner','The numbers grow and shrink slowly.','ckPulse 2s ease-in-out infinite alternate'],
 ['vf_breathe','BREATHING GLOW','C','beginner','The numbers fade softly in and out.','ckBreathe 2.4s ease-in-out infinite alternate'],
 ['vf_sway','GENTLE SWAY','R','beginner','A tiny swing left and right.','ckSway 3s ease-in-out infinite alternate'],
 ['vf_float','FLOAT','R','advanced','The numbers float up and down.','ckFloat 3s ease-in-out infinite'],
 ['vf_flicker','NEON FLICKER','E','advanced','Flickers like a broken neon sign.','ckFlick 3.2s steps(1) infinite'],
 ['vf_glitch','GLITCH','E','advanced','Quick digital glitches now and then.','ckGlitch 3.4s linear infinite'],
 ['vf_hue','COLOUR SPIN','L','pro','The colours turn round and round.','ckHue 6s linear infinite'],
 ['vf_beat','HEARTBEAT','L','pro','Two quick beats, then a rest.','ckBeat 1.2s ease-in-out infinite'],
 ['vf_fire','FIRE FLICKER','M','pro','The numbers burn like a flame.','ckFire 1.3s ease-in-out infinite']];
CKD.forEach(function(a){I('clock',a[0],a[1],a[2],a[4],{t:'plan',v:a[3]})});
CFD.forEach(function(a){I('clockfx',a[0],a[1],a[2],a[4],{t:'plan',v:a[3]})});
(function(){var c='.ckNote{border:1px solid #ff9bb0;background:rgba(255,91,126,.12);border-radius:.6rem;padding:.5rem .6rem;margin:.4rem 0;font-size:.72rem;line-height:1.45;color:#ffd9e1}.ckNote b{color:#ffb3c1;letter-spacing:.1em}.ckNote div{margin-top:.2rem}';
  VNB.forEach(function(a){var k='.shbn-'+a[0];
    if(a[6]==='f')c+=k+'{background:'+a[5]+'!important;background-size:300% 100%!important;animation:cnFlow 8s linear infinite}';
    else if(a[6]==='s')c+=k+'{background:'+a[5]+'!important}'+k+'::before{background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.5) 50%,transparent 62%);background-size:250% 100%;animation:cnSweep 3.2s ease-in-out infinite}';
    else c+=k+'{background:'+a[5]+'!important}'+k+'::before{background:radial-gradient(circle at 30% 45%,rgba(255,255,255,.35),transparent 40%),radial-gradient(circle at 75% 55%,rgba(255,255,255,.25),transparent 40%);animation:shPulse 2.6s ease-in-out infinite alternate}'});
  c+='.shCk{display:inline-block;font-weight:800;font-variant-numeric:tabular-nums;font-size:1.15rem;line-height:1.15;color:#fff;letter-spacing:-.02em;white-space:nowrap;padding:.1rem .2rem}.shCkBig{display:block;font-size:2.3rem;text-align:center;margin:.3rem 0}';
  CKD.forEach(function(d){c+='#pad:not(.hold):not(.ready) #time.ck-'+d[0]+',.shCk.ck-'+d[0]+'{'+d[5]+'}'});
  CFD.forEach(function(d){c+='#time.cf-'+d[0]+',.shCk.cf-'+d[0]+'{animation:'+d[5]+';transform-origin:50% 60%}'});
  c+='#pad.hold #time[class*=ck-],#pad.ready #time[class*=ck-]{background:none!important;-webkit-text-fill-color:currentColor!important;filter:none!important}';
  c+='.shSaver #time[class*=cf-],.shSaver .shCk[class*=cf-]{animation:none!important}';
  c+='@keyframes ckPulse{from{transform:scale(1)}to{transform:scale(1.045)}}@keyframes ckBreathe{from{opacity:.7}to{opacity:1}}@keyframes ckSway{from{transform:rotate(-1.2deg)}to{transform:rotate(1.2deg)}}@keyframes ckFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-.07em)}}'
   +'@keyframes ckFlick{0%,100%{opacity:1}6%{opacity:.35}9%{opacity:1}44%{opacity:.6}47%{opacity:1}78%{opacity:.4}80%{opacity:1}}@keyframes ckGlitch{0%,86%,100%{transform:translate(0)}88%{transform:translate(.04em,-.01em)}90%{transform:translate(-.05em,.01em)}92%{transform:translate(.03em,0)}94%{transform:translate(0)}}'
   +'@keyframes ckHue{to{filter:hue-rotate(360deg)}}@keyframes ckBeat{0%,100%{transform:scale(1)}14%{transform:scale(1.08)}28%{transform:scale(1)}42%{transform:scale(1.06)}70%{transform:scale(1)}}'
   +'@keyframes ckFire{0%,100%{filter:brightness(1) drop-shadow(0 0 .12em #ff8a00);transform:translateY(0) skewX(0)}25%{filter:brightness(1.25) drop-shadow(0 -.04em .2em #ffcf40);transform:translateY(-.01em) skewX(-1deg)}50%{filter:brightness(.9) drop-shadow(0 0 .1em #ff3b00);transform:skewX(1deg)}75%{filter:brightness(1.2) drop-shadow(0 -.05em .22em #ff9a1a);transform:translateY(-.012em)}}';
  var e=document.createElement('style');e.textContent=c;document.head.appendChild(e)})();
function clockApply(){var t=document.getElementById('time');if(!t)return;
  var c=(t.className||'').split(/\s+/).filter(function(x){return x&&x.indexOf('ck-')!==0&&x.indexOf('cf-')!==0}),d=equippedId('clock'),f=equippedId('clockfx');
  if(d)c.push('ck-'+d);if(f)c.push('cf-'+f);var n=c.join(' ');if(t.className!==n)t.className=n}
setTimeout(clockApply,600);setInterval(clockApply,20000);
setTimeout(function(){try{TCA.on('shop',clockApply)}catch(e){}},300);
/* ====================================================================== v2.22.0: LEGENDARY VIP COLLECTION + ROBOT and ANIME clock animations
   5 new LEGENDARY items in every VIP section (banners, borders, titles, clock designs, clock animations, backgrounds). They are VIP items sold one by one
   in the VIP STORE (and given by the owner). Every subscription also gives ONE RANDOM LEGENDARY item of this collection each time it is bought or renewed (see vipLegendBonus). */
var VLG='legend';
function IL(kind,id,name,desc){I(kind,id,name,'L',desc,{t:'plan',v:VLG})}
var VLB=[['vl_dragonfire','DRAGON FIRE','Dragon flames rolling across a black and red card.','linear-gradient(110deg,#1a0000,#c1121f,#ff9f1c,#c1121f,#1a0000)','f'],
 ['vl_cybergrid','CYBER GRID','A neon grid light racing across a dark card.','linear-gradient(135deg,#020617,#0b1a4a 45%,#00f0ff 52%,#0b1a4a 60%,#020617)','s'],
 ['vl_sakuraanime','SAKURA ANIME SKY','An anime sky with pink petals drifting by.','linear-gradient(110deg,#3a0f4a,#ff7eb6,#ffd1e8,#ff7eb6,#3a0f4a)','f'],
 ['vl_robotcore','ROBOT CORE','A robot reactor pulsing cyan and steel.','radial-gradient(circle at 50% 50%,#bff8ff,#19c6e8 25%,#123a5a 60%,#050b14 95%)','p'],
 ['vl_goldaura','SUPER GOLD AURA','A golden power-up aura that never stops.','radial-gradient(circle at 50% 60%,#fff6a8,#ffc928 30%,#b96a00 60%,#1d1000 95%)','p']];
VLB.forEach(function(a){IL('banner',a[0],a[1],a[2])});
[['vlb_dragon','DRAGON SCALE','A ring of dragon fire with flying embers.'],['vlb_robot','ROBOT RING','Steel plates with a cyan scanner light running round.'],
 ['vlb_anime','ANIME SPARKLE','Pastel colours and sparkles like an anime hero.'],['vlb_galaxy','GALAXY HALO','A spinning galaxy ring with white stars.'],
 ['vlb_goldaura','GOLD AURA RING','A burning gold power-up ring.']].forEach(function(a){IL('border',a[0],a[1],a[2])});
BD.vlb_dragon={hc:'rgba(255,90,20,.6)',pulse:1.5,b:[{g:'conic-gradient(#7a0000,#ff3b00 20%,#ffb02e 35%,#ff3b00 50%,#7a0000 75%,#7a0000)',sp:3.2},{g:'conic-gradient(transparent 0 75%,#fff2b0 85%,transparent 95%)',sp:1.8,rev:1}],o:[{n:7,sz:1.4,sh:'P',cols:['#ffb02e','#ff3b00','#fff3a0'],sp:5,tw:1}]};
BD.vlb_robot={hc:'rgba(40,220,255,.6)',b:[{g:'conic-gradient(#3b4a5c,#c8d6e5 12%,#3b4a5c 25%,#c8d6e5 37%,#3b4a5c 50%,#c8d6e5 62%,#3b4a5c 75%,#c8d6e5 87%,#3b4a5c)',sp:12},{g:'conic-gradient(transparent 0 85%,#00f0ff 92%,transparent)',sp:1.6}],o:[{n:8,sz:1,sh:'Q',cols:['#00f0ff','#fff'],sp:9,tw:1,rev:1}]};
BD.vlb_anime={hc:'rgba(255,126,182,.6)',pulse:2,b:[{g:'conic-gradient(#ff7eb6,#ffe0f0 20%,#8ad8ff 40%,#c9a7ff 60%,#ffe0f0 80%,#ff7eb6)',sp:6}],o:[{n:8,sz:1.5,sh:'S',cols:['#fff','#ffd1e8','#bfe9ff'],sp:7,tw:1}]};
BD.vlb_galaxy={hc:'rgba(150,100,255,.6)',pulse:2.4,b:[{g:'conic-gradient(#14043a,#6a3cff 20%,#ff5fd0 40%,#38d8ff 60%,#6a3cff 80%,#14043a)',sp:5},{g:'conic-gradient(transparent 0 70%,#fff 78%,transparent 86%)',sp:3,rev:1}],o:[{n:9,sz:1.2,sh:'D',cols:['#fff','#c9a7ff','#8ad8ff'],sp:11,tw:1}]};
BD.vlb_goldaura={hc:'rgba(255,200,40,.7)',pulse:1.2,b:[{g:'conic-gradient(#7a4a00,#ffd23a 20%,#fff6b0 35%,#ffd23a 50%,#b87a00 75%,#7a4a00)',sp:2.6},{g:'conic-gradient(transparent 0 78%,#fff 88%,transparent)',sp:1.4}],o:[{n:8,sz:1.6,sh:'S',cols:['#fff6b0','#ffd23a','#ffb02e'],sp:4.5,tw:1}]};
[['vlt_legcuber','LEGENDARY CUBER'],['vlt_robot','ROBOT OVERLORD'],['vlt_animehero','ANIME HERO'],['vlt_demon','SPEED DEMON'],['vlt_timelord','TIME LORD']].forEach(function(a){IL('title',a[0],a[1],'VIP legendary title. Only from the developer.')});
var VLD=[['vlk_hologram','HOLOGRAM','Cyan and violet hologram numbers.','background:linear-gradient(180deg,#b8fffb,#38e8ff 40%,#7a5cff 80%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;font-family:monospace;filter:drop-shadow(0 0 .15em rgba(56,232,255,.8))'],
 ['vlk_chrome','CHROME ROBOT','Brushed chrome like a robot body.','background:linear-gradient(180deg,#ffffff,#9aa8b8 35%,#3b4656 50%,#c9d4e2 70%,#ffffff);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 0 .08em rgba(200,214,229,.7))'],
 ['vlk_sakura','SAKURA STICKER','White anime sticker numbers with a pink outline.','color:#fff;-webkit-text-stroke:.03em #ff7eb6;text-shadow:.04em .04em 0 #ff7eb6,0 0 .35em rgba(255,126,182,.9)'],
 ['vlk_aura','GOLD AURA','Golden numbers with a power-up glow.','background:linear-gradient(180deg,#fffbd0,#ffd23a 45%,#ff9a00 80%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 0 .25em rgba(255,200,40,.9))'],
 ['vlk_plasma','PLASMA STORM','White hot numbers in a violet plasma storm.','color:#fff;text-shadow:0 0 .1em #fff,0 0 .3em #b86bff,0 0 .6em #6a3cff,0 0 1em #ff3bd0']];
VLD.forEach(function(a){IL('clock',a[0],a[1],a[2])});
/* ANIMATIONS: 5 legendary VIP ones (robot and anime) + 4 more for coins */
var VLF=[['vlf_servo','ROBOT SERVO','Mechanical robot twitches and a blinking red LED.'],['vlf_scan','ROBOT SCANNER','A cyan scanner beam sweeps over the numbers.'],
 ['vlf_sparkle','ANIME SPARKLE','Anime stars twinkle around the numbers.'],['vlf_aura','ANIME POWER-UP','The numbers burn with a rising power-up aura.'],
 ['vlf_impact','ANIME IMPACT','A shock zoom with speed lines, like an anime hit.']];
VLF.forEach(function(a){IL('clockfx',a[0],a[1],a[2])});
I('clockfx','cf_robotblink','ROBOT BLINK','R','The numbers blink like a robot display.',{t:'coin',v:6000});
I('clockfx','cf_animebounce','ANIME BOUNCE','R','A cute squash and stretch bounce.',{t:'coin',v:7500});
I('clockfx','cf_robotboot','ROBOT BOOT-UP','E','The numbers switch on like a robot starting up.',{t:'coin',v:15000});
I('clockfx','cf_animestar','ANIME STAR POP','E','Stars pop out of the numbers and float away.',{t:'coin',v:17000});
(function(){var c='',k;
  VLB.forEach(function(a){k='.shbn-'+a[0];
    if(a[4]==='f')c+=k+'{background:'+a[3]+'!important;background-size:300% 100%!important;animation:cnFlow 8s linear infinite}';
    else if(a[4]==='s')c+=k+'{background:'+a[3]+'!important}'+k+'::before{background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.5) 50%,transparent 62%);background-size:250% 100%;animation:cnSweep 3.2s ease-in-out infinite}';
    else c+=k+'{background:'+a[3]+'!important}'+k+'::before{background:radial-gradient(circle at 30% 45%,rgba(255,255,255,.35),transparent 40%),radial-gradient(circle at 75% 55%,rgba(255,255,255,.25),transparent 40%);animation:shPulse 2.6s ease-in-out infinite alternate}'});
  VLD.forEach(function(d){c+='#pad:not(.hold):not(.ready) #time.ck-'+d[0]+',.shCk.ck-'+d[0]+'{'+d[3]+'}'});
  var T='#time.cf-',S='.shCk.cf-',both=function(id,css){return T+id+','+S+id+'{position:relative;'+css+'}'},pe=function(id,w,css){return T+id+'::'+w+','+S+id+'::'+w+'{content:"";position:absolute;pointer-events:none;'+css+'}'};
  /* robot servo: stepped twitch + red LED */
  c+=both('vlf_servo','animation:ckServo 1.8s steps(1) infinite')+pe('vlf_servo','after','top:.02em;right:-.16em;width:.1em;height:.1em;border-radius:50%;background:#ff3030;box-shadow:0 0 .25em #ff3030;animation:ckLed 1.2s steps(1) infinite');
  /* robot scanner: cyan beam */
  c+=both('vlf_scan','filter:drop-shadow(0 0 .1em rgba(51,240,255,.7))')+pe('vlf_scan','after','top:-.04em;bottom:-.04em;left:0;width:.1em;background:linear-gradient(180deg,transparent,#33f0ff,transparent);box-shadow:0 0 .3em #33f0ff;animation:ckScan 2.2s ease-in-out infinite alternate');
  /* anime sparkle: twinkling stars */
  c+=both('vlf_sparkle','')+pe('vlf_sparkle','before','content:"\\2726";left:-.22em;top:-.12em;font-size:.4em;color:#fff;text-shadow:0 0 .4em #ffd1e8;animation:ckTwinkle 1.6s ease-in-out infinite')+pe('vlf_sparkle','after','content:"\\2727";right:-.18em;bottom:-.08em;font-size:.46em;color:#bfe9ff;text-shadow:0 0 .4em #8ad8ff;animation:ckTwinkle 1.6s ease-in-out .7s infinite');
  /* anime power-up: aura */
  c+=both('vlf_aura','animation:ckAura 1s ease-in-out infinite alternate')+pe('vlf_aura','before','left:-.1em;right:-.1em;bottom:0;height:.45em;background:radial-gradient(ellipse at 50% 100%,rgba(255,210,60,.55),transparent 70%);filter:blur(.04em);animation:ckRise 1.2s ease-out infinite;z-index:-1');
  /* anime impact: shock zoom + speed lines */
  c+=both('vlf_impact','animation:ckImpact 2.4s ease-out infinite')+pe('vlf_impact','before','inset:-.12em -.35em;background:repeating-linear-gradient(90deg,transparent 0 .09em,rgba(255,255,255,.4) .09em .115em);-webkit-mask-image:radial-gradient(ellipse at center,transparent 35%,#000 80%);mask-image:radial-gradient(ellipse at center,transparent 35%,#000 80%);opacity:0;animation:ckLines 2.4s linear infinite');
  /* coin ones */
  c+=both('cf_robotblink','animation:ckBlink 2.6s steps(1) infinite');
  c+=both('cf_animebounce','animation:ckBounce 1.1s ease-in-out infinite;transform-origin:50% 90%');
  c+=both('cf_robotboot','animation:ckBoot 4.5s steps(9) infinite');
  c+=both('cf_animestar','')+pe('cf_animestar','before','content:"\\2605";left:8%;top:-.1em;font-size:.34em;color:#ffe36b;animation:ckPop 2s ease-out infinite')+pe('cf_animestar','after','content:"\\2605";right:6%;top:-.05em;font-size:.28em;color:#ff9ec8;animation:ckPop 2s ease-out .9s infinite');
  c+='@keyframes ckServo{0%,100%{transform:translate(0,0)}6%{transform:translate(.014em,0)}8%{transform:translate(-.014em,.008em)}10%{transform:translate(0,0)}52%{transform:scaleX(1.025)}54%{transform:scaleX(1)}80%{transform:translate(0,-.01em)}82%{transform:translate(0,0)}}'
   +'@keyframes ckLed{0%{opacity:1}50%{opacity:.12}}@keyframes ckScan{from{left:0}to{left:calc(100% - .1em)}}'
   +'@keyframes ckTwinkle{0%,100%{opacity:.15;transform:scale(.5) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(25deg)}}'
   +'@keyframes ckAura{from{filter:drop-shadow(0 0 .1em rgba(255,200,40,.8)) brightness(1)}to{filter:drop-shadow(0 -.05em .3em rgba(255,150,0,.95)) brightness(1.25)}}@keyframes ckRise{0%{opacity:0;transform:translateY(.2em) scaleY(.5)}40%{opacity:1}100%{opacity:0;transform:translateY(-.3em) scaleY(1.4)}}'
   +'@keyframes ckImpact{0%,100%{transform:scale(1)}3%{transform:scale(1.14) skewX(-2deg)}7%{transform:scale(.97)}12%{transform:scale(1.03)}20%{transform:scale(1)}}@keyframes ckLines{0%{opacity:0}3%{opacity:.85}16%{opacity:0}100%{opacity:0}}'
   +'@keyframes ckBlink{0%,100%{opacity:1}46%{opacity:1}48%{opacity:0}50%{opacity:1}90%{opacity:1}92%{opacity:.2}94%{opacity:1}}'
   +'@keyframes ckBounce{0%,100%{transform:translateY(0) scale(1.05,.95)}50%{transform:translateY(-.06em) scale(.96,1.05)}}'
   +'@keyframes ckBoot{0%{clip-path:inset(0 100% 0 0)}25%,100%{clip-path:inset(0 0 0 0)}}'
   +'@keyframes ckPop{0%{opacity:0;transform:translateY(.1em) scale(.3)}25%{opacity:1;transform:translateY(-.05em) scale(1.2)}100%{opacity:0;transform:translateY(-.45em) scale(.8) rotate(90deg)}}';
  var PF=['vlf_servo','vlf_scan','vlf_sparkle','vlf_aura','vlf_impact','cf_animestar'];
  c+=PF.map(function(i){return '#time.cf-'+i}).join(',')+'{width:fit-content;max-width:100%;margin-left:auto;margin-right:auto}'+PF.map(function(i){return '.shCk.cf-'+i}).join(',')+'{display:inline-block}';
  c+='#pad.hold #time[class*=cf-]::before,#pad.hold #time[class*=cf-]::after,#pad.ready #time[class*=cf-]::before,#pad.ready #time[class*=cf-]::after{display:none}';
  c+='.shSaver #time[class*=cf-]::before,.shSaver #time[class*=cf-]::after,.shSaver .shCk[class*=cf-]::before,.shSaver .shCk[class*=cf-]::after{animation:none!important}';
  c+='.shLeg{border:1px solid rgba(255,194,51,.55);background:linear-gradient(135deg,rgba(255,194,51,.14),rgba(255,106,40,.1));border-radius:.8rem;padding:.55rem .65rem;margin:.4rem 0;font-size:.74rem;line-height:1.45;color:#ffe9b0}.shLeg b{color:#ffd36b;letter-spacing:.08em}'
    +'.shVipC.lg{position:relative;border-color:rgba(255,194,51,.75)!important;box-shadow:0 0 .9rem rgba(255,194,51,.28)}.shVipC.lg::after{content:"LEGENDARY";position:absolute;top:.3rem;right:.3rem;font-size:.52rem;font-weight:900;letter-spacing:.1em;color:#1a1000;background:linear-gradient(90deg,#ffd36b,#ffb02e);padding:.08rem .3rem;border-radius:.4rem;z-index:2}';
  var e=document.createElement('style');e.textContent=c;document.head.appendChild(e)})();
var BYID={};ITEMS.forEach(function(it){BYID[it.id+'|'+it.kind]=it});
function item(id,kind){return BYID[id+'|'+kind]||null}
function find(id){for(var i=0;i<ITEMS.length;i++)if(ITEMS[i].id===id)return ITEMS[i];return null}

/* ====================================================================== state */
function st(){
  var D=TCA.DB;if(!D)return{unlocked:{},eq:{},notified:{}};
  var S=D.shop;if(!S||typeof S!=='object'||Array.isArray(S))S=D.shop={};
  if(!S.unlocked||typeof S.unlocked!=='object')S.unlocked={};
  if(!S.eq||typeof S.eq!=='object')S.eq={};
  if(!S.notified||typeof S.notified!=='object')S.notified={};
  S.v=1;return S}
function ensureBase(){var S=st();if(!S.base)S.base=Date.now();if(!S.unlocked['border:bronze'])S.unlocked['border:bronze']=Date.now();TCA.persist();return S}
/* ====================================================================== COINS (v2.21.4): earned on every solve (max 300), spent in the shop */
function coinsGet(){var S=st();var n=Math.floor(Number(S.coins)||0);if(n<0)n=0;S.coins=n;return n}
function coinsAdd(n){var S=st();n=Math.round(Number(n)||0);S.coins=Math.max(0,coinsGet()+n);if(n>0)S.cTot=(Number(S.cTot)||0)+n;TCA.persist();try{TCA.emit('coins')}catch(e){}}
function coinsSpend(n){if(coinsGet()<n)return false;st().coins=coinsGet()-n;TCA.persist();return true}
TCA.coins={get:coinsGet,add:coinsAdd,spend:coinsSpend};
function fmtC(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
var BASEP={C:900,R:3200,E:9000,L:23000,M:40000};
function hash01(s){var x=2166136261;for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return(x>>>0)/4294967296}
/* price = rarity value, a little different for every item, never more than 50,000 */
function priceOf(it){if(it.q&&it.q.t==='coin')return it.q.v;var b=BASEP[it.rar]||900,f=.75+hash01(it.kind+':'+it.id)*.55;return Math.max(300,Math.min(50000,Math.round(b*f/50)*50))}
function buy(it){var pr=priceOf(it),have=coinsGet();
  if(isUnlocked(it)||(it.q&&it.q.t==='plan'))return;
  if(have<pr){TCA.toast('You need '+fmtC(pr-have)+' more coins ('+fmtC(have)+' now)');return}
  TCA.confirmSheet('Buy '+it.name+' for '+fmtC(pr)+' coins?',function(){
    if(!coinsSpend(pr))return;markUnlocked(it);st().notified[it.id]=1;boughtMap()['item:'+it.kind+':'+it.id]=Date.now();TCA.persist();
    TCA.beep(784,90);setTimeout(function(){TCA.beep(1046,90)},110);setTimeout(function(){TCA.beep(1568,160)},230);TCA.buzz(80);try{TCA.bgBurst()}catch(e){}
    celebrate(it);refresh();try{TCA.emit('shop')}catch(e){}})}
function isUnlocked(it){if(it.q&&it.q.t==='plan')return vipHas(it);return !!st().unlocked[it.kind+':'+it.id]}
/* unlocked map keys are kind:id ; bronze free key handled above */
function markUnlocked(it){st().unlocked[it.kind+':'+it.id]=Date.now()}
function equippedId(kind){var e=st().eq[kind];var it=e&&item(e,kind);return it&&isUnlocked(it)?e:null}

/* ====================================================================== quest statistics (timer solves since the shop first opened) */
function dayNum(ts){var d=new Date(ts);return Math.floor(new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()/864e5+.5)}
function ao5of(v){var s=v.slice().sort(function(a,b){return a-b});if(s[3]===Infinity)return Infinity;return(s[1]+s[2]+s[3])/3}
function calc(){
  var S=st(),base=S.base||Infinity,X={n:0,maxDay:0,streak:0,best:null,ao5:null,puz:0,pc:{},clean:0,ms:0},days={},dc={},pz={};
  (TCA.DB.sessions||[]).forEach(function(ses){
    var L=(ses.solves||[]).filter(function(v){return !v.m&&v.ts&&v.ts>=base}),run=0,vals=[];
    L.forEach(function(v){
      var e=TCA.eff(v);X.n++;pz[ses.puzzle]=1;X.pc[ses.puzzle]=(X.pc[ses.puzzle]||0)+1;
      var dn=dayNum(v.ts);days[dn]=1;dc[dn]=(dc[dn]||0)+1;
      if(e===Infinity)run=0;else{run++;if(run>X.clean)X.clean=run;X.ms+=e;
        if(ses.puzzle==='333'&&(X.best===null||e<X.best))X.best=e}
      if(ses.puzzle==='333'){vals.push(e);if(vals.length>=5){var a=ao5of(vals.slice(-5));if(a!==Infinity&&(X.ao5===null||a<X.ao5))X.ao5=a}}});
  });
  X.puz=Object.keys(pz).length;
  Object.keys(dc).forEach(function(k){if(dc[k]>X.maxDay)X.maxDay=dc[k]});
  var nums=Object.keys(days).map(Number).sort(function(a,b){return a-b}),run2=0,pv=null;
  nums.forEach(function(d){run2=(pv!==null&&d===pv+1)?run2+1:1;pv=d;if(run2>X.streak)X.streak=run2});
  X.n+=(S.qb||0);X.items=unlockedCount()-(S.unlocked['border:bronze']?1:0);X.leg=ITEMS.filter(function(it){return it.kind==='legend'&&isUnlocked(it)}).length;
  try{X.tier=TCA.tier?TCA.tier().i:0}catch(e){X.tier=0}X.age=Math.max(0,Math.floor((Date.now()-((TCA.PROF&&TCA.PROF.since)||Date.now()))/864e5))+(S.ageBonus||0);
  X.ach=Object.keys((TCA.PROF&&TCA.PROF.ach)||{}).length;X.name=!!(TCA.PROF&&TCA.PROF.name);X.logo=!!(TCA.PROF&&TCA.PROF.logo);
  return X}
function PN(cur,tar,txt){var f=tar?Math.min(1,cur/tar):1;return{cur:cur,tar:tar,f:f,done:cur>=tar,txt:txt||(Math.min(cur,tar)+' / '+tar)}}
function PU(done,txt){return{cur:done?1:0,tar:1,f:done?1:0,done:done,txt:txt}}
function secs(ms){return (ms/1000)+'s'}
var PUZN={'222':'2x2','333':'3x3','444':'4x4','555':'5x5','666':'6x6','777':'7x7',pyra:'Pyraminx',mega:'Megaminx',skewb:'Skewb',mirror:'Mirror Cube'};
function prog(q,X){
  switch(q.t){
    case'free':return PU(true,'Free gift');
    case'coin':return PU(false,'Buy with coins');
    case'plan':return PU(false,'VIP only: sold by the developer');
    case'n':return PN(X.n,q.v);
    case'day':return PN(X.maxDay,q.v);
    case'streak':return PN(X.streak,q.v);
    case'sub':{var done=X.best!==null&&X.best<q.v;return{cur:X.best||0,tar:q.v,f:done?1:(X.best?Math.min(.99,q.v/X.best):0),done:done,txt:X.best===null?'Best 3x3: --':'Best '+TCA.fmt(X.best)+' / under '+secs(q.v)}}
    case'ao5':{var d2=X.ao5!==null&&X.ao5<q.v;return{cur:X.ao5||0,tar:q.v,f:d2?1:(X.ao5?Math.min(.99,q.v/X.ao5):0),done:d2,txt:X.ao5===null?'Best ao5: --':'Best ao5 '+TCA.fmt(X.ao5,true)+' / under '+secs(q.v)}}
    case'puz':return PN(X.puz,q.v);
    case'pn':return PN(X.pc[q.p]||0,q.v);
    case'clean':return PN(X.clean,q.v);
    case'time':return PN(Math.floor(X.ms/1000),q.v,Math.floor(Math.min(X.ms/1000,q.v)/60)+' / '+Math.floor(q.v/60)+' min');
    case'ach':return PN(X.ach,q.v);
    case'items':return PN(X.items,q.v);
    case'legends':return PN(X.leg,q.v);
    case'age':return PN(X.age,q.v,Math.min(X.age,q.v)+' / '+q.v+' days');
    case'tier':{var tn=(TCA.badgesAll?TCA.badgesAll().tiers:[]);return PN(X.tier,q.v,'Tier: '+((tn[X.tier]||['?'])[0])+' / '+((tn[q.v]||['?'])[0]))}
    case'name':return PU(X.name,X.name?'Name set':'Name not set');
    case'logo':return PU(X.logo,X.logo?'Logo set':'Logo not set');
  }return PU(false,'?')}
function qtext(q){
  switch(q.t){
    case'free':return'Free starter gift';
    case'coin':return'Buy with '+fmtC(q.v)+' coins';
    case'plan':return'VIP only: buy it from the developer (VIP STORE)';
    case'n':return'Solve '+q.v+' times';
    case'day':return'Solve '+q.v+' times in one day';
    case'streak':return'Solve on '+q.v+' days in a row';
    case'sub':return'Get a 3x3 solve under '+secs(q.v);
    case'ao5':return'Get a 3x3 ao5 under '+secs(q.v);
    case'puz':return'Solve '+q.v+' different puzzles';
    case'pn':return'Solve '+q.v+' times on '+(PUZN[q.p]||q.p);
    case'clean':return'Solve '+q.v+' in a row without a DNF';
    case'time':return'Spend '+Math.round(q.v/60)+' minutes solving';
    case'ach':return'Unlock '+q.v+' achievements';
    case'items':return'Unlock '+q.v+' shop items';
    case'legends':return'Unlock '+q.v+' legends';
    case'age':return'Have your profile for '+q.v+' days';
    case'tier':{var tn2=(TCA.badgesAll?TCA.badgesAll().tiers:[]);return'Reach '+((tn2[q.v]||['?'])[0])+' membership'}
    case'name':return'Set your profile name';
    case'logo':return'Add your own logo to your profile';
  }return''}

/* ====================================================================== avatar + border rendering */
var PLACE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/></svg>';
function el(cls,css){var d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;return d}
function buildRing(id){
  var d=BD[id];if(!d)return null;
  var ring=el('shRing');
  ring.appendChild(el('shHalo'+(d.pulse?' shPulse':'')+(d.flick?' shFlick':''),'--hc:'+d.hc+(d.pulse?';--pp:'+d.pulse+'s':'')));
  (d.b||[]).forEach(function(b){var e=el('shBand'+(b.rev?' shRev':'')+(b.st?' shSt':''),'background:'+b.g+';--sp:'+(b.sp||8)+'s'+(b.op?';opacity:'+b.op:''));ring.appendChild(e)});
  (d.o||[]).forEach(function(o){
    var g=el('shOrb'+(o.rev?' shRev':''),'--sp:'+o.sp+'s');
    for(var i=0;i<o.n;i++){
      var dot=el('shDot shp'+o.sh+(o.tw?'':' shNT'),'--r:'+Math.round(i*360/o.n)+'deg;--d:calc(var(--t)*'+o.sz+');--c:'+(o.seq?o.cols[i%o.cols.length]:o.cols[(i*7+1)%o.cols.length])+';--dl:'+(-(i*0.37)%2).toFixed(2)+'s;--tw:'+((o.tws||2.2)+(i%3)*0.3).toFixed(1)+'s');
      g.appendChild(dot)}
    ring.appendChild(g)});
  return ring}
var CROWN='<svg viewBox="0 0 40 30" width="100%" height="100%"><defs><linearGradient id="shcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset="1" stop-color="#e09a10"/></linearGradient></defs><path d="M3 26L1 8l10 8 9-14 9 14 10-8-2 18z" fill="url(#shcg)" stroke="#8a5a00" stroke-width="1.2" stroke-linejoin="round"/><circle cx="20" cy="4" r="2" fill="#ff4d6d"/><circle cx="2" cy="8" r="1.6" fill="#4da3ff"/><circle cx="38" cy="8" r="1.6" fill="#4da3ff"/></svg>';
function buildExtra(id){
  var e=el('shExt');
  if(id==='crown'){var c=el('shCrown');c.innerHTML=CROWN;e.appendChild(c)}
  else if(id==='angel')e.appendChild(el('shAngel'));
  else if(id==='wings'){e.appendChild(el('shWing l'));e.appendChild(el('shWing r'))}
  else if(id==='satellites'){var sa=el('shSat'),sc=['#e8283a','#1ed760','#1f6fff'];[0,120,240].forEach(function(r,i){var o=el('shSatO','--r:'+r+'deg'),q=document.createElement('i');q.style.setProperty('--c',sc[i]);o.appendChild(q);sa.appendChild(o)});e.appendChild(sa)}
  else if(id==='petals'){[8,26,44,62,80,94].forEach(function(l,i){e.appendChild(el('shPet','left:'+l+'%;animation-delay:'+(i*.7)+'s;animation-duration:'+(3.4+i%3*.6)+'s'))})}
  else if(id==='stormcloud')e.appendChild(el('shStorm'));
  else if(id==='flamecrown'){[[24,.9],[42,1.25],[60,1],[76,.8]].forEach(function(p,i){e.appendChild(el('shFl','left:'+p[0]+'%;height:calc(var(--s)*'+(.28*p[1]).toFixed(3)+');animation-delay:'+(i*.13)+'s'))})}
  else if(id==='sparkle'){[[-.08,.1,0],[.9,.02,.5],[1.02,.5,1.1],[.86,.94,.3],[.02,.88,.8],[-.1,.5,1.5]].forEach(function(p,i){e.appendChild(el('shSp','left:calc(var(--s)*'+p[0]+');top:calc(var(--s)*'+p[1]+');animation-delay:'+p[2]+'s;'+(i%2?'background:#ffe39a':'')))})}
  return e}
/* decorate an existing round element (the profile avatar) in place */
function decorate(av,borderId,extraId,sizeRem){
  if(!borderId&&!extraId)return;
  var pic=el('shPic');while(av.firstChild)pic.appendChild(av.firstChild);av.appendChild(pic);
  av.classList.add('shAv','shOn');av.style.setProperty('--s',sizeRem||'5.4rem');
  if(borderId){av.style.overflow='visible';av.style.border='0';av.style.boxShadow='none';av.style.background='none';var r=buildRing(borderId);if(r)av.appendChild(r)}
  else{av.style.overflow='visible'}
  if(extraId)av.appendChild(buildExtra(extraId))}
function makeAvatar(sizeRem,borderId,extraId){
  var a=el('shAv');a.style.setProperty('--s',(sizeRem||5.4)+'rem');
  var pic=el('shPic');
  if(TCA.PROF&&TCA.PROF.logo){var im=document.createElement('img');im.src=TCA.PROF.logo;im.alt='';pic.appendChild(im)}else pic.innerHTML=PLACE;
  a.appendChild(pic);
  if(borderId){var r=buildRing(borderId);if(r)a.appendChild(r)}
  if(extraId)a.appendChild(buildExtra(extraId));
  return a}

/* ====================================================================== profile hooks */
TCA.decorateAvatar=function(av){
  try{motion();decorate(av,equippedId('border'),equippedId('extra'),'5.4rem')}catch(e){}};
TCA.decorateProfile=function(pf){
  try{
    try{customPb(pf)}catch(e){}
    var head=pf.querySelector('.pfHead');if(!head)return;
    var bn=equippedId('banner'),fx=equippedId('effect'),tt=equippedId('title');
    if(bn){head.classList.add('shBnT','shbn-'+bn);if(bn==='custom')customBn(head)}
    var nm=pf.querySelector('.pfName');
    try{if(TCA.pmLikes&&nm&&nm.parentNode){var lk=document.createElement('div');lk.style.cssText='font-size:.8rem;font-weight:800;color:#ff9bb0;margin:.15rem 0';nm.parentNode.insertBefore(lk,nm.nextSibling);TCA.pmLikes().then(function(n){if(n!=null)lk.textContent='\u2764 '+n+' like'+(n===1?'':'s')})}}catch(e){}
    if(fx&&nm)fxApply(nm,fx);
    var pl=equippedId('plate');if(pl&&nm)plateApply(nm,pl);
    if(tt){var it=item(tt,'title'),club=pf.querySelector('.pfClub');
      if(it&&club&&club.parentNode){var t=el('shTitle');t.textContent=it.name;club.parentNode.insertBefore(t,club.nextSibling)}}
    var lg=equippedId('legend');if(lg){var li=item(lg,'legend');if(li){var bar=el('lgBar');bar.appendChild(legendCard(li,true));head.parentNode.insertBefore(bar,head.nextSibling)}}
  }catch(e){}};

/* ====================================================================== shop UI */
var tab='border',scroll=0,tabSL=0,io=null,rdyShown=false;
var TABS=[['vip','\uD83D\uDC51 VIP STORE'],['mine','MY ITEMS'],['border','BORDERS'],['effect','EFFECTS'],['plate','NAME BORDERS'],['banner','BANNERS'],['bg','BACKGROUNDS'],['title','TITLES'],['extra','EXTRA'],['clock','\u23F1\uFE0F CLOCK'],['legend','LEGENDS'],['quest','QUESTS']];
function rr(it){return RAR[it.rar]||RAR.C}
function clockSample(it){var c=el('shCk '+(it.kind==='clock'?'ck-':'cf-')+it.id);c.textContent='12.345';return c}
function renderClock(list,X){
  var d=equippedId('clock'),f=equippedId('clockfx'),hd=h('div',{cls:'shVipHd'});
  hd.appendChild(h('h3',{text:'\u23F1\uFE0F CLOCK TIMER'}));
  hd.appendChild(h('p',{text:'Change how the big timer numbers look and move. Pick one DESIGN and one ANIMATION and they work together. They are VIP items: the plans include them, or buy them one by one in the VIP STORE.'}));
  var pv=el('shCk shCkBig'+(d?' ck-'+d:'')+(f?' cf-'+f:''));pv.textContent='12.345';hd.appendChild(pv);
  hd.appendChild(h('button',{cls:'chip shVipBtn',text:'\uD83D\uDC51 VIP STORE',onclick:function(){tab='vip';scroll=0;refresh()}}));
  list.appendChild(hd);
  [['clock','CLOCK DESIGNS'],['clockfx','CLOCK ANIMATIONS']].forEach(function(t){
    list.appendChild(h('div',{cls:'pfSec'},[h('span',{text:t[1]}),h('span',{cls:'sp'})]));
    var g=el('shGrid'),RO={C:0,R:1,E:2,L:3,M:4};ITEMS.filter(function(it){return it.kind===t[0]}).sort(function(a,b){return(RO[a.rar]||0)-(RO[b.rar]||0)}).forEach(function(it){g.appendChild(card(it,X))});list.appendChild(g)})}
function preview(it,size){
  var w=el('shPrev');
  if(it.kind==='clock'||it.kind==='clockfx'){w.appendChild(clockSample(it));return w}
  if(it.kind==='border')w.appendChild(makeAvatar(size||3.4,it.id,null));
  else if(it.kind==='extra'){var a=makeAvatar(size||3.4,null,it.id);a.style.marginTop='.5rem';w.appendChild(a)}
  else if(it.kind==='effect'){var s=el('shSamp');s.textContent=(TCA.PROF&&TCA.PROF.name)||'CUBER';fxApply(s,it.id);w.appendChild(s)}
  else if(it.kind==='plate'){var ps=el('shSamp');ps.style.fontSize='.85rem';ps.textContent=((TCA.PROF&&TCA.PROF.name)||'CUBER').slice(0,14);plateApply(ps,it.id);w.appendChild(ps)}
  else if(it.kind==='legend')w.appendChild(legendCard(it))
  else if(it.kind==='banner'){var b=el('shSw shBnT shbn-'+it.id);b.textContent='BANNER';w.appendChild(b)}
  else{var t=el('shTitle');t.style.margin='0';t.textContent=it.name;w.appendChild(t)}
  return w}
function state(it,X){
  var P=prog(it.q,X),un=isUnlocked(it);
  return{p:P,un:un,rdy:!un&&P.done,eq:un&&equippedId(it.kind)===it.id}}
function setEq(it){var S=st(),on=S.eq[it.kind]===it.id;if(on)delete S.eq[it.kind];else S.eq[it.kind]=it.id;TCA.persist();toast2(on?'Removed: ':'Equipped: ',it.name);refresh();try{TCA.emit('shop')}catch(e){}}
function toast2(a,b){TCA.toast(a+b)}
function refresh(){var v=TCA.view&&TCA.view();if(v==='shop'||v==='profile'||document.documentElement.classList.contains('wide'))TCA.renderSide()}
function claim(it){
  var X=calc(),s=state(it,X);if(!s.rdy)return;
  markUnlocked(it);st().notified[it.id]=1;TCA.persist();
  TCA.beep(784,90);setTimeout(function(){TCA.beep(1046,90)},110);setTimeout(function(){TCA.beep(1568,160)},230);TCA.buzz(80);try{TCA.bgBurst()}catch(e){}
  celebrate(it);refresh();try{TCA.emit('shop')}catch(e){}}
function celebrate(it){
  var box=el('shDet shCel'),cols=['#ffc233','#3d8bff','#ff4d6d','#2bff88','#fff','#b46bff'];
  for(var i=0;i<18;i++){var c=el('shConf','--c:'+cols[i%6]+';--x:'+Math.round((Math.random()-.5)*300)+'px;--y:'+Math.round(-60+Math.random()*220)+'px;--rt:'+Math.round(Math.random()*720)+'deg;animation-delay:'+(i*0.03)+'s');box.appendChild(c)}
  var pv=preview(it,5.4);pv.className='shPrev';if(it.kind==='border')pv.firstChild.classList.add('shOn');
  box.appendChild(pv);
  box.appendChild(h('b',{text:it.name,style:'font-size:1.1rem;letter-spacing:.08em'}));
  box.appendChild(h('div',{cls:'shRar',text:rr(it).n,style:'--rr:'+rr(it).r}));
  box.appendChild(h('div',{cls:'setNote',text:'Unlocked! '+it.desc}));
  TCA.openSheet('🎁 ITEM UNLOCKED',[box],[h('button',{cls:'chip',text:'LATER',onclick:TCA.closeSheet}),h('button',{cls:'chip fill',text:'EQUIP NOW',onclick:function(){var S=st();S.eq[it.kind]=it.id;TCA.persist();TCA.closeSheet();refresh()}})]);
  watch(box)}
function watch(root){var a=root.querySelectorAll('.shAv');for(var i=0;i<a.length;i++)a[i].classList.add('shOn')}
function detail(it){
  var X=calc(),s=state(it,X),box=el('shDet');
  var pv=preview(it,5.4);box.appendChild(pv);
  box.appendChild(h('b',{text:it.name,style:'font-size:1.05rem;letter-spacing:.08em'}));
  box.appendChild(h('div',{cls:'shRar',text:rr(it).n+' · '+({border:'BORDER',effect:'NAME EFFECT',plate:'NAME BORDER',banner:'BANNER',title:'TITLE',extra:'EXTRA',legend:'LEGEND CARD',clock:'CLOCK DESIGN',clockfx:'CLOCK ANIMATION'})[it.kind],style:'--rr:'+rr(it).r}));
  box.appendChild(h('div',{cls:'setNote',text:it.desc}));
  if(it.kind==='legend'&&LG[it.id]){var ls=LG[it.id][6];box.appendChild(h('div',{cls:'lgSt'},[h('span',{text:'SPEED '+ls[0]}),h('span',{text:'ACCURACY '+ls[1]}),h('span',{text:'MIND '+ls[2]})]))}
  if(!s.un&&it.q.t==='plan')box.appendChild(h('div',{cls:'setNote',text:'VIP ONLY. Coins and quests cannot unlock this. It is sold by the developer in the VIP STORE (subscription or single item).'}));
  if(!s.un&&it.q.t==='coin')box.appendChild(h('div',{cls:'setNote',text:'PRICE: '+fmtC(priceOf(it))+' coins. You have '+fmtC(coinsGet())+'.'}));
  if(!s.un&&it.q.t!=='coin'&&it.q.t!=='plan'){box.appendChild(h('div',{cls:'f',style:'width:100%'},[h('label',{text:'QUEST: '+qtext(it.q).toUpperCase()}),h('div',{cls:'pbar'},[h('b',{style:'width:'+Math.round(s.p.f*100)+'%'})]),h('div',{cls:'setNote',text:s.p.txt+(s.rdy?'  ·  COMPLETE!':'')})]))}
  var btns=[h('button',{cls:'chip',text:'CLOSE',onclick:TCA.closeSheet})];
  if(s.rdy)btns.push(h('button',{cls:'chip fill',text:'CLAIM',onclick:function(){TCA.closeSheet();claim(it)}}));
  else if(s.un)btns.push(h('button',{cls:'chip fill',text:s.eq?'REMOVE':'EQUIP',onclick:function(){TCA.closeSheet();setEq(it)}}));
  else if(it.q.t==='plan')btns.push(h('button',{cls:'chip fill',text:'\uD83D\uDC51 OPEN VIP STORE',onclick:function(){TCA.closeSheet();tab='vip';scroll=0;refresh()}}));
  else if(it.kind!=='legend')btns.push(h('button',{cls:'chip fill',text:'BUY \uD83E\uDE99 '+fmtC(priceOf(it)),onclick:function(){TCA.closeSheet();buy(it)}}));
  TCA.openSheet('SHOP ITEM',[box],btns);watch(box)}
function rarVar(it){return '--rr:'+rr(it).r}
function card(it,X){
  var s=state(it,X),c=el('shCard'+(s.eq?' eq':'')+(s.rdy?' rdy':'')+(!s.un&&!s.rdy?' lock':'')+(it.rar==='M'?' shMy':''),rarVar(it));
  c.appendChild(preview(it,3.4));
  if(!s.un)c.appendChild(h('div',{cls:'shLk',text:s.rdy?'🎁':'🔒'}));
  c.appendChild(h('div',{cls:'shNm',text:it.name}));
  c.appendChild(h('div',{cls:'shRar',text:rr(it).n}));
  var act;
  if(s.un){c.appendChild(h('div',{cls:'shQt',text:s.eq?'':'Unlocked'}));
    act=s.eq?h('span',{cls:'shBadge',text:'EQUIPPED'}):null;
    var b=h('button',{cls:'chip'+(s.eq?'':' fill'),text:s.eq?'REMOVE':'EQUIP',onclick:function(e){e.stopPropagation();setEq(it)}});c.appendChild(b);if(act)c.insertBefore(act,b)}
  else{
    if(it.q.t==='plan')c.appendChild(h('div',{cls:'shQt',text:'\uD83D\uDC51 VIP ONLY: sold by the developer'}));
    else if(it.q.t==='coin')c.appendChild(h('div',{cls:'shQt',text:'Coin shop item'}));
    else{c.appendChild(h('div',{cls:'shQt',text:qtext(it.q)}));
    c.appendChild(h('div',{cls:'pbar'},[h('b',{style:'width:'+Math.round(s.p.f*100)+'%'})]));
    c.appendChild(h('div',{cls:'shQt',text:s.p.txt,style:'min-height:0'}))}
    if(s.rdy)c.appendChild(h('button',{cls:'chip fill shGo',text:'CLAIM',onclick:function(e){e.stopPropagation();claim(it)}}));
    if(it.q.t==='plan')c.appendChild(h('button',{cls:'chip shVipBtn',text:'\uD83D\uDC51 VIP STORE',onclick:function(e){e.stopPropagation();tab='vip';scroll=0;refresh()}}));
    else if(!s.rdy&&it.kind!=='legend')c.appendChild(h('button',{cls:'chip shBuy',text:'\uD83E\uDE99 '+fmtC(priceOf(it)),onclick:function(e){e.stopPropagation();buy(it)}}))}
  c.addEventListener('click',function(){detail(it)});
  return c}
function qrow(it,X){
  var s=state(it,X),r=el('shRow'+(s.rdy?' rdy':''),rarVar(it)),tx=el('shTx');
  r.appendChild(preview(it,2.6));
  tx.appendChild(h('b',{text:it.name+'  ·  '+rr(it).n}));
  tx.appendChild(h('small',{text:qtext(it.q)}));
  tx.appendChild(h('div',{cls:'pbar'},[h('b',{style:'width:'+Math.round(s.p.f*100)+'%'})]));
  tx.appendChild(h('small',{text:s.un?'UNLOCKED':s.p.txt}));
  r.appendChild(tx);
  if(s.rdy)r.appendChild(h('button',{cls:'chip fill shGo',text:'CLAIM',onclick:function(){claim(it)}}));
  else if(s.un)r.appendChild(h('span',{cls:'shBadge',text:'DONE'}));
  r.addEventListener('click',function(e){if(e.target.tagName!=='BUTTON')detail(it)});
  return r}
function unlockedCount(){var n=0;ITEMS.forEach(function(it){if(isUnlocked(it))n++});return n}
TCA.views.shop=function(body){
  ensureBase();motion();
  var list=h('div',{cls:'list'}),X=calc();
  var eq=st().eq;
  body.appendChild(h('div',{cls:'ph'},[h('span',{text:'SHOP'}),h('span',{cls:'sp'}),h('span',{cls:'chip',text:'\uD83E\uDE99 '+fmtC(coinsGet())}),h('span',{cls:'chip on',text:'UNLOCKED '+unlockedCount()+'/'+ITEMS.length})]));
  /* top card */
  var av=makeAvatar(5.4,equippedId('border'),equippedId('extra'));av.classList.add('shOn');av.style.margin='.5rem .6rem .5rem .5rem';
  var tx=el('shTx');
  var nmB=h('b',{text:(TCA.PROF&&TCA.PROF.name)||'CUBER'}),fxE=equippedId('effect'),plE=equippedId('plate');if(fxE)fxApply(nmB,fxE);if(plE)plateApply(nmB,plE);tx.appendChild(nmB);
  tx.appendChild(h('small',{text:'Earn COINS on every solve (up to 300, faster solves give more) and buy items with them, or complete quests to unlock items for free. Everything you buy is kept in MY ITEMS. LEGENDS are quests only. Quests count your timer solves from the day you first opened the shop.'}));
  var row=el('shEq');
  TABS.slice(0,11).concat([['clockfx']]).forEach(function(t){var e=equippedId(t[0]);if(!e)return;var it=item(e,t[0]);
    row.appendChild(h('button',{cls:'chip',text:it.name+' ✕',onclick:function(){setEq(it)}}))});
  if(row.childNodes.length)tx.appendChild(row);
  var top=el('shTop');top.appendChild(av);top.appendChild(tx);list.appendChild(top);
  var ready=0;ITEMS.forEach(function(it){if(state(it,X).rdy)ready++});
  var tabs=el('shTabs');
  TABS.forEach(function(t){
    var n=t[0]==='quest'?ready:ITEMS.filter(function(it){return it.kind===t[0]&&state(it,X).rdy}).length;
    tabs.appendChild(h('button',{cls:'chip'+(tab===t[0]?' on':''),text:t[1]+(n?' 🎁'+n:''),onclick:function(){tab=t[0];scroll=0;TCA.renderSide()}}))});
  list.appendChild(tabs);
  if(tab==='quest'){
    var qs=ITEMS.filter(function(it){return it.q.t!=='free'&&it.q.t!=='coin'}).map(function(it){var s=state(it,X);return{it:it,s:s,k:s.rdy?0:s.un?2:1}});
    qs.sort(function(a,b){return a.k-b.k||b.s.p.f-a.s.p.f});
    qs.forEach(function(o){list.appendChild(qrow(o.it,X))})}
  else if(tab==='vip')renderVip(list);
  else if(tab==='mine')renderMine(list,X);
  else if(tab==='clock')renderClock(list,X);
  else if(tab==='bg')renderBg(list);
  else{
    if(tab==='banner')bannerPick(list);
    var g=el('shGrid');
    var RO={C:0,R:1,E:2,L:3,M:4};ITEMS.map(function(it,i){return{it:it,i:i}}).filter(function(o){return o.it.kind===tab&&o.it.id!=='custom'}).sort(function(a,b){return(RO[a.it.rar]||0)-(RO[b.it.rar]||0)||a.i-b.i}).forEach(function(o){g.appendChild(card(o.it,X))});
    list.appendChild(g)}
  body.appendChild(list);
  try{shorten(list)}catch(e){}
  list.addEventListener('scroll',function(){scroll=list.scrollTop},{passive:true});
  list.scrollTop=scroll;
  /* v2.22.1: keep the section tabs where they were (they jumped back to the first section on every tap) */
  var tbEl=list.querySelector('.shTabs');
  if(tbEl){tbEl.scrollLeft=tabSL;tbEl.addEventListener('scroll',function(){tabSL=tbEl.scrollLeft},{passive:true});
    var onB=tbEl.querySelector('.chip.on');if(onB&&(onB.offsetLeft<tabSL||onB.offsetLeft+onB.offsetWidth>tabSL+tbEl.clientWidth)){tabSL=Math.max(0,onB.offsetLeft-12);tbEl.scrollLeft=tabSL}}
  /* only animate what is on screen */
  if(io){io.disconnect();io=null}
  var avs=list.querySelectorAll('.shAv');
  if(window.IntersectionObserver){
    io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.target===av)return;e.target.classList.toggle('shOn',e.isIntersecting)})},{root:list,rootMargin:'30px'});
    for(var i=0;i<avs.length;i++)if(avs[i]!==av)io.observe(avs[i])}
  else for(var j=0;j<avs.length;j++)avs[j].classList.add('shOn')};

/* ====================================================================== quest completion notice after each solve */
function checkNew(){
  var S=st();if(!S.base)return;
  var X=calc(),found=null;
  ITEMS.forEach(function(it){if(S.notified[it.id]||isUnlocked(it))return;if(prog(it.q,X).done){S.notified[it.id]=1;if(!found)found=it}});
  if(!found)return;
  TCA.persist();
  TCA.toast('🎁 QUEST COMPLETE: '+found.name+' — claim it in the SHOP');
  TCA.beep(880,80);setTimeout(function(){TCA.beep(1175,120)},100);
  if(TCA.view&&TCA.view()==='shop')TCA.renderSide()}
TCA.on('solve',function(){checkNew()});


/* ====================================================================== coin shop sections: my gallery banner, backgrounds */
function boughtNote(box){
  box.appendChild(h('div',{cls:'setNote',text:'\u2714 Bought. Pick and manage your file in SETTINGS > MY MEDIA.'}));
  box.appendChild(h('button',{cls:'chip fill',text:'OPEN MY MEDIA',onclick:function(){try{TCA.settings('media')}catch(e){}}}))}
var PIX0='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function customBn(head){
  var S=st(),X=TCA.xbg;if(!X||!S.customBn)return;
  var rec=X.media().filter(function(r){return r.id===S.customBn})[0];
  if(!rec){if(!X.loaded())X.load().then(function(){refresh()});return}
  var u=X.url(rec),isV=rec.kind==='bvideo',l=document.createElement(isV?'video':'div');l.className='shCbn';
  if(isV){l.poster=PIX0;l.style.opacity='0';l.style.transition='opacity .4s';l.addEventListener('playing',function(){l.style.opacity='1'});l.src=u;l.muted=true;l.loop=true;l.autoplay=true;l.setAttribute('playsinline','');l.setAttribute('muted','');var p=l.play();if(p&&p.catch)p.catch(function(){})}
  else l.style.backgroundImage='url("'+u+'")';
  head.insertBefore(l,head.firstChild)}
function bannerPick(list){
  var it=item('custom','banner');if(!it)return;var S=st(),un=isUnlocked(it),box=h('div',{cls:'shCoin'});
  box.appendChild(h('b',{text:'\uD83D\uDDBC MY GALLERY BANNER'}));
  box.appendChild(h('small',{text:'Pick your own picture or MP4 video from the gallery and use it as your profile banner. It stays on this phone (other players see your normal banner).'}));
  if(!un){box.appendChild(h('button',{cls:'chip shBuy',text:'\uD83E\uDE99 BUY FOR '+fmtC(priceOf(it)),onclick:function(){buy(it)}}))}
  else{boughtNote(box);list.appendChild(box);return}
  if(false){
    var X=TCA.xbg,rec=X&&S.customBn?X.media().filter(function(r){return r.id===S.customBn})[0]:null;
    box.appendChild(h('div',{cls:'segs',style:'margin:.3rem 0'},[
      h('button',{cls:'chip fill',text:rec?'CHANGE PICTURE / VIDEO':'+ PICK PICTURE / VIDEO',onclick:function(){
        if(!X)return;var old=S.customBn;
        X.addBanner(function(r){S.customBn=r.id;S.eq.banner='custom';TCA.persist();if(old&&old!==r.id)X.remove(old);TCA.toast('Banner set');refresh();try{TCA.emit('shop')}catch(e){}})}}),
      h('button',{cls:'chip'+(S.eq.banner==='custom'?' on':''),text:S.eq.banner==='custom'?'IN USE (TAP TO REMOVE)':'USE IT',onclick:function(){if(!rec){TCA.toast('Pick a picture or video first');return}setEq(it)}})]));
    box.appendChild(h('small',{text:rec?('Now: '+rec.name):'Nothing picked yet.'}));
    if(!X.loaded())X.load().then(function(){refresh()})}
  list.appendChild(box)}
/* MY PROFILE BACKGROUND (v2.21.6): a picture, GIF or MP4 video from the gallery behind the whole profile page */
var PFPICK=50000;
function customPb(pf){
  var S=st(),X=TCA.xbg;if(!X||!S.pfPick||!S.pfBgOn||!S.customPb)return;
  var rec=X.media().filter(function(r){return r.id===S.customPb})[0];
  if(!rec){if(!X.loaded())X.load().then(function(){refresh()});return}
  pf.classList.add('shPbT');
  var u=X.url(rec),isV=rec.kind==='pvideo',l=document.createElement(isV?'video':'div');l.className='shPbg';
  if(isV){l.poster=PIX0;l.style.opacity='0';l.style.transition='opacity .4s';l.addEventListener('playing',function(){l.style.opacity='1'});l.src=u;l.muted=true;l.loop=true;l.autoplay=true;l.setAttribute('playsinline','');l.setAttribute('muted','');var p=l.play();if(p&&p.catch)p.catch(function(){})}
  else l.style.backgroundImage='url("'+u+'")';
  pf.insertBefore(l,pf.firstChild)}
function pfBox(list){
  var S=st(),X=TCA.xbg,box=h('div',{cls:'shCoin'});
  box.appendChild(h('b',{text:'\uD83D\uDC64 MY PROFILE BACKGROUND (gallery)'}));
  box.appendChild(h('small',{text:'Pick a picture, a GIF or an MP4 video from the gallery as the background of your profile page (behind your banner, stats and cube). It stays on this phone, other players see your normal profile.'}));
  if(!S.pfPick){box.appendChild(h('button',{cls:'chip shBuy',text:'\uD83E\uDE99 BUY FOR '+fmtC(PFPICK),onclick:function(){
    var pr=PFPICK,have=coinsGet();if(have<pr){TCA.toast('You need '+fmtC(pr-have)+' more coins ('+fmtC(have)+' now)');return}
    TCA.confirmSheet('Buy MY PROFILE BACKGROUND for '+fmtC(pr)+' coins?',function(){if(!coinsSpend(pr))return;S.pfPick=Date.now();boughtMap().pfpick=Date.now();TCA.persist();TCA.beep(1046,120);try{TCA.bgBurst()}catch(e){}refresh()})}}))}
  else{boughtNote(box);list.appendChild(box);return}
  if(false){
    var rec=X&&S.customPb?X.media().filter(function(r){return r.id===S.customPb})[0]:null;
    box.appendChild(h('div',{cls:'segs',style:'margin:.3rem 0'},[
      h('button',{cls:'chip fill',text:rec?'CHANGE PICTURE / GIF / VIDEO':'+ PICK PICTURE / GIF / VIDEO',onclick:function(){
        if(!X)return;var old=S.customPb;
        X.addBanner(function(r){S.customPb=r.id;S.pfBgOn=true;TCA.persist();if(old&&old!==r.id)X.remove(old);TCA.toast('Profile background set');refresh();try{TCA.emit('shop')}catch(e){}},'p')}}),
      h('button',{cls:'chip'+(S.pfBgOn&&rec?' on':''),text:S.pfBgOn&&rec?'IN USE (TAP TO TURN OFF)':'USE IT',onclick:function(){if(!rec){TCA.toast('Pick a picture, GIF or video first');return}S.pfBgOn=!S.pfBgOn;TCA.persist();refresh();try{TCA.emit('shop')}catch(e){}}})]));
    if(rec)box.appendChild(h('div',{cls:'segs',style:'margin:.2rem 0'},[h('button',{cls:'chip red',text:'REMOVE THE FILE',onclick:function(){TCA.confirmSheet('Remove the profile background file?',function(){var id=S.customPb;S.customPb=null;S.pfBgOn=false;TCA.persist();if(X&&id)X.remove(id);refresh()})}})]));
    box.appendChild(h('small',{text:rec?('Now: '+rec.name):'Nothing picked yet.'}));
    if(X&&!X.loaded())X.load().then(function(){refresh()})}
  list.appendChild(box)}

/* ====================================================================== MY ITEMS (v2.21.6): everything bought with coins, by section */
var mineAll=false;
function boughtMap(){var S=st();if(!S.bought||typeof S.bought!=='object')S.bought={};return S.bought}
function syncBought(){var S=st(),b=boughtMap(),own=bgOwn(),ch=false;
  function put(k,v){if(!b[k]){b[k]=v||Date.now();ch=true}}
  Object.keys(own).forEach(function(k){put('bg:'+k,own[k])});
  if(S.bgPick)put('bgpick',S.bgPick);if(S.pfPick)put('pfpick',S.pfPick);
  ITEMS.forEach(function(it){if(it.q.t==='coin'&&isUnlocked(it))put('item:'+it.kind+':'+it.id,S.unlocked[it.kind+':'+it.id])});
  if(ch)TCA.persist();return b}
function mineSec(list,name,n){list.appendChild(h('div',{cls:'pfSec'},[h('span',{text:name+' ('+n+')'}),h('span',{cls:'sp'})]))}

/* ====================================================================== VIP STORE (v2.21.6): subscriptions and single items sold by the developer through GCash.
   The app never touches money: the player pays by GCash, sends a screenshot with an order code, and the developer gives the plan from the admin panel (ORDERS). */
var PRANK={beginner:1,advanced:2,pro:3},LIFE=4102444800000;
var PLAND={beginner:{n:'BEGINNER FRIENDLY',p:55,d:30,c:'61,220,151',t:'A gentle start: fresh banners, borders, titles, clock timer designs and backgrounds.'},
           advanced:{n:'ADVANCED',p:125,d:30,c:'77,163,255',t:'More banners, borders, titles, clock timer designs and animated backgrounds. Includes BEGINNER FRIENDLY.'},
           pro:{n:'PRO',p:255,d:30,c:'255,194,51',t:'Everything. Gold banners, top borders and titles, the best clock timer designs and animations and the best video backgrounds. Includes BEGINNER FRIENDLY and ADVANCED.'}};
var VIPP={C:15,R:29,E:49,L:79,M:129};
var VBGS=[["vbg_b1", "VIOLET HILLS", "img", "C", "beginner"], ["vbg_b2", "SUNSET GRID", "img", "R", "beginner"], ["vbg_a1", "FIRE NEBULA", "img", "R", "advanced"], ["vbg_a2", "TEAL CITY NIGHT", "img", "E", "advanced"], ["vbg_a3", "GOLD PLASMA", "vid", "E", "advanced"], ["vbg_p1", "LIME CRYSTALS", "img", "L", "pro"], ["vbg_p2", "GOLDEN SPIRAL", "img", "L", "pro"], ["vbg_p3", "ICE WARP", "vid", "M", "pro"], ["vbg_p4", "MATRIX RAIN", "vid", "M", "pro"]];
VBGS.push(['vbg_l1','NEON TOKYO RAIN','img','L','legend'],['vbg_l2','CYBER GRID SUNSET','img','L','legend'],['vbg_l3','SAKURA ANIME SKY','img','L','legend'],['vbg_l4','ROBOT CORE','img','L','legend'],['vbg_l5','GOLD AURA BURST','img','L','legend']);
var VLP=99;   /* price of a LEGENDARY collection item in pesos */
function bgPr(b){return b[4]==='legend'?VLP:(VIPP[b[3]]||29)}
function vipSub(){var S=st();if(!S.vip||typeof S.vip!=='object')S.vip={};return S.vip}
function vipOwn(){var S=st();if(!S.vipOwn||typeof S.vipOwn!=='object')S.vipOwn={};return S.vipOwn}
function planRank(){var v=vipSub(),n=Date.now(),r=0;Object.keys(PRANK).forEach(function(p){if(Number(v[p])>n)r=Math.max(r,PRANK[p])});return r}
function planExp(p){var e=Number(vipSub()[p])||0;return e>Date.now()?e:0}
function vipHas(it){return !!vipOwn()[it.kind+':'+it.id]||(PRANK[it.q.v]||9)<=planRank()}
function vipBgHas(b){return !!bgOwn()[b[0]]||(PRANK[b[4]]||9)<=planRank()}
/* v2.22.0: every time a plan is bought or renewed the player also gets ONE RANDOM LEGENDARY item (banner, border, title, clock design, clock animation or background) from the legendary collection, kept for good. */
function vipLegendPool(){var out=[],o=vipOwn(),bo=bgOwn();
  ITEMS.forEach(function(it){if(it.q&&it.q.t==='plan'&&it.q.v===VLG&&!o[it.kind+':'+it.id])out.push({k:it.kind,id:it.id,n:it.name})});
  VBGS.forEach(function(b){if(b[4]==='legend'&&!bo[b[0]])out.push({k:'bg',id:b[0],n:b[1]})});
  return out}
function vipLegendBonus(plan){
  var pool=vipLegendPool(),S=st();if(!S.vipBonus||!Array.isArray(S.vipBonus))S.vipBonus=[];
  var rec={ts:Date.now(),plan:plan,fresh:1};
  if(pool.length){var p=pool[Math.floor(Math.random()*pool.length)];if(p.k==='bg')bgOwn()[p.id]=Date.now();else vipOwn()[p.k+':'+p.id]=Date.now();rec.k=p.k;rec.id=p.id;rec.n=p.n}
  else{rec.k='coins';rec.n='20,000 coins (you own every legendary item)';rec.id='coins';try{coinsAdd(20000)}catch(e){}}
  S.vipBonus.push(rec);if(S.vipBonus.length>30)S.vipBonus.shift();TCA.persist();
  try{TCA.toast('LEGENDARY BONUS: '+rec.n)}catch(e){}
  return rec}
function vipGrantPlan(plan,days){if(!PRANK[plan])return false;var v=vipSub(),now=Date.now(),base=Math.max(now,Number(v[plan])||0);days=Number(days)||0;v[plan]=days>0?Math.min(LIFE,base+days*864e5):LIFE;TCA.persist();try{vipLegendBonus(plan)}catch(e){}try{TCA.emit('shop')}catch(e){}return true}
function vipOwnBg(id){if(!VBGS.some(function(b){return b[0]===id}))return false;bgOwn()[id]=Date.now();TCA.persist();return true}
var PAY_NUM='0961 423 7067',PAY_NAME='JC',PAY_FB='John Cris Entia';
/* v2.22.0: the GCash number, the account name and the new prices are built in. Settings the owner saved with an older app (no v:2) are ignored. */
function payCfg(){var c={};try{c=JSON.parse(localStorage.getItem('tca_pay')||'null')||{}}catch(e){c={}}
  var v2=Number(c.v)>=2;return{v:2,on:v2?!!c.on:true,num:(v2&&c.num&&String(c.num).trim())||PAY_NUM,name:(v2&&c.name&&String(c.name).trim())||PAY_NAME,note:v2?(c.note||''):'',plans:v2?(c.plans||{}):{}}}
function planCfg(p){var c=(payCfg().plans||{})[p]||{},d=PLAND[p];return{p:Number(c.p)>0?Number(c.p):d.p,d:c.d!=null&&Number(c.d)>=0?Number(c.d):d.d}}
function peso(n){return '\u20B1'+Number(n).toFixed(2)}
function vipItems(plan){return ITEMS.filter(function(it){return it.q&&it.q.t==='plan'&&it.q.v===plan})}
function vipPrice(it){return it.q&&it.q.v===VLG?VLP:(VIPP[it.rar]||29)}
var vipOrders=null,vipOrdersBusy=false;
function orderCode(){var a='ABCDEFGHJKMNPQRSTUVWXYZ23456789',s='TCA-';for(var i=0;i<5;i++)s+=a.charAt(Math.floor(Math.random()*a.length));return s}
function copyText(t,ok){try{navigator.clipboard.writeText(t).then(function(){TCA.toast(ok||'Copied')},function(){TCA.toast(t)})}catch(e){TCA.toast(t)}}
/* a screenshot becomes a small JPEG (about 100-300 KB) so it fits in one database record */
function shrinkShot(file,cb){
  var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){
    var best='',k;[[1000,.72],[900,.6],[760,.5],[640,.42]].some(function(t){var sc=Math.min(1,t[0]/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*sc));c.height=Math.max(1,Math.round(im.height*sc));c.getContext('2d').drawImage(im,0,0,c.width,c.height);best=c.toDataURL('image/jpeg',t[1]);return best.length<=380000});
    cb(best.length<=420000?best:'')};im.onerror=function(){cb('')};im.src=r.result};r.onerror=function(){cb('')};r.readAsDataURL(file)}
async function vipUser(){var F=await TCA.fb();await F.auth.authStateReady();var u=F.auth.currentUser;return u?{F:F,u:u}:null}
async function loadOrders(){
  if(vipOrdersBusy)return;vipOrdersBusy=true;
  try{var c=await vipUser();if(!c){vipOrders=[];return}var S=c.F.S,qs=await S.getDocs(S.query(S.collection(c.F.db,'orders'),S.where('uid','==',c.u.uid)));
    vipOrders=[];qs.forEach(function(d){var o=d.data();o.id=d.id;delete o.shot;vipOrders.push(o)});vipOrders.sort(function(a,b){return(b.ts||0)-(a.ts||0)})}
  /* v2.22.1: on an error show an empty list (REFRESH tries again). It used to set null, and null made the page reload the orders and redraw itself again and again, so VIP could not be scrolled. */
  catch(e){vipOrders=[]}
  finally{vipOrdersBusy=false}}
/* v2.22.1: BUY always answers. If the TCA account service cannot be reached (offline, blocked, or too slow) it says so instead of doing nothing. */
function vipUserSafe(){return Promise.race([vipUser(),new Promise(function(r){setTimeout(function(){r('timeout')},8000)})]).catch(function(){return 'timeout'})}
function openCheckout(o){
  var cfg=payCfg();
  if(!cfg.on||!cfg.num){TCA.toast('The VIP store is not open yet');return}
  TCA.toast('Checking your account...');
  vipUserSafe().then(function(c){
    if(c==='timeout'){TCA.toast('Cannot reach the TCA account service. Check your internet, or open the app instead of the preview.');return}
    if(!c){TCA.toast('Sign in to your TCA account first (COMMUNITY > HOME > ACCOUNT)');return}
    var pend=(vipOrders||[]).filter(function(x){return x.status==='pending'&&x.key===o.key});
    if(pend.length){TCA.toast('You already sent an order for this. Wait for the developer to check it.');return}
    var code=orderCode(),shot='',box=h('div',{cls:'ckBox'});
    box.appendChild(h('b',{text:o.title}));
    box.appendChild(h('div',{cls:'am',text:peso(o.amount)}));
    box.appendChild(h('div',{style:'text-align:center;font-size:.7rem;color:#ffb3c1;font-weight:800',text:'SEND THE EXACT AMOUNT. Not more, not less.'}));
    box.appendChild(h('ol',{},[
      h('li',{text:'Open GCash and tap Send Money.'}),
      h('li',{text:'Send to this number and check the name:'}),
    ]));
    box.appendChild(h('div',{cls:'cp'},[h('span',{text:cfg.num+(cfg.name?'  ('+cfg.name+')':'')}),h('button',{cls:'chip',text:'COPY',onclick:function(){copyText(String(cfg.num).replace(/\s+/g,''),'Number copied')}})]));
    box.appendChild(h('ol',{start:3},[
      h('li',{text:'Type the amount '+peso(o.amount)+' and put this code in the message:'})]));
    box.appendChild(h('div',{cls:'cp'},[h('span',{text:code}),h('button',{cls:'chip',text:'COPY',onclick:function(){copyText(code,'Code copied')}})]));
    box.appendChild(h('ol',{start:4},[h('li',{text:'Take a screenshot of the GCash receipt, attach it below and tap SEND ORDER.'}),h('li',{text:'Also send the screenshot to the owner on Facebook (see below) and tell him what you paid.'})]));
    box.appendChild(h('div',{cls:'cp'},[h('span',{text:'Facebook: '+PAY_FB}),h('button',{cls:'chip',text:'COPY',onclick:function(){copyText(PAY_FB,'Name copied')}})]));
    box.appendChild(payNote());
    if(cfg.note)box.appendChild(h('div',{style:'font-size:.68rem;color:#9db8ff;margin:.3rem 0',text:cfg.note}));
    var inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.style.display='none';box.appendChild(inp);
    var pv=h('img',{cls:'ckShot',style:'display:none'}),send=h('button',{cls:'chip shVipBtn',text:'SEND ORDER'});
    send.disabled=true;send.style.opacity='.45';
    box.appendChild(h('button',{cls:'chip fill',style:'margin-top:.4rem',text:'+ ATTACH SCREENSHOT',onclick:function(){inp.click()}}));box.appendChild(pv);
    inp.onchange=function(){var f=inp.files&&inp.files[0];if(!f)return;TCA.toast('Preparing the picture...');shrinkShot(f,function(d){if(!d){TCA.toast('That picture is too big or not a picture. Try another screenshot.');return}shot=d;pv.src=d;pv.style.display='';send.disabled=false;send.style.opacity='1'})};
    send.onclick=async function(){
      if(!shot||send.disabled)return;send.disabled=true;send.style.opacity='.45';
      try{var S=c.F.S,doc={uid:c.u.uid,user:String(localStorage.getItem('tca_acct')||'').slice(0,30),kind:o.kind,key:o.key,title:String(o.title).slice(0,80),amount:o.amount,code:code,status:'pending',ts:Date.now(),shot:shot,note:''};
        if(o.plan){doc.plan=o.plan;doc.days=o.days}
        await S.addDoc(S.collection(c.F.db,'orders'),doc);TCA.closeSheet();TCA.toast('Order sent');setTimeout(function(){TCA.openSheet('ORDER SENT',[h('div',{cls:'ckBox'},[h('b',{text:'Thank you!'}),payNote()])],[h('button',{cls:'chip fill',text:'OK',onclick:TCA.closeSheet})])},350);vipOrders=null;loadOrders().then(refresh);refresh()}
      catch(e){send.disabled=false;send.style.opacity='1';TCA.toast('Could not send ('+((e&&e.code)||'error')+'). Check your internet and the Firebase rules.')}};
    TCA.openSheet('\uD83D\uDC51 PAY WITH GCASH',[box],[h('button',{cls:'chip',text:'CANCEL',onclick:TCA.closeSheet}),send])})}
function payNote(){return h('div',{cls:'ckNote'},[h('b',{text:'IMPORTANT'}),h('div',{text:'Please screenshot your payment and wait 24 hours so the owner can respond.'}),h('div',{text:'Send the screenshot to the owner on Facebook: '+PAY_FB+' (or any account of the owner) and tell him what you paid. He will give it to your account.'})])}
function vipPreview(it){
  if(it.kind==='border'){var bw=h('div',{cls:'th',style:'background:#0b1830;overflow:visible'}),av=makeAvatar(3,it.id,null);av.classList.add('shOn');bw.appendChild(av);return bw}
  if(it.kind==='clock'||it.kind==='clockfx'){var cw=h('div',{cls:'th',style:'background:#050b1c'});cw.appendChild(clockSample(it));return cw}
  if(it.kind==='banner')return h('div',{cls:'th shBnT shbn-'+it.id,style:'position:relative'},[h('span',{text:it.name,style:'position:relative;z-index:1;color:#fff;text-shadow:0 1px 3px #000'})]);
  return h('div',{cls:'th',style:'background:linear-gradient(135deg,#2a1c52,#6a3cff);color:#fff'},[h('span',{text:it.name})])}
var FEATS=[['cam','\uD83D\uDCF7 CAMERA MODE','Film and record your solves with the camera timer.',659],['ai','\uD83E\uDD16 AI BATTLE','Race against the AI in a head to head battle.',899],['duel','\u2694\uFE0F 1V1 DUEL','A live video duel against a friend on the same scramble.',1000],['oc','\uD83E\uDDCA ONLINE CUBE','Connect your Bluetooth smart cube (GAN, GiiKER): 3D cube that moves like yours, smart timer, history with replay, 1v1 online and live watching.',899]],FPC={cam:'61,220,151',ai:'255,122,198',duel:'255,194,51',oc:'80,200,255'},
SALES={oc:{p:755,end:Date.UTC(2027,2,22,23,59,59)}};   /* ONLINE CUBE: 755 for 90 days (until 22 Mar 2027), then 899 */
function featPrice(f){var s=SALES[f[0]];return s&&Date.now()<s.end?s.p:f[3]}
function featSale(f){var s=SALES[f[0]];return !!(s&&Date.now()<s.end)};
function featLocked(k){try{var f=TCA[{cam:'camLocked',ai:'aiLocked',duel:'duelLocked',oc:'ocLocked'}[k]];return f?!!f():true}catch(e){return true}}
function renderVip(list){
  var cfg=payCfg(),open=!!(cfg.on&&cfg.num),rank=planRank();
  var hd=h('div',{cls:'shVipHd'});
  hd.appendChild(h('h3',{text:'\uD83D\uDC51 VIP STORE'}));
  hd.appendChild(h('p',{text:'Exclusive banners, borders, titles, backgrounds and CLOCK TIMER designs and animations that coins and quests cannot give. They are sold by the developer. Pay with GCash, send the screenshot, and the developer unlocks it on your account.'}));hd.appendChild(payNote());
  hd.appendChild(h('p',{style:'color:'+(open?'#7dffb0':'#ffb3c1')+';font-weight:800',text:open?'STORE OPEN. You need a TCA account (signed in).':'The VIP store is not open yet. Plans are shown so you can see what is coming.'}));
  list.appendChild(hd);
  /* what's new (2.22.0) */
  var wn=h('div',{cls:'shLeg'},[h('b',{text:'\uD83D\uDE80 WHAT\'S NEW IN THE VIP STORE'})]);
  ['\uD83C\uDF1F 30 NEW LEGENDARY ITEMS: 5 in every section (banners, borders, titles, clock designs, clock animations, backgrounds), ' + peso(VLP) + ' each.',
   '\uD83C\uDF81 EVERY SUBSCRIPTION gives 1 RANDOM LEGENDARY ITEM each time you subscribe or renew. It is yours for good.',
   '\uD83E\uDD16 NEW ROBOT and ANIME CLOCK ANIMATIONS: Robot Servo, Robot Scanner, Anime Sparkle, Anime Power-Up, Anime Impact.',
   '\uD83E\uDDE0 N PERM COACH now asks random questions from 1500 and grades like an expert.',
   '\uD83D\uDCF1 The app is not full screen anymore: you can see the time and battery.'].forEach(function(t){wn.appendChild(h('div',{text:t,style:'margin-top:.25rem'}))});
  list.appendChild(wn);
  /* plans */
  ['beginner','advanced','pro'].forEach(function(p){
    var d=PLAND[p],pc=planCfg(p),its=vipItems(p),bgs=VBGS.filter(function(b){return b[4]===p}),exp=planExp(p),act=rank>=PRANK[p]&&exp>0;
    var card=h('div',{cls:'shPlan'+(p==='advanced'?' pop':''),style:'--pc:'+d.c});
    card.appendChild(h('h4',{text:d.n}));
    card.appendChild(h('div',{cls:'pr'},[document.createTextNode(peso(pc.p)),h('small',{text:pc.d>0?' / '+pc.d+' DAYS':' ONE TIME'})]));
    card.appendChild(h('div',{cls:'tg',text:d.t}));
    var nb=its.filter(function(i){return i.kind==='banner'}),nt=its.filter(function(i){return i.kind==='title'});
    var nbd=its.filter(function(i){return i.kind==='border'}),nck=its.filter(function(i){return i.kind==='clock'}),ncf=its.filter(function(i){return i.kind==='clockfx'});
    card.appendChild(h('ul',{},[h('li',{text:nb.length+' banners'}),h('li',{text:nbd.length+' avatar borders'}),h('li',{text:nt.length+' titles'}),h('li',{text:nck.length+' clock timer designs'}),h('li',{text:ncf.length+' clock timer animations'}),h('li',{text:bgs.length+' backgrounds ('+bgs.filter(function(b){return b[2]==='vid'}).length+' video)'}),h('li',{text:'A supporter achievement'}),h('li',{cls:'shLegLi',text:'\uD83C\uDF1F 1 RANDOM LEGENDARY ITEM every time you subscribe (yours for good)'})]));
    card.appendChild(h('div',{cls:'nm'},its.map(function(i){return h('span',{text:i.name})}).concat(bgs.map(function(b){return h('span',{text:b[1]})}))));
    if(act)card.appendChild(h('div',{style:'font-size:.72rem;color:#7dffb0;font-weight:800;margin:.3rem 0',text:'ACTIVE '+(exp>=LIFE-1e9?'(for life)':'until '+new Date(exp).toLocaleDateString())}));
    card.appendChild(h('button',{cls:'chip shVipBtn',text:(act?'RENEW ':'SUBSCRIBE ')+peso(pc.p),onclick:function(){openCheckout({kind:'plan',key:'plan:'+p,plan:p,days:pc.d,amount:pc.p,title:d.n+' ('+(pc.d>0?pc.d+' days':'one time')+')'})}}));
    list.appendChild(card)});
  (function(){var cs=[].slice.call(list.querySelectorAll('.shPlan'),0,3),bar=h('div',{cls:'planPick'});
    function pick(n){cs.forEach(function(c,i){c.style.display=i===n?'':'none';bar.children[i].classList.toggle('on',i===n)})}
    cs.forEach(function(c,i){bar.appendChild(h('button',{style:'--pc:'+c.style.getPropertyValue('--pc'),onclick:function(){pick(i)}},[h('span',{text:c.querySelector('h4').textContent}),h('small',{text:c.querySelector('.pr').textContent})]))});
    if(cs.length){list.insertBefore(bar,cs[0]);pick(1)}})();
  list.appendChild(h('div',{cls:'setNote',text:'When a plan ends, its items lock again. Items you bought one by one stay yours for good. If you pay again before it ends, the days are added.'}));
  /* app modes (v2.22.0) */
  list.appendChild(h('div',{cls:'pfSec'},[h('span',{text:'UNLOCK APP MODES (yours for good)'}),h('span',{cls:'sp'})]));
  FEATS.forEach(function(f){var lk=featLocked(f[0]),c=h('div',{cls:'shPlan',style:'--pc:'+FPC[f[0]]});
    c.appendChild(h('h4',{text:f[1]}));c.appendChild(h('div',{cls:'pr'},[document.createTextNode(peso(featPrice(f))),h('small',{text:' ONE TIME'})]));
    if(featSale(f)){c.appendChild(h('div',{style:'font-size:.74rem;font-weight:900;color:#ff9db0;margin:.1rem 0'},[h('s',{style:'color:#8da2d8',text:peso(f[3])}),document.createTextNode('  SALE for 90 days! Until '+new Date(SALES[f[0]].end).toLocaleDateString()+', then it goes back to '+peso(f[3]))]))}c.appendChild(h('div',{cls:'tg',text:f[2]}));
    if(!lk)c.appendChild(h('div',{style:'font-size:.72rem;color:#7dffb0;font-weight:800;margin:.3rem 0',text:'UNLOCKED on this account'}));
    else c.appendChild(h('button',{cls:'chip shVipBtn',text:'UNLOCK '+peso(featPrice(f)),onclick:function(){openCheckout({kind:'feat',key:'feat:'+f[0],title:f[1].replace(/^\S+\s/,'')+' (unlock)',amount:featPrice(f)})}}));
    list.appendChild(c)});
  /* single items */
  function singles(isLg){var g=h('div',{cls:'shVipGrid'});
  ITEMS.filter(function(it){return it.q&&it.q.t==='plan'&&(it.q.v===VLG)===isLg}).sort(function(a,b){return vipPrice(a)-vipPrice(b)}).forEach(function(it){
    var own=!!vipOwn()[it.kind+':'+it.id],c=h('div',{cls:'shVipC'+(isLg?' lg':'')});
    c.appendChild(vipPreview(it));c.appendChild(h('b',{text:it.name}));c.appendChild(h('small',{text:(RAR[it.rar]||RAR.C).n+' '+it.kind.toUpperCase()}));
    c.appendChild(own?h('small',{style:'color:#7dffb0;font-weight:900',text:'YOURS'}):h('button',{cls:'chip shVipBtn',text:peso(vipPrice(it)),onclick:function(){openCheckout({kind:'item',key:'item:'+it.kind+':'+it.id,title:it.name+' ('+it.kind+')',amount:vipPrice(it)})}}));
    g.appendChild(c)});
  VBGS.filter(function(b){return(b[4]==='legend')===isLg}).sort(function(a,b){return bgPr(a)-bgPr(b)}).forEach(function(b){
    var own=!!bgOwn()[b[0]],c=h('div',{cls:'shVipC'+(isLg?' lg':'')}),pr=bgPr(b);
    c.appendChild(h('div',{cls:'th',style:'background-image:url(bg/'+b[0]+'_t.jpg)'}));c.appendChild(h('b',{text:b[1]}));c.appendChild(h('small',{text:(RAR[b[3]]||RAR.C).n+' '+(b[2]==='vid'?'VIDEO BACKGROUND':'BACKGROUND')}));
    c.appendChild(own?h('small',{style:'color:#7dffb0;font-weight:900',text:'YOURS'}):h('button',{cls:'chip shVipBtn',text:peso(pr),onclick:function(){openCheckout({kind:'bg',key:'bg:'+b[0],title:b[1]+' (background)',amount:pr})}}));
    g.appendChild(c)});
  return g}
  var bon=(st().vipBonus||[]).filter(function(x){return x.fresh});
  if(bon.length){var bx=h('div',{cls:'shLeg'},[h('b',{text:'\uD83C\uDF81 YOUR LEGENDARY BONUS'})]);bon.forEach(function(x){bx.appendChild(h('div',{text:x.n+'  ('+String(x.plan).toUpperCase()+' plan)'}))});
    bx.appendChild(h('button',{cls:'chip fill',style:'margin-top:.3rem',text:'OK',onclick:function(){(st().vipBonus||[]).forEach(function(x){delete x.fresh});TCA.persist();refresh()}}));list.appendChild(bx)}
  list.appendChild(h('div',{cls:'pfSec'},[h('span',{text:'\uD83C\uDF1F LEGENDARY COLLECTION (yours for good)'}),h('span',{cls:'sp'})]));
  list.appendChild(h('div',{cls:'shLeg'},[h('b',{text:'30 LEGENDARY VIP ITEMS'}),h('div',{text:'5 new legendary items in every section: banners, avatar borders, titles, clock designs, clock animations (robot and anime) and backgrounds. Every plan above also gives you 1 random item of this collection each time you subscribe or renew. Or buy the one you want, for '+peso(VLP)+' each.'})]));
  list.appendChild(singles(true));
  list.appendChild(h('div',{cls:'pfSec'},[h('span',{text:'SINGLE ITEMS (yours for good)'}),h('span',{cls:'sp'})]));
  list.appendChild(singles(false));
  /* my orders */
  list.appendChild(h('div',{cls:'pfSec'},[h('span',{text:'MY ORDERS'}),h('span',{cls:'sp'}),h('button',{cls:'chip',text:'REFRESH',onclick:function(){vipOrders=null;loadOrders().then(refresh)}})]));
  var oh=h('div',{});list.appendChild(oh);
  if(vipOrders===null&&!vipOrdersBusy){loadOrders().then(refresh)}
  if(!vipOrders||!vipOrders.length)oh.appendChild(h('div',{cls:'setNote',text:vipOrdersBusy||vipOrders===null?'Looking for your orders...':'No orders yet.'}));
  else vipOrders.slice(0,20).forEach(function(o){var col=o.status==='approved'?'#7dffb0':o.status==='rejected'?'#ff9bb0':'#ffe08a';
    oh.appendChild(h('div',{cls:'shOrd'},[h('span',{cls:'st',style:'color:'+col,text:String(o.status||'').toUpperCase()}),h('b',{text:o.title}),h('div',{text:peso(o.amount)+' \u00B7 code '+o.code+' \u00B7 '+new Date(o.ts||0).toLocaleDateString()}),o.note?h('div',{style:'color:#cdd9ff;margin-top:.2rem',text:'Developer: '+o.note}):document.createTextNode('')]))})}

function renderMine(list,X){
  var S=st(),b=syncBought(),own=bgOwn(),RO={C:0,R:1,E:2,L:3,M:4};
  list.appendChild(h('div',{cls:'segs',style:'margin:.3rem 0'},[
    h('button',{cls:'chip'+(mineAll?'':' on'),text:'BOUGHT WITH COINS',onclick:function(){mineAll=false;TCA.renderSide()}}),
    h('button',{cls:'chip'+(mineAll?' on':''),text:'EVERYTHING I OWN',onclick:function(){mineAll=true;TCA.renderSide()}})]));
  list.appendChild(h('div',{cls:'setNote',text:mineAll?'Everything you unlocked: bought with coins, from quests and gifts. Tap an item to equip it.':'Everything you bought with coins, by section. Tap an item to equip or use it. Items you earned from quests are under EVERYTHING I OWN.'}));
  var total=0;
  function mineItems(kind){return ITEMS.filter(function(it){if(it.kind!==kind||it.id==='custom')return false;if(it.q.t==='plan')return mineAll?isUnlocked(it):!!vipOwn()[it.kind+':'+it.id];return mineAll?isUnlocked(it):!!b['item:'+it.kind+':'+it.id]}).sort(function(a,c){return(RO[a.rar]||0)-(RO[c.rar]||0)})}
  /* BANNERS */
  var cust=item('custom','banner'),hasCust=cust&&(mineAll?isUnlocked(cust):!!b['item:banner:custom']),bn=mineItems('banner');
  if(bn.length||hasCust){total++;mineSec(list,'BANNERS',bn.length+(hasCust?1:0));if(hasCust)bannerPick(list);if(bn.length){var g1=el('shGrid');bn.forEach(function(it){g1.appendChild(card(it,X))});list.appendChild(g1)}}
  /* BACKGROUNDS */
  var nb=BGS.concat(VBGS).filter(function(x){return typeof x[4]==='string'&&mineAll?vipBgHas(x):!!own[x[0]]}).length,hasPick=!!(b.bgpick||S.bgPick),hasPf=!!(b.pfpick||S.pfPick);
  if(nb||hasPick||hasPf){total++;mineSec(list,'BACKGROUNDS',nb+(hasPick?1:0)+(hasPf?1:0));
    if(hasPick)bgPickBox(list);if(hasPf)pfBox(list);if(nb)list.appendChild(bgGrid(true,mineAll))}
  /* the other sections */
  [['border','BORDERS'],['effect','EFFECTS'],['plate','NAME BORDERS'],['title','TITLES'],['extra','EXTRA'],['clock','CLOCK DESIGNS'],['clockfx','CLOCK ANIMATIONS'],['legend','LEGENDS']].forEach(function(t){
    var its=(t[0]==='legend'&&!mineAll)?[]:mineItems(t[0]);
    if(its.length){total++;mineSec(list,t[1],its.length);var g=el('shGrid');its.forEach(function(it){g.appendChild(card(it,X))});list.appendChild(g)}});
  if(!total)list.appendChild(h('div',{cls:'setNote',text:mineAll?'You do not own anything yet. Earn coins on every solve and buy items in the other tabs, or complete quests.':'Nothing bought yet. Earn coins on every solve (up to 300), then buy banners, backgrounds, borders and more in the other tabs. What you buy shows up here.'}))}
var BGS=[
 ['synth','NEON SUNSET','img','C',2400],['aurora','AURORA PEAKS','img','R',3600],['city','CUBE CITY NIGHT','img','R',5200],['nebula','DEEP NEBULA','img','E',8000],
 ['sakura','CHERRY BLOSSOM DUSK','img','E',11000],['dunes','GOLDEN DUNES','img','E',15000],['crystal','CRYSTAL CAVE','img','L',21000],['lava','LAVA CORE','img','L',28000],
 ['galaxy','MYTHIC GALAXY','img','M',38000],['prism','LEGEND PRISM','img','M',48000],
 ['vrain','NEON RAIN','vid','E',9000],['vwarp','WARP SPEED','vid','E',14000],['vplasma','PLASMA WAVE','vid','L',19000],['vcubes','CUBE RAIN','vid','L',26000],
 ['vembers','FIRE EMBERS','vid','L',34000],['vaurora','MYTHIC AURORA','vid','M',46000]];
var BGPICK=60000;
function bgOwn(){var S=st();if(!S.bgOwn||typeof S.bgOwn!=='object')S.bgOwn={};return S.bgOwn}
function bgFile(b){return 'bg/'+b[0]+(b[2]==='vid'?'.mp4':'.jpg')}
function bgBuy(b){var pr=b[4],have=coinsGet();
  if(have<pr){TCA.toast('You need '+fmtC(pr-have)+' more coins ('+fmtC(have)+' now)');return}
  TCA.confirmSheet('Buy the background '+b[1]+' for '+fmtC(pr)+' coins?',function(){
    if(!coinsSpend(pr))return;bgOwn()[b[0]]=Date.now();boughtMap()['bg:'+b[0]]=Date.now();TCA.persist();TCA.beep(784,90);setTimeout(function(){TCA.beep(1046,90)},110);try{TCA.bgBurst()}catch(e){}
    if(TCA.xbg)TCA.xbg.set({m:'asset',a:bgFile(b),dim:.2});TCA.toast('Bought and set: '+b[1]);refresh()})}
function bgPickBox(list){
  var S=st(),X=TCA.xbg;
  var box=h('div',{cls:'shCoin'});
  box.appendChild(h('b',{text:'\uD83C\uDFA5 MY OWN BACKGROUND (gallery)'}));
  box.appendChild(h('small',{text:'Use your own picture or video from the gallery as the app background. Pictures and videos stay on this phone.'}));
  if(!S.bgPick)box.appendChild(h('button',{cls:'chip shBuy',text:'\uD83E\uDE99 BUY FOR '+fmtC(BGPICK),onclick:function(){
    var pr=BGPICK,have=coinsGet();if(have<pr){TCA.toast('You need '+fmtC(pr-have)+' more coins ('+fmtC(have)+' now)');return}
    TCA.confirmSheet('Buy MY OWN BACKGROUND for '+fmtC(pr)+' coins?',function(){if(!coinsSpend(pr))return;S.bgPick=Date.now();boughtMap().bgpick=Date.now();TCA.persist();TCA.beep(1046,120);try{TCA.bgBurst()}catch(e){}refresh()})}}));
  else boughtNote(box);
  list.appendChild(box);
}
function bgKey(b){return typeof b[4]==='number'?b[4]:100000+(PRANK[b[4]]||(b[4]==='legend'?4:0))*1000}
function bgGrid(onlyOwned,allOwned){
  var S=st(),X=TCA.xbg,cur=X?X.state():{},own=bgOwn();
  var g=h('div',{cls:'shBgG'}),RO={C:0,R:1,E:2,L:3,M:4};
  BGS.concat(VBGS).filter(function(b){return !onlyOwned||(typeof b[4]==='string'&&allOwned?vipBgHas(b):!!own[b[0]])}).slice().sort(function(a,b){return bgKey(a)-bgKey(b)}).forEach(function(b){
    var isV=typeof b[4]==='string',f=bgFile(b),has=isV?vipBgHas(b):!!own[b[0]],on=cur&&cur.m==='asset'&&cur.a===f,rr2=RAR[b[3]]||RAR.C,c=h('div',{cls:'shBgC'+(on?' on':'')});
    var im=h('div',{cls:'im',style:'background-image:url(bg/'+b[0]+'_t.jpg)'},[h('i',{text:b[2]==='vid'?'VIDEO':'PICTURE'})]);c.appendChild(im);
    var tx=h('div',{cls:'tx'},[h('b',{text:b[1]}),h('span',{text:rr2.n,style:'color:rgb('+rr2.r+')'})]);
    if(has)tx.appendChild(h('button',{cls:'chip'+(on?' on':' fill'),text:on?'IN USE':'USE',onclick:function(){if(!X)return;if(on)X.set({m:'off'});else X.set({m:'asset',a:f,dim:.2});TCA.renderSide()}}));
    else if(isV)tx.appendChild(h('button',{cls:'chip shVipBtn',text:'\uD83D\uDC51 VIP STORE',onclick:function(){tab='vip';scroll=0;refresh()}}));
    else tx.appendChild(h('button',{cls:'chip shBuy',text:'\uD83E\uDE99 '+fmtC(b[4]),onclick:function(){bgBuy(b)}}));
    c.appendChild(tx);g.appendChild(c)});
  return g}
function renderBg(list){
  var S=st(),X=TCA.xbg,cur=X?X.state():{};
  bgPickBox(list);
  pfBox(list);
  list.appendChild(h('div',{cls:'setNote',text:'BACKGROUNDS FOR COINS. Pictures and videos play behind the whole app. The free anime scenes are still in SETTINGS > BACKGROUND.'}));
  if(cur&&cur.m==='asset')list.appendChild(h('div',{cls:'segs',style:'margin:.3rem 0'},[h('button',{cls:'chip red',text:'TURN THE SHOP BACKGROUND OFF',onclick:function(){X.set({m:'off'});TCA.renderSide()}})]));
  list.appendChild(bgGrid(false))}

/* ====================================================================== earn coins after each solve: faster than your usual = more (max 300) */
function coinPop(n){var d=document.createElement('div');d.className='cnPop';d.textContent='+'+fmtC(n)+' \uD83E\uDE99';document.body.appendChild(d);setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d)},2000)}
function earnCoins(sv){
  if(!sv||sv.p===2)return;
  var t=(Number(sv.t)||0)+(sv.p===1?2000:0);if(!(t>=600))return;
  var D=TCA.DB,ses=null,i;for(i=0;i<D.sessions.length;i++)if(D.sessions[i].id===D.cur)ses=D.sessions[i];
  var list=(ses&&ses.solves)||[],prev=[];
  for(i=list.length-1;i>=0&&prev.length<12;i--){var x=list[i];if(!x||x.id===sv.id||x.p===2)continue;prev.push((Number(x.t)||0)+(x.p===1?2000:0))}
  var q=.5;
  if(prev.length>=3){var sorted=prev.slice().sort(function(a,b){return a-b}),ref=sorted[Math.floor(sorted.length/2)],ratio=t/Math.max(1,ref);
    q=Math.max(.04,Math.min(1,1.35-.7*ratio));if(t<sorted[0])q=Math.min(1,q+.15)}
  var n=8+Math.pow(q,1.3)*292;n*=(.85+Math.random()*.25);
  n=Math.max(5,Math.min(300,Math.round(n)));
  if(sv.p===1)n=Math.max(2,Math.min(20,Math.round(n*.08)));   /* a +2 solve gives only a small coin amount (2 to 20) */
  coinsAdd(n);coinPop(n);
  if(TCA.view&&TCA.view()==='shop')TCA.renderSide()}
TCA.on('solve',function(sv){try{earnCoins(sv)}catch(e){}});

/* a VIP background that is in use when its plan ends is switched off; the supporter achievements are added to the list */
function vipCheckBg(){try{var X=TCA.xbg,c=X&&X.state();if(!c||c.m!=='asset')return;var b=VBGS.filter(function(v){return bgFile(v)===c.a})[0];if(b&&!vipBgHas(b))X.set({m:'off'})}catch(e){}}
setTimeout(vipCheckBg,2500);setInterval(vipCheckBg,600000);
try{var AC=TCA.ACH;if(AC&&!AC.some(function(a){return a[0]==='vip_beg'})){
  AC.push(['vip_beg','\uD83C\uDF31','Beginner Supporter','Subscribe to the BEGINNER FRIENDLY plan. Only from the developer.',1,function(){return[0,1]}]);
  AC.push(['vip_adv','\uD83D\uDC8E','Advanced Supporter','Subscribe to the ADVANCED plan. Only from the developer.',2,function(){return[0,1]}]);
  AC.push(['vip_pro','\uD83D\uDC51','Pro Supporter','Subscribe to the PRO plan. Only from the developer.',3,function(){return[0,1]}]);
  AC.push(['vip_item','\uD83C\uDF81','VIP Collector','Buy any VIP item from the developer.',2,function(){return[0,1]}])}}catch(e){}

/* ====================================================================== v2.22.1: SHORTER SHOP
   Long lists show 8 at a time with a SHOW MORE button, there is a SEARCH box, the VIP plan cards fold their long item lists,
   VIP has jump buttons, and a round TOP button brings you back up. */
var shopQ='',shownN={},foldOpen={};
(function(){var c='.shSearch{margin:.2rem .5rem .4rem;display:flex;gap:.4rem}.shSearch input{flex:1;min-width:0;background:rgba(6,15,40,.8);border:1px solid var(--ln);border-radius:.7rem;color:var(--tx);padding:.45rem .7rem;font:inherit;font-size:.8rem}'
+'.shMore{display:block;margin:.1rem auto .9rem;min-width:60%}.shNone{padding:.8rem;text-align:center;color:#9db8ff;font-size:.8rem}'
+'.shBkTop{position:sticky;bottom:.6rem;height:0;overflow:visible;pointer-events:none;z-index:6}.shBkTop button{position:absolute;right:.7rem;bottom:0;pointer-events:auto;width:2.6rem;height:2.6rem;border-radius:50%;border:1px solid #f5c542;background:rgba(8,14,40,.92);color:#ffe08a;font-size:1.1rem;font-weight:900;opacity:0;transform:scale(.7);transition:opacity .2s,transform .2s}.shBkTop.on button{opacity:1;transform:none}'
+'.shJump{display:flex;gap:.3rem;flex-wrap:wrap;margin:.2rem .5rem .4rem}.shFold{margin:.3rem 0}.shFold>button{width:100%}';
var e=document.createElement('style');e.textContent=c;document.head.appendChild(e)})();
function shorten(list){
  var PG=8,groups=[],q=shopQ.trim().toLowerCase(),gi=0;
  /* quest rows are loose in the list: put them in a box so they page like the grids */
  if(tab==='quest'){var rows=[].slice.call(list.querySelectorAll(':scope>.shRow'));if(rows.length){var qb=el('shQBox');list.insertBefore(qb,rows[0]);rows.forEach(function(r){qb.appendChild(r)})}}
  var nodes=list.querySelectorAll('.shGrid,.shVipGrid,.shBgG,.shQBox');
  for(var i=0;i<nodes.length;i++)groups.push(nodes[i]);
  /* search box (every section that has a list) */
  var tabs=list.querySelector('.shTabs');
  if(tabs&&groups.length&&tab!=='mine'){
    var sb=el('shSearch'),inp=document.createElement('input');inp.type='search';inp.placeholder='Search '+tab.toUpperCase()+'...';inp.value=shopQ;inp.setAttribute('autocomplete','off');
    sb.appendChild(inp);tabs.parentNode.insertBefore(sb,tabs.nextSibling);
    var t0=0;inp.addEventListener('input',function(){clearTimeout(t0);t0=setTimeout(function(){shopQ=inp.value;apply()},120)})}
  var infos=groups.map(function(g,idx){var key=tab+':'+idx,kids=[].slice.call(g.children),more=document.createElement('button');more.className='chip fill shMore';
    var none=el('shNone');none.style.display='none';none.textContent='Nothing found';g.parentNode.insertBefore(none,g.nextSibling);
    g.parentNode.insertBefore(more,none);
    more.onclick=function(){shownN[key]=(shownN[key]||PG)+PG;apply()};
    return{g:g,key:key,kids:kids,more:more,none:none}});
  function apply(){
    var qq=shopQ.trim().toLowerCase();
    infos.forEach(function(o){
      var n=qq?1e9:(shownN[o.key]||PG),hit=0,shown=0;
      o.kids.forEach(function(k){var ok=!qq||(k.textContent||'').toLowerCase().indexOf(qq)>=0;if(ok)hit++;var vis=ok&&shown<n;if(vis)shown++;k.style.display=vis?'':'none'});
      var left=hit-shown;o.more.style.display=left>0?'':'none';o.more.textContent='SHOW '+Math.min(PG,left)+' MORE  ('+left+' left)';
      o.none.style.display=qq&&!hit?'':'none'})}
  apply();
  /* VIP: fold the long name lists in each plan, jump buttons */
  if(tab==='vip'){
    [].slice.call(list.querySelectorAll('.shPlan')).forEach(function(card,i){var nm=card.querySelector('.nm');if(!nm)return;var k='f'+i,w=el('shFold'),b=h('button',{cls:'chip',text:foldOpen[k]?'HIDE THE ITEM NAMES':'SEE ALL ITEM NAMES'});
      nm.style.display=foldOpen[k]?'':'none';b.onclick=function(){foldOpen[k]=!foldOpen[k];nm.style.display=foldOpen[k]?'':'none';b.textContent=foldOpen[k]?'HIDE THE ITEM NAMES':'SEE ALL ITEM NAMES'};
      w.appendChild(b);card.insertBefore(w,nm)});
    var hd=list.querySelector('.shVipHd'),secs=[].slice.call(list.querySelectorAll('.pfSec')),jr=el('shJump');
    var targets=[['PLANS',list.querySelector('.shPlan')],['APP MODES',secs[0]],['SINGLE ITEMS',secs[1]],['MY ORDERS',secs[2]]];
    targets.forEach(function(t){if(!t[1])return;jr.appendChild(h('button',{cls:'chip',text:t[0],onclick:function(){list.scrollTop=t[1].offsetTop-list.offsetTop-6}}))});
    if(hd)hd.parentNode.insertBefore(jr,hd.nextSibling)}
  /* back to top */
  var tp=el('shBkTop'),tb=document.createElement('button');tb.textContent='\u2191';tb.setAttribute('aria-label','Back to top');tp.appendChild(tb);list.appendChild(tp);
  tb.onclick=function(){list.scrollTo?list.scrollTo({top:0,behavior:'smooth'}):(list.scrollTop=0)};
  var tick=0;list.addEventListener('scroll',function(){if(tick)return;tick=requestAnimationFrame(function(){tick=0;tp.classList.toggle('on',list.scrollTop>400)})},{passive:true});
  tp.classList.toggle('on',(Number(scroll)||0)>400)}

/* ====================================================================== testing API */
function stats(){var S=st(),by={},full={},leg=0,myth=0,eqk=0;ITEMS.forEach(function(it){by[it.kind]=(by[it.kind]||0);if(isUnlocked(it)){by[it.kind]++;if(it.kind==='legend'){leg++;if(it.rar==='M')myth++}}});
  ['border','effect','plate','banner','title','extra','legend'].forEach(function(k){var t=ITEMS.filter(function(it){return it.kind===k});full[k]=t.length>0&&t.every(isUnlocked);if(equippedId(k))eqk++});
  return{items:unlockedCount()-(S.unlocked['border:bronze']?1:0),legends:leg,mythic:myth,kinds:by,full:full,eqKinds:eqk,total:ITEMS.length}}
function cheatMark(it){var S=st();if(!S.cheatItems)S.cheatItems={};S.cheatItems[it.kind+':'+it.id]=1}
/* v2.22.1: UNLOCK ALL now also gives the VIP items (they are checked through vipOwn, not unlocked) and the VIP backgrounds. Undo takes them back again. */
function grantAny(it,cheat){
  if(it.q&&it.q.t==='plan'){if(!vipOwn()[it.kind+':'+it.id]){vipOwn()[it.kind+':'+it.id]=Date.now();if(cheat)cheatMark(it)}}
  else if(!isUnlocked(it)){markUnlocked(it);if(cheat)cheatMark(it)}
  st().notified[it.id]=1}
function grantVbgs(cheat){var S=st();VBGS.forEach(function(b){if(!bgOwn()[b[0]]){bgOwn()[b[0]]=Date.now();if(cheat){if(!S.cheatItems)S.cheatItems={};S.cheatItems['vbg:'+b[0]]=1}}})}
window.TCA_SHOP={vbgs:VBGS,clockApply:clockApply,vipGrantPlan:vipGrantPlan,vipOwnBg:vipOwnBg,vipRank:planRank,preview:function(it,s){return preview(it,s)},stats:stats,find:function(id,kind){return kind?item(id,kind):find(id)},
  unlockItem:function(kind,id,gift){var it=item(id,kind);if(!it)return false;if(it.q&&it.q.t==='plan'){vipOwn()[kind+':'+id]=Date.now()}else if(!isUnlocked(it))markUnlocked(it);st().notified[it.id]=1;TCA.persist();return true},
  unlockKind:function(kind,gift,cheat){ITEMS.forEach(function(it){if(it.kind===kind)grantAny(it,cheat)});TCA.persist();return true},
  unlockAll:function(cheat){ITEMS.forEach(function(it){grantAny(it,cheat)});grantVbgs(cheat);var S0=st();if(!S0.bgPick)S0.bgPick=Date.now();if(!S0.pfPick)S0.pfPick=Date.now();TCA.persist();return true},
  lockCheat:function(){var S=st(),c=S.cheatItems||{};Object.keys(c).forEach(function(k){if(k.indexOf('vbg:')===0){delete bgOwn()[k.slice(4)]}else{delete S.unlocked[k];delete vipOwn()[k]}});S.cheatItems={};TCA.persist()},
  celebrateRandom:function(){var it=ITEMS[Math.floor(Math.random()*ITEMS.length)];celebrate(it)},
  items:ITEMS,borders:BD,calc:calc,questProgress:function(it){if(typeof it==='string')it=find(it);return prog(it.q,calc())},
  unlock:function(id){var it=find(id);if(!it)return false;markUnlocked(it);TCA.persist();return true},
  equip:function(id){var it=find(id);if(!it||!isUnlocked(it))return false;st().eq[it.kind]=it.id;TCA.persist();return true},
  state:st,makeAvatar:makeAvatar,checkNew:checkNew,ensureBase:ensureBase,isUnlocked:function(id){return isUnlocked(find(id))}};
})();
