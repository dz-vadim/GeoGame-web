"use strict";
// ---------- shared helpers for all demo games ----------
const W=480,H=300,DPR=Math.min(2,window.devicePixelRatio||1);
const IMG={};
const DEMOS=[];
function game(def){DEMOS.push(def)}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const rndi=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const dist=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const store={get(k){try{return +localStorage.getItem("gi_"+k)||0}catch(e){return 0}},set(k,v){try{localStorage.setItem("gi_"+k,v)}catch(e){}}};
const inp={keys:new Set(),pressed:new Set(),down(...c){return c.some(k=>this.keys.has(k))},hit(...c){return c.some(k=>this.pressed.has(k))}};
const ok=p=>{const i=IMG[p];return i&&i.naturalWidth>0};

// whole image
function spr(g,p,x,y,w,h,flip){if(!ok(p))return;const i=IMG[p];
  if(flip){g.save();g.translate(x+w,y);g.scale(-1,1);g.drawImage(i,0,0,w,h);g.restore()}else g.drawImage(i,x,y,w,h)}
// part of an image (tilesets)
function crop(g,p,sx,sy,sw,sh,x,y,w,h,flip){if(!ok(p))return;const i=IMG[p];
  if(flip){g.save();g.translate(x+w,y);g.scale(-1,1);g.drawImage(i,sx,sy,sw,sh,0,0,w,h);g.restore()}else g.drawImage(i,sx,sy,sw,sh,x,y,w,h)}
// frame n of a horizontal strip with frames fw x fh (wraps around)
function frame(g,p,fw,fh,n,x,y,w,h,flip){if(!ok(p))return;const cnt=Math.max(1,Math.floor(IMG[p].naturalWidth/fw));crop(g,p,(Math.floor(n)%cnt)*fw,0,fw,fh,x,y,w,h,flip)}
// draw centred and rotated
function rot(g,p,x,y,w,h,a){if(!ok(p))return;g.save();g.translate(x,y);g.rotate(a);g.drawImage(IMG[p],-w/2,-h/2,w,h);g.restore()}
// tile an image over a rect
function tileFill(g,p,x0,y0,w,h,ts,ox=0,oy=0){if(!ok(p))return;const sx=-(((ox%ts)+ts)%ts),sy=-(((oy%ts)+ts)%ts);
  g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();for(let y=y0+sy;y<y0+h;y+=ts)for(let x=x0+sx;x<x0+w;x+=ts)g.drawImage(IMG[p],x,y,ts,ts);g.restore()}
function txt(g,s,x,y,size=20,color="#fff",align="center"){g.font="800 "+size+"px Rubik, system-ui, sans-serif";g.textAlign=align;g.textBaseline="middle";
  g.lineJoin="round";g.lineWidth=Math.max(3,size/5);g.strokeStyle="rgba(20,24,40,.85)";g.strokeText(s,x,y);g.fillStyle=color;g.fillText(s,x,y)}
function burst(arr,x,y,color,n=12,sp=160){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=rnd(sp*.3,sp);
  arr.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,t:rnd(.4,.8),c:Array.isArray(color)?color[i%color.length]:color,r:rnd(2,4)})}}
function stepParts(arr,dt,grav=420){for(const p of arr){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=grav*dt;p.t-=dt}return arr.filter(p=>p.t>0)}
function drawParts(g,arr,ox=0,oy=0){for(const p of arr){g.globalAlpha=Math.min(1,p.t*2);g.fillStyle=p.c;g.beginPath();g.arc(p.x-ox,p.y-oy,p.r,0,7);g.fill()}g.globalAlpha=1}
function pops(g,arr,ox=0,oy=0){for(const p of arr){g.globalAlpha=Math.min(1,p.t*2);txt(g,p.s,p.x-ox,p.y-oy,p.size||17,p.c||"#ffe066");g.globalAlpha=1}}
function stepPops(arr,dt){for(const p of arr){p.y-=36*dt;p.t-=dt}return arr.filter(p=>p.t>0)}
function pop(arr,x,y,s,c,t=.8){arr.push({x,y,s,c,t})}
function hearts(g,n,max,x,y,s=24){for(let i=0;i<max;i++)spr(g,i<n?"img/np/hud_heart.png":"img/np/hud_heart_empty.png",x+i*(s+2),y,s,s)}
function panel(g,title,sub,color="#ffe066"){g.fillStyle="rgba(12,15,32,.62)";g.fillRect(0,0,W,H);txt(g,title,W/2,H/2-18,34,color);txt(g,sub,W/2,H/2+22,15,"#fff")}
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function bubble(g,text,cx,y){g.font="700 13px Rubik, sans-serif";const w=g.measureText(text).width+18,bx=clamp(cx-w/2,4,W-w-4);
  rrect(g,bx,y-26,w,26,9);g.fillStyle="#fff";g.fill();g.beginPath();g.moveTo(cx-6,y);g.lineTo(cx+6,y);g.lineTo(cx,y+8);g.fill();
  g.fillStyle="#2a2f43";g.textAlign="left";g.textBaseline="middle";g.fillText(text,bx+9,y-13)}
