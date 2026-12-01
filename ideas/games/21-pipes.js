game({
  title:"Водопровід",lessons:"4–5 уроків",lvl:"середньо",isNew:true,
  ctrl:"клік / дотик по трубі — повернути її",
  desc:"Повертай труби, щоб вода дійшла від крана до квітки. Вода одразу тече тими трубами, що вже з'єднані. З кожним рівнем поле більшає.",
  neu:["Сітка клітинок і поворот на 90°","З'єднання: бітові маски сторін","Пошук шляху (обхід у ширину)","Генерація рівня з гарантованим розв'язком","Рівні складності"],
  old:["Клік по об'єкту","Лічильник ходів","Екран перемоги"],
  art:'Kenney <a href="https://kenney.nl/assets/puzzle-pack-2">Puzzle Pack 2</a> (CC0), квітка — <a href="https://kenney.nl/assets/tiny-town">Tiny Town</a>',
  assets:["01","03","05","06","07","09","11","12"].map(n=>"img/pipes/pipeGrey_"+n+".png").concat(["img/pipes/back.png","img/town/tile_0002.png","img/town/tile_0000.png"]),
  make(){
    // sides: 0 top,1 right,2 bottom,3 left. Base sprites: elbow R+B, straight T+B, tee R+B+L, cross.
    const TYPES={elbow:{m:[0,1,1,0],e:"01",f:"07"},straight:{m:[1,0,1,0],e:"03",f:"09"},tee:{m:[0,1,1,1],e:"05",f:"11"},cross:{m:[1,1,1,1],e:"06",f:"12"}};
    const DX=[0,1,0,-1],DY=[-1,0,1,0];let s;
    const open=(c,side)=>{const t=TYPES[c.t];return!!t.m[(side-c.rot+4)%4]};
    function newLevel(n){const C=Math.min(8,4+n),R=Math.min(5,3+Math.ceil(n/2));s.C=C;s.R=R;s.S=Math.min(48,Math.floor(Math.min((W-110)/C,(H-40)/R)));
      s.ox=Math.floor((W-C*s.S)/2)+10;s.oy=Math.floor((H-R*s.S)/2)+8;s.src=rndi(0,R-1);s.dst=rndi(0,R-1);s.level=n;s.moves=0;s.won=0;
      // random path from left edge (src row) to right edge (dst row)
      let path,ok=false;for(let tries=0;tries<200&&!ok;tries++){path=[{c:0,r:s.src}];const seen=new Set(["0,"+s.src]);
        while(path.length<C*R){const cur=path[path.length-1];if(cur.c===C-1&&cur.r===s.dst){ok=true;break}
          const opts=[0,1,2,3].map(d=>({c:cur.c+DX[d],r:cur.r+DY[d]})).filter(p=>p.c>=0&&p.r>=0&&p.c<C&&p.r<R&&!seen.has(p.c+","+p.r));
          if(!opts.length)break;opts.sort((a,b)=>(b.c-a.c)*(Math.random()<.6?1:-.2)+Math.random()-.5);const nx=opts[0];path.push(nx);seen.add(nx.c+","+nx.r)}
        }
      if(!ok){path=[];const mid=Math.floor(C/2);for(let c=0;c<=mid;c++)path.push({c,r:s.src});const st=s.dst>s.src?1:-1;for(let r=s.src+st;s.src!==s.dst&&r!==s.dst+st;r+=st)path.push({c:mid,r});for(let c=mid+1;c<C;c++)path.push({c,r:s.dst})}
      s.g=[...Array(R)].map(()=>[...Array(C)].map(()=>({t:pick(["elbow","straight","elbow","tee","straight"]),rot:rndi(0,3),vis:0})));
      const needs=(i)=>{const p=path[i],sides=[];const lk=(q)=>{for(let d=0;d<4;d++)if(p.c+DX[d]===q.c&&p.r+DY[d]===q.r)return d};
        sides.push(i===0?3:lk(path[i-1]));sides.push(i===path.length-1?1:lk(path[i+1]));return sides};
      path.forEach((p,i)=>{const [a,b]=needs(i),straight=(a+2)%4===b;const cell=s.g[p.r][p.c];cell.t=straight?"straight":"elbow";cell.rot=rndi(0,3);cell.sol=true});
      for(const row of s.g)for(const c of row)c.vis=c.rot;flow()}
    function flow(){const {C,R}=s;for(const row of s.g)for(const c of row)c.wet=false;
      const q=[];if(open(s.g[s.src][0],3)){s.g[s.src][0].wet=true;q.push([0,s.src])}
      while(q.length){const [c,r]=q.shift();for(let d=0;d<4;d++){if(!open(s.g[r][c],d))continue;const nc=c+DX[d],nr=r+DY[d];if(nc<0||nr<0||nc>=C||nr>=R)continue;const n=s.g[nr][nc];if(!n.wet&&open(n,(d+2)%4)){n.wet=true;q.push([nc,nr])}}}
      const last=s.g[s.dst][C-1];if(last.wet&&open(last,1)&&!s.won){s.won=.01;burst(s.parts,s.ox+C*s.S+24,s.oy+s.dst*s.S+s.S/2,["#5ec8ff","#fff","#ff8ad8","#7ad35a"],40,220)}}
    return{
      reset(){s={parts:[],pops:[],t:0,total:0};newLevel(1)},
      pointer(type,x,y){if(type!=="down")return;if(s.won>1.2){newLevel(s.level+1);return}if(s.won)return;
        const c=Math.floor((x-s.ox)/s.S),r=Math.floor((y-s.oy)/s.S);if(c<0||r<0||c>=s.C||r>=s.R)return;const cell=s.g[r][c];cell.rot=(cell.rot+1)%4;s.moves++;s.total++;flow()},
      update(dt){s.t+=dt;s.parts=stepParts(s.parts,dt);s.pops=stepPops(s.pops,dt);
        if(inp.hit("KeyR"))return this.reset();
        if(s.won){s.won+=dt;if(s.won>1.2&&inp.hit("Space"))newLevel(s.level+1)}
        for(const row of s.g)for(const c of row){let d=c.rot-c.vis;if(d<-2)d+=4;if(d>2)d-=4;c.vis+=d*Math.min(1,dt*14);if(Math.abs(c.rot-c.vis)<.01)c.vis=c.rot;if(c.vis>=4)c.vis-=4;if(c.vis<0)c.vis+=4}},
      draw(g){
        const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,"#3c6e47");gr.addColorStop(1,"#2a4f33");g.fillStyle=gr;g.fillRect(0,0,W,H);
        const {C,R,S,ox,oy}=s;
        rrect(g,ox-6,oy-6,C*S+12,R*S+12,10);g.fillStyle="rgba(0,0,0,.25)";g.fill();
        for(let r=0;r<R;r++)for(let c=0;c<C;c++){const cell=s.g[r][c],x=ox+c*S,y=oy+r*S;rrect(g,x+2,y+2,S-4,S-4,6);g.fillStyle=cell.wet?"rgba(30,90,140,.55)":"rgba(10,30,20,.55)";g.fill();
          g.save();g.translate(x+S/2,y+S/2);g.rotate(cell.vis*Math.PI/2);const t=TYPES[cell.t];spr(g,"img/pipes/pipeGrey_"+(cell.wet?t.f:t.e)+".png",-S/2,-S/2,S,S);g.restore()}
        // tap (source) and flower (target)
        const sy=oy+s.src*S+S/2,dy=oy+s.dst*S+S/2;
        g.fillStyle="#8a96a3";rrect(g,ox-34,sy-12,30,24,6);g.fill();g.fillStyle="#5ec8ff";g.beginPath();g.arc(ox-20,sy,7,0,7);g.fill();txt(g,"💧",ox-20,sy-22,14,"#fff");
        g.fillStyle="#8a96a3";rrect(g,ox+C*S+4,dy-10,10,20,4);g.fill();
        const pv=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;crop(g,"img/town/tile_0002.png",0,0,16,16,ox+C*S+14,dy-18,36,36);g.imageSmoothingEnabled=pv;
        if(s.won){g.globalAlpha=.5+.5*Math.sin(s.t*8);g.fillStyle="#ffe066";g.beginPath();g.arc(ox+C*S+32,dy,22,0,7);g.fill();g.globalAlpha=1;crop(g,"img/town/tile_0002.png",0,0,16,16,ox+C*S+14,dy-18,36,36)}
        drawParts(g,s.parts);pops(g,s.pops);
        txt(g,"Рівень "+s.level,10,16,16,"#fff","left");txt(g,"Поворотів: "+s.moves,W-10,16,14,"#fff","right");
        if(s.won>1.2)panel(g,"Квітка полита! 🌼","Поворотів: "+s.moves+"   ·   клік — наступний рівень");
      }
    }
  }
});
