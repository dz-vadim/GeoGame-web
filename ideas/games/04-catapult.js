game({
  title:"Катапульта",lessons:"5–6 уроків",lvl:"середньо",
  ctrl:"тягни зеленого прибульця мишкою або пальцем назад і відпусти",
  desc:"Фізична головоломка: тягнеш снаряд, відпускаєш, і він летить у вежу з дерев'яних блоків. Треба збити всіх прибульців за три постріли.",
  neu:["Перетягування мишкою (drag)","Rigidbody2D, AddForce, маса","Фізичні матеріали (тертя, пружність)","Сила удару: relativeVelocity","Лінія прицілу"],
  old:["Префаби блоків, теги","Частинки при знищенні","Очки й екран перемоги"],
  skins:[{name:"Дерево",art:'Kenney <a href="https://kenney.nl/assets/physics-assets">Physics Assets</a> (CC0), фізика — Matter.js'},{name:"Камінь і скло",art:'Kenney <a href="https://kenney.nl/assets/physics-assets">Physics Assets</a> (CC0), фізика — Matter.js'}],
  assets:["wood_square","wood_plank","wood_pillar","stone_square","alienGreen_round","alienPink_round","alienBlue_round","colored_grass","stone_sq","stone_plank","stone_pillar","glass_sq","glass_plank","glass_pillar","alienBeige_round","alienYellow_round","colored_desert"].map(n=>"img/phys/"+n+".png").concat(["img/np/terrain_grass_block_top.png"]),
  make(skin=0){
    const SK=skin===1?{wood_pillar:"stone_pillar",wood_plank:"glass_plank",wood_square:"glass_sq",alienPink_round:"alienBeige_round",alienBlue_round:"alienYellow_round",colored_grass:"colored_desert"}:{};
    const M=window.Matter,P=n=>"img/phys/"+(SK[n]||n)+".png";let s;const GT=H-22,SL={x:80,y:GT-64},MAXP=72;
    function box(x,y,w,h,n,o={}){const b=M.Bodies.rectangle(x,y,w,h,Object.assign({friction:.7,restitution:.05,density:.0015},o));b.spr=P(n);b.w=w;b.h=h;M.Composite.add(s.world,b);return b}
    function target(x,y){const b=M.Bodies.circle(x,y,14,{friction:.5,restitution:.2,density:.001});b.spr=P(s.targets.length%2?"alienBlue_round":"alienPink_round");b.w=b.h=28;b.target=true;M.Composite.add(s.world,b);s.targets.push(b)}
    function predict(g,vx,vy,x,y){g.fillStyle="rgba(255,255,255,.85)";for(let i=0;i<46;i++){x+=vx;y+=vy;vy+=.2778;vx*=.99;vy*=.99;if(i%3===2){g.beginPath();g.arc(x,y,2.2-i/40,0,7);g.fill()}}}
    return{
      reset(){if(!M){s={nolib:true};return}
        s={engine:M.Engine.create(),targets:[],parts:[],pops:[],shots:3,ready:true,aim:null,flying:null,flyT:0,score:0,t:0,acc:0,state:"play",endT:0};
        s.world=s.engine.world;
        M.Composite.add(s.world,[M.Bodies.rectangle(W/2,GT+30,W*3,60,{isStatic:true,friction:.9}),M.Bodies.rectangle(W+30,0,40,H*4,{isStatic:true})]);
        const px=290;box(px,GT-47,26,94,"wood_pillar");box(px+70,GT-47,26,94,"wood_pillar");target(px+35,GT-14);
        box(px+35,GT-107,112,26,"wood_plank");box(px+14,GT-135,30,30,"wood_square");box(px+56,GT-135,30,30,"wood_square");target(px+35,GT-165);
        const qx=430;box(qx,GT-15,32,30,"stone_square",{density:.004});box(qx,GT-45,30,30,"wood_square");box(qx,GT-75,30,30,"wood_square");target(qx,GT-104);
        M.Events.on(s.engine,"collisionStart",e=>{if(s.t<1)return;for(const p of e.pairs)for(const [a,b] of [[p.bodyA,p.bodyB],[p.bodyB,p.bodyA]])
          if(a.target&&!a.dead){const rv=Math.hypot(a.velocity.x-b.velocity.x,a.velocity.y-b.velocity.y);if(rv>3.2)a.dead=true}});
      },
      pointer(type,x,y){if(!s||s.nolib)return;
        if(s.state!=="play"){if(type==="down")this.reset();return}
        if(type==="down"&&s.ready&&Math.hypot(x-SL.x,y-SL.y)<46)s.aim={x:SL.x,y:SL.y};
        if(type==="move"&&s.aim){let dx=x-SL.x,dy=y-SL.y;const l=Math.hypot(dx,dy);if(l>MAXP){dx*=MAXP/l;dy*=MAXP/l}s.aim={x:SL.x+dx,y:SL.y+dy}}
        if((type==="up"||type==="leave")&&s.aim){const a=s.aim;s.aim=null;if(Math.hypot(a.x-SL.x,a.y-SL.y)<12)return;
          const b=M.Bodies.circle(a.x,a.y,13,{density:.004,restitution:.35,friction:.5});b.spr=P("alienGreen_round");b.w=b.h=26;M.Composite.add(s.world,b);
          M.Body.setVelocity(b,{x:(SL.x-a.x)*.23,y:(SL.y-a.y)*.23});s.flying=b;s.flyT=0;s.shots--;s.ready=false}},
      update(dt){if(s.nolib)return;
        s.parts=stepParts(s.parts,dt);s.pops=stepPops(s.pops,dt);
        if(inp.hit("KeyR"))return this.reset();
        if(s.state!=="play"){if(inp.hit("Space"))this.reset();return}
        s.t+=dt;s.acc+=dt;let n=0;while(s.acc>=1/60&&n<3){M.Engine.update(s.engine,1000/60);s.acc-=1/60;n++}if(n===3)s.acc=0;
        for(const b of s.targets){if(!b.dead&&(b.position.y>H+40||b.position.x<-40||b.position.x>W+60))b.dead=true;
          if(b.dead&&!b.gone){b.gone=true;M.Composite.remove(s.world,b);s.score+=100;burst(s.parts,b.position.x,b.position.y,["#ff8ad8","#8ad8ff","#fff"],22,200);pop(s.pops,b.position.x,b.position.y-14,"+100")}}
        const left=s.targets.filter(b=>!b.gone).length;
        if(s.flying){s.flyT+=dt;const f=s.flying,sp=Math.hypot(f.velocity.x,f.velocity.y);
          if(s.flyT>5||(s.flyT>1.2&&sp<.25)||f.position.x>W+40||f.position.y>H+40){s.flying=null;if(left&&s.shots>0)s.ready=true}}
        if(!left){s.endT+=dt;if(s.endT>.7){s.state="win";s.score+=s.shots*200}}
        else if(!s.flying&&s.shots===0&&!s.ready){s.endT+=dt;if(s.endT>1.2)s.state="lose"}
      },
      draw(g){
        g.fillStyle="#cfe7f5";g.fillRect(0,0,W,H);
        if(s.nolib){txt(g,"Не вдалося завантажити lib/matter.min.js",W/2,H/2,16);return}
        for(let x=0;x<W;x+=340)spr(g,P("colored_grass"),x,-30,340,340);
        for(let x=0;x<W;x+=30)spr(g,"img/np/terrain_grass_block_top.png",x,GT,30,30);
        g.lineCap="round";g.strokeStyle="#6b4423";g.lineWidth=7;g.beginPath();g.moveTo(SL.x,GT);g.lineTo(SL.x,SL.y+18);g.lineTo(SL.x+11,SL.y-6);g.moveTo(SL.x,SL.y+18);g.lineTo(SL.x-11,SL.y-6);g.stroke();
        const bp=s.aim||(s.ready?SL:null);
        if(s.aim){g.strokeStyle="#3b2414";g.lineWidth=3;g.beginPath();g.moveTo(SL.x+11,SL.y-6);g.lineTo(bp.x,bp.y);g.stroke();predict(g,(SL.x-bp.x)*.23,(SL.y-bp.y)*.23,bp.x,bp.y)}
        for(const b of M.Composite.allBodies(s.world)){if(!b.spr)continue;g.save();g.translate(b.position.x,b.position.y);g.rotate(b.angle);spr(g,b.spr,-b.w/2,-b.h/2,b.w,b.h);g.restore()}
        if(bp)spr(g,P("alienGreen_round"),bp.x-13,bp.y-13,26,26);
        if(s.aim){g.strokeStyle="#3b2414";g.lineWidth=3;g.beginPath();g.moveTo(SL.x-11,SL.y-6);g.lineTo(bp.x,bp.y);g.stroke()}
        drawParts(g,s.parts);pops(g,s.pops);
        txt(g,"Очки: "+s.score,12,20,20,"#fff","left");
        for(let i=0;i<s.shots;i++)spr(g,P("alienGreen_round"),W-30-i*26,8,22,22);
        if(s.t<3&&s.ready&&!s.aim&&s.shots===3)txt(g,"Тягни зеленого назад і відпусти",W/2,52,15,"#fff");
        if(s.state==="win")panel(g,"Усі прибульці збиті!","Очки: "+s.score+"   ·   клік — ще раз");
        if(s.state==="lose")panel(g,"Постріли скінчились","клік — ще раз","#ff8a80");
      }
    }
  }
});
