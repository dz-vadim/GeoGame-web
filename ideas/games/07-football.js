game({
  title:"Футбол на двох",lessons:"3–4 уроки",lvl:"легко",
  ctrl:"Лівий гравець: <kbd>A</kbd> <kbd>D</kbd> рух, <kbd>W</kbd> стрибок, <kbd>S</kbd> удар · Правий: <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> (або бот); на телефоні — кнопки внизу, у кожного свої",
  touch:[{key:"KeyA",x:24,y:H-22,r:20,icon:"◀"},{key:"KeyD",x:70,y:H-22,r:20,icon:"▶"},{key:"KeyW",x:116,y:H-22,r:20,icon:"▲"},{key:"KeyS",x:162,y:H-22,r:20,icon:"⚽"},
    {key:"ArrowDown",x:W-162,y:H-22,r:20,icon:"⚽"},{key:"ArrowUp",x:W-116,y:H-22,r:20,icon:"▲"},{key:"ArrowLeft",x:W-70,y:H-22,r:20,icon:"◀"},{key:"ArrowRight",x:W-24,y:H-22,r:20,icon:"▶"}],
  desc:"Двоє гравців на одній клавіатурі. М'яч можна бити головою або ногою. Хто перший заб'є 5 голів, той і переміг. Якщо грати нема з ким, за другу команду грає бот.",
  neu:["Два гравці з різними клавішами","М'яч: Rigidbody2D + Bounciness","Удар: AddForce у бік воріт","Рахунок і раунди, повернення на старт","Простий бот (іде за м'ячем)"],
  old:["Стрибок гравця","Тригер воріт (як фініш)","Текст із рахунком"],
  skins:[{name:"Kenney",art:'Kenney <a href="https://kenney.nl/assets/new-platformer-pack">New Platformer Pack</a> (CC0)'},
    {name:"Хлопчик і дівчинка",art:'Kenney <a href="https://kenney.nl/assets/platformer-characters">Platformer Characters</a>, <a href="https://kenney.nl/assets/sports-pack">Sports Pack</a>, <a href="https://kenney.nl/assets/background-elements-redux">Background Elements</a> (CC0)'}],
  assets:["player","female"].flatMap(n=>["idle","walk1","walk2","jump","kick","cheer1","cheer2"].map(p=>"img/pchar/"+n+"_"+p+".png")).concat(["img/sports/ball_soccer1.png","img/bg/backgroundColorFall.png"]).concat(["character_beige_idle","character_beige_walk_a","character_beige_walk_b","character_beige_jump","character_pink_idle","character_pink_walk_a","character_pink_walk_b","background_color_hills"].map(n=>"img/np/"+n+".png")),
  make(skin=0){
    const GY=262,PR=20,BR=11,BAR=168,GW=40,MAXV=620,K=skin===0,N=n=>"img/np/"+n+".png",TEAM=K?["Бежевий","Рожевий"]:["Зелені","Сині"];let s;
    const mkP=(x,n,face,keys)=>({x,y:GY,vx:0,vy:0,n,face,keys,kick:0,cool:0,cheer:0});
    function kickoff(){s.p[0].x=120;s.p[1].x=W-120;for(const p of s.p){p.y=GY;p.vx=p.vy=0;p.kick=0}s.b={x:W/2,y:110,vx:rnd(-30,30),vy:0,rot:0};s.freeze=.6}
    function capBall(){const b=s.b,v=Math.hypot(b.vx,b.vy);if(v>MAXV){b.vx*=MAXV/v;b.vy*=MAXV/v}}
    function bar(x0,x1){const b=s.b,cx=clamp(b.x,x0,x1),cy=clamp(b.y,BAR,BAR+6),dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy);
      if(d<BR){const nx=d>0?dx/d:0,ny=d>0?dy/d:-1;b.x=cx+nx*BR;b.y=cy+ny*BR;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.7*vn*nx;b.vy-=1.7*vn*ny}
        // never let the ball rest on top of the crossbar: roll it back into the field
        if(ny<-.5)b.vx+=(x0===0?1:-1)*40}}
    function physics(h){
      const b=s.b;
      for(const p of s.p){p.vy+=1600*h;p.x=clamp(p.x+p.vx*h,PR+2,W-PR-2);p.y+=p.vy*h;if(p.y>GY){p.y=GY;p.vy=0}}
      // players push each other (head circles)
      {const [a,c]=s.p,dx=c.x-a.x,dy=(c.y-PR)-(a.y-PR),d=Math.hypot(dx,dy);if(d<PR*2&&d>0){const push=(PR*2-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*push;c.x+=nx*push;
        if(ny>.5&&a.vy>=0){a.y=Math.min(a.y,c.y-PR*2+2);a.vy=0}else if(ny<-.5&&c.vy>=0){c.y=Math.min(c.y,a.y-PR*2+2);c.vy=0}}}
      b.vy+=900*h;b.x+=b.vx*h;b.y+=b.vy*h;b.vx*=1-.25*h;b.rot+=b.vx*h/BR;
      if(b.y>GY-BR){b.y=GY-BR;b.vy*=-.7;b.vx*=.94;if(Math.abs(b.vy)<40)b.vy=0}
      if(b.y<BR){b.y=BR;b.vy=Math.abs(b.vy)*.8}
      if(b.x<BR){b.x=BR;b.vx=Math.abs(b.vx)*.8}if(b.x>W-BR){b.x=W-BR;b.vx=-Math.abs(b.vx)*.8}
      bar(0,GW);bar(W-GW,W);
      for(const p of s.p){const cx=p.x,cy=p.y-PR-4,dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy);
        if(d<PR+BR&&d>0){const nx=dx/d,ny=dy/d;b.x=cx+nx*(PR+BR);b.y=cy+ny*(PR+BR);const rv=(b.vx-p.vx)*nx+(b.vy-p.vy)*ny;
          if(rv<0){b.vx-=1.8*rv*nx;b.vy-=1.8*rv*ny;b.vx+=nx*40;b.vy+=ny*40-15}}}
      capBall();
    }
    return{
      _s(){return s},
      pointer(type){if(type==="down"&&s.over)this.reset()},
      reset(){s={p:[mkP(120,"player",1,{l:"KeyA",r:"KeyD",j:"KeyW",k:"KeyS"}),mkP(W-120,"female",-1,{l:"ArrowLeft",r:"ArrowRight",j:"ArrowUp",k:"ArrowDown"})],
        sc:[0,0],banner:0,over:false,botOff:0,freeze:0,parts:[],t:0,goalT:0};kickoff()},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt);s.banner-=dt;
        for(const p of s.p){p.kick-=dt;p.cool-=dt;p.cheer-=dt}
        if(s.over){if(inp.hit("Space","KeyR"))this.reset();return}
        if(inp.hit("KeyR"))return this.reset();
        if(s.goalT>0){s.goalT-=dt;if(s.goalT<=0){if(s.sc[0]>=5||s.sc[1]>=5)s.over=true;else kickoff()}return}
        if(inp.down("ArrowLeft","ArrowRight","ArrowUp","ArrowDown"))s.botOff=8;s.botOff-=dt;
        if(s.freeze>0){s.freeze-=dt;return}
        const b=s.b;
        s.p.forEach((p,i)=>{let L=inp.down(p.keys.l),R=inp.down(p.keys.r),J=inp.down(p.keys.j),K=inp.hit(p.keys.k);
          if(i===1&&s.botOff<=0){const tx=b.x+18;L=p.x>tx+6;R=p.x<tx-6;J=Math.abs(b.x-p.x)<48&&b.y<GY-50&&b.vy>-60&&Math.random()<.15;K=Math.abs(b.x-p.x)<40&&b.y>GY-50&&b.x<p.x&&Math.random()<.2}
          const d=(R?1:0)-(L?1:0);p.vx+=(d*215-p.vx)*Math.min(1,dt*12);if(d)p.face=d;
          if(J&&p.y>=GY)p.vy=-560;
          if(K&&p.cool<=0){p.kick=.25;p.cool=.45;const dx=b.x-p.x,dy=b.y-(p.y-14);
            if(Math.hypot(dx,dy)<46){const dir=i===0?1:-1;b.vx=dir*480+p.vx*.3;b.vy=-260;burst(s.parts,b.x,b.y,"#fff",8,120)}}});
        const N=4;for(let k=0;k<N;k++)physics(dt/N);
        const goal=b.x<GW-12&&b.y>BAR+6?1:b.x>W-GW+12&&b.y>BAR+6?0:-1;
        if(goal>=0){s.sc[goal]++;s.banner=1.5;s.goalT=1.5;s.p[goal].cheer=1.5;burst(s.parts,b.x,b.y,["#ffe066","#ff6b9a","#5ec8ff","#fff"],40,260)}
      },
      draw(g){
        if(K){g.fillStyle="#cdeaf6";g.fillRect(0,0,W,H);for(let x=0;x<W;x+=300)spr(g,N("background_color_hills"),x,0,300,300)}else spr(g,"img/bg/backgroundColorFall.png",-10,-170,500,500);
        for(let x=0;x<W;x+=40){g.fillStyle=(x/40)%2?"#5fae45":"#6cbb4f";g.fillRect(x,GY,40,H-GY)}
        g.fillStyle="rgba(255,255,255,.85)";g.fillRect(W/2-1,GY,2,H-GY);g.fillRect(0,GY,W,2);
        for(const [x0,dir] of [[0,1],[W,-1]]){g.strokeStyle="rgba(255,255,255,.6)";g.lineWidth=1;
          for(let i=0;i<=5;i++){g.beginPath();g.moveTo(x0+dir*i*7,BAR);g.lineTo(x0+dir*i*7,GY);g.stroke()}
          for(let y=BAR;y<=GY;y+=12){g.beginPath();g.moveTo(x0,y);g.lineTo(x0+dir*(GW-4),y);g.stroke()}
          g.fillStyle="#fff";g.fillRect(dir>0?0:W-GW,BAR,GW,6);g.fillRect(dir>0?GW-6:W-GW,BAR,6,GY-BAR)}
        if(K)s.p.forEach((p,i)=>{const fl=s.b.x<p.x,n=i?"character_pink":"character_beige";
          const fr=p.y<GY-1||p.cheer>0?(i?n+"_idle":n+"_jump"):p.kick>0||Math.abs(p.vx)>20?(Math.floor(s.t*10)%2||p.kick>0?n+"_walk_a":n+"_walk_b"):n+"_idle";
          spr(g,N(fr),p.x-30,p.y-60+(p.cheer>0?-Math.abs(Math.sin(s.t*10))*8:0),60,60,fl)});
        else s.p.forEach(p=>{const fl=s.b.x<p.x;let pose="idle";
          if(p.cheer>0)pose=Math.floor(s.t*6)%2?"cheer1":"cheer2";else if(p.kick>0)pose="kick";else if(p.y<GY-1)pose="jump";else if(Math.abs(p.vx)>20)pose=Math.floor(s.t*10)%2?"walk1":"walk2";
          spr(g,"img/pchar/"+p.n+"_"+pose+".png",p.x-30,p.y-80,60,82,p.kick>0?(p===s.p[1]):fl)});
        const b=s.b;if(K){g.save();g.translate(b.x,b.y);g.rotate(b.rot);g.fillStyle="#fff";g.beginPath();g.arc(0,0,BR,0,7);g.fill();g.strokeStyle="#333";g.lineWidth=1.5;g.stroke();
          g.fillStyle="#333";for(let i=0;i<3;i++){const a=i*2.09;g.beginPath();g.arc(Math.cos(a)*6,Math.sin(a)*6,3,0,7);g.fill()}g.restore()}
        else rot(g,"img/sports/ball_soccer1.png",b.x,b.y,BR*2+2,BR*2+2,b.rot);
        drawParts(g,s.parts);
        rrect(g,W/2-60,6,120,34,10);g.fillStyle="rgba(20,24,40,.65)";g.fill();txt(g,s.sc[0]+" : "+s.sc[1],W/2,24,24,"#fff");
        txt(g,TEAM[0],W/2-70,22,14,K?"#ffe7c2":"#c9f5c2","right");txt(g,TEAM[1],W/2+70,22,14,K?"#ffc2e0":"#cfe3ff","left");
        if(s.botOff<=0)txt(g,TEAM[1]+" — бот (керуй правим гравцем, щоб грати вдвох)",W/2,54,11,"#fff");
        if(s.banner>0&&!s.over)txt(g,"ГОЛ!",W/2,H/2-30,48,"#ffe066");
        if(s.over)panel(g,(s.sc[0]>s.sc[1]?TEAM[0]:TEAM[1])+(K?" переміг!":" перемогли!"),s.sc[0]+" : "+s.sc[1]+"   ·   Пробіл — ще раз");
      }
    }
  }
});
