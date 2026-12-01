game({
  title:"Лижник",lessons:"4–5 уроків",lvl:"легко-середньо",isNew:true,pixel:true,
  ctrl:"<kbd>←</kbd> <kbd>→</kbd>, мишка або палець (веди вбік); на телефоні — кнопки ◀ ▶",
  touch:[{key:"ArrowLeft",x:40,y:H-40,r:30,icon:"◀"},{key:"ArrowRight",x:W-40,y:H-40,r:30,icon:"▶"}],
  desc:"Лижник мчить з гори й об'їжджає ялинки, камені й сніговиків. Проїдь між червоним і синім прапорцями, щоб отримати очки. А після 1000 метрів за тобою вирушає йєті!",
  neu:["Світ рухається, гравець стоїть (прокрутка)","Кут нахилу → швидкість і напрям","Ворота: перевірка «між двома об'єктами»","Ворог-переслідувач (йєті)","Відстань і рекорд"],
  old:["Префаби перешкод","Життя й рестарт","Лічильник очок"],
  art:'Kenney <a href="https://kenney.nl/assets/tiny-ski">Tiny Ski</a> (CC0)',
  assets:["0000","0006","0018","0030","0008","0009","0069","0070","0071","0078","0079","0080","0081","0047","0012","0013"].map(n=>"img/ski/tile_"+n+".png"),
  make(){
    const P=n=>"img/ski/tile_"+n+".png",SY=90,OBST=[["0006",11],["0018",11],["0030",11],["0081",10],["0069",10],["0047",9]];let s;
    function spawnRow(y){const r=Math.random();
      if(r<.28){const gx=rnd(70,W-160);s.gates.push({x:gx,y,w:90,done:false})}
      else{const n=rndi(1,3);for(let i=0;i<n;i++){const o=pick(OBST);s.obs.push({x:rnd(16,W-16),y:y+rnd(-30,30),k:o[0],r:o[1]})}}}
    return{
      reset(){s={x:W/2,a:0,speed:120,dist:0,wy:0,next:SY+120,obs:[],gates:[],score:0,lives:3,inv:0,crash:0,over:false,parts:[],pops:[],t:0,px:null,yeti:null,trail:[],best:store.get("ski")};
        while(s.next<s.wy+H+60){spawnRow(s.next);s.next+=rnd(70,110)}},
      pointer(type,x){if(type==="move"||type==="down")s.px=x;if(type==="up"||type==="leave")s.px=null;if(type==="down"&&s.over)this.reset()},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt,0);s.pops=stepPops(s.pops,dt);
        if(inp.hit("KeyR"))return this.reset();
        if(s.over){if(inp.hit("Space"))this.reset();return}
        s.inv-=dt;
        let steer=(inp.down("ArrowRight","KeyD")?1:0)-(inp.down("ArrowLeft","KeyA")?1:0);
        if(s.px!=null&&!steer){const d=s.px-s.x;steer=Math.abs(d)>8?Math.sign(d)*Math.min(1,Math.abs(d)/60):0}
        if(s.crash>0){s.crash-=dt;s.speed=Math.max(40,s.speed-300*dt)}
        else{s.a+=((steer*.9)-s.a)*Math.min(1,dt*6);s.speed=Math.min(330,s.speed+(14-Math.abs(s.a)*30)*dt)}
        const vy=s.speed*Math.cos(s.a),vx=s.speed*Math.sin(s.a)*1.3;
        s.x=clamp(s.x+vx*dt,14,W-14);s.wy+=vy*dt;s.dist+=vy*dt/20;
        if(Math.floor(s.t*30)%2===0)s.trail.push({x:s.x,y:s.wy+SY+6});s.trail=s.trail.filter(p=>p.y>s.wy-10);
        while(s.next<s.wy+H+60){spawnRow(s.next);s.next+=rnd(70,Math.max(80,120-s.dist/40))}
        s.obs=s.obs.filter(o=>o.y>s.wy-40);s.gates=s.gates.filter(g=>g.y>s.wy-40);
        const py=s.wy+SY;
        if(s.inv<=0&&s.crash<=0)for(const o of s.obs)if(dist(o.x,o.y,s.x,py)<o.r+7){s.crash=.9;s.inv=2;s.lives--;if(s.yeti)s.yeti.y=Math.min(s.yeti.y,s.wy-60);burst(s.parts,s.x,SY,["#fff","#cfe8ff"],18,160);pop(s.pops,s.x,SY-20,"Бах!","#ff8a80");if(s.lives<=0)return this.end()}
        for(const gt of s.gates)if(!gt.done&&py>gt.y){gt.done=true;if(s.x>gt.x&&s.x<gt.x+gt.w){s.score+=10;burst(s.parts,s.x,SY,["#ff5a5a","#5aa0ff","#fff"],12,140);pop(s.pops,s.x,SY-24,"+10 Вправно!")}}
        if(!s.yeti&&s.dist>1000){s.yeti={x:s.x,y:s.wy-60};pop(s.pops,W/2,60,"Йєті женеться!","#ff8a80",1.6)}
        if(s.yeti){const y=s.yeti,sp=Math.min(260,190+s.dist/40);y.y+=sp*dt;y.x+=clamp(s.x-y.x,-1,1)*120*dt;if(y.y<s.wy-90)y.y=s.wy-90;
          if(dist(y.x,y.y,s.x,py)<16){s.lives=0;return this.end()}}
      },
      end(){s.over=true;const sc=Math.floor(s.dist)+s.score*10;if(sc>s.best){s.best=sc;store.set("ski",sc)}},
      draw(g){
        tileFill(g,P("0000"),0,0,W,H,32,0,s.wy);
        g.fillStyle="rgba(150,180,220,.5)";for(const p of s.trail){g.fillRect(p.x-4,p.y-s.wy,2,3);g.fillRect(p.x+2,p.y-s.wy,2,3)}
        for(const gt of s.gates){const y=Math.round(gt.y-s.wy);spr(g,P("0008"),Math.round(gt.x)-16,y-28,32,32);spr(g,P("0009"),Math.round(gt.x+gt.w)-16,y-28,32,32);
          if(!gt.done){g.strokeStyle="rgba(255,255,255,.35)";g.setLineDash([4,4]);g.beginPath();g.moveTo(gt.x,y);g.lineTo(gt.x+gt.w,y);g.stroke();g.setLineDash([])}}
        const items=s.obs.map(o=>({y:o.y,d:()=>spr(g,P(o.k),Math.round(o.x)-16,Math.round(o.y-s.wy)-26,32,32)}));
        items.push({y:s.wy+SY,d:()=>{if(s.inv>0&&s.crash<=0&&Math.floor(s.t*14)%2)return;g.save();g.translate(Math.round(s.x),SY);
          if(s.crash>0)g.rotate(s.crash*12);else g.rotate(-s.a*.5);crop(g,P(s.crash>0?"0071":"0070"),0,0,16,16,-16,-26,32,32);g.restore()}});
        if(s.yeti)items.push({y:s.yeti.y,d:()=>spr(g,P(["0078","0079","0080"][Math.floor(s.t*8)%3]),Math.round(s.yeti.x)-18,Math.round(s.yeti.y-s.wy)-30,36,36)});
        items.sort((a,b)=>a.y-b.y).forEach(i=>i.d());
        drawParts(g,s.parts);pops(g,s.pops);
        txt(g,Math.floor(s.dist)+" м",12,20,19,"#fff","left");txt(g,"Ворота: "+s.score/10+"   Рекорд: "+s.best,12,42,13,"#fff","left");hearts(g,s.lives,3,W-80,8,22);
        if(s.t<3)txt(g,"Проїжджай між прапорцями!",W/2,H-20,14,"#fff");
        if(s.over)panel(g,"Падіння!",Math.floor(s.dist)+" м, ворота "+s.score/10+"   ·   клік — ще раз","#ff8a80");
      }
    }
  }
});
