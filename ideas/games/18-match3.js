game({
  title:"Три в ряд",lessons:"5–6 уроків",lvl:"середньо",isNew:true,
  ctrl:"клік / дотик по фішці, потім по сусідній, або просто потягни фішку вбік",
  desc:"Міняй місцями сусідні фішки, щоб у ряд стало три або більше однакових. Вони зникають, зверху падають нові, а ланцюжки дають більше очок. Набери 1500 очок за 20 ходів.",
  neu:["Двовимірний масив (сітка)","Пошук збігів по рядках і стовпцях","«Гравітація» фішок і поповнення зверху","Ланцюжкові реакції (каскади)","Перевірка, чи лишились можливі ходи"],
  old:["Клік по об'єкту","Лічильник очок і ходів","Частинки й звуки"],
  skins:[{name:"Фігури",art:'Kenney <a href="https://kenney.nl/assets/puzzle-pack-2">Puzzle Pack 2</a> (CC0)'},{name:"Кристали",art:'Kenney <a href="https://kenney.nl/assets/puzzle-pack">Puzzle Pack</a> (CC0)'}],
  assets:["tileRed_12","tileBlue_10","tileGreen_09","tileYellow_11","tileOrange_05","tilePink_07","BackTile_01","spark"].map(n=>"img/match/"+n+".png").concat(["red","blue","green","yellow","purple","grey"].map(c=>"img/match1/element_"+c+"_diamond_glossy.png")),
  make(skin=0){
    const CR=skin===1,P=n=>CR?"img/match1/"+n+".png":"img/match/"+n+".png",KIND=CR?["red","blue","green","yellow","purple","grey"].map(c=>"element_"+c+"_diamond_glossy"):["tileRed_12","tileBlue_10","tileGreen_09","tileYellow_11","tileOrange_05","tilePink_07"],COL=CR?["#ff5a5a","#4aa8ff","#5bd65b","#ffd84a","#b57bff","#c9d3de"]:["#ff5a5a","#4aa8ff","#5bd65b","#ffd84a","#ff9f43","#ff7ad9"];
    const C=8,R=6,S=44,OX=W-C*S-16,OY=(H-R*S)/2,GOAL=1500,MOVES=20;let s;
    const at=(c,r)=>s.b[r]&&s.b[r][c];
    function matches(){const m=new Set();
      for(let r=0;r<R;r++)for(let c=0;c<C-2;c++){const k=at(c,r).k;if(at(c+1,r).k===k&&at(c+2,r).k===k){let e=c;while(e<C&&at(e,r).k===k){m.add(r*C+e);e++}}}
      for(let c=0;c<C;c++)for(let r=0;r<R-2;r++){const k=at(c,r).k;if(at(c,r+1).k===k&&at(c,r+2).k===k){let e=r;while(e<R&&at(c,e).k===k){m.add(e*C+c);e++}}}
      return m}
    function hasMove(){for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const [dc,dr] of [[1,0],[0,1]]){const c2=c+dc,r2=r+dr;if(c2>=C||r2>=R)continue;
      swap(c,r,c2,r2);const ok=matches().size>0;swap(c,r,c2,r2);if(ok)return true}return false}
    function swap(c1,r1,c2,r2){const t=s.b[r1][c1];s.b[r1][c1]=s.b[r2][c2];s.b[r2][c2]=t}
    function fill(){do{s.b=[...Array(R)].map((_,r)=>[...Array(C)].map((_,c)=>({k:rndi(0,5),y:r,x:c,sc:1})))}while(matches().size||!hasMove())}
    function trySwap(c1,r1,c2,r2){if(s.busy||s.state!=="play")return;if(c2<0||r2<0||c2>=C||r2>=R||Math.abs(c1-c2)+Math.abs(r1-r2)!==1)return;
      swap(c1,r1,c2,r2);s.sel=null;if(matches().size){s.moves--;s.combo=0;s.busy=true;s.phase="clear";s.wait=.18}else{s.back=[c1,r1,c2,r2];s.busy=true;s.phase="back";s.wait=.22}}
    const cell=(x,y)=>({c:Math.floor((x-OX)/S),r:Math.floor((y-OY)/S)});
    return{
      reset(){s={b:null,score:0,moves:MOVES,sel:null,busy:false,phase:"",wait:0,combo:0,parts:[],pops:[],state:"play",drag:null,t:0,best:store.get("match")};fill()},
      pointer(type,x,y){if(s.state!=="play"){if(type==="down")this.reset();return}
        const {c,r}=cell(x,y),inside=c>=0&&r>=0&&c<C&&r<R;
        if(type==="down"&&inside){if(s.sel&&Math.abs(s.sel.c-c)+Math.abs(s.sel.r-r)===1){trySwap(s.sel.c,s.sel.r,c,r);return}s.sel={c,r};s.drag={c,r,x,y}}
        if(type==="move"&&s.drag){const dx=x-s.drag.x,dy=y-s.drag.y;if(Math.hypot(dx,dy)>S*.45){const d=s.drag;s.drag=null;
          if(Math.abs(dx)>Math.abs(dy))trySwap(d.c,d.r,d.c+Math.sign(dx),d.r);else trySwap(d.c,d.r,d.c,d.r+Math.sign(dy))}}
        if(type==="up"||type==="leave")s.drag=null},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt);s.pops=stepPops(s.pops,dt);
        if(inp.hit("KeyR"))return this.reset();
        if(s.state!=="play"){if(inp.hit("Space"))this.reset();return}
        for(let r=0;r<R;r++)for(let c=0;c<C;c++){const g=s.b[r][c];if(!g)continue;g.x+=(c-g.x)*Math.min(1,dt*14);if(g.y<r-.5)g.y=Math.min(r,g.y+dt*10);else g.y+=(r-g.y)*Math.min(1,dt*14);if(Math.abs(g.y-r)<.01)g.y=r}
        if(!s.busy)return;
        s.wait-=dt;if(s.wait>0)return;
        if(s.phase==="back"){const [a,b,c,d]=s.back;swap(a,b,c,d);s.busy=false;return}
        if(s.phase==="clear"){const m=matches();if(!m.size){s.busy=false;
            if(s.score>=GOAL){s.state="win"}else if(s.moves<=0){s.state="lose"}
            if(s.state!=="play"&&s.score>s.best){s.best=s.score;store.set("match",s.score)}
            if(s.state==="play"&&!hasMove()){fill();pop(s.pops,W/2,H/2,"Перемішуємо!","#fff",1)}return}
          s.combo++;const pts=m.size*10*s.combo;s.score+=pts;let cx=0,cy=0;
          for(const i of m){const c=i%C,r=Math.floor(i/C),g=s.b[r][c];burst(s.parts,OX+c*S+S/2,OY+r*S+S/2,COL[g.k],8,140);cx+=c;cy+=r;s.b[r][c]=null}
          pop(s.pops,OX+(cx/m.size)*S+S/2,OY+(cy/m.size)*S,"+"+pts+(s.combo>1?" ×"+s.combo:""),s.combo>1?"#ffe066":"#fff");
          // gravity + refill
          for(let c=0;c<C;c++){let w=R-1;for(let r=R-1;r>=0;r--)if(s.b[r][c]){const g=s.b[r][c];s.b[r][c]=null;s.b[w][c]=g;w--}
            for(let r=w,k=1;r>=0;r--,k++)s.b[r][c]={k:rndi(0,5),x:c,y:-k,sc:1}}
          s.wait=.32}
      },
      draw(g){
        const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,"#2b3a67");gr.addColorStop(1,"#1a2244");g.fillStyle=gr;g.fillRect(0,0,W,H);
        rrect(g,OX-6,OY-6,C*S+12,R*S+12,12);g.fillStyle="rgba(0,0,0,.3)";g.fill();
        for(let r=0;r<R;r++)for(let c=0;c<C;c++){g.globalAlpha=(r+c)%2?.16:.24;spr(g,"img/match/BackTile_01.png",OX+c*S+1,OY+r*S+1,S-2,S-2);g.globalAlpha=1}
        g.save();g.beginPath();g.rect(OX,OY,C*S,R*S);g.clip();
        for(let r=0;r<R;r++)for(let c=0;c<C;c++){const t=s.b[r][c];if(!t)continue;const sel=s.sel&&s.sel.c===c&&s.sel.r===r,k=sel?1.12+Math.sin(s.t*10)*.04:1,sz=(S-8)*k;
          spr(g,P(KIND[t.k]),OX+t.x*S+S/2-sz/2,OY+t.y*S+S/2-sz/2,sz,CR?sz:sz*.91)}
        g.restore();
        drawParts(g,s.parts);pops(g,s.pops);
        txt(g,"Очки",16,40,14,"#cfd6ff","left");txt(g,String(s.score),16,64,26,"#fff","left");
        g.fillStyle="rgba(0,0,0,.35)";rrect(g,16,82,OX-34,10,5);g.fill();g.fillStyle="#ffd84a";rrect(g,16,82,(OX-34)*clamp(s.score/GOAL,0,1),10,5);g.fill();
        txt(g,"Мета: "+GOAL,16,106,12,"#cfd6ff","left");
        txt(g,"Ходів",16,150,14,"#cfd6ff","left");txt(g,String(s.moves),16,176,30,s.moves<=5?"#ff8a80":"#fff","left");
        txt(g,"Рекорд: "+s.best,16,H-20,12,"#cfd6ff","left");
        if(s.state==="win")panel(g,"Перемога! ⭐","Очки: "+s.score+" за "+(MOVES-s.moves)+" ходів   ·   клік — ще раз");
        if(s.state==="lose")panel(g,"Ходи скінчились","Очки: "+s.score+" з "+GOAL+"   ·   клік — ще раз","#ff8a80");
      }
    }
  }
});
