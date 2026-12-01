game({
  title:"Ловець",lessons:"3–4 уроки",lvl:"легко",
  ctrl:"<kbd>←</kbd> <kbd>→</kbd>, мишка або палець",
  desc:"Герой ловить смаколики й скарби, що падають з неба, і тікає від небезпечних куль. Що довше граєш, то швидше все падає.",
  neu:["Спавнер: Instantiate + таймер","Random.Range — випадкове місце","Анімація зі спрайтшита (Animator)","Життя і рекорд (PlayerPrefs)"],
  old:["Префаби, теги, OnTriggerEnter","Лічильник і текст (як зірки)","Частинки й звуки"],
  skins:[{name:"Жабка й фрукти",pixel:true,art:'<a href="https://pixelfrog-assets.itch.io/pixel-adventure-1">Pixel Adventure 1</a> від Pixel Frog (CC0)'},{name:"Kenney: монети",art:'Kenney <a href="https://kenney.nl/assets/new-platformer-pack">New Platformer Pack</a> (CC0)'}],
  assets:["img/pa/frog_idle.png","img/pa/frog_run.png","img/pa/frog_hit.png","img/pa/apple.png","img/pa/bananas.png","img/pa/cherries.png","img/pa/melon.png","img/pa/strawberry.png","img/pa/collected.png","img/pa/spiked_ball.png","img/pa/bg_yellow.png","img/pa/terrain.png"].concat(["character_beige_idle","character_beige_walk_a","character_beige_walk_b","character_beige_hit","coin_gold","gem_blue","bomb","background_color_hills","terrain_grass_block_top"].map(n=>"img/np/"+n+".png")),
  make(skin=0){
    const K=skin===1,N=n=>"img/np/"+n+".png";
    let s;const GY=H-40,FRUITS=["apple","bananas","cherries","strawberry"];
    return{
      reset(){s={x:W/2,items:[],fx:[],t:0,spawn:.6,score:0,lives:3,over:false,parts:[],pops:[],face:1,anim:0,moving:false,px:null,shake:0,hit:0,best:store.get("catch")}},
      pointer(type,x){if(type==="move"||type==="down")s.px=x;if(type==="down"&&s.over)this.reset()},
      update(dt){
        s.parts=stepParts(s.parts,dt);s.pops=stepPops(s.pops,dt);s.shake=Math.max(0,s.shake-dt);s.anim+=dt;s.hit-=dt;
        for(const f of s.fx)f.t+=dt;s.fx=s.fx.filter(f=>f.t<.35);
        if(s.over){if(inp.hit("Space","KeyR"))this.reset();return}
        if(inp.hit("KeyR"))return this.reset();
        let v=0;
        if(inp.down("ArrowLeft","KeyA")){v=-1;s.px=null}
        if(inp.down("ArrowRight","KeyD")){v=1;s.px=null}
        if(s.px!=null){const d=s.px-s.x;v=Math.abs(d)>6?Math.sign(d):0}
        s.x=clamp(s.x+v*290*dt,22,W-22);s.moving=!!v;if(v)s.face=v;
        s.t+=dt;s.spawn-=dt;
        if(s.spawn<=0){const r=Math.random(),type=r<.24?"ball":r<.34?"melon":pick(FRUITS);
          s.items.push({x:rnd(24,W-24),y:-24,vy:rnd(90,140)+s.t*3,type,spin:rnd(-3,3),a:0});s.spawn=Math.max(.32,.95-s.t*.012)}
        for(const it of s.items){it.y+=it.vy*dt;it.a+=it.spin*dt;
          if(!it.dead&&it.y>GY-58&&it.y<GY-10&&Math.abs(it.x-s.x)<28){it.dead=true;
            if(it.type==="ball"){s.lives--;s.hit=.5;s.shake=.3;burst(s.parts,it.x,it.y,["#ff6b5b","#cfd6e4","#333"],24,220);pop(s.pops,it.x,it.y-14,"-1 ♥","#ff8a80");
              if(s.lives<=0){s.over=true;if(s.score>s.best){s.best=s.score;store.set("catch",s.score)}}}
            else{const add=it.type==="melon"?3:1;s.score+=add;s.fx.push({x:it.x,y:it.y,t:0});pop(s.pops,it.x,it.y-12,"+"+add)}}
          if(!it.dead&&it.y>GY-6){it.dead=true;burst(s.parts,it.x,GY,it.type==="ball"?["#999","#666"]:["#e5533d","#f4b13e"],6,90)}}
        s.items=s.items.filter(i=>!i.dead);
      },
      draw(g){
        g.save();if(s.shake>0)g.translate(Math.round(rnd(-4,4)),Math.round(rnd(-3,3)));
        if(K){g.fillStyle="#d4ecf7";g.fillRect(-10,-10,W+20,H+20);for(let x=0;x<W;x+=300)spr(g,N("background_color_hills"),x,0,300,300);
          for(let x=0;x<W;x+=32)spr(g,N("terrain_grass_block_top"),x,GY,40,40);
          for(const it of s.items)spr(g,N(it.type==="ball"?"bomb":it.type==="melon"?"gem_blue":"coin_gold"),it.x-17,it.y-17,34,34);
          for(const f of s.fx){g.globalAlpha=1-f.t*3;g.strokeStyle="#ffe066";g.lineWidth=3;g.beginPath();g.arc(f.x,f.y,8+f.t*60,0,7);g.stroke();g.globalAlpha=1}
          const fr=s.hit>0||s.over?"character_beige_hit":!s.moving?"character_beige_idle":(Math.floor(s.anim*10)%2?"character_beige_walk_a":"character_beige_walk_b");
          spr(g,N(fr),s.x-36,GY-72,72,72,s.face<0)}else{
        tileFill(g,"img/pa/bg_yellow.png",-8,-8,W+16,H+16,64,-s.anim*12,-s.anim*12);
        for(let x=0;x<W;x+=32){crop(g,"img/pa/terrain.png",112,0,16,16,x,GY,32,32);crop(g,"img/pa/terrain.png",112,16,16,16,x,GY+32,32,32)}
        for(const it of s.items){if(it.type==="ball"){g.save();g.translate(it.x,it.y);g.rotate(it.a);spr(g,"img/pa/spiked_ball.png",-18,-18,36,36);g.restore()}
          else frame(g,"img/pa/"+it.type+".png",32,32,s.anim*14,it.x-28,it.y-28,56,56)}
        for(const f of s.fx)frame(g,"img/pa/collected.png",32,32,f.t*17,f.x-28,f.y-28,56,56);
        const sheet=s.hit>0||s.over?"img/pa/frog_hit.png":s.moving?"img/pa/frog_run.png":"img/pa/frog_idle.png";
        frame(g,sheet,32,32,s.anim*18,s.x-32,GY-62,64,64,s.face<0)}
        drawParts(g,s.parts);pops(g,s.pops);g.restore();
        txt(g,"Очки: "+s.score,12,20,20,"#fff","left");txt(g,"Рекорд: "+s.best,12,44,13,"#fff7d6","left");hearts(g,s.lives,3,W-84,8);
        if(s.over)panel(g,"Гру скінчено!","Очки: "+s.score+"   ·   Пробіл або клік — ще раз");
      }
    }
  }
});
