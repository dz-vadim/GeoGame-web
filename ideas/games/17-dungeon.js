game({
  title:"Підземелля",lessons:"7–9 уроків",lvl:"складніше",isNew:true,
  ctrl:"стрілки / <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> рух, <kbd>Пробіл</kbd> — удар мечем; на телефоні — хрестовина і ⚔",
  touch:[{key:"ArrowUp",x:62,y:H-104,r:23,icon:"▲"},{key:"ArrowDown",x:62,y:H-24,r:23,icon:"▼"},{key:"ArrowLeft",x:22,y:H-64,r:23,icon:"◀"},{key:"ArrowRight",x:102,y:H-64,r:23,icon:"▶"},{key:"Space",x:W-44,y:H-44,r:32,icon:"⚔"}],
  desc:"Лицар ходить кімнатами підземелля й відбивається мечем від гоблінів, скелетів і орків. Скрині дають монети, пляшечки лікують. Коли всі вороги переможені, з'являються сходи вниз. На п'ятому поверсі чекає демон.",
  neu:["Рух у 8 напрямків","Атака з перезарядкою й зоною удару","Вороги переслідують гравця (якщо близько)","Здоров'я половинками сердець","Генерація кімнати й рівні-поверхи"],
  old:["Тригери (скриня, пастка)","Відкидання після удару","Частинки й рахунок"],
  skins:[{name:"Лицар",pixel:true,art:'<a href="https://0x72.itch.io/dungeontileset-ii">16x16 DungeonTileset II</a> від 0x72 (CC0)'},{name:"Ельфійка",pixel:true,art:'<a href="https://0x72.itch.io/dungeontileset-ii">16x16 DungeonTileset II</a> від 0x72 (CC0)'},{name:"Чарівник",pixel:true,art:'<a href="https://0x72.itch.io/dungeontileset-ii">16x16 DungeonTileset II</a> від 0x72 (CC0)'}],
  assets:(()=>{const a=[];const anim=(n,c)=>{for(let i=0;i<c;i++)a.push("img/dungeon/"+n+"_f"+i+".png")};
    anim("knight_m_idle_anim",4);anim("knight_m_run_anim",4);anim("elf_f_idle_anim",4);anim("elf_f_run_anim",4);anim("wizzard_m_idle_anim",4);anim("wizzard_m_run_anim",4);anim("goblin_run_anim",4);anim("skelet_run_anim",4);anim("orc_warrior_run_anim",4);anim("big_demon_run_anim",4);anim("chest_full_open_anim",3);anim("floor_spikes_anim",4);anim("coin_anim",4);
    ["knight_m_hit_anim_f0","elf_f_hit_anim_f0","wizzard_m_hit_anim_f0","weapon_golden_sword","weapon_red_magic_staff","floor_1","floor_2","floor_3","floor_4","floor_5","floor_6","floor_7","floor_8","floor_ladder","wall_mid","wall_top_mid","wall_banner_red","wall_banner_blue","wall_hole_1","column","flask_big_red","ui_heart_full","ui_heart_half","ui_heart_empty","weapon_knight_sword","skull","crate"].forEach(n=>a.push("img/dungeon/"+n+".png"));return a})(),
  make(skin=0){
    const HERO=["knight_m","elf_f","wizzard_m"][skin]||"knight_m",WPN=[["weapon_knight_sword",10,29],["weapon_golden_sword",10,22],["weapon_red_magic_staff",8,30]][skin]||["weapon_knight_sword",10,29];
    const T=32,COLS=15,ROWS=9,OY=H-ROWS*T,P=n=>"img/dungeon/"+n+".png",A=(n,f,c)=>P(n+"_f"+(Math.floor(f)%c));
    const KINDS={goblin:{hp:1,sp:70,img:"goblin_run_anim",w:16,h:16,s:2,gold:2},skelet:{hp:2,sp:55,img:"skelet_run_anim",w:16,h:16,s:2,gold:3},
      orc:{hp:3,sp:48,img:"orc_warrior_run_anim",w:16,h:23,s:2,gold:5},demon:{hp:14,sp:42,img:"big_demon_run_anim",w:32,h:36,s:2,gold:30}};
    let s;
    const solid=(c,r)=>c<1||c>=COLS-1||r<1||r>=ROWS-1||s.map[r][c]==="C"||s.map[r][c]==="X";
    const hitWall=(x,y,hw,hh)=>{for(const [dx,dy] of [[-hw,-hh],[hw,-hh],[-hw,hh],[hw,hh]]){const c=Math.floor((x+dx)/T),r=Math.floor((y-OY+dy)/T);if(solid(c,r))return true}return false};
    function room(level){
      s.map=[...Array(ROWS)].map(()=>Array(COLS).fill("."));s.floorV=[...Array(ROWS*COLS)].map(()=>Math.random()<.75?1:rndi(2,8));
      const free=()=>{let c,r;do{c=rndi(2,COLS-3);r=rndi(2,ROWS-3)}while(s.map[r][c]!=="."||(Math.abs(c-2)<2&&Math.abs(r-4)<2)||(c===COLS-3&&r===4));return{c,r}};
      for(let i=0;i<Math.min(10,3+level);i++){const p=free();s.map[p.r][p.c]=Math.random()<.5?"C":"X"}
      for(let i=0;i<Math.min(5,1+level);i++){const p=free();s.map[p.r][p.c]="^"}
      const p=free();s.map[p.r][p.c]="B";s.chest={c:p.c,r:p.r,open:0};
      s.en=[];const list=level>=5&&level%5===0?["demon","goblin","goblin"]:[...Array(2+level)].map((_,i)=>i<level-1&&Math.random()<.4?"orc":Math.random()<.5?"skelet":"goblin");
      for(const k of list){const q=free(),d=KINDS[k];s.en.push({k,...d,x:q.c*T+16,y:OY+q.r*T+20,hp:d.hp,max:d.hp,flash:0,kb:{x:0,y:0},t:rnd(0,4),wx:rnd(-1,1),wy:rnd(-1,1)})}
      s.x=2*T+16;s.y=OY+4*T+20;s.ladder=false;s.level=level;s.banner=1.5}
    return{
      reset(){s={hp:6,gold:0,face:1,dir:{x:1,y:0},cd:0,swing:0,inv:0,t:0,state:"play",parts:[],pops:[],drops:[],moving:false,best:store.get("dungeon")};room(1)},
      pointer(type){if(type==="down"&&s.state!=="play")this.reset()},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt,0);s.pops=stepPops(s.pops,dt);s.banner-=dt;
        if(inp.hit("KeyR"))return this.reset();
        if(s.state!=="play"){if(inp.hit("Space"))this.reset();return}
        s.inv-=dt;s.cd-=dt;s.swing-=dt;
        const dx=(inp.down("ArrowRight","KeyD")?1:0)-(inp.down("ArrowLeft","KeyA")?1:0),dy=(inp.down("ArrowDown","KeyS")?1:0)-(inp.down("ArrowUp","KeyW")?1:0);
        s.moving=!!(dx||dy);if(dx)s.face=dx;if(dx||dy){const l=Math.hypot(dx,dy);s.dir={x:dx/l,y:dy/l}}
        const sp=125*dt/(dx&&dy?1.41:1);
        if(!hitWall(s.x+dx*sp,s.y,8,6))s.x+=dx*sp;if(!hitWall(s.x,s.y+dy*sp,8,6))s.y+=dy*sp;
        if((inp.hit("Space","KeyJ")||inp.hit("KeyK"))&&s.cd<=0){s.cd=.35;s.swing=.18;
          const ax=s.x+s.dir.x*20,ay=s.y-8+s.dir.y*20;
          for(const e of s.en)if(dist(e.x,e.y-8,ax,ay)<30+e.w/2){e.hp--;e.flash=.12;const d=Math.hypot(e.x-s.x,e.y-s.y)||1;e.kb={x:(e.x-s.x)/d*260,y:(e.y-s.y)/d*260};burst(s.parts,e.x,e.y-8,"#fff",6,100)}}
        for(const e of s.en){e.t+=dt;e.flash-=dt;
          const d=dist(e.x,e.y,s.x,s.y),chase=d<170;let vx,vy;
          if(chase){vx=(s.x-e.x)/d;vy=(s.y-e.y)/d}else{if(Math.random()<dt)e.wx=rnd(-1,1),e.wy=rnd(-1,1);vx=e.wx*.5;vy=e.wy*.5}
          const mx=(vx*e.sp+e.kb.x)*dt,my=(vy*e.sp+e.kb.y)*dt;e.kb.x*=.85;e.kb.y*=.85;
          if(!hitWall(e.x+mx,e.y,e.w*.4,6))e.x+=mx;if(!hitWall(e.x,e.y+my,e.w*.4,6))e.y+=my;
          if(e.hp<=0&&!e.dead){e.dead=true;burst(s.parts,e.x,e.y-10,["#9fe86a","#fff","#555"],16,150);s.gold+=e.gold;pop(s.pops,e.x,e.y-24,"+"+e.gold);
            if(Math.random()<.3)s.drops.push({x:e.x,y:e.y,k:"flask"})}
          if(!e.dead&&d<10+e.w*.6&&s.inv<=0){s.hp--;s.inv=1;const k=d||1;s.x+=(s.x-e.x)/k*10;s.y+=(s.y-e.y)/k*10;burst(s.parts,s.x,s.y-12,"#ff5a5a",10,120);if(s.hp<=0)return this.end()}}
        s.en=s.en.filter(e=>!e.dead);
        // tiles under the knight
        const c=Math.floor(s.x/T),r=Math.floor((s.y-OY)/T),ch=s.map[r]&&s.map[r][c];
        const spikeUp=Math.floor(s.t*2.5)%4>=2;
        if(ch==="^"&&spikeUp&&s.inv<=0){s.hp--;s.inv=1;burst(s.parts,s.x,s.y,"#ff5a5a",8,100);if(s.hp<=0)return this.end()}
        if(s.chest&&!s.chest.open&&dist(s.x,s.y,s.chest.c*T+16,OY+s.chest.r*T+16)<26){s.chest.open=.01;s.gold+=10;pop(s.pops,s.chest.c*T+16,OY+s.chest.r*T,"+10");burst(s.parts,s.chest.c*T+16,OY+s.chest.r*T+10,["#ffd84a","#fff"],16,140)}
        if(s.chest&&s.chest.open)s.chest.open+=dt;
        for(const dr of s.drops)if(!dr.got&&dist(dr.x,dr.y,s.x,s.y)<18){dr.got=true;s.hp=Math.min(6,s.hp+2);pop(s.pops,dr.x,dr.y-20,"+1 ♥","#ff8a80")}
        s.drops=s.drops.filter(d=>!d.got);
        if(!s.en.length&&!s.ladder){s.ladder=true;s.lc={c:COLS-3,r:4};s.map[4][COLS-3]=".";pop(s.pops,W/2,H/2,"Сходи відкрито!","#9fe86a",1.2)}
        if(s.ladder&&dist(s.x,s.y,s.lc.c*T+16,OY+s.lc.r*T+16)<20){room(s.level+1);s.hp=Math.min(6,s.hp+1)}
      },
      end(){s.state="over";const sc=s.level*100+s.gold;if(sc>s.best){s.best=sc;store.set("dungeon",sc)}},
      draw(g){
        g.fillStyle="#25131a";g.fillRect(0,0,W,H);
        for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const x=c*T,y=OY+r*T;
          if(r===0||r===ROWS-1||c===0||c===COLS-1){spr(g,P("wall_mid"),x,y,T,T);if(r===0)spr(g,P("wall_top_mid"),x,y-T+12,T,T);continue}
          spr(g,P("floor_"+s.floorV[r*COLS+c]),x,y,T,T);
          const ch=s.map[r][c];
          if(ch==="^")spr(g,A("floor_spikes_anim",s.t*2.5,4),x,y,T,T)}
        spr(g,P("wall_banner_red"),4*T,OY,T,T);spr(g,P("wall_banner_blue"),10*T,OY,T,T);
        if(s.ladder)spr(g,P("floor_ladder"),s.lc.c*T,OY+s.lc.r*T,T,T);
        if(s.chest)spr(g,s.chest.open?A("chest_full_open_anim",Math.min(2,s.chest.open*8),3):P("chest_full_open_anim_f0"),s.chest.c*T,OY+s.chest.r*T,T,T);
        for(const dr of s.drops)spr(g,P("flask_big_red"),dr.x-16,dr.y-28,32,32);
        // sort by y for depth
        const L=[];
        for(let r=1;r<ROWS-1;r++)for(let c=1;c<COLS-1;c++){const ch=s.map[r][c];if(ch==="C")L.push({y:OY+r*T+T,d:(x=>()=>spr(g,P("column"),x,OY+r*T+T-96,T,96))(c*T)});if(ch==="X")L.push({y:OY+r*T+T,d:(x=>()=>spr(g,P("crate"),x,OY+r*T,T,T))(c*T)})}
        for(const e of s.en)L.push({y:e.y,d:()=>{if(e.flash>0)g.globalAlpha=.4;spr(g,A(e.img,e.t*8,4),Math.round(e.x-e.w*e.s/2),Math.round(e.y-e.h*e.s+4),e.w*e.s,e.h*e.s,e.x>s.x);g.globalAlpha=1}});
        L.push({y:s.y,d:()=>{if(s.inv>0&&Math.floor(s.t*16)%2)return;
          spr(g,s.inv>.8?P(HERO+"_hit_anim_f0"):A(s.moving?HERO+"_run_anim":HERO+"_idle_anim",s.t*10,4),Math.round(s.x)-16,Math.round(s.y)-52,32,56,s.face<0);
          const ang=Math.atan2(s.dir.y,s.dir.x)+Math.PI/2,sw=s.swing>0?(1-s.swing/.18)*2-1:-.6;
          g.save();g.translate(s.x+s.dir.x*6,s.y-14+s.dir.y*4);g.rotate(ang+sw*1.1);spr(g,P(WPN[0]),-WPN[1]/2,-WPN[2]-5,WPN[1],WPN[2]);g.restore()}});
        L.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
        drawParts(g,s.parts);pops(g,s.pops);
        for(let i=0;i<3;i++){const v=s.hp-i*2;spr(g,P(v>=2?"ui_heart_full":v===1?"ui_heart_half":"ui_heart_empty"),8+i*28,2,26,26)}
        txt(g,"Поверх "+s.level+"   🪙 "+s.gold,W-10,15,14,"#ffe066","right");
        if(s.banner>0)txt(g,"Поверх "+s.level+(s.level%5===0?" — демон!":""),W/2,H/2,30,"#ffe066");
        if(s.state==="over")panel(g,"Лицар переможений","Поверх "+s.level+", монет "+s.gold+"  ·  Рекорд "+s.best+"  ·  клік — ще раз","#ff8a80");
      }
    }
  }
});
