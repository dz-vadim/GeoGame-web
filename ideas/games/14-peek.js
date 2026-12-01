game({
  title:"Хто виглянув?",lessons:"3 уроки",lvl:"легко",isNew:true,
  ctrl:"клік або дотик по тваринці",
  desc:"З нірок виглядають звірята. Угорі показано, кого треба зловити: клікай тільки по ньому! Правильний клік дає очки, помилка їх забирає. На все 40 секунд.",
  neu:["Випадковий вибір із масиву","Таймер гри (зворотний відлік)","Клік по об'єкту (OnMouseDown)","Анімація «вигулькнути» (Animation)","Маска (Sprite Mask) для нірки"],
  old:["Лічильник очок","Текст на екрані","Звуки й частинки"],
  skins:[{name:"Круглі звірята",art:'Kenney <a href="https://kenney.nl/assets/animal-pack-redux">Animal Pack Redux</a> і <a href="https://kenney.nl/assets/background-elements-redux">Background Elements</a> (CC0)'},{name:"Квадратні звірята",art:'Kenney <a href="https://kenney.nl/assets/animal-pack-redux">Animal Pack Redux</a> і <a href="https://kenney.nl/assets/background-elements-redux">Background Elements</a> (CC0)'}],
  assets:["pig","frog","monkey","panda","penguin","rabbit","chick","cow"].map(n=>"img/animals/"+n+".png").concat(["pig","frog","monkey","panda","penguin","rabbit","chick","cow"].map(n=>"img/animals_sq/"+n+".png")).concat(["img/bg/backgroundColorGrass.png","img/bg/house1.png","img/bg/tree.png","img/bg/bush1.png","img/bg/cloud1.png","img/bg/cloud3.png","img/bg/fence.png"]),
  make(skin=0){
    const AD=skin===1?"img/animals_sq/":"img/animals/";
    const A=["pig","frog","monkey","panda","penguin","rabbit","chick","cow"],TIME=40;
    const HOLES=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)HOLES.push({x:140+c*100,y:150+r*58,a:null,up:0,t:0,dur:0,hit:0});
    let s;
    function newTarget(){s.target=pick(A);s.tFlash=.8}
    return{
      reset(){s={score:0,time:TIME,t:0,state:"play",combo:0,parts:[],pops:[],spawnT:.5,target:"pig",tFlash:0,shake:0};HOLES.forEach(h=>{h.a=null;h.up=0;h.hit=0});newTarget()},
      pointer(type,x,y){if(type!=="down")return;if(s.state!=="play")return this.reset();
        for(const h of HOLES){if(!h.a||h.hit>0||h.up<.4)continue;if(Math.abs(x-h.x)<30&&y>h.y-50*h.up-6&&y<h.y+8){
          h.hit=.35;if(h.a===s.target){s.combo++;const add=1+Math.floor(s.combo/3);s.score+=add;burst(s.parts,h.x,h.y-24,["#ffe066","#fff","#7ad35a"],14,170);pop(s.pops,h.x,h.y-50,"+"+add);if(s.combo%4===0)newTarget()}
          else{s.combo=0;s.score=Math.max(0,s.score-1);s.shake=.25;pop(s.pops,h.x,h.y-50,"Не той!","#ff8a80")}return}}},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt);s.pops=stepPops(s.pops,dt);s.tFlash-=dt;s.shake-=dt;
        if(inp.hit("KeyR"))return this.reset();
        if(s.state!=="play"){if(inp.hit("Space"))this.reset();return}
        s.time-=dt;if(s.time<=0){s.time=0;s.state="end";const b=store.get("peek");if(s.score>b)store.set("peek",s.score);return}
        const speed=1+(TIME-s.time)/TIME*.8;
        s.spawnT-=dt*speed;if(s.spawnT<=0){s.spawnT=rnd(.35,.7);const free=HOLES.filter(h=>!h.a);if(free.length){const h=pick(free);
          h.a=Math.random()<.38?s.target:pick(A);h.t=0;h.dur=rnd(1,1.6)/speed;h.hit=0}}
        for(const h of HOLES){if(!h.a)continue;h.t+=dt;
          if(h.hit>0){h.hit-=dt;h.up=Math.max(0,h.up-dt*5);if(h.hit<=0){h.a=null}continue}
          h.up=h.t<.15?h.t/.15:h.t>h.dur-.15?Math.max(0,(h.dur-h.t)/.15):1;if(h.t>=h.dur)h.a=null}
      },
      draw(g){
        g.save();if(s.shake>0)g.translate(rnd(-3,3),rnd(-2,2));
        spr(g,"img/bg/backgroundColorGrass.png",-10,-220,500,500);
        spr(g,"img/bg/cloud1.png",40+Math.sin(s.t*.3)*20,10,90,40);spr(g,"img/bg/cloud3.png",330,24,80,36);
        spr(g,"img/bg/house1.png",380,30,72,78);spr(g,"img/bg/tree.png",20,10,46,100);spr(g,"img/bg/bush1.png",440,100,40,26);
        g.fillStyle="#7cc85a";g.fillRect(0,112,W,H-112);
        g.fillStyle="#8fd468";for(let i=0;i<40;i++){g.fillRect((i*67)%W,120+(i*37)%170,3,6)}
        for(const h of HOLES){
          g.fillStyle="#5b3b22";g.beginPath();g.ellipse(h.x,h.y,34,11,0,0,7);g.fill();g.fillStyle="#2e1d10";g.beginPath();g.ellipse(h.x,h.y+1,29,8,0,0,7);g.fill();
          if(h.a&&h.up>0){g.save();g.beginPath();g.rect(h.x-40,h.y-80,80,80+1);g.clip();
            const y=h.y+4-50*h.up;if(h.hit>0)g.globalAlpha=.6;spr(g,AD+h.a+".png",h.x-28,y-4,56,50);g.globalAlpha=1;g.restore();
            g.fillStyle="#5b3b22";g.beginPath();g.ellipse(h.x,h.y+3,34,7,0,0,Math.PI);g.fill()}}
        drawParts(g,s.parts);pops(g,s.pops);g.restore();
        rrect(g,W/2-74,6,148,58,12);g.fillStyle=s.tFlash>0&&Math.floor(s.t*8)%2?"rgba(255,224,102,.9)":"rgba(20,24,40,.6)";g.fill();
        txt(g,"Злови:",W/2-30,35,15,"#fff");spr(g,AD+s.target+".png",W/2+6,12,50,45);
        txt(g,"Очки: "+s.score,12,20,18,"#fff","left");if(s.combo>=3)txt(g,"Серія ×"+s.combo,12,42,13,"#ffe066","left");
        txt(g,Math.ceil(s.time)+" с",W-12,20,18,s.time<10?"#ff8a80":"#fff","right");
        if(s.state==="end")panel(g,"Час вийшов!","Очки: "+s.score+"  ·  Рекорд: "+Math.max(s.score,store.get("peek"))+"  ·  клік — ще раз");
      }
    }
  }
});
