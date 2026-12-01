game({
  title:"Нескінченний раннер",lessons:"4–5 уроків",lvl:"легко-середньо",
  ctrl:"<kbd>Пробіл</kbd> / <kbd>↑</kbd> / клік або дотик — стрибок",
  desc:"Герой біжить без кінця. Перестрибуй ями й шипи, стрибай повзучим ворогам на голову, а летючих краще оббігти знизу.",
  neu:["Генерація рівня з шматків-префабів","Видалення того, що лишилось позаду","Паралакс-фон у кілька шарів","Швидкість зростає з часом"],
  old:["Біг, стрибок і смерть гравця","Шипи, монети, рестарт","Стрибок на ворога (як пад)"],
  skins:[{name:"Kenney",art:'Kenney <a href="https://kenney.nl/assets/new-platformer-pack">New Platformer Pack</a> (CC0)'},
    {name:"Sunny Land",pixel:true,art:'<a href="https://opengameart.org/content/sunny-land-2d-pixel-art-pack">Sunny Land</a> від ansimuz (CC0)'}],
  assets:["img/sunny/payer-run.png","img/sunny/player-jump.png","img/sunny/player-hurt.png","img/sunny/cherry.png","img/sunny/gem.png","img/sunny/oposum.png","img/sunny/eagle-attack.png","img/sunny/enemy-deadth.png","img/sunny/back.png","img/sunny/middle.png","img/sunny/tileset.png","img/sunny/prop_spikes.png","img/sunny/prop_bush.png","img/sunny/prop_rock.png"].concat(["character_beige_idle","character_beige_walk_a","character_beige_walk_b","character_beige_jump","character_beige_hit","terrain_grass_block_top","terrain_grass_block_center","spikes","coin_gold","gem_blue","slime_normal_walk_a","slime_normal_walk_b","slime_normal_flat","bee_a","bee_b","bush","rock","background_color_hills"].map(n=>"img/np/"+n+".png")),
  make(skin=0){
    let s;const GY=H-48,PX=100,TS="img/sunny/tileset.png",K=skin===0,N=n=>"img/np/"+n+".png";
    function chunk(){const x=s.genX,r=Math.random(),easy=s.genX<900;
      const items=(cx,cy)=>{for(let i=0;i<3;i++)s.items.push({x:cx+(i-1)*30,y:cy,k:Math.random()<.2?"gem":"cherry"})};
      if(easy||r<.25){const w=rndi(5,9)*32;s.ground.push({x,w});if(Math.random()<.6)items(x+w/2,GY-40);if(Math.random()<.5)s.deco.push({x:x+rnd(20,w-40),k:pick(["bush","rock"])});s.genX+=w}
      else if(r<.5){const w=rndi(4,6)*32,gap=rndi(2,3)*32;s.ground.push({x,w});items(x+w+gap/2,GY-100);s.genX+=w+gap}
      else if(r<.68){const w=rndi(7,9)*32,n=rndi(1,2),sx=x+Math.floor(w/64)*32;s.ground.push({x,w});for(let i=0;i<n;i++)s.spikes.push({x:sx+i*30});s.items.push({x:sx+n*15,y:GY-112,k:"gem"});s.genX+=w}
      else if(r<.86){const w=rndi(8,11)*32;s.ground.push({x,w});s.enemies.push({k:"op",x:x+w*.7,y:GY,alive:true,t:0,min:x+26,max:x+w-26,dir:-1});s.genX+=w}
      else{const w=rndi(8,11)*32;s.ground.push({x,w});s.enemies.push({k:"eagle",x:x+w*.6,y:GY-84,alive:true,t:0});items(x+w*.25,GY-40);s.genX+=w}}
    function die(){if(s.over)return;s.over=true;s.vy=-380;const sc=score();if(sc>s.best){s.best=sc;store.set("run",sc)}}
    const score=()=>Math.floor(s.cam/32)+s.coins*5;
    return{
      reset(){s={cam:0,py:GY,vy:0,onG:true,coy:.1,buf:0,ground:[{x:-64,w:700}],spikes:[],items:[],enemies:[],deco:[],genX:636,t:0,coins:0,over:false,parts:[],pops:[],dead:[],click:false,best:store.get("run")};
        while(s.genX<W+200)chunk()},
      pointer(type){if(type==="down"){if(s.over)this.reset();else s.click=true}},
      update(dt){
        s.parts=stepParts(s.parts,dt);s.pops=stepPops(s.pops,dt);s.t+=dt;
        for(const d of s.dead)d.t+=dt;s.dead=s.dead.filter(d=>d.t<.5);
        if(s.over){s.vy+=1500*dt;s.py+=s.vy*dt;if(inp.hit("Space","ArrowUp","KeyW","KeyR"))this.reset();return}
        if(inp.hit("KeyR"))return this.reset();
        const sp=Math.min(420,220+s.t*5);s.cam+=sp*dt;
        while(s.genX<s.cam+W+200)chunk();
        const keep=o=>o.x>s.cam-120;s.ground=s.ground.filter(o=>o.x+o.w>s.cam-80);s.spikes=s.spikes.filter(keep);s.items=s.items.filter(o=>keep(o)&&!o.got);s.enemies=s.enemies.filter(keep);s.deco=s.deco.filter(keep);
        if(inp.hit("Space","ArrowUp","KeyW")||s.click)s.buf=.13;s.click=false;s.buf-=dt;
        const wx=s.cam+PX,sup=s.ground.some(o=>wx+9>o.x&&wx-9<o.x+o.w);
        if(s.onG&&!sup)s.onG=false;
        if(s.onG)s.coy=.09;else s.coy-=dt;
        if(s.buf>0&&s.coy>0){s.vy=-640;s.onG=false;s.coy=0;s.buf=0}
        if(!s.onG){s.vy+=1900*dt;const ny=s.py+s.vy*dt;
          if(sup&&s.vy>=0&&s.py<=GY+1&&ny>=GY){s.py=GY;s.vy=0;s.onG=true}else s.py=ny}
        if(s.py>GY+4&&sup)return die();
        if(s.py>H+60)return die();
        const pb={x:wx-11,y:s.py-28,w:22,h:28};
        for(const k of s.spikes)if(ov(pb,{x:k.x+4,y:GY-16,w:22,h:16}))return die();
        for(const e of s.enemies){if(!e.alive)continue;e.t+=dt;
          let hb;if(e.k==="op"){e.x+=e.dir*50*dt;if(e.x<e.min){e.x=e.min;e.dir=1}if(e.x>e.max){e.x=e.max;e.dir=-1}hb={x:e.x-24,y:GY-34,w:48,h:34}}else{e.y=GY-90+Math.sin(e.t*3)*8;hb={x:e.x-26,y:e.y-26,w:52,h:40}}
          if(ov(pb,hb)){if(s.vy>0&&s.py-hb.y<18){e.alive=false;s.vy=-480;s.dead.push({x:e.x,y:hb.y+hb.h/2,t:0,k:e.k});pop(s.pops,e.x,hb.y-10,"+20");s.coins+=4}else return die()}}
        for(const c of s.items)if(Math.abs(c.x-wx)<22&&Math.abs(c.y-(s.py-16))<28){c.got=true;s.coins+=c.k==="gem"?3:1;burst(s.parts,c.x,c.y,c.k==="gem"?["#ffe3f8","#ff7ad9"]:["#ff4d6d","#ffd166"],8);pop(s.pops,c.x,c.y-10,c.k==="gem"?"+15":"+5")}
      },
      draw(g){
        const c=s.cam;
        if(K){g.fillStyle="#cfeaf6";g.fillRect(0,0,W,H);for(let x=-((c*.3)%300);x<W;x+=300)spr(g,N("background_color_hills"),Math.floor(x),0,300,300);
          for(const d of s.deco)spr(g,N(d.k),Math.round(d.x-c),GY-32,32,32);
          for(const o of s.ground)for(let x=o.x;x<o.x+o.w;x+=32){const sx=Math.round(x-c);if(sx<-32||sx>W)continue;spr(g,N("terrain_grass_block_top"),sx,GY,32,32);spr(g,N("terrain_grass_block_center"),sx,GY+32,32,32)}
          for(const k of s.spikes)spr(g,N("spikes"),Math.round(k.x-c),GY-32,32,32);
          for(const o of s.items)spr(g,N(o.k==="gem"?"gem_blue":"coin_gold"),Math.round(o.x-c)-13,Math.round(o.y)-13+Math.sin(s.t*6+o.x)*2,26,26);
          for(const e of s.enemies){if(!e.alive)continue;const sx=Math.round(e.x-c),f=Math.floor(e.t*7)%2;
            if(e.k==="op")spr(g,N(f?"slime_normal_walk_a":"slime_normal_walk_b"),sx-24,GY-46,48,48,e.dir>0);else spr(g,N(f?"bee_a":"bee_b"),sx-28,Math.round(e.y)-34,56,56)}
          for(const d of s.dead){g.globalAlpha=clamp(1-d.t*2,0,1);if(d.k==="op")spr(g,N("slime_normal_flat"),Math.round(d.x-c)-24,GY-46,48,48);else spr(g,N("bee_a"),Math.round(d.x-c)-28,Math.round(d.y)-28+d.t*120,56,56);g.globalAlpha=1}
          const fr=s.over?"character_beige_hit":!s.onG?"character_beige_jump":(Math.floor(s.t*10)%2?"character_beige_walk_a":"character_beige_walk_b");
          spr(g,N(fr),PX-31,Math.round(s.py)-62,62,62)}
        else{
          // parallax
          for(let i=-1;i<2;i++){const x=Math.floor(-((c*.15)%480))+i*480;spr(g,"img/sunny/back.png",x,0,480,300)}
          for(let i=-1;i<4;i++){const x=Math.floor(-((c*.4)%176))+i*176;spr(g,"img/sunny/middle.png",x,-10,176,368)}
          for(const d of s.deco){const k=d.k,w=k==="bush"?92:56,h=k==="bush"?56:30;spr(g,"img/sunny/prop_"+k+".png",Math.round(d.x-c),GY-h,w,h)}
          for(const o of s.ground){for(let x=o.x;x<o.x+o.w;x+=32){const sx=Math.round(x-c);if(sx<-32||sx>W)continue;
            const left=x===o.x,right=x+32>=o.x+o.w;crop(g,TS,left?16:right?80:48,16,16,16,sx,GY,32,32);crop(g,TS,left?16:right?80:48,48,16,16,sx,GY+32,32,32)}}
          for(const k of s.spikes)spr(g,"img/sunny/prop_spikes.png",Math.round(k.x-c),GY-20,30,20);
          for(const o of s.items){const k=o.k==="gem";frame(g,"img/sunny/"+o.k+".png",k?15:21,k?13:21,s.t*10,Math.round(o.x-c)-(k?15:21),Math.round(o.y)-(k?13:21),k?30:42,k?26:42)}
          for(const e of s.enemies){if(!e.alive)continue;const sx=Math.round(e.x-c);
            if(e.k==="op")frame(g,"img/sunny/oposum.png",36,28,e.t*10,sx-36,GY-56,72,56,e.dir>0);else frame(g,"img/sunny/eagle-attack.png",40,41,e.t*8,sx-40,Math.round(e.y)-48,80,82)}
          for(const d of s.dead)frame(g,"img/sunny/enemy-deadth.png",40,41,d.t*12,Math.round(d.x-c)-40,Math.round(d.y)-41,80,82);
          const fy=Math.round(s.py)-62;
          if(s.over)frame(g,"img/sunny/player-hurt.png",33,32,s.t*6,PX-33,fy,66,64);
          else if(!s.onG)frame(g,"img/sunny/player-jump.png",33,32,s.vy<0?0:1,PX-33,fy,66,64);
          else frame(g,"img/sunny/payer-run.png",33,32,s.t*14,PX-33,fy,66,64);
}
        drawParts(g,s.parts,c);pops(g,s.pops,c);
        txt(g,Math.floor(s.cam/32)+" м",12,20,20,"#fff","left");txt(g,(K?"Монети: ":"Ягоди: ")+s.coins+"   Рекорд: "+s.best,12,44,13,"#fff","left");
        if(s.over)panel(g,"Ой!","Очки: "+score()+"   ·   Пробіл або клік — ще раз");
      }
    }
  }
});
