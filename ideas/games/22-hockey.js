game({
  title:"Аерохокей на двох",lessons:"3–4 уроки",lvl:"легко",isNew:true,
  ctrl:"мишка або палець — веди свою биту (на планшеті можна вдвох, кожен на своїй половині); клавіатура: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> і стрілки",
  desc:"Бий шайбу битою так, щоб вона залетіла у ворота суперника. Кожен грає лише на своїй половині поля. Хто перший заб'є 7 голів, той переміг. Якщо правою битою ніхто не керує, грає бот.",
  neu:["Керування дотиком (кілька пальців одночасно)","Зіткнення кола з колом і відскок","Передача швидкості від бити до шайби","Обмеження руху своєю половиною поля","Бот-воротар"],
  old:["Тригер воріт (як фініш)","Рахунок і раунди","Частинки при голі"],
  skins:[{name:"Неон",art:"намальовано кодом"},{name:"Лід",art:"намальовано кодом"}],
  assets:[],
  make(skin=0){
    const ICE=skin===1,TOP=26,BOT=H-6,LEFT=8,RIGHT=W-8,GOAL=56,MR=18,PR=11,WIN=7,MAXV=760;let s;
    const C=ICE?{bg:"#dff3ff",line:"rgba(70,130,200,.45)",edge:"#7fb3d9",p1:"#2f7fd8",p2:"#e0453a",puck:"#222"}:{bg:"#141a33",line:"rgba(90,200,255,.35)",edge:"#5ec8ff",p1:"#39e6ff",p2:"#ff4fd8",puck:"#fff"};
    function serve(to){s.puck={x:W/2+(to===0?-50:50),y:(TOP+BOT)/2,vx:0,vy:0};s.m[0].x=70;s.m[0].y=(TOP+BOT)/2;s.m[1].x=W-70;s.m[1].y=(TOP+BOT)/2;for(const m of s.m){m.vx=m.vy=0;m.tx=null}s.freeze=.6}
    function clampM(m,i){m.x=clamp(m.x,i?W/2+MR:LEFT+MR,i?RIGHT-MR:W/2-MR);m.y=clamp(m.y,TOP+MR,BOT-MR)}
    return{
      reset(){s={m:[{x:70,y:150,vx:0,vy:0,tx:null,ty:null,pid:null},{x:W-70,y:150,vx:0,vy:0,tx:null,ty:null,pid:null}],sc:[0,0],t:0,parts:[],state:"play",botOff:0,goalT:0,freeze:0,flash:0};serve(0)},
      pointer(type,x,y,id){if(s.state==="over"){if(type==="down")this.reset();return}
        const i=x<W/2?0:1,m=s.m[i];
        if(type==="down"){m.pid=id;m.tx=x;m.ty=y;if(i===1)s.botOff=8}
        else if(type==="move"){for(const mm of s.m)if(mm.pid===id||(id===undefined&&mm===m)){mm.tx=x;mm.ty=y;if(mm===s.m[1])s.botOff=8}
          if(!s.m.some(mm=>mm.pid===id)&&id!==undefined&&s.m[i].pid==null){m.tx=x;m.ty=y;if(i===1)s.botOff=8}}
        else for(const mm of s.m)if(mm.pid===id)mm.pid=null},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt,0);s.flash-=dt;
        if(inp.hit("KeyR"))return this.reset();
        if(s.state==="over"){if(inp.hit("Space"))this.reset();return}
        if(s.goalT>0){s.goalT-=dt;if(s.goalT<=0){if(Math.max(...s.sc)>=WIN)s.state="over";else serve(s.lastGoal)}return}
        if(inp.down("ArrowUp","ArrowDown","ArrowLeft","ArrowRight"))s.botOff=8;s.botOff-=dt;
        const keys=[["KeyW","KeyS","KeyA","KeyD"],["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]],pk=s.puck;
        s.m.forEach((m,i)=>{const ox=m.x,oy=m.y,k=keys[i],kx=(inp.down(k[3])?1:0)-(inp.down(k[2])?1:0),ky=(inp.down(k[1])?1:0)-(inp.down(k[0])?1:0);
          if(kx||ky){m.tx=null;m.x+=kx*300*dt;m.y+=ky*300*dt}
          else if(i===1&&s.botOff<=0){const home={x:W-60,y:(TOP+BOT)/2},attack=pk.x>W/2-20;
            const tx=attack?pk.x+14:home.x,ty=attack?pk.y:clamp(pk.y,(TOP+BOT)/2-GOAL,(TOP+BOT)/2+GOAL);const d=dist(tx,ty,m.x,m.y),sp=Math.min(d,240*dt);if(d>1){m.x+=(tx-m.x)/d*sp;m.y+=(ty-m.y)/d*sp}}
          else if(m.tx!=null){const d=dist(m.tx,m.ty,m.x,m.y),sp=Math.min(d,900*dt);if(d>.5){m.x+=(m.tx-m.x)/d*sp;m.y+=(m.ty-m.y)/d*sp}}
          clampM(m,i);m.vx=(m.x-ox)/dt;m.vy=(m.y-oy)/dt});
        if(s.freeze>0){s.freeze-=dt;return}
        const N=4,h=dt/N;
        for(let k=0;k<N;k++){pk.x+=pk.vx*h;pk.y+=pk.vy*h;pk.vx*=1-.35*h;pk.vy*=1-.35*h;
          if(pk.y<TOP+PR){pk.y=TOP+PR;pk.vy=Math.abs(pk.vy)*.9}if(pk.y>BOT-PR){pk.y=BOT-PR;pk.vy=-Math.abs(pk.vy)*.9}
          const inGoal=Math.abs(pk.y-(TOP+BOT)/2)<GOAL;
          if(pk.x<LEFT+PR&&!inGoal){pk.x=LEFT+PR;pk.vx=Math.abs(pk.vx)*.9}if(pk.x>RIGHT-PR&&!inGoal){pk.x=RIGHT-PR;pk.vx=-Math.abs(pk.vx)*.9}
          for(const m of s.m){const dx=pk.x-m.x,dy=pk.y-m.y,d=Math.hypot(dx,dy);if(d<MR+PR&&d>0){const nx=dx/d,ny=dy/d;pk.x=m.x+nx*(MR+PR);pk.y=m.y+ny*(MR+PR);
            const rv=(pk.vx-m.vx)*nx+(pk.vy-m.vy)*ny;if(rv<0){pk.vx-=1.9*rv*nx;pk.vy-=1.9*rv*ny;burst(s.parts,pk.x-nx*PR,pk.y-ny*PR,m===s.m[0]?C.p1:C.p2,4,90)}}}
          const v=Math.hypot(pk.vx,pk.vy);if(v>MAXV){pk.vx*=MAXV/v;pk.vy*=MAXV/v}}
        if(pk.x<-PR||pk.x>W+PR){const w=pk.x<0?1:0;s.sc[w]++;s.lastGoal=w?0:1;s.goalT=1.3;s.flash=1.3;burst(s.parts,pk.x<0?20:W-20,pk.y,[C.p1,C.p2,"#ffe066","#fff"],40,240)}
      },
      draw(g){
        g.fillStyle=ICE?"#9cc8e6":"#070a18";g.fillRect(0,0,W,H);
        rrect(g,LEFT,TOP,RIGHT-LEFT,BOT-TOP,22);g.fillStyle=C.bg;g.fill();g.lineWidth=4;g.strokeStyle=C.edge;g.stroke();
        g.strokeStyle=C.line;g.lineWidth=2;g.beginPath();g.moveTo(W/2,TOP);g.lineTo(W/2,BOT);g.stroke();g.beginPath();g.arc(W/2,(TOP+BOT)/2,40,0,7);g.stroke();
        for(const [x,dir] of [[LEFT,1],[RIGHT,-1]]){g.beginPath();g.arc(x,(TOP+BOT)/2,GOAL+16,dir>0?-Math.PI/2:Math.PI/2,dir>0?Math.PI/2:Math.PI*1.5);g.stroke();
          g.fillStyle=ICE?"#334":"#000";g.fillRect(x-(dir>0?6:0),(TOP+BOT)/2-GOAL,6,GOAL*2)}
        if(!ICE){g.shadowBlur=14}
        const pk=s.puck;g.shadowColor=C.puck;g.fillStyle=C.puck;g.beginPath();g.arc(pk.x,pk.y,PR,0,7);g.fill();g.fillStyle=ICE?"#555":"#ccc";g.beginPath();g.arc(pk.x,pk.y,PR*.55,0,7);g.fill();
        s.m.forEach((m,i)=>{const col=i?C.p2:C.p1;g.shadowColor=col;g.fillStyle=col;g.beginPath();g.arc(m.x,m.y,MR,0,7);g.fill();g.fillStyle="rgba(255,255,255,.35)";g.beginPath();g.arc(m.x,m.y,MR*.55,0,7);g.fill();g.fillStyle=col;g.beginPath();g.arc(m.x,m.y,MR*.3,0,7);g.fill()});
        g.shadowBlur=0;
        drawParts(g,s.parts);
        txt(g,String(s.sc[0]),W/2-24,13,18,C.p1);txt(g,":",W/2,13,18,"#fff");txt(g,String(s.sc[1]),W/2+24,13,18,C.p2);
        if(s.botOff<=0&&s.state==="play")txt(g,"права бита — бот",W-12,13,11,"#fff","right");
        if(s.flash>0)txt(g,"ГОЛ!",W/2,H/2,48,"#ffe066");
        if(s.state==="over")panel(g,(s.sc[0]>s.sc[1]?"Ліва":"Права")+" бита перемогла!",s.sc[0]+" : "+s.sc[1]+"   ·   клік — ще раз");
      }
    }
  }
});
