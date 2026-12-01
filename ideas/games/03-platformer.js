game({
  title:"Платформер з ворогами",lessons:"8–10 уроків",lvl:"середньо",
  ctrl:"<kbd>←</kbd> <kbd>→</kbd> рух, <kbd>Пробіл</kbd> стрибок (довше тримаєш — вище); на телефоні — кнопки на екрані",
  touch:[{key:"ArrowLeft",x:40,y:H-40,r:30,icon:"◀"},{key:"ArrowRight",x:108,y:H-40,r:30,icon:"▶"},{key:"Space",x:W-44,y:H-44,r:34,icon:"▲"}],
  desc:"Гравець ходить сам, без автобігу. На слизів стрибай зверху, ключ лежить на високій платформі, а прапорець зберігає місце, де ти відродишся.",
  neu:["Tilemap — рівень малюється пензлем","Ворог-патруль (розворот біля краю)","Стрибок на голову ворога","Серця, відкидання після удару","Ключ і двері, чекпоінт","Камера з межами рівня"],
  old:["Стрибок тільки з землі","Шипи → втратити життя","Монети й лічильник"],
  skins:[{name:"Kenney",art:'Kenney <a href="https://kenney.nl/assets/new-platformer-pack">New Platformer Pack</a> (CC0)'},{name:"Класичний Kenney",art:'Kenney <a href="https://kenney.nl/assets/platformer-pack-redux">Platformer Pack Redux</a> (CC0)'}],
  assets:["character_beige_idle","character_beige_walk_a","character_beige_walk_b","character_beige_jump","character_beige_hit","slime_normal_walk_a","slime_normal_walk_b","slime_normal_flat",
    "terrain_grass_block_top","terrain_grass_block_center","coin_gold","key_yellow","door_closed","door_closed_top","door_open","door_open_top","flag_green_a","flag_green_b","flag_off","spikes","hud_key_yellow","background_color_trees","bush","mushroom_red"].map(n=>"img/np/"+n+".png").concat(["alienGreen_stand","alienGreen_walk1","alienGreen_walk2","alienGreen_jump","alienGreen_hit","grassMid","grassCenter","slimeGreen","slimeGreen_move","slimeGreen_dead","coinGold","keyYellow","doorClosed_mid","doorClosed_top","doorOpen_mid","doorOpen_top","flagGreen1","flagGreen2","flagGreen_down","spikes","hudKey_yellow","colored_land","bush","mushroomRed"].map(n=>"img/classic/"+n+".png")),
  make(skin=0){
    const CL={character_beige_idle:"alienGreen_stand",character_beige_walk_a:"alienGreen_walk1",character_beige_walk_b:"alienGreen_walk2",character_beige_jump:"alienGreen_jump",character_beige_hit:"alienGreen_hit",
      slime_normal_walk_a:"slimeGreen",slime_normal_walk_b:"slimeGreen_move",slime_normal_flat:"slimeGreen_dead",terrain_grass_block_top:"grassMid",terrain_grass_block_center:"grassCenter",coin_gold:"coinGold",key_yellow:"keyYellow",
      door_closed:"doorClosed_mid",door_closed_top:"doorClosed_top",door_open:"doorOpen_mid",door_open_top:"doorOpen_top",flag_green_a:"flagGreen1",flag_green_b:"flagGreen2",flag_off:"flagGreen_down",spikes:"spikes",hud_key_yellow:"hudKey_yellow",background_color_trees:"colored_land",bush:"bush",mushroom_red:"mushroomRed"};
    const C2=skin===1,T=30,COLS=60,ROWS=10,PW=22,PH=34,P=n=>C2?"img/classic/"+CL[n]+".png":"img/np/"+n+".png";let grid,s;
    const solid=(c,r)=>c<0||c>=COLS?true:r<0||r>=ROWS?false:grid[r][c]==="#";
    // Level rule: nothing hangs low over gaps, spikes or enemy paths (the jump would hit its head).
    function build(){
      grid=[...Array(ROWS)].map(()=>Array(COLS).fill("."));
      const fill=(r,a,b)=>{for(let c=a;c<=b;c++)grid[r][c]="#"};
      [[0,13],[16,38],[41,59]].forEach(([a,b])=>{fill(8,a,b);fill(9,a,b)});
      fill(5,4,7);fill(2,9,12);          // steps near the start (safe area)
      fill(7,30,34);fill(6,32,34);fill(5,34,34); // stairs up
      fill(2,36,38);                      // key ledge (high enough to jump under it)
    }
    function hurt(fromX){if(s.inv>0||s.state!=="play")return;s.lives--;s.inv=1.4;s.kb=.3;s.vy=-330;s.vx=(s.x+PW/2<fromX?-1:1)*170;
      burst(s.parts,s.x+PW/2,s.y+PH/2,"#ff6b5b",14);if(s.lives<=0)s.state="over"}
    function respawn(){s.x=s.cp.x;s.y=s.cp.y;s.vx=s.vy=0;s.inv=1.2}
    return{
      _s(){return s},
      pointer(type){if(type==="down"&&s.state!=="play")this.reset()},
      reset(){build();
        s={x:2*T+4,y:8*T-PH,vx:0,vy:0,face:1,onG:false,coy:0,buf:0,lives:3,inv:0,kb:0,coins:0,hasKey:false,state:"play",walk:0,parts:[],pops:[],hint:0,t:0,
          cp:{x:2*T+4,y:8*T-PH},flag:{x:35*T,y:7*T,up:false},
          coinsL:[[4,5],[4,6],[1,10],[1,11],[6,14],[5,15],[6,19],[6,21],[6,23],[4,32],[7,44],[7,46],[7,48],[6,55]].map(([r,c])=>({x:c*T+15,y:r*T+15})),
          spikes:[27,28,53].map(c=>({c,r:7})),
          slimes:[{a:19,b:26,c:22},{a:44,b:52,c:48}].map(o=>({x:o.c*T,y:8*T-20,w:26,h:20,dir:-1,alive:true,flat:0,a:o.a*T,b:(o.b+1)*T})),
          key:{x:37*T+15,y:1*T+15,got:false},door:{x:57*T,y:7*T}}},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt);s.pops=stepPops(s.pops,dt);s.hint-=dt;
        if(s.state!=="play"){if(inp.hit("Space","KeyR"))this.reset();return}
        if(inp.hit("KeyR"))return this.reset();
        s.inv-=dt;s.kb-=dt;
        const dir=(inp.down("ArrowRight","KeyD")?1:0)-(inp.down("ArrowLeft","KeyA")?1:0);
        if(s.kb<=0){if(dir)s.face=dir;s.vx+=(dir*175-s.vx)*Math.min(1,dt*(s.onG?14:8))}
        if(inp.hit("Space","ArrowUp","KeyW"))s.buf=.12;s.buf-=dt;s.coy=s.onG?.09:s.coy-dt;
        if(s.buf>0&&s.coy>0&&s.kb<=0){s.vy=-565;s.buf=0;s.coy=0;s.onG=false}
        if(!inp.down("Space","ArrowUp","KeyW")&&s.vy<-200&&s.kb<=0)s.vy+=2400*dt;
        s.vy=Math.min(720,s.vy+1500*dt);
        s.x+=s.vx*dt;
        {const r0=Math.floor(s.y/T),r1=Math.floor((s.y+PH-.01)/T);
          if(s.vx>0){const c=Math.floor((s.x+PW)/T);for(let r=r0;r<=r1;r++)if(solid(c,r)){s.x=c*T-PW-.01;s.vx=0;break}}
          else if(s.vx<0){const c=Math.floor(s.x/T);for(let r=r0;r<=r1;r++)if(solid(c,r)){s.x=(c+1)*T+.01;s.vx=0;break}}}
        const prevBottom=s.y+PH;
        s.y+=s.vy*dt;s.onG=false;
        {const c0=Math.floor(s.x/T),c1=Math.floor((s.x+PW-.01)/T);
          if(s.vy>0){const r=Math.floor((s.y+PH)/T);for(let c=c0;c<=c1;c++)if(r>=0&&solid(c,r)){s.y=r*T-PH;s.vy=0;s.onG=true;break}}
          else if(s.vy<0){const r=Math.floor(s.y/T);for(let c=c0;c<=c1;c++)if(r>=0&&solid(c,r)){s.y=(r+1)*T;s.vy=0;break}}}
        if(Math.abs(s.vx)>20&&s.onG)s.walk+=dt;
        if(s.y>H+40){s.lives--;if(s.lives<=0){s.state="over";return}respawn();return}
        const pb={x:s.x,y:s.y,w:PW,h:PH};
        for(const k of s.spikes)if(ov(pb,{x:k.c*T+5,y:k.r*T+T-13,w:T-10,h:13}))hurt(k.c*T+15);
        for(const e of s.slimes){
          if(!e.alive){e.flat-=dt;continue}
          e.x+=e.dir*45*dt;const ax=e.dir>0?e.x+e.w+1:e.x-1,col=Math.floor(ax/T);
          if(solid(col,7)||!solid(col,8)||s.spikes.some(k=>k.c===col)||e.x<e.a||e.x+e.w>e.b){e.dir*=-1;e.x=clamp(e.x,e.a,e.b-e.w)}
          if(ov(pb,e)){if(s.vy>0&&prevBottom<=e.y+10){e.alive=false;e.flat=.8;s.vy=-400;burst(s.parts,e.x+13,e.y+10,"#c48bff",14);s.pops.push({x:e.x+13,y:e.y-6,t:.7,s:"Бац!"})}
            else{hurt(e.x+e.w/2);e.dir=s.x+PW/2<e.x+e.w/2?1:-1}}}
        for(const c of s.coinsL)if(!c.got&&Math.abs(c.x-(s.x+PW/2))<20&&Math.abs(c.y-(s.y+PH/2))<24){c.got=true;s.coins++;burst(s.parts,c.x,c.y,"#ffd84a",8)}
        if(!s.key.got&&Math.abs(s.key.x-(s.x+PW/2))<22&&Math.abs(s.key.y-(s.y+PH/2))<26){s.key.got=true;s.hasKey=true;burst(s.parts,s.key.x,s.key.y,["#ffd84a","#fff"],18);s.pops.push({x:s.key.x,y:s.key.y-16,t:1,s:"Ключ!"})}
        if(!s.flag.up&&s.x>s.flag.x){s.flag.up=true;s.cp={x:s.flag.x,y:8*T-PH};s.pops.push({x:s.flag.x+15,y:s.flag.y-20,t:1.2,s:"Чекпоінт!"})}
        if(ov(pb,{x:s.door.x+4,y:s.door.y-T,w:T-8,h:2*T})){if(s.hasKey){s.state="win";burst(s.parts,s.door.x+15,s.door.y,["#ffd84a","#7ad35a","#5ec8ff","#ff6b9a"],40,260)}else s.hint=.2}
      },
      draw(g){
        const cam=Math.round(clamp(s.x+PW/2-W/2,0,COLS*T-W));
        g.fillStyle="#cdebf5";g.fillRect(0,0,W,H);
        for(let x=-((cam*.25)%300);x<W;x+=300)spr(g,P("background_color_trees"),Math.floor(x),0,300,300);
        spr(g,P("bush"),5*T-cam,7*T,T,T);spr(g,P("mushroom_red"),12*T-cam,7*T,T,T);spr(g,P("bush"),45*T-cam,7*T,T,T);
        const c0=Math.floor(cam/T),c1=c0+17;
        for(let r=0;r<ROWS;r++)for(let c=c0;c<=c1&&c<COLS;c++)if(grid[r][c]==="#")spr(g,P(r>0&&grid[r-1][c]==="#"?"terrain_grass_block_center":"terrain_grass_block_top"),c*T-cam,r*T,T,T);
        for(const k of s.spikes)spr(g,P("spikes"),k.c*T-cam,k.r*T,T,T);
        spr(g,P(s.flag.up?(Math.floor(s.t*4)%2?"flag_green_a":"flag_green_b"):"flag_off"),s.flag.x-cam,s.flag.y,T,T);
        const open=s.state==="win";spr(g,P(open?"door_open":"door_closed"),s.door.x-cam,s.door.y,T,T);spr(g,P(open?"door_open_top":"door_closed_top"),s.door.x-cam,s.door.y-T,T,T);
        for(const c of s.coinsL)if(!c.got)spr(g,P("coin_gold"),c.x-cam-12,c.y-12+Math.sin(s.t*5+c.x)*2,24,24);
        if(!s.key.got)spr(g,P("key_yellow"),s.key.x-cam-15,s.key.y-15+Math.sin(s.t*4)*3,30,30);
        for(const e of s.slimes){if(e.alive)spr(g,P(Math.floor(s.t*6)%2?"slime_normal_walk_a":"slime_normal_walk_b"),e.x-cam-3,e.y-12,32,32,e.dir>0);
          else if(e.flat>0){g.globalAlpha=clamp(e.flat*2,0,1);spr(g,P("slime_normal_flat"),e.x-cam-3,e.y-12,32,32);g.globalAlpha=1}}
        if(!(s.inv>0&&Math.floor(s.t*16)%2)){const fr=s.kb>0?"character_beige_hit":!s.onG?"character_beige_jump":Math.abs(s.vx)>20?(Math.floor(s.walk*10)%2?"character_beige_walk_a":"character_beige_walk_b"):"character_beige_idle";
          if(C2)spr(g,P(fr),s.x+PW/2-16-cam,s.y+PH-64,32,64,s.face<0);else spr(g,P(fr),s.x+PW/2-24-cam,s.y+PH-48,48,48,s.face<0)}
        drawParts(g,s.parts,cam);pops(g,s.pops,cam);
        if(s.hint>0)bubble(g,"Потрібен ключ!",s.door.x-cam+15,s.door.y-T-6);
        hearts(g,s.lives,3,8,8);spr(g,P("coin_gold"),90,9,22,22);txt(g,"×"+s.coins,114,21,18,"#fff","left");
        g.globalAlpha=s.hasKey?1:.3;spr(g,P("hud_key_yellow"),W-36,8,26,26);g.globalAlpha=1;
        if(s.t<4&&s.state==="play")txt(g,"Знайди ключ і дійди до дверей →",W/2,48,14,"#fff");
        if(s.state==="over")panel(g,"Ой, життя скінчились","Пробіл — ще раз","#ff8a80");
        if(s.state==="win")panel(g,"Рівень пройдено!","Монет: "+s.coins+" з "+s.coinsL.length+"   ·   Пробіл — ще раз");
      }
    }
  }
});
