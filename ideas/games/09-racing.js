game({
  title:"Гонки",lessons:"5–6 уроків",lvl:"середньо",isNew:true,
  ctrl:"<kbd>↑</kbd> газ, <kbd>↓</kbd> гальмо, <kbd>←</kbd> <kbd>→</kbd> кермо; на телефоні — кнопки на екрані",
  touch:[{key:"ArrowLeft",x:38,y:H-38,r:30,icon:"◀"},{key:"ArrowRight",x:104,y:H-38,r:30,icon:"▶"},{key:"ArrowDown",x:W-110,y:H-34,r:24,icon:"▼"},{key:"ArrowUp",x:W-42,y:H-42,r:32,icon:"▲"}],
  desc:"Вид згори: три кола проти двох машин-ботів. На траві машина гальмує, тож тримайся дороги. Боти їдуть за точками маршруту.",
  neu:["Рух машини: швидкість + поворот (transform.up)","Траса: точки маршруту (Waypoints)","Боти, що їдуть за точками","Підрахунок кіл і місце в гонці","Відлік 3-2-1 перед стартом"],
  old:["Керування з клавіатури","Тригери (фініш)","Текст і таймер"],
  skins:[{name:"Луг",art:'Kenney <a href="https://kenney.nl/assets/racing-pack">Racing Pack</a> (CC0)'},{name:"Пустеля",art:'Kenney <a href="https://kenney.nl/assets/racing-pack">Racing Pack</a> (CC0)'}],
  assets:["car_red_1","car_blue_1","car_green_1","land_grass11","tires_white","tires_red","cone_straight","tree_large","tree_small","tribune_full","tent_red","barrel_red","land_sand","car_yellow_1","car_black_1","rock1","tent_blue","barrel_blue"].map(n=>"img/racing/"+n+".png"),
  make(skin=0){
    const SK=skin===1?{land_grass11:"land_sand",car_red_1:"car_yellow_1",car_green_1:"car_black_1",tree_large:"rock1",tree_small:"rock1",tent_red:"tent_blue",barrel_red:"barrel_blue",tires_red:"tires_white"}:{};
    const P=n=>"img/racing/"+(SK[n]||n)+".png",RW=27,LAPS=3;
    const CP=[[80,55],[240,40],[400,55],[445,130],[420,230],[330,262],[255,205],[170,255],[70,250],[35,160]];
    // smooth closed track (Catmull-Rom)
    const PTS=[];for(let i=0;i<CP.length;i++){const p0=CP[(i-1+CP.length)%CP.length],p1=CP[i],p2=CP[(i+1)%CP.length],p3=CP[(i+2)%CP.length];
      for(let t=0;t<1;t+=1/14){const t2=t*t,t3=t2*t;PTS.push([.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
        .5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)])}}
    const N=PTS.length;
    const near=(x,y,hint)=>{let bi=hint,bd=1e9;for(let k=-12;k<=12;k++){const i=(hint+k+N)%N,d=dist(x,y,PTS[i][0],PTS[i][1]);if(d<bd){bd=d;bi=i}}return [bi,bd]};
    const nearAll=(x,y)=>{let bi=0,bd=1e9;PTS.forEach((p,i)=>{const d=dist(x,y,p[0],p[1]);if(d<bd){bd=d;bi=i}});return [bi,bd]};
    const props=[{k:"tribune_full",x:240,y:118,w:130,h:65},{k:"tires_white",x:150,y:150,w:22,h:22},{k:"tires_red",x:330,y:150,w:22,h:22},{k:"tree_large",x:115,y:105,w:46,h:46},{k:"tree_small",x:370,y:190,w:30,h:30},
      {k:"tent_red",x:300,y:12,w:40,h:22},{k:"tree_large",x:460,y:270,w:40,h:40},{k:"tree_small",x:20,y:20,w:30,h:30},{k:"barrel_red",x:470,y:20,w:16,h:16}];
    const solids=[{x:150,y:150,r:10},{x:330,y:150,r:10}];
    let s;
    function car(img,i,side,ai){const p=PTS[(N-i)%N],q=PTS[(N-i+1)%N],a=Math.atan2(q[0]-p[0],-(q[1]-p[1]));
      const nx=Math.cos(a),ny=Math.sin(a);return{img,x:p[0]+nx*side,y:p[1]+ny*side,a,v:0,idx:(N-i)%N,prog:-i,ai,skill:ai,lap:0,done:false,time:0}}
    return{
      reset(){s={cars:[car("car_red_1",3,-9,0),car("car_blue_1",3,9,.86),car("car_green_1",7,0,.8)],count:3.2,t:0,state:"count",parts:[],place:0,skids:[]}},
      pointer(type){if(type==="down"&&s.state==="end")this.reset()},
      update(dt){
        s.parts=stepParts(s.parts,dt,0);s.lapMsg=(s.lapMsg||0)-dt;
        if(inp.hit("KeyR"))return this.reset();
        if(s.state==="end"){if(inp.hit("Space"))this.reset();return}
        if(s.state==="count"){s.count-=dt;if(s.count<=0)s.state="race";return}
        s.t+=dt;
        for(const c of s.cars){
          let acc=0,steer=0;
          if(!c.ai){acc=(inp.down("ArrowUp","KeyW")?1:0)-(inp.down("ArrowDown","KeyS")?1:0);steer=(inp.down("ArrowRight","KeyD")?1:0)-(inp.down("ArrowLeft","KeyA")?1:0)}
          else{const tg=PTS[(c.idx+7)%N],want=Math.atan2(tg[0]-c.x,-(tg[1]-c.y));let da=want-c.a;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
            steer=clamp(da*3,-1,1);acc=Math.abs(da)>.6&&c.v>110?-.3:1}
          if(c.done){acc=-.4;steer=0}
          const [ni,nd]=nearAll(c.x,c.y),off=nd>RW,maxv=(off?75:175)*(c.ai?c.skill:1);
          c.v+=acc*(acc>0?240:340)*dt;if(c.v>maxv)c.v=Math.max(maxv,c.v-400*dt);c.v=Math.max(c.v,-60);if(!acc)c.v*=1-1.2*dt;
          c.a+=steer*2.8*dt*clamp(c.v/120,-1,1);
          c.x+=Math.sin(c.a)*c.v*dt;c.y-=Math.cos(c.a)*c.v*dt;c.x=clamp(c.x,8,W-8);c.y=clamp(c.y,8,H-8);
          if(off&&Math.abs(c.v)>40&&Math.random()<.5)s.parts.push({x:c.x,y:c.y,vx:rnd(-20,20),vy:rnd(-20,20),t:.4,c:"#8a6a3a",r:2});
          for(const o of solids){const d=dist(c.x,c.y,o.x,o.y);if(d<o.r+9){const nx=(c.x-o.x)/d,ny=(c.y-o.y)/d;c.x=o.x+nx*(o.r+9);c.y=o.y+ny*(o.r+9);c.v*=-.3}}
          let d=ni-c.idx;if(d<-N/2)d+=N;if(d>N/2)d-=N;c.prog+=d;c.idx=ni;
          if(!c.done){c.time=s.t;const lap=Math.floor(c.prog/N);if(lap>c.lap){c.lap=lap;if(!c.ai&&lap<LAPS)s.lapMsg=1.3}
            if(c.lap>=LAPS){c.done=true;c.place=s.cars.filter(o=>o.done).length;if(!c.ai){s.state="end";s.place=c.place}}}}
        for(let i=0;i<s.cars.length;i++)for(let j=i+1;j<s.cars.length;j++){const a=s.cars[i],b=s.cars[j],d=dist(a.x,a.y,b.x,b.y);
          if(d<16&&d>0){const nx=(b.x-a.x)/d,ny=(b.y-a.y)/d,push=(16-d)/2;a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push}}
      },
      draw(g){
        tileFill(g,P("land_grass11"),0,0,W,H,64);
        g.lineJoin="round";g.lineCap="round";
        const path=new Path2D();PTS.forEach((p,i)=>i?path.lineTo(p[0],p[1]):path.moveTo(p[0],p[1]));path.closePath();
        g.strokeStyle="#fff";g.lineWidth=RW*2+10;g.stroke(path);g.setLineDash([10,10]);g.strokeStyle="#e23b3b";g.stroke(path);g.setLineDash([]);
        g.strokeStyle="#5a5b63";g.lineWidth=RW*2;g.stroke(path);
        g.setLineDash([12,12]);g.strokeStyle="rgba(255,255,255,.7)";g.lineWidth=2;g.stroke(path);g.setLineDash([]);
        // start / finish line
        {const p=PTS[0],q=PTS[1],a=Math.atan2(q[1]-p[1],q[0]-p[0]);g.save();g.translate(p[0],p[1]);g.rotate(a);
          for(let i=0;i<8;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?"#111":"#fff";g.fillRect(j*5-5,-RW+i*RW/4,5,RW/4)}g.restore()}
        for(const o of props)spr(g,P(o.k),o.x-o.w/2,o.y-o.h/2,o.w,o.h);
        drawParts(g,s.parts);
        for(const c of s.cars)rot(g,P(c.img),c.x,c.y,16,29,c.a);
        const me=s.cars[0],rank=1+s.cars.filter(o=>o!==me&&(o.prog>me.prog||o.done&&!me.done)).length;
        txt(g,"Коло "+Math.min(LAPS,me.lap+1)+"/"+LAPS,12,18,17,"#fff","left");txt(g,"Місце: "+rank+"/3",12,40,15,"#ffe066","left");txt(g,s.t.toFixed(1)+" с",W-12,18,16,"#fff","right");
        if(s.state==="count"){const n=Math.ceil(s.count);txt(g,n>3?"Приготуйся…":n>0?String(n):"Старт!",W/2,H/2-10,44,n>0?"#ffe066":"#7ad35a")}
        if(s.state==="race"&&s.lapMsg>0)txt(g,"Коло "+(me.lap+1)+"!",W/2,H/2-10,36,"#ffe066");
        if(s.state==="race"&&s.t<.8)txt(g,"Старт!",W/2,H/2-10,44,"#7ad35a");
        if(s.state==="end")panel(g,s.place===1?"Перше місце! 🏆":"Місце: "+s.place,"Час: "+s.t.toFixed(1)+" с   ·   Пробіл — ще раз",s.place===1?"#ffe066":"#fff");
      }
    }
  }
});
