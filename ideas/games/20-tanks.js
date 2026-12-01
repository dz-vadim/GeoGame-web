game({
  title:"Танки на двох",lessons:"5–6 уроків",lvl:"середньо",isNew:true,
  ctrl:"Синій: <kbd>W</kbd> <kbd>S</kbd> їхати, <kbd>A</kbd> <kbd>D</kbd> повертати, <kbd>Пробіл</kbd> постріл · Червоний: стрілки + <kbd>Enter</kbd> (або бот); на телефоні — кнопки внизу",
  touch:[{key:"KeyA",x:24,y:H-24,r:21,icon:"↺"},{key:"KeyD",x:70,y:H-24,r:21,icon:"↻"},{key:"KeyW",x:116,y:H-24,r:21,icon:"▲"},{key:"Space",x:162,y:H-24,r:21,icon:"💥"},
    {key:"Enter",x:W-162,y:H-24,r:21,icon:"💥"},{key:"ArrowUp",x:W-116,y:H-24,r:21,icon:"▲"},{key:"ArrowLeft",x:W-70,y:H-24,r:21,icon:"↺"},{key:"ArrowRight",x:W-24,y:H-24,r:21,icon:"↻"}],
  desc:"Два танки на одній клавіатурі. Снаряди відскакують від стін один раз, дерев'яні ящики можна розбити, а за деревами й металом — сховатися. Хто першим виграє 3 раунди, той і переміг. Якщо грати нема з ким, червоним керує бот.",
  neu:["Рух «танком»: поворот + вперед/назад","Снаряд із відскоком від стін (Vector2.Reflect)","Руйнівні перешкоди зі здоров'ям","Раунди й рахунок матчу","Бот, який цілиться в гравця"],
  old:["Два гравці з різними клавішами (як футбол)","Частинки вибухів","Тригери й теги"],
  skins:[{name:"Трава",art:'Kenney <a href="https://kenney.nl/assets/top-down-tanks-redux">Top-down Tanks Redux</a> (CC0)'},{name:"Пісок",art:'Kenney <a href="https://kenney.nl/assets/top-down-tanks-redux">Top-down Tanks Redux</a> (CC0)'}],
  assets:["tankBody_blue","tankBody_red","tankBody_green","tankBlue_barrel1","tankRed_barrel1","tankGreen_barrel1","tileGrass1","tileGrass2","tileSand1","treeGreen_large","treeGreen_small","crateWood","crateMetal","barricadeWood","sandbagBrown","bulletBlue1","bulletRed1","explosion1","explosion2","explosion3","explosion4","explosion5","oilSpill_large","barrelRed_top"].map(n=>"img/tanks/"+n+".png"),
  make(skin=0){
    const P=n=>"img/tanks/"+n+".png",SAND=skin===1,TR=13,WIN=3;let s;
    const MAP=[{k:"metal",x:240,y:150,w:28,h:28},{k:"metal",x:240,y:122,w:28,h:28},{k:"metal",x:240,y:178,w:28,h:28},
      {k:"tree",x:120,y:70,r:22},{k:"tree",x:360,y:230,r:22},{k:"tree",x:150,y:240,r:16},{k:"tree",x:330,y:60,r:16}];
    function level(){s.walls=MAP.map(o=>({...o}));
      for(const [x,y] of [[170,150],[310,150],[240,60],[240,240],[90,170],[390,130]])s.walls.push({k:"crate",x,y,w:28,h:28,hp:2});
      s.p=[{x:50,y:150,a:Math.PI/2,body:"tankBody_blue",gun:"tankBlue_barrel1",bul:"bulletBlue1",cd:0,hp:3,keys:{f:"KeyW",b:"KeyS",l:"KeyA",r:"KeyD",fire:["Space"]}},
        {x:W-50,y:150,a:-Math.PI/2,body:"tankBody_red",gun:"tankRed_barrel1",bul:"bulletRed1",cd:0,hp:3,keys:{f:"ArrowUp",b:"ArrowDown",l:"ArrowLeft",r:"ArrowRight",fire:["Enter","NumpadEnter"]}}];
      s.bul=[];s.freeze=1}
    const fwd=a=>({x:Math.sin(a),y:-Math.cos(a)});
    function blocked(x,y,r){if(x<r||y<r||x>W-r||y>H-r)return true;for(const o of s.walls){if(o.dead)continue;
      if(o.k==="tree"){if(dist(x,y,o.x,o.y)<o.r+r-6)return true}else if(Math.abs(x-o.x)<o.w/2+r&&Math.abs(y-o.y)<o.h/2+r)return true}return false}
    function shoot(p){const f=fwd(p.a);s.bul.push({x:p.x+f.x*20,y:p.y+f.y*20,vx:f.x*260,vy:f.y*260,img:p.bul,from:p,bounce:1,t:3});burst(s.parts,p.x+f.x*22,p.y+f.y*22,"#ffe7a0",5,80)}
    function boom(x,y){s.booms.push({x,y,t:0})}
    return{
      reset(){s={score:[0,0],t:0,parts:[],booms:[],botOff:0,state:"play",banner:"",bannerT:0,roundT:0,best:0};level()},
      pointer(type){if(type==="down"&&s.state==="over")this.reset()},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt,0);for(const b of s.booms)b.t+=dt;s.booms=s.booms.filter(b=>b.t<.5);s.bannerT-=dt;
        if(inp.hit("KeyR"))return this.reset();
        if(s.state==="over"){if(inp.hit("Space","Enter"))this.reset();return}
        if(s.roundT>0){s.roundT-=dt;if(s.roundT<=0){if(Math.max(...s.score)>=WIN)s.state="over";else level()}return}
        if(s.freeze>0){s.freeze-=dt;return}
        if(inp.down("ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Enter"))s.botOff=8;s.botOff-=dt;
        s.p.forEach((p,i)=>{if(p.hp<=0)return;p.cd-=dt;let F=inp.down(p.keys.f),B=inp.down(p.keys.b),L=inp.down(p.keys.l),R=inp.down(p.keys.r),FI=inp.hit(...p.keys.fire);
          if(i===1&&s.botOff<=0){const o=s.p[0],want=Math.atan2(o.x-p.x,-(o.y-p.y));let da=want-p.a;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
            L=da<-.08;R=da>.08;const d=dist(o.x,o.y,p.x,p.y);F=d>150&&Math.abs(da)<.6;B=d<70;FI=Math.abs(da)<.15&&Math.random()<.05;
            if(p.stuck>.6){L=true;F=false;B=true}}
          p.a+=((R?1:0)-(L?1:0))*2.6*dt;const f=fwd(p.a),v=(F?110:0)-(B?70:0),nx=p.x+f.x*v*dt,ny=p.y+f.y*v*dt;
          const ox=p.x,oy=p.y;if(!blocked(nx,p.y,TR))p.x=nx;if(!blocked(p.x,ny,TR))p.y=ny;p.stuck=(v&&Math.hypot(p.x-ox,p.y-oy)<.2)?(p.stuck||0)+dt:0;
          if(FI&&p.cd<=0&&s.bul.filter(b=>b.from===p).length<3){p.cd=.45;shoot(p)}});
        {const [a,b]=s.p,d=dist(a.x,a.y,b.x,b.y);if(d<TR*2&&d>0){const nx=(b.x-a.x)/d,ny=(b.y-a.y)/d,push=(TR*2-d)/2;a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push}}
        for(const b of s.bul){b.t-=dt;let nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;
          const hitX=blocked(nx,b.y,3),hitY=blocked(b.x,ny,3);
          if(hitX||hitY){const o=s.walls.find(o=>!o.dead&&o.k==="crate"&&Math.abs(nx-o.x)<o.w/2+3&&Math.abs(ny-o.y)<o.h/2+3);
            if(o){o.hp--;boom(nx,ny);b.t=0;if(o.hp<=0){o.dead=true;burst(s.parts,o.x,o.y,["#a0703a","#d9a86a","#555"],18,160)}continue}
            if(b.bounce>0){b.bounce--;if(hitX)b.vx*=-1;if(hitY)b.vy*=-1;if(!hitX&&!hitY){b.vx*=-1;b.vy*=-1}continue}else{b.t=0;burst(s.parts,b.x,b.y,"#ccc",5,60);continue}}
          b.x=nx;b.y=ny;
          for(const p of s.p)if(p.hp>0&&(p!==b.from||b.bounce===0)&&dist(b.x,b.y,p.x,p.y)<TR+2){b.t=0;p.hp--;boom(b.x,b.y);
            if(p.hp<=0){boom(p.x,p.y);burst(s.parts,p.x,p.y,["#ff9f43","#ffe066","#444"],30,200);const w=s.p.indexOf(p)===0?1:0;s.score[w]++;s.roundT=1.8;s.banner=(w?"Червоний":"Синій")+" виграв раунд!";s.bannerT=1.8}}}
        s.bul=s.bul.filter(b=>b.t>0);
      },
      draw(g){
        tileFill(g,P(SAND?"tileSand1":"tileGrass1"),0,0,W,H,64);
        spr(g,P("oilSpill_large"),200,40,40,30);
        for(const o of s.walls){if(o.dead)continue;if(o.k==="tree")spr(g,P(o.r>18?"treeGreen_large":"treeGreen_small"),o.x-o.r-4,o.y-o.r-4,o.r*2+8,o.r*2+8);
          else{spr(g,P(o.k==="metal"?"crateMetal":"crateWood"),o.x-o.w/2,o.y-o.h/2,o.w,o.h);if(o.k==="crate"&&o.hp<2){g.strokeStyle="rgba(0,0,0,.5)";g.lineWidth=1.5;g.beginPath();g.moveTo(o.x-8,o.y-9);g.lineTo(o.x+2,o.y);g.lineTo(o.x-3,o.y+9);g.stroke()}}}
        for(const b of s.bul)rot(g,P(b.img),b.x,b.y,5,12,Math.atan2(b.vx,-b.vy));
        for(const p of s.p){if(p.hp<=0)continue;rot(g,P(p.body),p.x,p.y,30,30,p.a+Math.PI);
          g.save();g.translate(p.x,p.y);g.rotate(p.a+Math.PI);spr(g,P(p.gun),-4.5,-2,9,22);g.restore();
          for(let i=0;i<3;i++){g.fillStyle=i<p.hp?(p===s.p[0]?"#5aa0ff":"#ff5a5a"):"rgba(0,0,0,.3)";g.fillRect(p.x-12+i*9,p.y-24,7,3)}}
        for(const b of s.booms)spr(g,P("explosion"+(1+Math.min(4,Math.floor(b.t*10)))),b.x-16,b.y-16,32,32);
        drawParts(g,s.parts);
        rrect(g,W/2-56,4,112,28,9);g.fillStyle="rgba(20,24,40,.6)";g.fill();txt(g,s.score[0]+" : "+s.score[1],W/2,18,20,"#fff");
        txt(g,"Синій",W/2-64,18,13,"#9fc8ff","right");txt(g,"Червоний",W/2+64,18,13,"#ffb0b0","left");
        if(s.botOff<=0&&s.state==="play")txt(g,"Червоним керує бот (стрілки — грати вдвох)",W/2,44,11,"#fff");
        if(s.freeze>0&&s.roundT<=0)txt(g,"Раунд "+(s.score[0]+s.score[1]+1),W/2,H/2,30,"#ffe066");
        if(s.bannerT>0)txt(g,s.banner,W/2,H/2,26,"#ffe066");
        if(s.state==="over")panel(g,(s.score[0]>s.score[1]?"Синій":"Червоний")+" переміг!",s.score[0]+" : "+s.score[1]+"   ·   Пробіл або клік — ще раз");
      }
    }
  }
});
