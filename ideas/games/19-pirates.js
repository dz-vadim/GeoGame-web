game({
  title:"Морський бій",lessons:"6–8 уроків",lvl:"середньо",isNew:true,
  ctrl:"<kbd>↑</kbd> вітрила, <kbd>←</kbd> <kbd>→</kbd> кермо, <kbd>Пробіл</kbd> — залп з обох бортів; на телефоні — кнопки на екрані",
  touch:[{key:"ArrowLeft",x:38,y:H-38,r:30,icon:"◀"},{key:"ArrowRight",x:104,y:H-38,r:30,icon:"▶"},{key:"ArrowUp",x:W-104,y:H-38,r:28,icon:"▲"},{key:"Space",x:W-40,y:H-44,r:32,icon:"💥"}],
  desc:"Кораблик пливе між островами й відбивається від піратів. Гармати стріляють убік, тож треба повернутися до ворога бортом! Збирай монети, що плавають у морі. Третя хвиля — великий червоний корабель.",
  neu:["Рух уперед за напрямом (transform.up)","Постріл убік: вектор ⟂ напряму руху","Вороги кружляють навколо гравця","Пошкодження й вогонь на кораблі","Острови-перешкоди (колайдери)"],
  old:["Снаряди й знищення","Життя, хвилі, рахунок","Частинки вибухів"],
  art:'Kenney <a href="https://kenney.nl/assets/pirate-pack">Pirate Pack</a> (CC0)',
  assets:["ship_player","ship_enemy","ship_red","cannonBall","explosion1","explosion2","explosion3","fire1","fire2","tile_01","tile_02","tile_03","tile_17","tile_18","tile_19","tile_33","tile_34","tile_35","tile_49","tile_50","tile_70","tile_72"].map(n=>"img/pirate/"+n+".png").concat(["img/np/coin_gold.png"]),
  make(){
    const P=n=>"img/pirate/"+n+".png",ISL=[{x:150,y:90,palm:true},{x:350,y:205,palm:false},{x:395,y:55,small:true}];let s;
    const fwd=a=>({x:Math.sin(a),y:-Math.cos(a)});
    function hitsIsland(x,y,r){for(const i of ISL){const R=i.small?22:44;if(Math.abs(x-i.x)<R+r&&Math.abs(y-i.y)<R+r)return i}return null}
    function spawnWave(){s.wave++;s.banner=1.6;const n=s.wave%3===0?1:1+s.wave;
      for(let k=0;k<n;k++){const big=s.wave%3===0,side=Math.random()<.5;s.en.push({x:side?-30:W+30,y:rnd(40,H-40),a:side?Math.PI/2:-Math.PI/2,v:0,hp:big?9:3,max:big?9:3,big,cd:rnd(1,2.5),dir:Math.random()<.5?1:-1})}}
    function fire(o,dmg,from){const f=fwd(o.a);for(const sgn of [-1,1]){const px=-f.y*sgn,py=f.x*sgn;for(const off of o.big?[-10,0,10]:[-6,6])
      s.balls.push({x:o.x+px*14+f.x*off,y:o.y+py*14+f.y*off,vx:px*230+o.vx*.5,vy:py*230+o.vy*.5,t:1.1,from,dmg})}
      burst(s.smoke,o.x,o.y,"rgba(255,255,255,.7)",6,60)}
    function boom(x,y,big){s.booms.push({x,y,t:0,big})}
    return{
      reset(){s={x:80,y:240,a:.6,v:0,vx:0,vy:0,hp:5,gold:0,cd:0,en:[],balls:[],booms:[],smoke:[],parts:[],pops:[],barrels:[],wave:0,banner:0,t:0,state:"play",inv:0,best:store.get("pirate")};
        for(let i=0;i<3;i++)s.barrels.push({x:rnd(40,W-40),y:rnd(40,H-40)});spawnWave()},
      pointer(type){if(type==="down"&&s.state!=="play")this.reset()},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt,0);s.smoke=stepParts(s.smoke,dt,-30);s.pops=stepPops(s.pops,dt);s.banner-=dt;
        for(const b of s.booms)b.t+=dt;s.booms=s.booms.filter(b=>b.t<.45);
        if(inp.hit("KeyR"))return this.reset();
        if(s.state!=="play"){if(inp.hit("Space"))this.reset();return}
        s.inv-=dt;s.cd-=dt;
        const steer=(inp.down("ArrowRight","KeyD")?1:0)-(inp.down("ArrowLeft","KeyA")?1:0),sail=inp.down("ArrowUp","KeyW");
        s.a+=steer*2.1*dt;s.v+=((sail?120:inp.down("ArrowDown","KeyS")?0:45)-s.v)*Math.min(1,dt*1.5);
        const f=fwd(s.a);s.vx=f.x*s.v;s.vy=f.y*s.v;const nx=clamp(s.x+s.vx*dt,16,W-16),ny=clamp(s.y+s.vy*dt,16,H-16);
        if(hitsIsland(nx,ny,12)){s.v*=-.3}else{s.x=nx;s.y=ny}
        if(inp.hit("Space","KeyF")&&s.cd<=0){s.cd=.7;fire(s,1,"p")}
        for(const e of s.en){const d=dist(e.x,e.y,s.x,s.y),want=Math.atan2(s.x-e.x,-(s.y-e.y))+(d<140?e.dir*Math.PI/2:0);
          let da=want-e.a;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;e.a+=clamp(da,-1,1)*1.3*dt;
          e.v+=((e.big?55:70)-e.v)*dt;const ef=fwd(e.a);e.vx=ef.x*e.v;e.vy=ef.y*e.v;
          const ex=e.x+e.vx*dt,ey=e.y+e.vy*dt;if(hitsIsland(ex,ey,12)){e.a+=1.5*dt*e.dir*3}else{e.x=ex;e.y=ey}
          e.cd-=dt;const side=Math.abs(((Math.atan2(s.x-e.x,-(s.y-e.y))-e.a)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);
          if(e.cd<=0&&d<190&&Math.abs(side-Math.PI/2)<.5){e.cd=e.big?1.4:2.2;fire(e,1,"e")}
          if(d<26&&s.inv<=0){s.hp--;s.inv=1;e.hp--;boom((e.x+s.x)/2,(e.y+s.y)/2);if(s.hp<=0)return this.end()}}
        for(const b of s.balls){b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;
          if(hitsIsland(b.x,b.y,0)){b.t=0;burst(s.parts,b.x,b.y,"#d9c38c",5,60)}
          if(b.from==="p")for(const e of s.en)if(b.t>0&&dist(b.x,b.y,e.x,e.y)<(e.big?22:17)){b.t=0;e.hp--;boom(b.x,b.y)}
          if(b.from==="e"&&b.t>0&&dist(b.x,b.y,s.x,s.y)<16&&s.inv<=0){b.t=0;s.hp--;s.inv=.6;boom(b.x,b.y);if(s.hp<=0)return this.end()}
          if(b.t<=0&&b.t>-1&&!hitsIsland(b.x,b.y,0)&&b.x>0&&b.x<W){burst(s.parts,b.x,b.y,"#cfefff",4,50);b.t=-2}}
        s.balls=s.balls.filter(b=>b.t>0);
        for(const e of s.en)if(e.hp<=0&&!e.dead){e.dead=true;boom(e.x,e.y,true);const g=e.big?50:15;s.gold+=g;pop(s.pops,e.x,e.y-20,"+"+g+" 🪙");if(Math.random()<.5)s.barrels.push({x:e.x,y:e.y})}
        s.en=s.en.filter(e=>!e.dead);
        for(const b of s.barrels)if(!b.got&&dist(b.x,b.y,s.x,s.y)<22){b.got=true;s.gold+=10;pop(s.pops,b.x,b.y-14,"+10");burst(s.parts,b.x,b.y,["#ffd84a","#fff"],10,120)}
        s.barrels=s.barrels.filter(b=>!b.got);
        if(!s.en.length){s.next=(s.next||0)+dt;if(s.next>1.5){s.next=0;spawnWave()}}
      },
      end(){s.state="over";if(s.gold>s.best){s.best=s.gold;store.set("pirate",s.gold)}},
      draw(g){
        g.fillStyle="#4fa3c7";g.fillRect(0,0,W,H);
        g.strokeStyle="rgba(255,255,255,.18)";g.lineWidth=2;for(let i=0;i<26;i++){const x=(i*97+s.t*12)%(W+40)-20,y=(i*53)%H;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+8,y-4,x+16,y);g.stroke()}
        for(const i of ISL){if(i.small){spr(g,P("tile_49"),i.x-22,i.y-22,44,44);continue}
          const t=[["01","02","03"],["17","18","19"],["33","34","35"]];for(let r=0;r<3;r++)for(let c=0;c<3;c++)spr(g,P("tile_"+t[r][c]),i.x-48+c*32,i.y-48+r*32,32,32);
          if(i.palm){spr(g,P("tile_70"),i.x-26,i.y-30,36,36);spr(g,P("tile_72"),i.x-2,i.y-8,30,30)}else spr(g,P("tile_50"),i.x-18,i.y-18,36,36)}
        for(const b of s.barrels){const bob=Math.sin(s.t*3+b.x)*2;g.strokeStyle="rgba(255,255,255,.45)";g.lineWidth=1.5;g.beginPath();g.ellipse(b.x,b.y+9,12,4,0,0,7);g.stroke();spr(g,"img/np/coin_gold.png",b.x-11,b.y-11+bob,22,22)}
        drawParts(g,s.smoke);
        for(const b of s.balls)spr(g,P("cannonBall"),b.x-4,b.y-4,8,8);
        for(const e of s.en){const w=e.big?40:30,h=e.big?68:51;rot(g,P(e.big?"ship_red":"ship_enemy"),e.x,e.y,w,h,e.a+Math.PI);
          if(e.hp<e.max){spr(g,P(Math.floor(s.t*8)%2?"fire1":"fire2"),e.x-7,e.y-14,14,20);g.fillStyle="#222";g.fillRect(e.x-14,e.y-34,28,4);g.fillStyle="#ff5a5a";g.fillRect(e.x-14,e.y-34,28*e.hp/e.max,4)}}
        if(!(s.inv>0&&Math.floor(s.t*16)%2)){rot(g,P("ship_player"),s.x,s.y,30,51,s.a+Math.PI);if(s.hp<=2)spr(g,P(Math.floor(s.t*8)%2?"fire1":"fire2"),s.x-7,s.y-12,14,20)}
        for(const b of s.booms)spr(g,P(["explosion1","explosion2","explosion3"][Math.min(2,Math.floor(b.t*7))]),b.x-(b.big?30:18),b.y-(b.big?30:18),b.big?60:36,b.big?60:36);
        drawParts(g,s.parts);pops(g,s.pops);
        hearts(g,s.hp,5,8,8,20);txt(g,"🪙 "+s.gold,W-10,18,16,"#ffe066","right");txt(g,"Хвиля "+s.wave,W-10,40,12,"#fff","right");
        const ready=s.cd<=0;txt(g,ready?"Гармати готові":"Заряджаємо…",W/2,H-14,12,ready?"#9fffb0":"#fff");
        if(s.banner>0)txt(g,s.wave%3===0?"Великий корабель!":"Хвиля "+s.wave,W/2,H/2-30,30,"#ffe066");
        if(s.state==="over")panel(g,"Корабель затонув","Золото: "+s.gold+"  ·  Рекорд: "+s.best+"  ·  клік — ще раз","#ff8a80");
      }
    }
  }
});
