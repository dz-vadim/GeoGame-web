game({
  title:"Космічний захисник",lessons:"6–8 уроків",lvl:"середньо",
  ctrl:"<kbd>←</kbd> <kbd>→</kbd> + <kbd>Пробіл</kbd> (або мишка / палець: веди й тримай — стріляє)",
  desc:"Кораблик відбивається від хвиль ворогів і уламків метеоритів. Кожна третя хвиля — великий бос зі шкалою здоров'я. Зірочка дає потрійний постріл, інший бонус — щит.",
  neu:["Снаряди: спавн, рух, знищення","Хвилі ворогів","Бос і шкала здоров'я","Тимчасове підсилення (корутина)","Мигання після удару"],
  old:["Custom Events між об'єктами","Життя, очки, рестарт","Частинки й звуки"],
  skins:[{name:"Kenney: жуки",art:'Kenney <a href="https://kenney.nl/assets/new-platformer-pack">New Platformer Pack</a> (CC0), кораблик намальовано кодом'},
    {name:"Space Shooter",art:'Kenney <a href="https://kenney.nl/assets/space-shooter-redux">Space Shooter Redux</a> (CC0)'}],
  assets:["playerShip1_blue","ufoRed","enemyRed1","enemyGreen2","enemyBlack3","enemyBlue4","laserBlue01","laserRed01","powerupBlue_star","powerupGreen_shield","darkPurple","meteorBrown_big1","meteorGrey_med1","fire08","shield1"].map(n=>"img/space/"+n+".png").concat(["fly_a","fly_b","bee_a","bee_b","ladybug_fly","star","gem_green","rock"].map(n=>"img/np/"+n+".png")),
  make(skin=0){
    const K=skin===0,N=n=>"img/np/"+n+".png",STARS=[...Array(70)].map(()=>({x:rnd(0,W),y:rnd(0,H),v:rnd(20,90),r:rnd(.5,1.8)}));
    function ship(g,x,y){g.save();g.translate(x,y);
      g.fillStyle="hsl("+(25+Math.random()*25)+",100%,60%)";g.beginPath();g.moveTo(-6,13);g.lineTo(0,22+Math.random()*9);g.lineTo(6,13);g.fill();
      g.fillStyle="#2f6fd0";g.beginPath();g.moveTo(0,-14);g.lineTo(20,14);g.lineTo(-20,14);g.closePath();g.fill();
      g.fillStyle="#7fd3ff";g.beginPath();g.moveTo(0,-22);g.lineTo(9,12);g.lineTo(-9,12);g.closePath();g.fill();
      g.fillStyle="#fff";g.beginPath();g.ellipse(0,-4,3.5,6,0,0,7);g.fill();g.restore()}
    let s;const P=n=>"img/space/"+n+".png";
    const KINDS={a:{img:"enemyRed1",hp:1,pts:10,w:36,h:32},b:{img:"enemyGreen2",hp:2,pts:25,w:36,h:32},c:{img:"enemyBlack3",hp:3,pts:40,w:38,h:34}};
    function nextWave(){s.wave++;s.banner=1.8;
      if(s.wave%3===0){s.en.push({kind:"boss",x:W/2,y:-70,ty:70,hp:30+s.wave*4,max:30+s.wave*4,t:0,w:80,h:80,fire:1.2,flash:0});return}
      const n=Math.min(12,5+s.wave);for(let i=0;i<n;i++){const col=i%6,row=Math.floor(i/6),k=s.wave>3&&row===0?"c":s.wave>1&&row===0?"b":"a";
        s.en.push({kind:k,...KINDS[k],bx:62+col*71,ty:44+row*40,x:62+col*71,y:-30-row*40-i*10,t:rnd(0,6),dive:0,flash:0})}}
    function hitPlayer(){if(s.inv>0||s.over)return;if(s.shield>0){s.shield=0;s.inv=.8;burst(s.parts,s.x,s.y,"#7fd3ff",16,180);return}
      s.lives--;s.inv=1.6;burst(s.parts,s.x,s.y,["#5ec8ff","#fff","#ffb347"],24,220);if(s.lives<=0){s.over=true;if(s.score>s.best){s.best=s.score;store.set("space",s.score)}}}
    return{
      reset(){s={x:W/2,y:H-36,bul:[],eb:[],en:[],rocks:[],parts:[],pops:[],pw:[],cd:0,lives:3,inv:1,score:0,wave:0,banner:0,tri:0,shield:0,over:false,px:null,pdown:false,t:0,clear:0,rockT:3,best:store.get("space")};nextWave()},
      pointer(type,x){if(type==="move"||type==="down")s.px=x;if(type==="down"){if(s.over)return this.reset();s.pdown=true}if(type==="up"||type==="leave")s.pdown=false},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt,0);s.pops=stepPops(s.pops,dt);s.banner-=dt;
        if(s.over){if(inp.hit("Space","KeyR"))this.reset();return}
        if(inp.hit("KeyR"))return this.reset();
        s.inv-=dt;s.tri-=dt;s.cd-=dt;s.shield-=dt;
        let v=0;if(inp.down("ArrowLeft","KeyA")){v=-1;s.px=null}if(inp.down("ArrowRight","KeyD")){v=1;s.px=null}
        if(s.px!=null){const d=s.px-s.x;v=Math.abs(d)>5?Math.sign(d)*Math.min(1,Math.abs(d)/30):0}
        s.x=clamp(s.x+v*280*dt,22,W-22);
        if((inp.down("Space")||s.pdown)&&s.cd<=0){s.cd=s.tri>0?.17:.22;(s.tri>0?[-.22,0,.22]:[0]).forEach(a=>s.bul.push({x:s.x,y:s.y-18,a,vx:Math.sin(a)*440,vy:-Math.cos(a)*440}))}
        for(const b of s.bul){b.x+=b.vx*dt;b.y+=b.vy*dt}s.bul=s.bul.filter(b=>b.y>-20&&!b.dead);
        for(const b of s.eb){b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.hypot(b.x-s.x,b.y-s.y)<15){b.dead=true;hitPlayer()}}s.eb=s.eb.filter(b=>b.y<H+20&&b.y>-20&&b.x>-20&&b.x<W+20&&!b.dead);
        s.rockT-=dt;if(s.rockT<=0){s.rockT=rnd(3,6);const big=Math.random()<.5;s.rocks.push({x:rnd(30,W-30),y:-40,vx:rnd(-30,30),vy:rnd(50,90),a:0,va:rnd(-2,2),r:big?20:13,hp:big?3:1,img:big?"meteorBrown_big1":"meteorGrey_med1"})}
        for(const r of s.rocks){r.x+=r.vx*dt;r.y+=r.vy*dt;r.a+=r.va*dt;
          for(const b of s.bul)if(!b.dead&&Math.hypot(b.x-r.x,b.y-r.y)<r.r+4){b.dead=true;r.hp--;burst(s.parts,b.x,b.y,"#c9a27a",5,90);if(r.hp<=0){r.dead=true;s.score+=15;burst(s.parts,r.x,r.y,["#8a6a4a","#c9a27a","#666"],18,170);pop(s.pops,r.x,r.y,"+15")}}
          if(!r.dead&&Math.hypot(r.x-s.x,r.y-s.y)<r.r+14){r.dead=true;hitPlayer();burst(s.parts,r.x,r.y,"#c9a27a",12)}}
        s.rocks=s.rocks.filter(r=>!r.dead&&r.y<H+50);
        for(const e of s.en){e.t+=dt;e.flash-=dt;
          if(e.kind==="boss"){e.y+=(e.ty-e.y)*dt*1.5;e.x=W/2+Math.sin(e.t*.8)*150;e.fire-=dt;
            if(e.fire<=0&&e.y>40){e.fire=1.1;for(let i=-2;i<=2;i++){const a=Math.PI/2+i*.25;s.eb.push({x:e.x,y:e.y+30,vx:Math.cos(a)*170,vy:Math.sin(a)*170})}}}
          else if(e.dive){e.y+=170*dt;e.x+=clamp(s.x-e.x,-1,1)*90*dt;if(e.y>H+30){e.y=-30;e.dive=0}}
          else{e.y+=(e.ty-e.y)*dt*2;e.x=e.bx+Math.sin(e.t*1.4)*36;
            if(e.y>e.ty-8&&Math.random()<dt*.06*(1+s.wave*.2))e.dive=1;
            if(e.y>0&&Math.random()<dt*.18*(1+s.wave*.12))s.eb.push({x:e.x,y:e.y+14,vx:0,vy:180})}
          for(const b of s.bul)if(!b.dead&&Math.abs(b.x-e.x)<e.w/2&&Math.abs(b.y-e.y)<e.h/2){b.dead=true;e.hp--;e.flash=.08;
            burst(s.parts,b.x,b.y,"#9fe8ff",4,90);
            if(e.hp<=0&&!e.dead){e.dead=true;const pts=e.kind==="boss"?500:e.pts;s.score+=pts;
              burst(s.parts,e.x,e.y,["#ffe066","#ff9f43","#fff"],e.kind==="boss"?60:16,e.kind==="boss"?300:180);pop(s.pops,e.x,e.y,"+"+pts);
              const r=Math.random();if(e.kind==="boss"||r<.08)s.pw.push({x:e.x,y:e.y,k:"star"});else if(r<.13)s.pw.push({x:e.x,y:e.y,k:"shield"})}}
          if(!e.dead&&Math.abs(e.x-s.x)<(e.w/2+12)*.8&&Math.abs(e.y-s.y)<(e.h/2+12)*.8){hitPlayer();if(e.kind!=="boss"){e.dead=true;burst(s.parts,e.x,e.y,"#ffe066",12)}}}
        s.en=s.en.filter(e=>!e.dead);
        for(const p of s.pw){p.y+=70*dt;if(Math.hypot(p.x-s.x,p.y-s.y)<26){p.got=true;
          if(p.k==="star"){s.tri=6;pop(s.pops,p.x,p.y-14,"Потрійний постріл!","#9fe8ff",1)}else{s.shield=8;pop(s.pops,p.x,p.y-14,"Щит!","#9fffb0",1)}}}
        s.pw=s.pw.filter(p=>!p.got&&p.y<H+20);
        if(!s.en.length){s.clear+=dt;if(s.clear>1.2){s.clear=0;nextWave()}}
      },
      draw(g){
        if(K){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,"#0b1026");gr.addColorStop(1,"#2a1650");g.fillStyle=gr;g.fillRect(0,0,W,H);
          g.fillStyle="#fff";for(const st of STARS){g.globalAlpha=st.r/2;g.fillRect(st.x,(st.y+s.t*st.v)%H,st.r,st.r*2)}g.globalAlpha=1;
          for(const p of s.pw)spr(g,N(p.k==="star"?"star":"gem_green"),p.x-13,p.y-13,26,26);
          for(const r of s.rocks)rot(g,N("rock"),r.x,r.y,r.r*2.4,r.r*2.4,r.a);
          const f=Math.floor(s.t*8)%2,IMGK={a:f?"fly_a":"fly_b",b:f?"bee_a":"bee_b",c:"ladybug_fly"};
          for(const e of s.en){if(e.flash>0)g.globalAlpha=.4;
            if(e.kind==="boss")spr(g,N(f?"bee_a":"bee_b"),e.x-48,e.y-52,96,96);else spr(g,N(IMGK[e.kind]),e.x-20,e.y-22,40,40);g.globalAlpha=1;
            if(e.kind==="boss"){g.fillStyle="rgba(0,0,0,.5)";g.fillRect(W/2-90,10,180,9);g.fillStyle="#ff5a6e";g.fillRect(W/2-90,10,180*e.hp/e.max,9);txt(g,"БОС",W/2,30,13,"#ffb3bd")}}
          for(const b of s.bul){g.fillStyle="#ffe066";rrect(g,b.x-2,b.y-7,4,12,2);g.fill()}
          for(const b of s.eb){g.fillStyle="#ff5ab4";g.beginPath();g.arc(b.x,b.y,4,0,7);g.fill()}
          if(!(s.inv>0&&Math.floor(s.t*16)%2)&&!s.over){ship(g,s.x,s.y);
            if(s.shield>0){g.globalAlpha=.5+.3*Math.sin(s.t*8);g.strokeStyle="#7fffb0";g.lineWidth=3;g.beginPath();g.arc(s.x,s.y,28,0,7);g.stroke();g.globalAlpha=1}}}
        else{
        tileFill(g,P("darkPurple"),0,0,W,H,256,0,-s.t*40);
        for(const p of s.pw)spr(g,P(p.k==="star"?"powerupBlue_star":"powerupGreen_shield"),p.x-12,p.y-12,24,24);
        for(const r of s.rocks)rot(g,P(r.img),r.x,r.y,r.r*2.3,r.r*2,r.a);
        for(const e of s.en){if(e.flash>0)g.globalAlpha=.4;
          if(e.kind==="boss")rot(g,P("ufoRed"),e.x,e.y,e.w,e.h,e.t*2);else spr(g,P(e.img),e.x-e.w/2,e.y-e.h/2,e.w,e.h);g.globalAlpha=1;
          if(e.kind==="boss"){g.fillStyle="rgba(0,0,0,.5)";g.fillRect(W/2-90,10,180,9);g.fillStyle="#ff5a6e";g.fillRect(W/2-90,10,180*e.hp/e.max,9);txt(g,"БОС",W/2,30,13,"#ffb3bd")}}
        for(const b of s.bul)rot(g,P("laserBlue01"),b.x,b.y,5,18,b.a);
        for(const b of s.eb)spr(g,P("laserRed01"),b.x-2.5,b.y-9,5,18);
        if(!(s.inv>0&&Math.floor(s.t*16)%2)&&!s.over){spr(g,P("fire08"),s.x-6,s.y+12,12,18+Math.random()*6);spr(g,P("playerShip1_blue"),s.x-22,s.y-17,44,33);
          if(s.shield>0){g.globalAlpha=.6+.3*Math.sin(s.t*8);spr(g,P("shield1"),s.x-30,s.y-30,60,56);g.globalAlpha=1}}}
        drawParts(g,s.parts);pops(g,s.pops);
        txt(g,"Очки: "+s.score,12,20,18,"#fff","left");txt(g,"Хвиля "+s.wave,12,42,13,"#cfd6ff","left");hearts(g,s.lives,3,W-84,8);
        if(s.tri>0)txt(g,"×3 "+Math.ceil(s.tri)+"с",W-12,46,13,"#9fe8ff","right");
        if(s.banner>0&&!s.over){g.globalAlpha=clamp(s.banner,0,1);txt(g,s.wave%3===0?"Бос!":"Хвиля "+s.wave,W/2,H/2,34,s.wave%3===0?"#ff8a9a":"#ffe066");g.globalAlpha=1}
        if(s.over)panel(g,"Корабель збито","Очки: "+s.score+"  ·  Рекорд: "+s.best+"  ·  Пробіл — ще раз","#ff8a9a");
      }
    }
  }
});
