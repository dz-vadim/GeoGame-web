"use strict";
// builds the page from DEMOS and runs the active game
const grid=document.getElementById("grid"),slots=[];let active=null;
// touch buttons are shown on touch screens (or after the first touch)
let TOUCH=matchMedia("(pointer: coarse)").matches||/[?&]touch\b/.test(location.search);
const esc=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
DEMOS.forEach((d,idx)=>{
  const el=document.createElement("article");el.className="card";el.id="g"+(idx+1);
  el.innerHTML=`<div class="head"><div class="num">${idx+1}</div><div><h2>${esc(d.title)}</h2><div class="meta"><span class="chip"><b>${esc(d.lessons)}</b></span><span class="chip">${esc(d.lvl)}</span>${d.isNew?'<span class="chip new-chip">нова</span>':""}</div></div></div>
  <div class="stage"><canvas tabindex="0" aria-label="Демо: ${esc(d.title)}"></canvas><button class="fs" type="button" title="На весь екран" aria-label="На весь екран">⛶</button></div>
  ${d.skins?'<div class="skins"><span>Вигляд:</span>'+d.skins.map((k,i)=>'<button type="button" data-i="'+i+'"'+(i?'':' class="on"')+'>'+esc(k.name)+'</button>').join("")+'</div>':""}
  <div class="ctrl">🎮 ${d.ctrl}</div><p class="desc">${esc(d.desc)}</p>
  <div class="cols"><div class="box new"><h3>Нове в Unity</h3><ul>${d.neu.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul></div>
  <div class="box old"><h3>Вже знайоме з GeoGame</h3><ul>${d.old.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul></div></div>
  <div class="packs">Графіка: <span class="art">${d.skins?d.skins[0].art:d.art}</span></div>`;
  grid.appendChild(el);
  const c=el.querySelector("canvas");c.width=W*DPR;c.height=H*DPR;
  const slot={d,el,c,g:c.getContext("2d"),game:d.make(0),skin:0,stage:el.querySelector(".stage"),ready:false};
  slot.ptrs=new Map();// pointerId -> on-screen button it holds (or null = pointer belongs to the game)
  slot.render=()=>{const g=slot.g;g.setTransform(DPR,0,0,DPR,0,0);g.imageSmoothingEnabled=!(d.skins?d.skins[slot.skin].pixel:d.pixel);g.save();
    try{slot.game.draw(g)}catch(err){console.error(d.title,err)}g.restore();g.imageSmoothingEnabled=true;
    if(TOUCH&&d.touch)drawButtons(g,slot);
    if(active!==slot){g.fillStyle="rgba(10,12,28,.45)";g.fillRect(0,0,W,H);g.fillStyle="rgba(255,122,47,.95)";g.beginPath();g.arc(W/2,H/2,34,0,7);g.fill();
      g.fillStyle="#fff";g.beginPath();g.moveTo(W/2-10,H/2-16);g.lineTo(W/2+18,H/2);g.lineTo(W/2-10,H/2+16);g.closePath();g.fill();txt(g,"Натисни, щоб грати",W/2,H/2+56,18,"#fff")}};
  const pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
  const send=(t,e)=>{if(active!==slot||!slot.game.pointer)return;const [x,y]=pos(e);slot.game.pointer(t,x,y,e.pointerId)};
  c.addEventListener("pointerdown",e=>{e.preventDefault();c.focus({preventScroll:true});
    if(e.pointerType==="touch"&&!TOUCH){TOUCH=true;slots.forEach(s=>s.render())}
    if(active!==slot){activate(slot);return}try{c.setPointerCapture(e.pointerId)}catch(_){}
    const [x,y]=pos(e),b=TOUCH?btnAt(slot,x,y):null;
    if(b){slot.ptrs.set(e.pointerId,b);holdKey(b.key);return}
    send("down",e)});
  c.addEventListener("pointermove",e=>{if(slot.ptrs.has(e.pointerId)){const old=slot.ptrs.get(e.pointerId),[x,y]=pos(e),nb=btnAt(slot,x,y);
      if(nb!==old){slot.ptrs.set(e.pointerId,nb);if(nb)holdKey(nb.key);if(old)releaseKey(slot,old.key)}return}
    send("move",e)});
  const end=(t,e)=>{if(slot.ptrs.has(e.pointerId)){const old=slot.ptrs.get(e.pointerId);slot.ptrs.delete(e.pointerId);if(old)releaseKey(slot,old.key);return}send(t,e)};
  c.addEventListener("pointerup",e=>end("up",e));
  c.addEventListener("pointercancel",e=>end("leave",e));
  c.addEventListener("contextmenu",e=>e.preventDefault());
  el.querySelector(".fs").addEventListener("click",e=>{e.stopPropagation();toggleFull(slot)});
  el.querySelectorAll(".skins button").forEach(b=>b.addEventListener("click",()=>{const i=+b.dataset.i;if(i===slot.skin)return;
    slot.skin=i;slot.game=d.make(i);try{slot.game.reset()}catch(err){console.error(d.title,err)}
    el.querySelectorAll(".skins button").forEach(x=>x.classList.toggle("on",x===b));el.querySelector(".art").innerHTML=d.skins[i].art;
    if(active!==slot)activate(slot);else slot.render()}));
  slots.push(slot);
});
// fullscreen: real Fullscreen API where it exists, plus a CSS fallback (iPhone Safari)
function toggleFull(slot){const st=slot.stage,on=!st.classList.contains("full");
  for(const s of slots)if(s!==slot)s.stage.classList.remove("full");
  st.classList.toggle("full",on);document.body.classList.toggle("has-full",on);
  for(const s of slots)s.el.querySelector(".fs").textContent=s.stage.classList.contains("full")?"✕":"⛶";
  if(on){if(active!==slot)activate(slot);try{const r=st.requestFullscreen||st.webkitRequestFullscreen;if(r)Promise.resolve(r.call(st)).then(()=>{try{screen.orientation.lock("landscape").catch(()=>{})}catch(_){}}).catch(()=>{})}catch(_){}}
  else{try{if(document.fullscreenElement)document.exitFullscreen();else if(document.webkitFullscreenElement)document.webkitExitFullscreen()}catch(_){}}
  slot.render()}
document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement)for(const s of slots)if(s.stage.classList.contains("full")){s.stage.classList.remove("full");document.body.classList.remove("has-full");s.el.querySelector(".fs").textContent="⛶";s.render()}});
// ---- on-screen buttons: each game may list d.touch=[{key,x,y,r,icon}]; a held button acts like the keyboard key ----
function btnAt(slot,x,y){const bs=slot.d.touch;if(!bs)return null;let best=null,bd=1e9;for(const b of bs){const d=Math.hypot(x-b.x,y-b.y);if(d<b.r+8&&d<bd){bd=d;best=b}}return best}
function holdKey(k){inp.keys.add(k);inp.pressed.add(k)}
function releaseKey(slot,k){for(const b of slot.ptrs.values())if(b&&b.key===k)return;inp.keys.delete(k)}
function drawButtons(g,slot){for(const b of slot.d.touch){const on=active===slot&&inp.keys.has(b.key);
  g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fillStyle=on?"rgba(255,224,102,.55)":"rgba(255,255,255,.22)";g.fill();
  g.lineWidth=2;g.strokeStyle="rgba(255,255,255,.7)";g.stroke();txt(g,b.icon,b.x,b.y+1,Math.round(b.r*.8),"#fff")}}
function activate(slot){const prev=active;active=slot;inp.keys.clear();inp.pressed.clear();if(prev)prev.ptrs.clear();if(slot)slot.ptrs.clear();
  if(prev){prev.stage.classList.remove("on");prev.render()}
  if(slot){slot.stage.classList.add("on");slot.render()}}
const GAMEKEYS=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"]);
addEventListener("keydown",e=>{if(!active)return;if(e.code==="Escape"){if(active.stage.classList.contains("full"))toggleFull(active);activate(null);return}
  if(GAMEKEYS.has(e.code))e.preventDefault();if(!e.repeat)inp.pressed.add(e.code);inp.keys.add(e.code)});
addEventListener("keyup",e=>inp.keys.delete(e.code));
addEventListener("blur",()=>inp.keys.clear());
const io=new IntersectionObserver(es=>{for(const en of es)if(!en.isIntersecting&&active&&active.stage===en.target)activate(null)},{threshold:.15});
slots.forEach(s=>io.observe(s.stage));

let last=performance.now();
function frameLoop(now){const dt=Math.min(.033,(now-last)/1000);last=now;
  if(active){try{active.game.update(dt)}catch(err){console.error(active.d.title,err)}inp.pressed.clear();active.render()}
  requestAnimationFrame(frameLoop)}

const ALL=new Set(["img/np/hud_heart.png","img/np/hud_heart_empty.png"]);DEMOS.forEach(d=>(d.assets||[]).forEach(a=>ALL.add(a)));
Promise.all([...ALL].map(p=>new Promise(r=>{const i=new Image();i.onload=r;i.onerror=()=>{console.warn("missing",p);r()};i.src=p;IMG[p]=i})))
  .then(()=>document.fonts&&document.fonts.load("800 20px Rubik").catch(()=>{}))
  .then(()=>{for(const s of slots){try{s.game.reset()}catch(err){console.error(s.d.title,err)}s.render()}requestAnimationFrame(frameLoop)});
