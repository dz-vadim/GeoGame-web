game({
  title:"Рибка росте",lessons:"4–5 уроків",lvl:"легко-середньо",isNew:true,
  ctrl:"мишка або палець (рибка пливе за ним), або стрілки",
  desc:"Їж рибок, менших за себе, і рости. Від більших тікай! Коли станеш найбільшою рибою моря, перемога.",
  neu:["Рух до курсора (Vector2.MoveTowards)","Зміна розміру: transform.localScale","Порівняння розмірів при зіткненні","Плавний поворот спрайта (flipX)","Випадкові вороги з різними розмірами"],
  old:["Тригери й теги","Лічильник очок","Частинки (бульбашки)"],
  art:'Kenney <a href="https://kenney.nl/assets/fish-pack">Fish Pack</a> (CC0)',
  assets:["fish_orange","fish_blue","fish_green","fish_pink","fish_red","fish_grey_long_a","fish_brown","fish_grey","bubble_a","bubble_b","seaweed_green_a","seaweed_green_b","seaweed_pink_a","seaweed_orange_a","rock_a","rock_b","terrain_sand_top_a","terrain_sand_a","fish_orange_skeleton"].map(n=>"img/fish/"+n+".png"),
  make(){
    const P=n=>"img/fish/"+n+".png",KINDS=["fish_blue","fish_green","fish_pink","fish_red","fish_brown","fish_grey","fish_grey_long_a"],FLOOR=H-34,GOAL=2.6;let s;
    const WEED=[[20,"seaweed_green_a"],[70,"seaweed_pink_a"],[150,"rock_a"],[210,"seaweed_green_b"],[290,"seaweed_orange_a"],[350,"rock_b"],[400,"seaweed_green_a"],[455,"seaweed_pink_a"]];
    function spawn(){const left=Math.random()<.5,sz=clamp(s.size*rnd(.45,1.7),.5,3.4);
      s.fish.push({x:left?-40:W+40,y:rnd(30,FLOOR-20),vx:(left?1:-1)*rnd(40,90)/Math.sqrt(sz),size:sz,img:pick(KINDS),t:rnd(0,6)})}
    return{
      reset(){s={x:W/2,y:H/2,size:1,face:1,fish:[],bub:[],parts:[],pops:[],t:0,spawnT:0,lives:3,inv:1.5,state:"play",eaten:0,mx:null,my:null}},
      pointer(type,x,y){if(type==="move"||type==="down"){s.mx=x;s.my=y}if(type==="down"&&s.state!=="play")this.reset()},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt,-60);s.pops=stepPops(s.pops,dt);
        for(const b of s.bub){b.y-=b.v*dt;b.x+=Math.sin(s.t*3+b.p)*10*dt}s.bub=s.bub.filter(b=>b.y>-10);
        if(Math.random()<dt*2.5)s.bub.push({x:rnd(0,W),y:H,v:rnd(20,50),p:rnd(0,6),r:rnd(3,7)});
        if(inp.hit("KeyR"))return this.reset();
        if(s.state!=="play"){if(inp.hit("Space"))this.reset();return}
        s.inv-=dt;
        const kx=(inp.down("ArrowRight","KeyD")?1:0)-(inp.down("ArrowLeft","KeyA")?1:0),ky=(inp.down("ArrowDown","KeyS")?1:0)-(inp.down("ArrowUp","KeyW")?1:0);
        const sp=170/Math.sqrt(s.size);
        if(kx||ky){s.mx=null;s.x+=kx*sp*dt;s.y+=ky*sp*dt;if(kx)s.face=kx}
        else if(s.mx!=null){const dx=s.mx-s.x,dy=s.my-s.y,d=Math.hypot(dx,dy);if(d>4){const m=Math.min(d,sp*dt);s.x+=dx/d*m;s.y+=dy/d*m;if(Math.abs(dx)>3)s.face=Math.sign(dx)}}
        s.x=clamp(s.x,15,W-15);s.y=clamp(s.y,15,FLOOR-8);
        s.spawnT-=dt;if(s.spawnT<=0){spawn();s.spawnT=rnd(.6,1.2)}
        const r=16*s.size;
        for(const f of s.fish){f.x+=f.vx*dt;f.t+=dt;f.y+=Math.sin(f.t*2)*12*dt;const fr=16*f.size;
          if(!f.dead&&dist(f.x,f.y,s.x,s.y)<(fr+r)*.7){
            if(f.size<s.size*.92){f.dead=true;s.eaten++;s.size=Math.min(GOAL,s.size+.06*f.size);burst(s.parts,f.x,f.y,["#cfefff","#fff"],10,80);pop(s.pops,f.x,f.y-10,"Ням!");
              if(s.size>=GOAL){s.state="win";burst(s.parts,s.x,s.y,["#ffe066","#ff8ad8","#8ad8ff"],40,200)}}
            else if(s.inv<=0){s.lives--;s.inv=2;s.size=Math.max(.8,s.size-.15);burst(s.parts,s.x,s.y,"#ff8a80",14,140);pop(s.pops,s.x,s.y-20,"Ой!","#ff8a80");if(s.lives<=0)s.state="over"}}}
        s.fish=s.fish.filter(f=>!f.dead&&f.x>-80&&f.x<W+80);
      },
      draw(g){
        const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,"#4fc3e8");gr.addColorStop(1,"#1b5e8c");g.fillStyle=gr;g.fillRect(0,0,W,H);
        g.globalAlpha=.12;g.fillStyle="#fff";for(let i=0;i<5;i++){g.beginPath();g.moveTo(60+i*110+Math.sin(s.t+i)*20,0);g.lineTo(100+i*110,0);g.lineTo(40+i*110,H);g.lineTo(10+i*110,H);g.fill()}g.globalAlpha=1;
        for(const [x,k] of WEED){g.save();g.translate(x+20,FLOOR+6);g.rotate(Math.sin(s.t*1.5+x)*.06);spr(g,P(k),-24,-56,48,56);g.restore()}
        for(let x=0;x<W;x+=40){spr(g,P("terrain_sand_top_a"),x,FLOOR-6,40,40)}
        for(const b of s.bub)spr(g,P("bubble_a"),b.x-b.r,b.y-b.r,b.r*2,b.r*2);
        const r=16*s.size;
        for(const f of s.fish){const fr=f.size*34,small=f.size<s.size*.92;spr(g,P(f.img),f.x-fr/2,f.y-fr/2,fr,fr,f.vx<0);
          if(!small){g.fillStyle="rgba(255,60,60,.9)";g.beginPath();g.arc(f.x,f.y-fr/2-4,3,0,7);g.fill()}}
        if(s.state!=="over"&&!(s.inv>0&&Math.floor(s.t*14)%2)){const pr=s.size*34;spr(g,P("fish_orange"),s.x-pr/2,s.y-pr/2,pr,pr,s.face<0)}
        drawParts(g,s.parts);pops(g,s.pops);
        hearts(g,s.lives,3,8,8,22);
        g.fillStyle="rgba(0,0,0,.35)";rrect(g,W-150,10,140,12,6);g.fill();g.fillStyle="#ffd166";rrect(g,W-150,10,140*clamp((s.size-1)/(GOAL-1),0,1),12,6);g.fill();
        txt(g,"Розмір",W-155,16,12,"#fff","right");
        if(s.t<4&&s.state==="play")txt(g,"Їж менших рибок, тікай від більших (з червоною крапкою)",W/2,H-14,12,"#fff");
        if(s.state==="over"){spr(g,P("fish_orange_skeleton"),s.x-24,s.y-24,48,48);panel(g,"Тебе з'їли!","З'їдено рибок: "+s.eaten+"   ·   клік — ще раз","#ff8a80")}
        if(s.state==="win")panel(g,"Ти — король моря! 👑","З'їдено рибок: "+s.eaten+"   ·   клік — ще раз");
      }
    }
  }
});
