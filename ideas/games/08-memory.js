game({
  title:"Пам'ять",lessons:"3 уроки",lvl:"легко",
  ctrl:"клік або дотик по картках",
  desc:"Знайди всі пари однакових картинок. Що менше ходів, то більше зірок.",
  neu:["Списки (List) і перемішування","Порівняння двох вибраних карток","Стани гри: вибір → перевірка → далі","UI-кнопки й анімація перевороту"],
  old:["Текст і лічильник","Звуки й частинки","Екран перемоги"],
  skins:[{name:"Kenney: скарби",art:'Kenney <a href="https://kenney.nl/assets/new-platformer-pack">New Platformer Pack</a> (CC0)'},
    {name:"Звірята",art:'Kenney <a href="https://kenney.nl/assets/animal-pack-redux">Animal Pack Redux</a> і <a href="https://kenney.nl/assets/playing-cards-pack">Playing Cards</a> (CC0)'}],
  assets:["img/cards/card_back.png","img/cards/card_empty.png"].concat(["pig","frog","monkey","panda","penguin","owl","giraffe","elephant","rabbit","chick","cow","hippo","parrot","zebra","bear","duck"].map(n=>"img/animals/"+n+".png")).concat(["coin_gold","gem_blue","gem_red","gem_green","gem_yellow","star","heart","key_yellow","mushroom_red"].map(n=>"img/np/"+n+".png")),
  make(skin=0){
    const K=skin===0,ICONS=["coin_gold","gem_blue","gem_red","gem_green","gem_yellow","star","heart","key_yellow","mushroom_red"];
    const ANIMALS=["pig","frog","monkey","panda","penguin","owl","giraffe","elephant","rabbit","chick","cow","hippo","parrot","zebra","bear","duck"];
    const COLS=6,CW=64,CH=76,GAP=10,ox=(W-(COLS*CW+(COLS-1)*GAP))/2,oy=40;let s;
    function cardImg(g,p,x,y,w,h){if(!ok(p))return;const pv=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;crop(g,p,11,2,42,60,x,y,w,h);g.imageSmoothingEnabled=pv}
    return{
      reset(){const pick9=K?ICONS.slice():shuffle(ANIMALS.slice()).slice(0,9);
        s={cards:shuffle([...pick9,...pick9]).map((n,i)=>({n,x:ox+(i%COLS)*(CW+GAP),y:oy+Math.floor(i/COLS)*(CH+GAP),open:0,target:0,done:false,wob:0})),
          sel:[],moves:0,t:0,wait:0,match:false,won:false,parts:[],pops:[]}},
      pointer(type,x,y){if(type!=="down")return;if(s.won)return this.reset();if(s.wait>0||s.sel.length>=2)return;
        const c=s.cards.find(c=>x>c.x&&x<c.x+CW&&y>c.y&&y<c.y+CH);if(!c||c.done||c.target)return;c.target=1;s.sel.push(c);
        if(s.sel.length===2){s.moves++;s.match=s.sel[0].n===s.sel[1].n;s.wait=s.match?.35:.9}},
      update(dt){
        s.parts=stepParts(s.parts,dt);s.pops=stepPops(s.pops,dt);
        if(inp.hit("KeyR")||(s.won&&inp.hit("Space")))return this.reset();
        if(!s.won)s.t+=dt;
        for(const c of s.cards){c.open=clamp(c.open+(c.target?1:-1)*dt*6,0,1);c.wob=Math.max(0,c.wob-dt)}
        if(s.wait>0){s.wait-=dt;if(s.wait<=0){
          if(s.match){for(const c of s.sel){c.done=true;burst(s.parts,c.x+CW/2,c.y+CH/2,["#ffe066","#fff","#7ad35a"],14,170)}pop(s.pops,s.sel[1].x+CW/2,s.sel[1].y,"Пара!")}
          else for(const c of s.sel){c.target=0;c.wob=.3}
          s.sel=[];if(s.cards.every(c=>c.done))s.won=true}}
      },
      draw(g){
        const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,K?"#5b3fc4":"#2f8f6b");gr.addColorStop(1,K?"#2d1f73":"#1d5e47");g.fillStyle=gr;g.fillRect(0,0,W,H);
        g.strokeStyle="rgba(255,255,255,.06)";g.lineWidth=2;for(let i=-H;i<W;i+=22){g.beginPath();g.moveTo(i,0);g.lineTo(i+H,H);g.stroke()}
        txt(g,"Ходів: "+s.moves,14,20,17,"#fff","left");txt(g,"Час: "+Math.floor(s.t)+" с",W-14,20,17,"#fff","right");
        for(const c of s.cards){const k=Math.abs(1-2*c.open),face=c.open>.5,wx=c.wob>0?Math.sin(c.wob*50)*3:0;
          g.save();g.translate(c.x+CW/2+wx,c.y+CH/2);g.scale(Math.max(.02,k),1);
          if(K){rrect(g,-CW/2,-CH/2,CW,CH,12);g.fillStyle=face?(c.done?"#e8ffe0":"#fffaf0"):"#ff8a3d";g.fill();g.lineWidth=3;g.strokeStyle=face?(c.done?"#7ad35a":"#ffd8a8"):"#ffb27a";g.stroke();
            if(face)spr(g,"img/np/"+c.n+".png",-23,-23,46,46);else txt(g,"?",0,2,30,"#fff")}
          else if(face){cardImg(g,"img/cards/card_empty.png",-CW/2,-CH/2,CW,CH);if(c.done){g.fillStyle="rgba(122,211,90,.25)";rrect(g,-CW/2+3,-CH/2+3,CW-6,CH-6,6);g.fill()}spr(g,"img/animals/"+c.n+".png",-23,-22,46,42)}
          else{cardImg(g,"img/cards/card_back.png",-CW/2,-CH/2,CW,CH);txt(g,"?",0,2,26,"#6b8fd6")}
          g.restore()}
        drawParts(g,s.parts);pops(g,s.pops);
        if(s.won){const st=s.moves<=12?3:s.moves<=17?2:1;panel(g,"★".repeat(st)+"☆".repeat(3-st),"Усі пари за "+s.moves+" ходів і "+Math.floor(s.t)+" с   ·   клік — ще раз")}
      }
    }
  }
});
