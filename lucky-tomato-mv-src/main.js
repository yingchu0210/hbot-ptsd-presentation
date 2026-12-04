const grain=document.createElement('canvas');grain.width=W;grain.height=H;
(function(){const g=grain.getContext('2d');let s=9;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
 for(let i=0;i<14000;i++){g.fillStyle=`rgba(110,80,40,${r()*.10})`;g.fillRect(r()*W,r()*H,1+r()*2,1+r()*2)}
 for(let i=0;i<500;i++){g.strokeStyle=`rgba(130,100,60,${r()*.07})`;g.lineWidth=1;g.beginPath();const x=r()*W,y=r()*H,a=r()*6.28,l=8+r()*28;g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
 const v=g.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,H*1.0);v.addColorStop(0,'rgba(120,70,20,0)');v.addColorStop(1,'rgba(120,70,20,.20)');g.fillStyle=v;g.fillRect(0,0,W,H)})();
function lyricsOverlay(t){let cur=null;for(const l of TIMING.lyrics){if(t>=l.s-.18&&t<=l.e+.3){cur=l;break}}if(!cur)return;
 const a=Math.min(prog(t,cur.s-.18,cur.s+.05),prog(t,cur.e+.3,cur.e+.08));const p=cl((t-cur.s)/(cur.e-cur.s-.15));
 ctx.save();ctx.globalAlpha=ease(a)*.9;const sg=ctx.createLinearGradient(0,820,0,H);sg.addColorStop(0,'rgba(255,246,224,0)');sg.addColorStop(.55,'rgba(255,246,224,.62)');sg.addColorStop(1,'rgba(255,246,224,.9)');ctx.fillStyle=sg;ctx.fillRect(0,820,W,H-820);ctx.restore();
 ctx.save();ctx.globalAlpha=ease(a);ctx.translate(0,(1-ease(a))*16);
 const sz=Math.min(88,1400/cur.t.length),SP=3;ctx.font=`700 ${sz}px ${FONT}`;ctx.letterSpacing=SP+'px';const w=ctx.measureText(cur.t).width-SP,x0=960-w/2,pw=w+220,ph=128,px=960-pw/2,py=914;
 ctx.shadowColor='rgba(59,42,34,.30)';ctx.shadowBlur=24;ctx.shadowOffsetY=11;ctx.beginPath();rr(px,py,pw,ph,ph/2);ctx.fillStyle=C.paper;ctx.fill();ctx.shadowColor='transparent';ctx.lineWidth=5;ctx.strokeStyle=INKC;ctx.stroke();
 ctx.save();ctx.beginPath();rr(px+6,py+6,pw-12,ph/2-4,(ph/2-4)/2);ctx.clip();const hg=ctx.createLinearGradient(0,py,0,py+ph/2);hg.addColorStop(0,'rgba(255,255,255,.7)');hg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=hg;ctx.fillRect(px,py,pw,ph/2);ctx.restore();
 ctx.save();ctx.translate(px+68,py+ph/2+2);ctx.scale(.64,.64);tomatoDraw(0,0,40,C.tomato,{rot:-.3});ctx.restore();ctx.save();ctx.translate(px+pw-68,py+ph/2+2);ctx.scale(.64,.64);tomatoDraw(0,0,40,C.orange,{rot:.3});ctx.restore();
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';const ty=py+ph/2+4;ctx.font=`700 ${sz}px ${FONT}`;ctx.letterSpacing=SP+'px';
 ctx.fillStyle=INKT;ctx.fillText(cur.t,x0,ty);
 ctx.save();ctx.beginPath();ctx.rect(x0-10,py,(w+20)*p,ph);ctx.clip();ctx.fillStyle=C.tomatoTx;ctx.fillText(cur.t,x0,ty);ctx.restore();
 ctx.restore()}
function watermark(t){const L=IMG.logo;if(!L)return;const w=170,h=w*L.height/L.width,x=26,y=22;ctx.save();ctx.globalAlpha=.88;ctx.drawImage(L,x,y,w,h);ctx.restore()}
function render(t){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#fff3d6';ctx.fillRect(0,0,W,H);
 let sc=SCENES[SCENES.length-1];for(const s of SCENES){if(t>=s.a&&t<s.b){sc=s;break}}
 const u=t-sc.a,p=cl(u/(sc.b-sc.a));ctx.save();
 const iris=sc.iris!==false&&sc.a>0&&u<.4;
 if(iris){const R=easeOut(u/.4)*1250;ctx.beginPath();ctx.arc(W/2,H/2,R,0,TAU);ctx.clip()}
 const z=1+(sc.zoom??.03)*p;ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-W/2,-H/2);
 sc.f(t,u,p);ctx.restore();
 if(iris){const R=easeOut(u/.4)*1250;ctx.strokeStyle='#FFF6E0';ctx.lineWidth=16;ctx.beginPath();ctx.arc(W/2,H/2,R,0,TAU);ctx.stroke()}
 ctx.globalAlpha=.55;ctx.drawImage(grain,0,0);ctx.globalAlpha=1;
 lyricsOverlay(t);watermark(t);
 if(t<.35){ctx.fillStyle=`rgba(255,243,214,${1-t/.35})`;ctx.fillRect(0,0,W,H)}
 if(t>119.8){ctx.fillStyle=`rgba(255,243,214,${cl((t-119.8)/1.0)})`;ctx.fillRect(0,0,W,H)}}
(async()=>{BEATS=TIMING.beats;await loadSprites();await loadRig();await Promise.all([['kcal','badge_kcal.png'],['tw','taiwan_map.png'],['logo','logo_mark.png']].map(([k,f])=>new Promise(res=>{const im=new Image();im.onload=()=>{IMG[k]=im;res()};im.onerror=()=>res();im.src=f})));window.person=personRig;window.render=render;window.READY=true})();
