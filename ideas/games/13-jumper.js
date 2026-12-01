game({
  title:"Стрибун угору",lessons:"4–5 уроків",lvl:"легко-середньо",isNew:true,
  ctrl:"<kbd>←</kbd> <kbd>→</kbd>, мишка або палець; зайчик стрибає сам",
  desc:"Зайчик сам підстрибує на платформах, а ти керуєш ним уліво-вправо й піднімаєшся все вище. Тріснуті платформи ламаються, пружина підкидає високо, морквини дають очки. Летючих ворогів можна збити, стрибнувши зверху.",
  neu:["Камера, що рухається лише вгору","Платформи «знизу — крізь, зверху — стоїш» (Platform Effector)","Перевикористання платформ (object pooling)","Вихід за край → поява з іншого боку","Різні типи платформ"],
  old:["Стрибок і гравітація","Пружина (як пад)","Монетки й рекорд"],
  skins:[{name:"Літо",art:'Kenney <a href="https://kenney.nl/assets/jumper-pack">Jumper Pack</a> (CC0)'},{name:"Зима",art:'Kenney <a href="https://kenney.nl/assets/jumper-pack">Jumper Pack</a> (CC0)'}],
  assets:["bunny1_stand","bunny1_jump","bunny1_ready","bunny1_hurt","ground_grass_small","ground_grass_small_broken","ground_cake_small","ground_snow_small","carrot","spring","spring_out","flyMan_fly","flyMan_still_fly","spikeBall1","bg_layer1","bg_layer2","bg_layer3","cloud","bunny2_stand","bunny2_jump","bunny2_ready","bunny2_hurt","ground_snow_small_broken","ground_wood_small","ground_stone_small"].map(n=>"img/jumper/"+n+".png"),
  make(skin=0){
    const SK=skin===1?{ground_grass_small:"ground_snow_small",ground_grass_small_broken:"ground_snow_small_broken",ground_cake_small:"ground_wood_small",bunny1_stand:"bunny2_stand",bunny1_jump:"bunny2_jump",bunny1_ready:"bunny2_ready",bunny1_hurt:"bunny2_hurt"}:{};
    const P=n=>"img/jumper/"+(SK[n]||n)+".png",PW=58,PH=26,JUMP=-620,G=1100;let s;
    function addPlat(y){const r=Math.random(),hgt=-y,diff=clamp(hgt/4000,0,1);
      const k=r<.1+diff*.2?"moving":"normal";
      if(Math.random()<.18+diff*.2)s.plats.push({x:rnd(10,W-PW-10),y:y-rnd(22,34),k:"broken",vx:0,broke:0});
      const p={x:rnd(10,W-PW-10),y,k,vx:k==="moving"?rnd(50,90)*(Math.random()<.5?-1:1):0,spring:false,carrot:false,broke:0};
      if(k==="normal"){if(Math.random()<.1)p.spring=true;else if(Math.random()<.3)p.carrot=true}
      s.plats.push(p);
      if(hgt>600&&Math.random()<.07+diff*.08)s.enemies.push({x:rnd(30,W-30),y:y-60,t:rnd(0,6),alive:true,vx:rnd(30,60)})}
    return{
      reset(){s={x:W/2,y:H-60,vy:JUMP,face:1,plats:[],enemies:[],parts:[],pops:[],cam:0,top:H-60,score:0,carrots:0,state:"play",t:0,mx:null,springT:0,best:store.get("jump")};
        s.plats.push({x:W/2-PW/2,y:H-30,k:"normal",vx:0});let y=H-30;while(y>-H){y-=rnd(48,78);addPlat(y)}},
      pointer(type,x){if(type==="move"||type==="down")s.mx=x;if(type==="down"&&s.state!=="play")this.reset()},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt);s.pops=stepPops(s.pops,dt);s.springT-=dt;
        if(inp.hit("KeyR"))return this.reset();
        if(s.state!=="play"){if(inp.hit("Space"))this.reset();return}
        const k=(inp.down("ArrowRight","KeyD")?1:0)-(inp.down("ArrowLeft","KeyA")?1:0);
        if(k){s.mx=null;s.x+=k*260*dt;s.face=k}else if(s.mx!=null){const d=s.mx-s.x;s.x+=clamp(d*6,-280,280)*dt;if(Math.abs(d)>4)s.face=Math.sign(d)}
        if(s.x<-20)s.x=W+20;if(s.x>W+20)s.x=-20;
        const prev=s.y;s.vy+=G*dt;s.y+=s.vy*dt;
        for(const p of s.plats){if(p.k==="moving"){p.x+=p.vx*dt;if(p.x<5||p.x>W-PW-5)p.vx*=-1}
          if(p.broke>0){p.broke+=dt;p.y+=200*dt*p.broke*3}
          if(s.vy>0&&p.broke===0&&prev<=p.y+2&&s.y>=p.y&&s.x>p.x-6&&s.x<p.x+PW+6){
            if(p.k==="broken"){p.broke=.01;burst(s.parts,p.x+PW/2,p.y+6,["#7a5230","#5aa83c"],10,120);continue}
            s.y=p.y;if(p.spring&&Math.abs(s.x-(p.x+PW/2))<22){s.vy=JUMP*1.65;p.sprung=.3;s.springT=.6;pop(s.pops,s.x,s.y-50,"Бойнг!","#9fe8ff")}else s.vy=JUMP;
            burst(s.parts,s.x,p.y,"#e8f4d8",4,60)}
          if(p.sprung)p.sprung-=dt;
          if(p.carrot&&Math.abs(s.x-(p.x+PW/2))<24&&Math.abs(s.y-20-(p.y-22))<26){p.carrot=false;s.carrots++;burst(s.parts,p.x+PW/2,p.y-20,["#ff9f43","#5aa83c"],10,120);pop(s.pops,p.x+PW/2,p.y-34,"+10")}}
        for(const e of s.enemies){if(!e.alive){e.y+=300*dt;continue}e.t+=dt;e.x+=e.vx*dt;if(e.x<20||e.x>W-20)e.vx*=-1;
          if(Math.abs(e.x-s.x)<26&&Math.abs((e.y)-(s.y-20))<28){if(s.vy>0&&prev<e.y-8){e.alive=false;s.vy=JUMP;pop(s.pops,e.x,e.y-20,"+25");s.carrots+=2.5;burst(s.parts,e.x,e.y,"#fff",12)}
            else{s.state="over";s.vy=-200}}}
        // camera only goes up
        const want=s.y-H*.45;if(want<s.cam)s.cam=want;
        s.score=Math.max(s.score,Math.floor((H-60-s.y)/10));
        const topY=Math.min(...s.plats.map(p=>p.y));let y=topY;while(y>s.cam-60){y-=rnd(48,78+clamp(-s.cam/60,0,40));addPlat(y)}
        s.plats=s.plats.filter(p=>p.y<s.cam+H+40);s.enemies=s.enemies.filter(e=>e.y<s.cam+H+60);
        if(s.y>s.cam+H+40){s.state="over"}
        if(s.state==="over"){const sc=s.score+Math.floor(s.carrots*10);if(sc>s.best){s.best=sc;store.set("jump",sc)}}
      },
      draw(g){
        const c=s.cam;
        spr(g,P("bg_layer1"),0,-90,W,W);
        const o2=((-c*.2)%300+300)%300;spr(g,P("bg_layer2"),0,o2-300,W,300);spr(g,P("bg_layer2"),0,o2,W,300);
        for(let i=0;i<3;i++){const cy=((i*130-c*.4)%390+390)%390-60;spr(g,P("cloud"),40+i*150,cy,90,50)}
        for(const p of s.plats){const y=Math.round(p.y-c);const img=p.k==="broken"?(p.broke>0?"ground_grass_small_broken":"ground_grass_small_broken"):p.k==="moving"?"ground_cake_small":"ground_grass_small";
          if(p.k==="broken")g.globalAlpha=p.broke>0?clamp(1-p.broke,0,1):.85;spr(g,P(img),p.x,y,PW,PH);g.globalAlpha=1;
          if(p.spring)spr(g,P(p.sprung>0?"spring_out":"spring"),p.x+PW/2-14,y-(p.sprung>0?26:14),28,p.sprung>0?28:15);
          if(p.carrot)spr(g,P("carrot"),p.x+PW/2-13,y-28+Math.sin(s.t*4+p.x)*2,26,24)}
        for(const e of s.enemies){const y=e.y-c;spr(g,P(e.alive?"flyMan_fly":"flyMan_still_fly"),e.x-20,y-22,40,45,e.vx>0)}
        const img=s.state==="over"?"bunny1_hurt":s.vy<-100?"bunny1_jump":s.vy>200?"bunny1_ready":"bunny1_stand";
        spr(g,P(img),s.x-20,s.y-c-66,40,67,s.face<0);
        drawParts(g,s.parts,0,c);pops(g,s.pops,0,c);
        txt(g,"Висота: "+s.score,10,18,17,"#fff","left");spr(g,P("carrot"),10,32,20,18);txt(g,"×"+Math.floor(s.carrots),34,41,14,"#fff","left");txt(g,"Рекорд: "+s.best,W-10,18,13,"#fff","right");
        if(s.state==="over")panel(g,"Зайчик упав!","Висота "+s.score+" + морквини   ·   клік — ще раз","#ff8a80");
      }
    }
  }
});
