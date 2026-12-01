game({
  title:"Пригода-лабіринт",lessons:"6–8 уроків",lvl:"середньо",
  ctrl:"стрілки або <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>; на телефоні — хрестовина на екрані",
  touch:[{key:"ArrowUp",x:66,y:H-110,r:24,icon:"▲"},{key:"ArrowDown",x:66,y:H-26,r:24,icon:"▼"},{key:"ArrowLeft",x:24,y:H-68,r:24,icon:"◀"},{key:"ArrowRight",x:108,y:H-68,r:24,icon:"▶"}],
  desc:"Вигляд згори, дві кімнати. Мешканець підказує, де ключ; у другій кімнаті літає ворог і є пастки. Ключ відчиняє замок до скарбу.",
  neu:["Рух у 4 боки з анімацією напрямку","Стіни на Tilemap","Перехід між кімнатами","Інвентар (List предметів)","Діалог з NPC"],
  old:["Теги й тригери","Ключ — як зірка, але зберігається","Повернення на старт"],
  skins:[{name:"Kenney",art:'Kenney <a href="https://kenney.nl/assets/new-platformer-pack">New Platformer Pack</a> (CC0)'},
    {name:"Ninja Adventure",pixel:true,art:'<a href="https://pixel-boy.itch.io/ninja-adventure-asset-pack">Ninja Adventure</a> від Pixel-boy і AAA (CC0)'}],
  assets:["hero","oldman","bat","nature","logic","key","chest"].map(n=>"img/ninja/"+n+".png").concat(["character_green_front","character_green_idle","character_green_walk_a","character_green_walk_b","character_beige_front","bee_a","bee_b","terrain_stone_block_center","block_green","spikes","lock_yellow","key_yellow","gem_red"].map(n=>"img/np/"+n+".png")),
  make(skin=0){
    const T=30,PS=20,P=n=>"img/ninja/"+n+".png",K=skin===0,N=n=>"img/np/"+n+".png";let s;
    const ROOMS=[[
"################",
"#..............#",
"#.S....bb......#",
"#......bb..N...#",
"#...............",
"#...............",
"#..bb....#######",
"#..bb....L..G..#",
"#........#.....#",
"################"],[
"################",
"#......^.......#",
"#.##...^...bb..#",
"#.##.......bb..#",
"...............#",
"...............#",
"#.....bb.......#",
"#.....bb...^^..#",
"#...........k..#",
"################"]];
    const cell=(c,r)=>c<0||c>15||r<0||r>9?".":s.rooms[s.room][r][c];
    const solid=(c,r)=>{const ch=cell(c,r);if(ch==="L"&&s.hasKey){s.rooms[s.room][r][c]=".";s.hasKey=false;s.opened=true;burst(s.parts,c*T+15,r*T+15,["#ffd84a","#fff"],22,180);s.msg={t:1.4,s:"Замок відчинено!"};return false}
      return ch==="#"||ch==="b"||ch==="L"||ch==="N"};
    function back(){burst(s.parts,s.x+PS/2,s.y+PS/2,"#ff6b5b",12);s.x=s.entry.x;s.y=s.entry.y;s.ouch=.9}
    // grass speckles, fixed per tile
    const speck=[...Array(160)].map((_,i)=>({x:(i*37)%480,y:(i*53+i*i)%300,v:i%3}));
    return{
      reset(){s={rooms:ROOMS.map(r=>r.map(row=>row.split(""))),room:0,x:2*T+5,y:2*T+5,dir:0,moving:false,walk:0,hasKey:false,opened:false,parts:[],t:0,win:false,ouch:0,msg:null,
        entry:{x:2*T+5,y:2*T+5},bat:{x:8*T,y:5*T+5,dir:1}}},
      pointer(type){if(type==="down"&&s.win)this.reset()},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt,200);s.ouch-=dt;if(s.msg){s.msg.t-=dt;if(s.msg.t<0)s.msg=null}
        if(s.win){if(inp.hit("Space","KeyR"))this.reset();return}
        if(inp.hit("KeyR"))return this.reset();
        const dx=(inp.down("ArrowRight","KeyD")?1:0)-(inp.down("ArrowLeft","KeyA")?1:0),dy=(inp.down("ArrowDown","KeyS")?1:0)-(inp.down("ArrowUp","KeyW")?1:0);
        s.moving=!!(dx||dy);if(dy>0)s.dir=0;else if(dy<0)s.dir=1;if(dx<0)s.dir=2;else if(dx>0)s.dir=3;if(s.moving)s.walk+=dt;
        const sp=120*dt*(dx&&dy?.71:1);
        s.x+=dx*sp;{const r0=Math.floor(s.y/T),r1=Math.floor((s.y+PS-.01)/T);
          if(dx>0){const c=Math.floor((s.x+PS)/T);for(let r=r0;r<=r1;r++)if(solid(c,r)){s.x=c*T-PS-.01;break}}
          if(dx<0){const c=Math.floor(s.x/T);for(let r=r0;r<=r1;r++)if(solid(c,r)){s.x=(c+1)*T+.01;break}}}
        s.y+=dy*sp;{const c0=Math.floor(s.x/T),c1=Math.floor((s.x+PS-.01)/T);
          if(dy>0){const r=Math.floor((s.y+PS)/T);for(let c=c0;c<=c1;c++)if(solid(c,r)){s.y=r*T-PS-.01;break}}
          if(dy<0){const r=Math.floor(s.y/T);for(let c=c0;c<=c1;c++)if(solid(c,r)){s.y=(r+1)*T+.01;break}}}
        if(s.room===0&&s.x+PS/2>W){s.room=1;s.x=4;s.entry={x:4,y:s.y};s.msg={t:1.2,s:"Кімната 2"}}
        if(s.room===1&&s.x+PS/2<0){s.room=0;s.x=W-PS-4;s.entry={x:W-PS-4,y:s.y};s.msg={t:1.2,s:"Кімната 1"}}
        const cc=Math.floor((s.x+PS/2)/T),cr=Math.floor((s.y+PS/2)/T),here=cell(cc,cr);
        if(here==="^")back();
        if(here==="k"){s.rooms[s.room][cr][cc]=".";s.hasKey=true;burst(s.parts,cc*T+15,cr*T+15,["#ffd84a","#fff"],18);s.msg={t:1.4,s:"Знайдено ключ!"}}
        if(here==="G"){s.win=true;burst(s.parts,cc*T+15,cr*T+15,["#ff6b9a","#ffd84a","#5ec8ff","#7ad35a"],50,260)}
        if(s.room===1){const b=s.bat;b.x+=b.dir*95*dt;if(b.x<T||b.x>14*T-6)b.dir*=-1;
          if(Math.abs(b.x+15-(s.x+PS/2))<20&&Math.abs(b.y+12-(s.y+PS/2))<18)back()}
      },
      draw(g){
        const room=s.rooms[s.room];
        if(K){
          for(let r=0;r<10;r++)for(let c=0;c<16;c++){g.fillStyle=(r+c)%2?(s.room?"#b9de86":"#a7d56f"):(s.room?"#c3e491":"#b1db7b");g.fillRect(c*T,r*T,T,T)}
          for(let r=0;r<10;r++)for(let c=0;c<16;c++){const ch=room[r][c],x=c*T,y=r*T;
            if(ch==="#")spr(g,N("terrain_stone_block_center"),x,y,T,T);
            else if(ch==="b")spr(g,N("block_green"),x,y,T,T);
            else if(ch==="^")spr(g,N("spikes"),x,y,T,T);
            else if(ch==="L"){spr(g,N("terrain_stone_block_center"),x,y,T,T);spr(g,N("lock_yellow"),x+2,y+2,T-4,T-4)}
            else if(ch==="k")spr(g,N("key_yellow"),x,y+Math.sin(s.t*4)*2,T,T);
            else if(ch==="G"){g.globalAlpha=.4+.3*Math.sin(s.t*4);g.fillStyle="#fff";g.beginPath();g.arc(x+15,y+15,15,0,7);g.fill();g.globalAlpha=1;spr(g,N("gem_red"),x-3,y-3+Math.sin(s.t*3)*2,36,36)}
            else if(ch==="N")spr(g,N("character_beige_front"),x-5,y-10,40,40)}
          if(s.room===1){const b=s.bat;spr(g,N(Math.floor(s.t*8)%2?"bee_a":"bee_b"),b.x,b.y-4,30,30,b.dir>0)}
          const fr=s.dir<2?"character_green_front":s.moving?(Math.floor(s.walk*9)%2?"character_green_walk_a":"character_green_walk_b"):"character_green_idle";
          if(!(s.ouch>0&&Math.floor(s.t*16)%2))spr(g,N(fr),s.x+PS/2-20,s.y+PS+2-40,40,40,s.dir===2)}
        else{
        g.fillStyle=s.room?"#93c25a":"#8cbd55";g.fillRect(0,0,W,H);
        g.fillStyle="rgba(40,90,30,.25)";for(const p of speck)g.fillRect(p.x,p.y,2+p.v,2);
        for(let r=0;r<10;r++)for(let c=0;c<16;c++){const ch=room[r][c],x=c*T,y=r*T;
          if(ch==="^"){g.fillStyle="#2b2233";rrect(g,x+2,y+3,T-4,T-5,8);g.fill();g.fillStyle="#1a1420";rrect(g,x+5,y+9,T-10,T-13,6);g.fill()}
          else if(ch==="L"){crop(g,P("nature"),288,96,32,32,x-1,y-2,32,32);crop(g,P("logic"),48,48,16,16,x+7,y+7,16,16)}
          else if(ch==="k")crop(g,P("key"),0,0,12,8,x+3,y+8+Math.sin(s.t*4)*2,24,16);
          else if(ch==="G"){g.globalAlpha=.35+.3*Math.sin(s.t*4);g.fillStyle="#fff";g.beginPath();g.arc(x+15,y+15,16,0,7);g.fill();g.globalAlpha=1;spr(g,P("chest"),x-4,y+6,38,17)}}
        // tall things last so they overlap the row above a little
        for(let r=0;r<10;r++)for(let c=0;c<16;c++){const ch=room[r][c],x=c*T,y=r*T;
          if(ch==="#")crop(g,P("nature"),0,0,32,32,x-1,y-3,32,33);
          else if(ch==="b")crop(g,P("nature"),288,0,32,32,x-1,y-3,32,33);
          else if(ch==="N")crop(g,P("oldman"),0,0,16,16,x-1,y-4+Math.round(Math.sin(s.t*3)),32,32)}
        if(s.room===1){const b=s.bat;crop(g,P("bat"),(Math.floor(s.t*8)%4)*16,0,16,16,Math.round(b.x),Math.round(b.y)-6,32,32,b.dir<0)}
        const fr=s.moving?Math.floor(s.walk*8)%4:0;
        if(!(s.ouch>0&&Math.floor(s.t*16)%2))crop(g,P("hero"),s.dir*16,fr*16,16,16,Math.round(s.x)-6,Math.round(s.y)-10,32,32);
        }
        drawParts(g,s.parts);
        if(s.room===0&&!s.win){const nx=11*T+15,ny=3*T-4;if(dist(nx,ny+19,s.x+PS/2,s.y+PS/2)<62)
          bubble(g,s.opened?"Скриня чекає за дверима!":s.hasKey?"Ключ! Відчини замок унизу.":"Скарб за замком. Ключ — у сусідній кімнаті →",nx,ny)}
        rrect(g,6,6,30,30,6);g.fillStyle="rgba(20,24,40,.6)";g.fill();if(s.hasKey){if(K)spr(g,N("key_yellow"),7,7,28,28);else crop(g,P("key"),0,0,12,8,9,13,24,16)}
        txt(g,"Кімната "+(s.room+1),W-10,H-18,13,"#fff","right");
        if(s.msg){g.globalAlpha=clamp(s.msg.t*2,0,1);txt(g,s.msg.s,W/2,22,20,"#ffe066");g.globalAlpha=1}
        if(s.ouch>0)txt(g,"Ой! Назад до входу",W/2,H-20,15,"#ff8a80");
        if(s.win)panel(g,"Скарб знайдено!","Пробіл — ще раз");
      }
    }
  }
});
