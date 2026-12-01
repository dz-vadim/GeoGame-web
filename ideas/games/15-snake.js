game({
  title:"Гусінь у саду",lessons:"3–4 уроки",lvl:"легко-середньо",isNew:true,pixel:true,
  ctrl:"стрілки або <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> (на телефоні — свайп)",
  desc:"Гусінь повзе садом і їсть фрукти. Від кожного фрукта вона довшає, а з часом у саду виростають гриби, у які не можна врізатися. Обережно з власним хвостом!",
  neu:["Рух по сітці кроками (таймер)","Список сегментів (List<Transform>)","Черга натискань (щоб не розвернутись)","Поява предмета у вільній клітинці","Пришвидшення гри"],
  old:["Їжа = зірка (тригер + лічильник)","Рестарт після програшу","Рекорд"],
  art:'Kenney <a href="https://kenney.nl/assets/tiny-town">Tiny Town</a> (CC0) і фрукти з <a href="https://pixelfrog-assets.itch.io/pixel-adventure-1">Pixel Adventure 1</a> (CC0)',
  assets:["0000","0001","0002","0005","0016","0028","0029","0044","0045","0046"].map(n=>"img/town/tile_"+n+".png").concat(["img/pa/apple.png","img/pa/strawberry.png","img/pa/cherries.png","img/pa/kiwi.png","img/pa/orange.png","img/pa/collected.png"]),
  make(){
    const C=32,COLS=15,ROWS=8,OY=H-ROWS*C,TT=n=>"img/town/tile_"+n+".png",FR=["apple","strawberry","cherries","kiwi","orange"];let s;
    const GR=[...Array(COLS*ROWS)].map((_,i)=>(i*7919)%11<1?"0002":(i*104729)%7<2?"0001":"0000");
    const free=()=>{let c,r,n=0;do{c=rndi(0,COLS-1);r=rndi(0,ROWS-1);n++}while(n<500&&(s.body.some(b=>b.c===c&&b.r===r)||s.rocks.some(b=>b.c===c&&b.r===r)||(s.food&&s.food.c===c&&s.food.r===r)));return{c,r}};
    return{
      reset(){s={body:[{c:5,r:4},{c:4,r:4},{c:3,r:4}],dir:{c:1,r:0},queue:[],step:.17,acc:0,food:null,rocks:[],eaten:0,state:"ready",t:0,parts:[],pops:[],fx:[],grow:0,best:store.get("snake"),sw:null};
        s.food={...free(),k:pick(FR)}},
      pointer(type,x,y){if(type==="down"){if(s.state==="over")return this.reset();s.sw={x,y}}
        if(type==="up"&&s.sw){const dx=x-s.sw.x,dy=y-s.sw.y;s.sw=null;if(Math.hypot(dx,dy)<20){if(s.state==="ready")s.state="play";return}
          const d=Math.abs(dx)>Math.abs(dy)?{c:Math.sign(dx),r:0}:{c:0,r:Math.sign(dy)};s.queue.push(d);if(s.state==="ready")s.state="play"}},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt);s.pops=stepPops(s.pops,dt);for(const f of s.fx)f.t+=dt;s.fx=s.fx.filter(f=>f.t<.35);
        if(inp.hit("KeyR"))return this.reset();
        if(s.state==="over"){if(inp.hit("Space"))this.reset();return}
        const map={ArrowUp:{c:0,r:-1},KeyW:{c:0,r:-1},ArrowDown:{c:0,r:1},KeyS:{c:0,r:1},ArrowLeft:{c:-1,r:0},KeyA:{c:-1,r:0},ArrowRight:{c:1,r:0},KeyD:{c:1,r:0}};
        for(const k in map)if(inp.hit(k)){s.queue.push(map[k]);if(s.state==="ready")s.state="play"}
        if(s.state!=="play")return;
        s.acc+=dt;if(s.acc<s.step)return;s.acc-=s.step;
        while(s.queue.length){const d=s.queue.shift();const last=s.dir;if(d.c!==-last.c||d.r!==-last.r){if(d.c!==last.c||d.r!==last.r){s.dir=d;break}}}
        if(s.queue.length>2)s.queue.length=2;
        const h=s.body[0],n={c:h.c+s.dir.c,r:h.r+s.dir.r},n2=n;
        const hitSelf=s.body.slice(0,s.grow>0?s.body.length:s.body.length-1).some(b=>b.c===n.c&&b.r===n.r);
        if(n.c<0||n.c>=COLS||n.r<0||n.r>=ROWS||hitSelf||s.rocks.some(b=>b.c===n.c&&b.r===n.r)){s.state="over";burst(s.parts,h.c*C+16,OY+h.r*C+16,["#7ad35a","#ff6b5b","#fff"],20,180);
          if(s.eaten>s.best){s.best=s.eaten;store.set("snake",s.eaten)}return}
        s.body.unshift(n);if(s.grow>0)s.grow--;else s.body.pop();
        if(s.food&&n.c===s.food.c&&n.r===s.food.r){s.eaten++;s.grow+=1;s.fx.push({x:n.c*C+16,y:OY+n.r*C+16,t:0});pop(s.pops,n.c*C+16,OY+n.r*C-4,"+1");
          s.step=Math.max(.085,s.step-.005);if(s.eaten%4===0){let p,n=0;do{p=free();n++}while(n<50&&Math.abs(p.c-n2.c)+Math.abs(p.r-n2.r)<4);s.rocks.push({...p,k:Math.random()<.5?"0029":"0005"})}s.food={...free(),k:pick(FR)}}
      },
      draw(g){
        g.fillStyle="#6aa84f";g.fillRect(0,0,W,OY);
        for(let x=0;x<W;x+=32)crop(g,TT(x===0?"0044":x+32>=W?"0046":"0045"),0,0,16,16,x,OY-34,32,32);
        for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)crop(g,TT(GR[r*COLS+c]),0,0,16,16,c*C,OY+r*C,C,C);
        for(const k of s.rocks)crop(g,TT(k.k),0,0,16,16,k.c*C,OY+k.r*C,C,C);
        if(s.food)frame(g,"img/pa/"+s.food.k+".png",32,32,s.t*14,s.food.c*C-8,OY+s.food.r*C-10,48,48);
        for(const f of s.fx)frame(g,"img/pa/collected.png",32,32,f.t*17,f.x-24,f.y-24,48,48);
        // caterpillar, tail first
        const prog=s.state==="play"?clamp(s.acc/s.step,0,1):1;
        for(let i=s.body.length-1;i>=0;i--){const b=s.body[i],x=b.c*C+16,y=OY+b.r*C+16,head=i===0,rad=head?14:12-Math.min(4,i*.25);
          g.fillStyle=head?"#5fbf3a":i%2?"#7fd34e":"#6ec544";g.strokeStyle="#2f5f1f";g.lineWidth=2.5;g.beginPath();g.arc(x,y,rad,0,7);g.fill();g.stroke();
          if(!head){g.fillStyle="rgba(255,255,255,.25)";g.beginPath();g.arc(x-3,y-4,rad*.35,0,7);g.fill()}
          if(head){const ex=s.dir.c,ey=s.dir.r,px=-ey,py=ex;
            for(const sgn of [-1,1]){const cx=x+ex*4+px*6*sgn,cy=y+ey*4+py*6*sgn;g.fillStyle="#fff";g.beginPath();g.arc(cx,cy,4.5,0,7);g.fill();g.fillStyle="#222";g.beginPath();g.arc(cx+ex*1.5,cy+ey*1.5,2.2,0,7);g.fill()}
            g.strokeStyle="#2f5f1f";g.lineWidth=2;for(const sgn of [-1,1]){g.beginPath();g.moveTo(x-ex*6+px*5*sgn,y-ey*6+py*5*sgn);g.lineTo(x-ex*13+px*9*sgn,y-ey*13+py*9*sgn);g.stroke()}}}
        drawParts(g,s.parts);pops(g,s.pops);
        txt(g,"Фруктів: "+s.eaten,10,14,15,"#fff","left");txt(g,"Рекорд: "+s.best,W-10,14,13,"#fff","right");
        if(s.state==="ready")panel(g,"Гусінь у саду","Натисни стрілку, щоб почати");
        if(s.state==="over")panel(g,"Бум!","Фруктів: "+s.eaten+"   ·   Пробіл або клік — ще раз","#ff8a80");
      }
    }
  }
});
