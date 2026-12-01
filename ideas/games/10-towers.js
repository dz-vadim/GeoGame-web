game({
  title:"Захист вежі",lessons:"7–9 уроків",lvl:"складніше",isNew:true,
  ctrl:"клік / дотик по траві — поставити гармату (50), клік по гарматі — покращити (70), <kbd>Пробіл</kbd> або кнопка » — хвиля зараз",
  touch:[{key:"Space",x:W-24,y:H-24,r:19,icon:"»"}],
  desc:"Вороги йдуть дорогою до бази. Став гармати обабіч дороги, заробляй монети за кожного ворога й покращуй гармати, щоб утримати танки.",
  neu:["Рух по точках шляху (Waypoints)","Пошук найближчої цілі в радіусі","Поворот гармати до цілі (LookAt)","Самонавідні снаряди","Гроші, ціна будівлі й покращення","Хвилі зі списку"],
  old:["Префаби й Instantiate","Лічильники й текст","Знищення об'єкта"],
  skins:[{name:"Луг",art:'Kenney <a href="https://kenney.nl/assets/tower-defense-top-down">Tower Defense (Top-Down)</a> (CC0)'},{name:"Пустеля",art:'Kenney <a href="https://kenney.nl/assets/tower-defense-top-down">Tower Defense (Top-Down)</a> (CC0)'}],
  assets:["157","158","249","250","245","246","247","248","268","291","269","292","272","251","130","131","135","136","295","181","159","160","137"].map(n=>"img/td/t"+n+".png"),
  make(skin=0){
    const SK=skin===1?{"157":"160","158":"159","130":"137","131":"136"}:{};
    const T=30,P=n=>"img/td/t"+(SK[n]||n)+".png";
    const WP=[[-1,2],[4,2],[4,7],[9,7],[9,2],[13,2],[13,7],[16,7]].map(([c,r])=>[c*T+15,r*T+15]);
    const ROAD=new Set();for(let i=0;i<WP.length-1;i++){const [ax,ay]=WP[i],[bx,by]=WP[i+1];const n=Math.max(Math.abs(bx-ax),Math.abs(by-ay))/T;
      for(let k=0;k<=n;k++){const c=Math.round((ax+(bx-ax)*k/n-15)/T),r=Math.round((ay+(by-ay)*k/n-15)/T);ROAD.add(c+","+r)}}
    const DECO=[[1,5,"130"],[7,4,"135"],[11,5,"131"],[15,1,"136"],[2,8,"131"],[11,9,"135"],[6,0,"130"]];
    const TYPES={soldier:{hp:3,sp:42,gold:6,img:"245"},runner:{hp:2,sp:70,gold:5,img:"247"},brute:{hp:6,sp:36,gold:9,img:"248"},tank:{hp:16,sp:26,gold:22,img:"268",top:"291"}};
    const WAVES=[["soldier",6],["soldier",8,"runner",3],["runner",8,"brute",3],["soldier",8,"tank",1],["brute",6,"runner",6,"tank",2],["tank",4,"runner",10]];
    let s;
    function spawnWave(){const w=WAVES[Math.min(s.wave,WAVES.length-1)],mult=1+Math.max(0,s.wave-WAVES.length+1)*.4;s.wave++;s.queue=[];
      for(let i=0;i<w.length;i+=2)for(let k=0;k<w[i+1];k++)s.queue.push(w[i]);s.spawnT=0;s.mult=mult;s.banner=1.5}
    return{
      reset(){s={gold:120,lives:10,wave:0,queue:[],spawnT:0,mult:1,en:[],towers:[],shots:[],parts:[],pops:[],t:0,next:6,hover:null,state:"play",banner:0}},
      pointer(type,x,y){if(s.state!=="play"){if(type==="down")this.reset();return}
        const c=Math.floor(x/T),r=Math.floor(y/T);s.hover={c,r};if(type!=="down")return;
        const tw=s.towers.find(t=>t.c===c&&t.r===r);
        if(tw){if(tw.lvl===1&&s.gold>=70){s.gold-=70;tw.lvl=2;burst(s.parts,tw.x,tw.y,["#ff6b5b","#fff"],14);pop(s.pops,tw.x,tw.y-14,"Покращено!")}else if(tw.lvl===1)pop(s.pops,tw.x,tw.y-14,"Треба 70","#ff8a80");return}
        if(ROAD.has(c+","+r)||DECO.some(d=>d[0]===c&&d[1]===r)||r<1)return;
        if(s.gold<50){pop(s.pops,c*T+15,r*T,"Треба 50","#ff8a80");return}
        s.gold-=50;s.towers.push({c,r,x:c*T+15,y:r*T+15,lvl:1,a:-Math.PI/2,cd:0});burst(s.parts,c*T+15,r*T+15,"#c9b37a",10)},
      update(dt){
        s.t+=dt;s.parts=stepParts(s.parts,dt,0);s.pops=stepPops(s.pops,dt);s.banner-=dt;
        if(inp.hit("KeyR"))return this.reset();
        if(s.state!=="play"){if(inp.hit("Space"))this.reset();return}
        if(!s.queue.length&&!s.en.length){s.next-=dt;if(s.next<=0||inp.hit("Space")){spawnWave();s.next=8}}
        if(s.queue.length){s.spawnT-=dt;if(s.spawnT<=0){const k=s.queue.shift(),tp=TYPES[k];s.spawnT=k==="tank"?1.6:.8;
          s.en.push({k,...tp,hp:tp.hp*s.mult,max:tp.hp*s.mult,x:WP[0][0],y:WP[0][1],i:1,a:0,flash:0})}}
        for(const e of s.en){e.flash-=dt;const [tx,ty]=WP[e.i],d=dist(e.x,e.y,tx,ty),st=e.sp*dt;e.a=Math.atan2(ty-e.y,tx-e.x);
          if(d<=st){e.x=tx;e.y=ty;e.i++;if(e.i>=WP.length){e.gone=true;s.lives--;burst(s.parts,W-10,e.y,"#ff5a5a",16,200);if(s.lives<=0)s.state="over"}}
          else{e.x+=(tx-e.x)/d*st;e.y+=(ty-e.y)/d*st}}
        for(const t of s.towers){t.cd-=dt;const range=t.lvl===2?95:75;let best=null,bd=1e9;
          for(const e of s.en){if(e.gone)continue;const d=dist(t.x,t.y,e.x,e.y);if(d<range&&e.i*1000-dist(e.x,e.y,...WP[e.i])<bd){bd=e.i*1000-dist(e.x,e.y,...WP[e.i]);best=e}}
          if(best){t.a=Math.atan2(best.y-t.y,best.x-t.x);if(t.cd<=0){t.cd=t.lvl===2?.45:.75;
            s.shots.push({x:t.x+Math.cos(t.a)*14,y:t.y+Math.sin(t.a)*14,e:best,dmg:t.lvl===2?2:1,rocket:t.lvl===2,a:t.a})}}}
        for(const b of s.shots){const e=b.e;if(e.gone){b.dead=true;continue}const d=dist(b.x,b.y,e.x,e.y),sp=(b.rocket?300:360)*dt;b.a=Math.atan2(e.y-b.y,e.x-b.x);
          if(d<sp+6){b.dead=true;e.hp-=b.dmg;e.flash=.08;burst(s.parts,e.x,e.y,b.rocket?["#ff9f43","#ffe066"]:"#ffe066",b.rocket?8:4,90);
            if(e.hp<=0&&!e.gone){e.gone=true;s.gold+=e.gold;pop(s.pops,e.x,e.y-10,"+"+e.gold);burst(s.parts,e.x,e.y,["#7a6a4a","#c9b37a","#444"],14,140)}}
          else{b.x+=(e.x-b.x)/d*sp;b.y+=(e.y-b.y)/d*sp}}
        s.shots=s.shots.filter(b=>!b.dead);s.en=s.en.filter(e=>!e.gone);
        if(s.wave>=WAVES.length&&!s.queue.length&&!s.en.length&&s.state==="play")s.state="win";
      },
      draw(g){
        for(let r=0;r<10;r++)for(let c=0;c<16;c++)spr(g,P(ROAD.has(c+","+r)?"158":"157"),c*T,r*T,T,T);
        for(const [c,r,k] of DECO)spr(g,P(k),c*T,r*T,T,T);
        spr(g,P("181"),15*T-4,7*T-4,38,38);
        const h=s.hover;if(h&&s.state==="play"){const tw=s.towers.find(t=>t.c===h.c&&t.r===h.r),bad=ROAD.has(h.c+","+h.r)||DECO.some(d=>d[0]===h.c&&d[1]===h.r)||h.r<1;
          if(!bad||tw){g.strokeStyle="rgba(255,255,255,.55)";g.lineWidth=1.5;g.beginPath();g.arc(h.c*T+15,h.r*T+15,tw&&tw.lvl===2||tw?95:75,0,7);g.stroke();
            g.fillStyle=tw?"rgba(255,90,90,.25)":"rgba(255,255,255,.25)";g.fillRect(h.c*T,h.r*T,T,T)}}
        for(const e of s.en){if(e.flash>0)g.globalAlpha=.5;rot(g,P(e.img),e.x,e.y,e.k==="tank"?30:24,e.k==="tank"?30:24,e.a);if(e.top)rot(g,P(e.top),e.x,e.y,28,28,e.a);g.globalAlpha=1;
          if(e.hp<e.max){g.fillStyle="#222";g.fillRect(e.x-11,e.y-17,22,3);g.fillStyle="#7ad35a";g.fillRect(e.x-11,e.y-17,22*e.hp/e.max,3)}}
        for(const t of s.towers)rot(g,P(t.lvl===2?"250":"249"),t.x,t.y,30,30,t.a+Math.PI/2);
        for(const b of s.shots)if(b.rocket)rot(g,P("251"),b.x,b.y,10,16,b.a+Math.PI/2);else spr(g,P("272"),b.x-4,b.y-4,8,8);
        drawParts(g,s.parts);pops(g,s.pops);
        g.fillStyle="rgba(20,24,40,.55)";g.fillRect(0,0,W,24);
        txt(g,"🪙 "+s.gold,10,12,15,"#ffe066","left");txt(g,"❤ "+s.lives,96,12,15,"#ff8a80","left");txt(g,"Хвиля "+s.wave+"/"+WAVES.length,170,12,15,"#fff","left");
        if(!s.queue.length&&!s.en.length&&s.state==="play")txt(g,"Наступна хвиля за "+Math.ceil(s.next)+" с (Пробіл — зараз)",W-8,12,12,"#cfe3ff","right");
        if(s.banner>0)txt(g,"Хвиля "+s.wave+"!",W/2,H/2,34,"#ffe066");
        if(s.t<5&&!s.towers.length)txt(g,"Клікни по траві біля дороги — постав гармату",W/2,H-16,14,"#fff");
        if(s.state==="over")panel(g,"Базу захоплено","Протримався "+s.wave+" хвиль   ·   клік — ще раз","#ff8a80");
        if(s.state==="win")panel(g,"Базу захищено! 🏰","Усі хвилі відбито   ·   клік — ще раз");
      }
    }
  }
});
