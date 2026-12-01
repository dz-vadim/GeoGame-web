"use strict";
// builds the page from DEMOS and runs the active game
const grid=document.getElementById("grid"),slots=[];let active=null;
const esc=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
DEMOS.forEach((d,idx)=>{
  const el=document.createElement("article");el.className="card";el.id="g"+(idx+1);
  el.innerHTML=`<div class="head"><div class="num">${idx+1}</div><div><h2>${esc(d.title)}</h2><div class="meta"><span class="chip"><b>${esc(d.lessons)}</b></span><span class="chip">${esc(d.lvl)}</span>${d.isNew?'<span class="chip new-chip">нова</span>':""}</div></div></div>
  <div class="stage"><canvas tabindex="0" aria-label="Демо: ${esc(d.title)}"></canvas></div>
  <div class="ctrl">🎮 ${d.ctrl}</div><p class="desc">${esc(d.desc)}</p>
  <div class="cols"><div class="box new"><h3>Нове в Unity</h3><ul>${d.neu.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul></div>
  <div class="box old"><h3>Вже знайоме з GeoGame</h3><ul>${d.old.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul></div></div>
  <div class="packs">Графіка: ${d.art}</div>`;
  grid.appendChild(el);
  const c=el.querySelector("canvas");c.width=W*DPR;c.height=H*DPR;
  const slot={d,el,c,g:c.getContext("2d"),game:d.make(),stage:el.querySelector(".stage"),ready:false};
  slot.render=()=>{const g=slot.g;g.setTransform(DPR,0,0,DPR,0,0);g.imageSmoothingEnabled=!d.pixel;g.save();
    try{slot.game.draw(g)}catch(err){console.error(d.title,err)}g.restore();g.imageSmoothingEnabled=true;
    if(active!==slot){g.fillStyle="rgba(10,12,28,.45)";g.fillRect(0,0,W,H);g.fillStyle="rgba(255,122,47,.95)";g.beginPath();g.arc(W/2,H/2,34,0,7);g.fill();
      g.fillStyle="#fff";g.beginPath();g.moveTo(W/2-10,H/2-16);g.lineTo(W/2+18,H/2);g.lineTo(W/2-10,H/2+16);g.closePath();g.fill();txt(g,"Натисни, щоб грати",W/2,H/2+56,18,"#fff")}};
  const pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
  const send=(t,e)=>{if(active!==slot||!slot.game.pointer)return;const [x,y]=pos(e);slot.game.pointer(t,x,y)};
  c.addEventListener("pointerdown",e=>{e.preventDefault();c.focus({preventScroll:true});
    if(active!==slot){activate(slot);return}try{c.setPointerCapture(e.pointerId)}catch(_){}send("down",e)});
  c.addEventListener("pointermove",e=>send("move",e));
  c.addEventListener("pointerup",e=>send("up",e));
  c.addEventListener("pointercancel",e=>send("leave",e));
  slots.push(slot);
});
function activate(slot){const prev=active;active=slot;inp.keys.clear();inp.pressed.clear();
  if(prev){prev.stage.classList.remove("on");prev.render()}
  if(slot){slot.stage.classList.add("on");slot.render()}}
const GAMEKEYS=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"]);
addEventListener("keydown",e=>{if(!active)return;if(e.code==="Escape"){activate(null);return}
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
