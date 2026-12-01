game({
  title:"Арканоїд",lessons:"4–5 уроків",lvl:"легко-середньо",isNew:true,
  ctrl:"мишка, палець або <kbd>←</kbd> <kbd>→</kbd>; <kbd>Пробіл</kbd> / дотик — запустити м'яч",
  desc:"Відбивай м'яч платформою й розбивай цеглинки. Сірі цеглинки треба бити двічі. Зірочки з розбитих цеглинок дають довшу платформу або ще два м'ячі.",
  neu:["Відбивання: кут залежить від місця удару","Сітка цеглинок з циклу (for)","Цеглинка з кількома ударами (здоров'я)","Бонуси, що падають","Кілька м'ячів одночасно"],
  old:["Фізичні матеріали (Bounciness)","Життя й рестарт","Частинки при руйнуванні"],
  skins:[{name:"Puzzle Pack",art:'Kenney <a href="https://kenney.nl/assets/puzzle-pack">Puzzle Pack</a> (CC0)'},{name:"Puzzle Pack 2",art:'Kenney <a href="https://kenney.nl/assets/puzzle-pack-2">Puzzle Pack 2</a> (CC0)'}],
  assets:["paddleBlu","ballBlue","ballGrey","element_blue_rectangle_glossy","element_green_rectangle_glossy","element_yellow_rectangle_glossy","element_red_rectangle_glossy","element_purple_rectangle_glossy","element_grey_rectangle_glossy","particleStar","particleCartoonStar"].map(n=>"img/puzzle/"+n+".png").concat(["tileRed_02","tileYellow_02","tileGreen_02","tileBlue_02","tilePink_02","tileGrey_02","paddle","ball"].map(n=>"img/puzzle2/"+n+".png")),
  make(skin=0){
    const Z=skin===1,ZC={red:"Red",yellow:"Yellow",green:"Green",blue:"Blue",purple:"Pink",grey:"Grey"};
    const P=n=>"img/puzzle/"+n+".png",BW=46,BH=20,COLS=9,ROWS=5,OX=(W-COLS*(BW+4)+4)/2,OY=36,PY=H-24,BR=7;let s;
    const COLORS=["red","yellow","green","blue","purple"];
    function newBall(){return{x:s.px,y:PY-BR-2,vx:0,vy:0,stuck:true}}
    function launch(b){const a=rnd(-.5,.5);b.vx=Math.sin(a)*s.speed;b.vy=-Math.cos(a)*s.speed;b.stuck=false}
    return{
      reset(){s={px:W/2,pw:70,bricks:[],balls:[],drops:[],parts:[],pops:[],lives:3,score:0,speed:250,wide:0,t:0,state:"play",mx:null,level:1};
        for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const grey=r===0&&c%2===0;s.bricks.push({x:OX+c*(BW+4),y:OY+r*(BH+4),hp:grey?2:1,col:grey?"grey":COLORS[r]})}
        s.balls=[newBall()]},
      pointer(type,x){if(type==="move"||type==="down")s.mx=x;if(type==="down"){if(s.state!=="play")return this.reset();s.balls.forEach(b=>b.stuck&&launch(b))}},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt);s.pops=stepPops(s.pops,dt);s.wide-=dt;
        if(inp.hit("KeyR"))return this.reset();
        if(s.state!=="play"){if(inp.hit("Space"))this.reset();return}
        s.pw+=((s.wide>0?110:70)-s.pw)*Math.min(1,dt*6);
        const k=(inp.down("ArrowRight","KeyD")?1:0)-(inp.down("ArrowLeft","KeyA")?1:0);
        if(k){s.mx=null;s.px+=k*340*dt}else if(s.mx!=null)s.px+=(s.mx-s.px)*Math.min(1,dt*18);
        s.px=clamp(s.px,s.pw/2,W-s.pw/2);
        if(inp.hit("Space","ArrowUp"))s.balls.forEach(b=>b.stuck&&launch(b));
        const steps=3;
        for(const b of s.balls){
          if(b.stuck){b.x=s.px;b.y=PY-BR-2;continue}
          for(let i=0;i<steps;i++){const h=dt/steps;b.x+=b.vx*h;b.y+=b.vy*h;
            if(b.x<BR){b.x=BR;b.vx=Math.abs(b.vx)}if(b.x>W-BR){b.x=W-BR;b.vx=-Math.abs(b.vx)}if(b.y<BR+26){b.y=BR+26;b.vy=Math.abs(b.vy)}
            if(b.vy>0&&b.y+BR>=PY&&b.y+BR<=PY+12&&Math.abs(b.x-s.px)<s.pw/2+BR){const off=(b.x-s.px)/(s.pw/2),a=clamp(off,-1,1)*1.05;
              b.vx=Math.sin(a)*s.speed;b.vy=-Math.cos(a)*s.speed;b.y=PY-BR;burst(s.parts,b.x,PY,"#9fd8ff",4,80)}
            for(const br of s.bricks){if(br.hp<=0)continue;const cx=clamp(b.x,br.x,br.x+BW),cy=clamp(b.y,br.y,br.y+BH),dx=b.x-cx,dy=b.y-cy;
              if(dx*dx+dy*dy<BR*BR){if(Math.abs(dx)>Math.abs(dy))b.vx=Math.sign(dx||-b.vx)*Math.abs(b.vx);else b.vy=Math.sign(dy||-b.vy)*Math.abs(b.vy);
                br.hp--;br.flash=.1;if(br.hp<=0){s.score+=10;burst(s.parts,br.x+BW/2,br.y+BH/2,["#fff","#ffe066"],10,140);
                  if(Math.random()<.16)s.drops.push({x:br.x+BW/2,y:br.y+BH/2,k:Math.random()<.5?"wide":"multi"})}
                s.speed=Math.min(400,s.speed+2);break}}}
          if(b.y>H+20)b.dead=true}
        s.balls=s.balls.filter(b=>!b.dead);
        if(!s.balls.length){s.lives--;if(s.lives<=0){s.state="over";return}s.balls=[newBall()];pop(s.pops,W/2,H/2,"-1 ♥","#ff8a80",1)}
        for(const d of s.drops){d.y+=90*dt;if(d.y>PY-6&&d.y<PY+14&&Math.abs(d.x-s.px)<s.pw/2+8){d.got=true;
          if(d.k==="wide"){s.wide=10;pop(s.pops,d.x,PY-20,"Довша платформа!","#9fe8ff",1)}
          else{const src=s.balls.find(b=>!b.stuck)||s.balls[0];for(const a of [-.6,.6])s.balls.push({x:src.x,y:src.y,vx:Math.sin(a)*s.speed,vy:-Math.cos(a)*s.speed,stuck:false});pop(s.pops,d.x,PY-20,"Ще два м'ячі!","#ffe066",1)}}}
        s.drops=s.drops.filter(d=>!d.got&&d.y<H+20);
        for(const br of s.bricks)br.flash=(br.flash||0)-dt;
        if(s.bricks.every(b=>b.hp<=0))s.state="win";
      },
      draw(g){
        const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,Z?"#0f4c5c":"#26254a");gr.addColorStop(1,Z?"#1f7a6b":"#3d2f6e");g.fillStyle=gr;g.fillRect(0,0,W,H);
        g.fillStyle="rgba(255,255,255,.04)";for(let x=0;x<W;x+=24)for(let y=26;y<H;y+=24)if(((x+y)/24)%2)g.fillRect(x,y,24,24);
        for(const br of s.bricks){if(br.hp<=0)continue;if(br.flash>0)g.globalAlpha=.5;spr(g,Z?"img/puzzle2/tile"+ZC[br.col]+"_02.png":P("element_"+br.col+"_rectangle_glossy"),br.x,br.y,BW,BH);g.globalAlpha=1;
          if(br.col==="grey"&&br.hp===1){g.strokeStyle="rgba(0,0,0,.45)";g.lineWidth=1.5;g.beginPath();g.moveTo(br.x+12,br.y+3);g.lineTo(br.x+20,br.y+11);g.lineTo(br.x+16,br.y+17);g.stroke()}}
        for(const d of s.drops){g.save();g.translate(d.x,d.y);g.rotate(s.t*3);spr(g,P(d.k==="wide"?"particleStar":"particleCartoonStar"),-11,-11,22,22);g.restore()}
        spr(g,Z?"img/puzzle2/paddle.png":P("paddleBlu"),s.px-s.pw/2,PY,s.pw,Z?18:14);
        for(const b of s.balls)spr(g,Z?"img/puzzle2/ball.png":P("ballBlue"),b.x-BR,b.y-BR,BR*2,BR*2);
        drawParts(g,s.parts);pops(g,s.pops);
        g.fillStyle="rgba(0,0,0,.3)";g.fillRect(0,0,W,26);txt(g,"Очки: "+s.score,10,13,15,"#fff","left");hearts(g,s.lives,3,W-80,2,20);
        if(s.balls.some(b=>b.stuck)&&s.state==="play")txt(g,"Пробіл або клік — запустити",W/2,H-50,14,"#fff");
        if(s.state==="over")panel(g,"М'ячі скінчились","Очки: "+s.score+"   ·   клік — ще раз","#ff8a80");
        if(s.state==="win")panel(g,"Усі цеглинки розбито!","Очки: "+s.score+"   ·   клік — ще раз");
      }
    }
  }
});
