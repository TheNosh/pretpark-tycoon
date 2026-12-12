/* Pretpark Tycoon · Simulatie: bezoekers, attracties, personeel, weer, geld en prijzen */
/* ---------- guests ---------- */
function think(g,txt){g.th.unshift(txt);if(g.th.length>4)g.th.pop();if(realT-feedT>1.8){feedT=realT;addFeed(g.name,txt)}}
function spawnGroup(){const r=Math.random();let ad=1,kd=0;if(r<.4){}else if(r<.62)ad=2;else{ad=Math.random()<.6?2:1;kd=Math.random()<.5?1:2}
  const lead=spawn();const stay=lead.stay;for(let i=1;i<ad;i++){const g=spawn(false,lead);g.stay=stay+20}for(let i=0;i<kd;i++){const g=spawn(true,lead);g.stay=stay+20}if(ad+kd>1)lead.grp=ad+kd;return ad+kd}
function spawn(kid,lead){
  const g={id:++gid,name:pick(NAMES)+' '+String.fromCharCode(65+R(26)|0)+'.',x:ENT.x,y:ENT.y,nx:ENT.x,ny:ENT.y,px:ENT.x,py:ENT.y,t:1,ox:R(.44)-.22,oy:R(.44)-.22,
    sp:.9+R(.5),state:'walk',hap:68+R(22),hun:R(40),thi:R(40),wc:R(30),en:80+R(20),nau:0,money:25+R(55),pref:2+R(8),
    shirt:pick(SHIRTS),pants:pick(PANTS),skin:pick(SKIN),carry:0,carryT:0,goal:null,want:null,ridden:{},time:0,stay:260+R(320),th:[],wait:0,vomit:0,leaving:false};
  if(lead){g.lead=lead;g.sp=lead.sp*1.08;g.t=1-.25*G.filter(o=>o.lead===lead).length-.25}
  if(kid){g.kid=true;g.pref=R(4.5);g.money=8+R(14);g.name=pick(NAMES)+' (kind)';g.en=90+R(10)}
  const fee=kid?Math.round(S.fee/2):S.fee;if(!S.camp.free){if(kid&&lead)lead.money-=fee;else g.money-=fee;earn('entree',fee)}S.total++;G.push(g);return g;
}
function earn(c,v){S.money+=v;S.dInc+=v;S.fin.cur[c]=(S.fin.cur[c]||0)+v}
function spend(c,v){S.money-=v;S.dCost+=v;S.fin.cur[c]=(S.fin.cur[c]||0)+v}
const RS=b=>b.st||T[b.type];
function pay(g,b){const d=T[b.type];g.money-=b.price;earn(d.kind==='ride'?'ritten':'kramen',b.price);b.inc+=b.price;if(d.buy){spend('inkoop',d.buy);b.spent=(b.spent||0)+d.buy}}
function tryUse(g,b){
  const d=T[b.type],hl=S.camp.food?30:45;
  switch(d.kind){
  case 'ride':{
    if(b.broken){if(g.want==='ride'&&Math.random()<.4){think(g,b.name+' is kapot, jammer!');g.want=null}return false}
    if((g.ridden[b.id]||0)>=2||g.en<20||g.nau>40)return false;
    if(g.want!=='ride'&&Math.random()>.55)return false;
    const rs=RS(b);
    if(g.kid&&rs.int>=7){if(Math.random()<.3)think(g,'Ik ben nog te klein voor '+b.name);return false}
    if(S.wx.t==='regen'&&b.type!=='ghost'&&g.item!=='umbrella'&&Math.random()<.4){if(Math.random()<.3)think(g,'Ik ga niet in de regen in '+b.name);return false}
    if(rs.int>g.pref+2){if(Math.random()<.35)think(g,b.name+' ziet er veel te eng uit!');return false}
    if(b.price>g.money){think(g,'Ik heb niet genoeg geld voor '+b.name);return false}
    if(b.price>(rs.exc/4.5*1.6+.5)*DD().p){think(g,'Ik ga echt geen '+fmt(b.price)+' betalen voor '+b.name+'!');g.hap-=2;return false}
    if(b.queue.length>=rs.cap*3){think(g,'De rij voor '+b.name+' is veel te lang');return false}
    pay(g,b);g.state='queue';g.wait=0;b.queue.push(g);g.ridden[b.id]=(g.ridden[b.id]||0)+1;g.want=null;g.goal=null;return true}
  case 'food':
    if(g.hun<hl||g.money<b.price)return false;
    if(b.type==='ice'&&(S.wx.t==='regen'||S.wx.temp<14)&&Math.random()<.6)return false;
    if(b.price>d.price*2.2*DD().p){think(g,'Het eten bij '+b.name+' is te duur!');return false}
    pay(g,b);g.hun=0;g.hap+=6;g.carry=1;g.carryT=0;g.state='stall';g.wait=1.2;g.want=null;g.goal=null;
    think(g,pick(['Mmm, lekker!','Dat smaakte goed','Precies wat ik nodig had']));return true;
  case 'drink':
    if(g.thi<hl||g.money<b.price)return false;
    if(b.price>d.price*2.2*DD().p){think(g,'Drinken is hier veel te duur!');return false}
    pay(g,b);g.thi=0;g.wc+=25;g.hap+=4;g.carry=1;g.carryT=0;g.state='stall';g.wait=1;g.want=null;g.goal=null;return true;
  case 'toilet':
    if(g.wc<50||g.money<b.price)return false;
    pay(g,b);g.wc=0;g.hap+=4;g.state='stall';g.wait=2;g.want=null;g.goal=null;think(g,'Hè, dat lucht op');return true;
  case 'bin':if(b.vandal)return false;if(g.carry){g.carry=0;if(g.want==='bin'){g.want=null;g.goal=null}}return false;
  case 'bench':if(b.vandal||g.en>45)return false;g.state='sit';g.wait=6;g.want=null;g.goal=null;return true;
  case 'shop':{if(g.item||g.money<b.price+1)return false;const rain=S.wx.t==='regen';let it=null;
    if(d.item==='balloon'){if(!rain&&g.hap>55&&Math.random()<.35)it='balloon'}else it=rain?(Math.random()<.75?'umbrella':null):(Math.random()<.22?'hat':null);
    if(!it)return false;if(b.price>d.price*2.2){think(g,'Veel te duur bij '+b.name+'!');return false}
    pay(g,b);g.item=it;g.icol=pick(['#ff5d73','#ffc531','#3fb6ea','#7bd15b','#b28cff']);g.hap+=5;g.state='stall';g.wait=1;
    think(g,it==='balloon'?(g.kid?'Kijk, mijn ballon!':'Wat een mooie ballon!'):it==='umbrella'?'Gelukkig, een paraplu!':'Leuke pet, die neem ik');return true}
  case 'atm':if(g.money>=6)return false;g.money+=30+R(40);g.state='stall';g.wait=1.5;g.want=null;g.goal=null;think(g,'Even pinnen, dan kan ik weer verder');return true;
  case 'deco':if(Math.random()<.3){g.hap=Math.min(100,g.hap+2);if(Math.random()<.25)think(g,b.type==='fountain'?'Wat een mooie fontein!':'Wat staan die bloemen hier mooi')}return false;
  }
  return false;
}
function vandal(g,tl){const lamp=tl.p&&hash(g.x,g.y)%5===0&&!tl.lb&&!(g.x===ENT.x&&g.y>N-3),tg=adjB(g.x,g.y).find(b=>(b.type==='bench'||b.type==='bin')&&!b.vandal);if(!lamp&&!tg)return;
  if(ST.some(s=>s.kind==='sec'&&Math.abs(s.x-g.x)+Math.abs(s.y-g.y)<=3)){think(g,'Die beveiliger houdt me in de gaten...');return}
  if(tg)tg.vandal=true;else tl.lb=1;think(g,'Ik verveel me, dit park is saai...');if(realT-lastVand>20){lastVand=realT;toast((tg?(tg.type==='bench'?'Een bankje':'Een prullenbak'):'Een lantaarn')+' is vernield · neem beveiligers aan')}}
function goHome(g,txt){g.leaving=true;g.goal=null;think(g,txt)}
function arrive(g){
  let tl=tile(g.x,g.y);
  if(!tl.p){g.x=g.nx=g.px=ENT.x;g.y=g.ny=g.py=ENT.y;tl=tile(g.x,g.y)}
  if(g.leaving&&g.x===ENT.x&&g.y===ENT.y&&g.time>2){g.gone=1;return}
  if(tl.l>1&&Math.random()<.25){g.hap-=3;think(g,'Wat is het hier smerig!')}
  if(Math.random()<.12&&D4.some(([dx,dy])=>inb(g.x+dx,g.y+dy)&&tile(g.x+dx,g.y+dy).w)){g.hap=Math.min(100,g.hap+1.5);if(Math.random()<.15)think(g,'Wat een mooi meer!')}
  if(g.hap<30&&Math.random()<.07)vandal(g,tl);
  if((tl.lb||adjB(g.x,g.y).some(b=>b.vandal))&&Math.random()<.1){g.hap-=2;think(g,'Wie heeft dit kapotgemaakt?')}
  if(!g.leaving){
    for(const b of adjB(g.x,g.y))if(tryUse(g,b))return;
    if(g.hap<22)goHome(g,'Ik ga naar huis, dit park is niks');
    else if(g.en<8)goHome(g,'Ik ben doodmoe, tijd om te gaan');
    else if(g.money<2&&g.time>60&&!hasAtm)goHome(g,'Mijn geld is op');
    else if(g.time>g.stay)goHome(g,g.hap>65?'Wat een toffe dag! Tijd om te gaan.':'Ik heb het wel gezien');
  }
  if(g.leaving){if(!g.goal||!g.goal.length){g.goal=bfs(g.x,g.y,(x,y)=>x===ENT.x&&y===ENT.y);if(!g.goal&&!(g.x===ENT.x&&g.y===ENT.y)){g.gone=1;return}}}
  else if(!g.goal){
    let k=null;
    const nl=S.camp.food?55:70;
    if(g.money<4&&hasAtm)k='atm';else if(g.wc>70)k='toilet';else if(g.thi>nl&&g.money>=2)k='drink';else if(g.hun>nl&&g.money>=2)k='food';else if(g.carry&&g.carryT>4)k='bin';else if(g.en<30)k='bench';
    if(k){g.want=k;g.goal=bfs(g.x,g.y,(x,y)=>adj[y*N+x].some(id=>T[byId.get(id).type].kind===k));if(!g.goal&&Math.random()<.35){think(g,MISS[k]);if(k!=='bin')g.hap-=2}}
    else if(Math.random()<.22){g.want='ride';g.goal=bfs(g.x,g.y,(x,y)=>adj[y*N+x].some(id=>{const b=byId.get(id);return T[b.type].kind==='ride'&&!b.broken&&!g.ridden[id]}))}
  }
  if(g.lead){const L=g.lead;if(L.gone)g.lead=null;else{
    if(g.kid&&g.money<6&&L.money>20){L.money-=10;g.money+=10}
    if(L.leaving&&!g.leaving){g.leaving=true;g.goal=bfs(g.x,g.y,(x,y)=>x===ENT.x&&y===ENT.y);if(g.kid&&Math.random()<.4)think(g,g.hap>60?'Ik wil nog niet naar huis!':'Eindelijk naar huis')}
    else if(!g.leaving&&!g.goal){if(L.state==='queue'||L.state==='ride')g.want='ride';if(Math.abs(L.x-g.x)+Math.abs(L.y-g.y)>1)g.goal=bfs(g.x,g.y,(x,y)=>x===L.x&&y===L.y)}}}
  let n=null;
  if(g.goal&&g.goal.length){const k=g.goal.shift(),x=k%N,y=(k/N)|0;if(S.tiles[k].p&&Math.abs(x-g.x)+Math.abs(y-g.y)===1)n=[x,y];else g.goal=null}
  if(g.goal&&!g.goal.length)g.goal=null;
  if(!n){
    let o=D4.map(([dx,dy])=>[g.x+dx,g.y+dy]).filter(([x,y])=>inb(x,y)&&tile(x,y).p&&walkOK(g.x,g.y,x,y));
    if(o.length>1)o=o.filter(([x,y])=>x!==g.px||y!==g.py);
    if(o.length)n=pick(o);
  }
  if(n){g.px=g.x;g.py=g.y;g.nx=n[0];g.ny=n[1]}else{g.nx=g.x;g.ny=g.y}
}
function upGuest(g,dt){
  g.time+=dt;
  if(g.state==='queue'){g.wait+=dt;return}
  if(g.state==='ride')return;
  g.hun+=1.1*dt;g.thi+=1.35*dt*(1+Math.max(0,S.wx.temp-18)/20);g.wc+=.7*dt;g.en-=.42*dt;g.nau=Math.max(0,g.nau-2*dt);g.hap-=.1*dt;
  if(g.hun>85||g.thi>85||g.wc>85)g.hap-=.6*dt;
  if(S.wx.t==='regen'&&g.item!=='umbrella'){g.hap-=.25*dt;if(Math.random()<.004)think(g,'Bah, ik word helemaal nat!')}
  g.hun=clamp(g.hun,0,100);g.thi=clamp(g.thi,0,100);g.wc=clamp(g.wc,0,100);g.en=clamp(g.en,0,100);g.hap=clamp(g.hap,0,100);
  if(g.vomit>0){g.vomit-=dt;if(g.vomit<=0){tile(g.x,g.y).l+=2;g.hap-=8;think(g,'Ik voel me niet zo lekker...')}}
  if(g.carry){g.carryT+=dt;if(g.carryT>14){g.carry=0;tile(g.x,g.y).l++;if(Math.random()<.5)think(g,'Ik kan nergens een prullenbak vinden')}}
  if(g.state==='sit'){g.wait-=dt;g.en=Math.min(100,g.en+12*dt);if(g.wait<=0)g.state='walk';return}
  if(g.state==='stall'){g.wait-=dt;if(g.wait<=0)g.state='walk';return}
  g.t+=g.sp*dt*(g.leaving?1.15:1);
  if(g.t>=1){g.x=g.nx;g.y=g.ny;g.t=0;arrive(g)}
}
function release(g){g.state='walk';g.t=0;g.nx=g.x;g.ny=g.y}
function upBld(b,dt){
  const d=T[b.type],rs=RS(b);
  b.anim+=dt*(b.run?1:(d.kind==='deco'?1:b.type==='ghost'||b.type==='bumper'?.3:0));
  if(d.kind!=='ride')return;
  if(b.broken){b.timer=0;return}
  if(b.run){b.timer+=dt;if(b.timer>=rs.dur){
      for(const g of b.riders){release(g);g.hap=Math.min(100,g.hap+rs.exc*.9*(g.kid&&rs.int<=2?1.6:1));g.en-=4;g.nau+=rs.int*7+(rs.nau||0)*6;if(g.nau>65&&Math.random()<.5)g.vomit=3+R(5);if(Math.random()<.5)think(g,pick(RIDEOK).replace('{r}',b.name))}
      b.count+=b.riders.length;b.riders=[];b.run=false;b.timer=0;
      b.rel=Math.max(10,b.rel-(.6+R(.8)));if(Math.random()<(100-b.rel)/260)breakdown(b);return}}
  else if(b.queue.length){b.timer+=dt;if(b.timer>3||b.queue.length>=rs.cap){b.riders=b.queue.splice(0,rs.cap);b.riders.forEach(g=>g.state='ride');b.run=true;b.timer=0;if(rs.int>=5)snd.scream((.6+R(1.5))/Math.max(1,speed))}}
  else b.timer=0;
  for(let i=b.queue.length-1;i>=0;i--){const g=b.queue[i];if(g.wait>40){b.queue.splice(i,1);release(g);g.hap-=12;think(g,'Ik sta al eeuwen in de rij voor '+b.name)}}
}

/* ---------- staff ---------- */
function breakdown(b){b.broken=true;b.claim=0;
  for(const g of b.queue){release(g);g.hap-=6;think(g,b.name+' is kapot!')}b.queue=[];
  snd.brk();toast(b.name+' is kapot'+(S.mech?' · monteur is onderweg':' · neem een monteur aan'))}
let sid=0;
function spawnStaff(kind){ST.push({id:++sid,rl:0,fixB:null,kind:kind||'clean',x:ENT.x,y:ENT.y,nx:ENT.x,ny:ENT.y,px:ENT.x,py:ENT.y,t:1,sw:0,goal:null,fix:null})}
function fireStaff(kind){const i=ST.map(s=>s.kind).lastIndexOf(kind);if(i<0)return;const s=ST[i];ST.splice(i,1);for(const b of S.blds)if(b.claim===s.id)b.claim=0}
function upStaff(s,dt){
  if(s.sw>0){s.sw-=dt;if(s.sw<=0){
    if(s.kind==='clean'){const tl=tile(s.x,s.y);if(s.rl){tl.lb=0;s.rl=0}else if(s.fixB){s.fixB.vandal=false;s.fixB=null}else tl.l=0}
    else if(s.fix){const b=s.fix;if(b.broken){b.broken=false;b.rel=Math.min(100,Math.max(b.rel+30,65));snd.fix();toast(b.name+' is weer gerepareerd')}else b.rel=Math.min(100,b.rel+10);b.claim=0;s.fix=null}}return}
  s.t+=dt*(s.kind==='mech'&&s.goal?1.5:s.kind==='ent'?.8:1.1);if(s.t<1)return;
  s.x=s.nx;s.y=s.ny;s.t=0;
  if(!tile(s.x,s.y).p){s.x=s.nx=ENT.x;s.y=s.ny=ENT.y}
  if(s.kind==='mech'){
    for(const b of adjB(s.x,s.y)){if(T[b.type].kind!=='ride')continue;
      if(b.broken){s.sw=4;s.fix=b;b.claim=s.id;s.goal=null;return}
      if(b.rel<80&&!b.run&&Math.random()<.5){s.sw=2;s.fix=b;return}}
    if(!s.goal){const br=S.blds.find(b=>b.broken&&b.ok&&(!b.claim||b.claim===s.id));if(br){br.claim=s.id;s.goal=bfs(s.x,s.y,(x,y)=>adj[y*N+x].includes(br.id))}}
  }else if(s.kind==='clean'){
    const tl=tile(s.x,s.y);if(tl.lb){s.sw=2;s.rl=1;return}
    for(const b of adjB(s.x,s.y))if(b.vandal){s.sw=2.5;s.fixB=b;return}
    if(tl.l>0){s.sw=1.2;return}
    if(!s.goal&&Math.random()<.35)s.goal=bfs(s.x,s.y,(x,y)=>tile(x,y).l>0||tile(x,y).lb||adj[y*N+x].some(id=>byId.get(id).vandal));
  }else if(s.kind==='ent'){
    if(!s.goal&&Math.random()<.25){const qs=new Set();for(const b of S.blds)if(b.qt&&b.queue.length>4)b.qt.forEach(k=>qs.add(k));if(qs.size)s.goal=bfs(s.x,s.y,(x,y)=>qs.has(y*N+x))}
  }
  let n=null;
  if(s.goal&&s.goal.length){const k=s.goal.shift();if(S.tiles[k].p)n=[k%N,(k/N)|0];else s.goal=null}
  if(s.goal&&!s.goal.length)s.goal=null;
  if(!n){let o=D4.map(([dx,dy])=>[s.x+dx,s.y+dy]).filter(([x,y])=>inb(x,y)&&tile(x,y).p&&walkOK(s.x,s.y,x,y));if(o.length>1)o=o.filter(([x,y])=>x!==s.px||y!==s.py);if(o.length)n=pick(o)}
  if(n){s.px=s.x;s.py=s.y;s.nx=n[0];s.ny=n[1]}else{s.nx=s.x;s.ny=s.y}
}

/* ---------- simulation ---------- */
let secAcc=0,spawnAcc=0;
function perSecond(){
  floodReach();
  const rides=S.blds.filter(b=>T[b.type].kind==='ride'&&b.ok).length;
  const kinds=new Set(S.blds.filter(b=>b.ok).map(b=>T[b.type].kind));
  let litter=0;for(const t of S.tiles)litter+=t.l;
  const avg=G.length?G.reduce((a,g)=>a+g.hap,0)/G.length:60;
  const broken=S.blds.filter(b=>b.broken).length,deco=S.blds.filter(b=>T[b.type].kind==='deco').length;
  const vand=S.blds.filter(b=>b.vandal).length+S.tiles.filter(t=>t.lb).length,wt=S.tiles.filter(t=>t.w).length;
  rating=Math.round(clamp(180-vand*8+Math.min(wt,30)+avg*5+Math.min(rides,10)*22+(kinds.has('food')?30:0)+(kinds.has('drink')?30:0)+(kinds.has('toilet')?30:0)+Math.min(deco,20)*3-broken*25-Math.min(300,litter*1.5)-(!kinds.has('toilet')&&G.length>25?80:0),0,999));
  const fair=4+rides*1.3,feeF=S.camp.free?1.3:clamp(1-(S.fee-fair)/(fair+6),.05,1.3);
  hasAtm=S.blds.some(b=>T[b.type].kind==='atm'&&b.ok);
  for(const s of ST)if(s.kind==='ent'){const sx=s.nx,sy=s.ny;for(const g of G){if(Math.abs(g.x-sx)+Math.abs(g.y-sy)>2)continue;if(g.state==='queue'){g.wait=Math.max(0,g.wait-1.2)}g.hap=Math.min(100,g.hap+1.2);if(Math.random()<.01)think(g,'Haha, wat een grappige beer!')}}
  {let pc=0;for(const t of S.tiles)if(t.p)pc++;S.ys.n++;S.ys.hap+=avg;S.ys.lit+=litter/Math.max(1,pc);S.ys.peak=Math.max(S.ys.peak,G.length)}
  const wxf=S.wx.t==='regen'?.55:S.wx.t==='zon'?(S.wx.temp>20?1.25:1.1):1;
  const p=(rides?.12+.12*Math.min(rides,10):.04)*(rating/600)*feeF*(S.camp.park?1.6:1)*(S.camp.free?1.8:1)*wxf*DD().s;
  for(const b of S.blds){if(!b.queue||!b.queue.length){b.qt=null;continue}
    const seen=new Set(),q=b.adjT.filter(k=>S.tiles[k].p);q.forEach(k=>seen.add(k));
    for(let i=0;i<q.length&&q.length<10;i++){const c=q[i],x=c%N,y=(c/N)|0;for(const[dx,dy]of D4){const nx=x+dx,ny=y+dy;if(!inb(nx,ny))continue;const k=ny*N+nx;if(seen.has(k)||!S.tiles[k].p)continue;seen.add(k);q.push(k)}}
    b.qt=q}
  spawnAcc+=p;while(spawnAcc>=1){if(G.length<480)spawnAcc-=spawnGroup();else spawnAcc-=1}
  if(!S.goal&&S.year<=SCN().Y&&goalParts().every(([,c,m])=>c>=m)){S.goal=1;snd.tada();startShow(true);banner('Doel gehaald!','Je hebt het doel van '+SCN().name+' gehaald op '+DD().name.toLowerCase()+'. Speel gerust verder.');save()}
  chCheck();
}
function awards(extra){const ys=S.ys,n=Math.max(1,ys.n),avgH=ys.hap/n,avgL=ys.lit/n,best=Math.max(0,...S.blds.filter(b=>b.type==='custom'||b.type==='coaster').map(b=>RS(b).exc));
  const deco=S.blds.filter(b=>T[b.type].kind==='deco').length+S.tiles.filter(t=>t.w).length/4,list=[];
  if(avgL<.15)list.push('Schoonste park');if(avgH>75)list.push('Blijste bezoekers');if(best>=32)list.push('Spannendste achtbaan');if(ys.peak>=250)list.push('Drukste park');if(deco>=15)list.push('Mooiste park');if(rating>=800)list.push('Beste pretpark van het land');
  const y=S.year-1;S.awards.push({y,list});for(const _ of list)earn('prijzen',2500);S.ys={hap:0,n:0,lit:0,peak:0};
  banner('Seizoen '+y+' voorbij',(list.length?'Gewonnen: '+list.join(', ')+'. Bonus: '+eur0.format(list.length*2500)+'.':'Dit jaar geen prijzen gewonnen.')+(extra?' '+extra:''));if(list.length){snd.tada();startShow(true)}}
function startShow(free){if(!free)S.fwDone=1;fwT=Math.max(fwT,12);S.fwPend=false;for(const g of G){g.hap=Math.min(100,g.hap+10);if(Math.random()<.3)think(g,'Wauw, vuurwerk!')}}
function updFX(dt){if(fwT>0){fwT-=dt;if(Math.random()<dt*2.4)FX.push({k:'r',u:5+R(N-10),v:5+R(N-10),z:0,vz:160+R(70),col:pick(['#ff5d73','#ffc531','#3fb6ea','#7bd15b','#b28cff','#ffffff','#ff8f3a']),t:0,at:.8+R(.4)})}
  for(const f of FX){f.t+=dt;if(f.k==='r'){f.z+=f.vz*dt;if(f.t>f.at&&!f.done){f.done=1;snd.boom();for(let i=0;i<36;i++){const a=R(Math.PI*2),sp=25+R(50);FX.push({k:'p',u:f.u,v:f.v,z:f.z,ox:0,oy:0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.8-10,col:f.col,t:0,life:1.1+R(.7)})}}}
    else{f.vx*=.985;f.vy=f.vy*.985+38*dt;f.ox+=f.vx*dt;f.oy+=f.vy*dt}}
  FX=FX.filter(f=>f.k==='r'?!f.done||f.t<f.at+.05:f.t<f.life)}
function drawFX(){if(!FX.length)return;ctx.setTransform(dpr*cam.z,0,0,dpr*cam.z,dpr*cam.x,dpr*cam.y);ctx.globalCompositeOperation='lighter';
  for(const f of FX){const[x,y]=P(f.u,f.v,f.z);if(f.k==='r'){if(f.done)continue;ctx.fillStyle='#fff3c4';ctx.fillRect(x-1.5,y-1.5,3,3);ctx.fillStyle='rgba(255,200,120,.35)';ctx.fillRect(x-1,y,2,10)}else{ctx.globalAlpha=Math.max(0,1-f.t/f.life);ctx.fillStyle=f.col;ctx.fillRect(x+f.ox-1.6,y+f.oy-1.6,3.2,3.2)}}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.setTransform(dpr,0,0,dpr,0,0)}
function closeMonth(){const c=S.fin.cur,inc=INC.reduce((a,[k])=>a+(c[k]||0),0),cost=COST.reduce((a,[k])=>a+(c[k]||0),0);
  S.fin.hist.push({m:MS[S.month]+(S.year>1?' '+S.year:''),inc,cost});if(S.fin.hist.length>8)S.fin.hist.shift();S.fin.cur={}}
function rollWeather(){const m=S.month,r=Math.random(),rp=[.35,.3,.25,.2,.18,.2,.3,.4][m]*SCN().rp,t=r<rp?'regen':r<rp+.3?'bewolkt':'zon',old=S.wx.t;
  S.wx={t,temp:Math.round([10,13,17,20,23,22,18,13][m]+R(6)-3-(t==='regen'?3:0)+SCN().tp)};if(t!==old&&t==='regen')toast('Het begint te regenen');snd.rain(t==='regen')}
function newDay(){
  spend('lonen',Math.round(Object.keys(CREW).reduce((a,k)=>a+crewN(k)*CREW[k].wage,0)*DD().c));
  let up=0;for(const b of S.blds){const r=(b.st?b.st.run+((b.trains||1)-1)*2:T[b.type].run||0)*2.5*DD().c;up+=r;b.spent=(b.spent||0)+r}spend('onderhoud',up);
  for(const k in S.camp)if(S.camp[k]>0&&--S.camp[k]===0)toast('Campagne afgelopen: '+CAMP[k].name);
  const rk=resCur();if(rk&&S.res.lvl){const v=RESB[S.res.lvl];spend('onderzoek',v);S.res.pts+=v*1.5;if(S.res.pts>=resNeed(rk)){S.res.done.push(rk);S.res.pts=0;toast('Onderzoek klaar: '+T[rk].name+' kun je nu bouwen');snd.tada();showCat(cat)}}
  S.day++;
  if(S.day>30){if(S.loan>0)spend('rente',Math.round(S.loan*.01));closeMonth();S.day=1;S.month++;if(S.month>7){S.month=0;S.year++;let ex='';if(!S.goal&&S.year>SCN().Y){S.goal=-1;ex='Het doel van dit scenario is niet op tijd gehaald, maar je kunt gewoon verder bouwen.'}awards(ex)}}
  S.yInc=S.dInc;S.yCost=S.dCost;S.dInc=0;S.dCost=0;
  rollWeather();save();
}
function step(dt){
  S.clock+=dt;
  for(const b of S.blds)upBld(b,dt);
  for(const g of G)upGuest(g,dt);
  if(G.some(g=>g.gone)){G=G.filter(g=>!g.gone);if(sel&&sel.g&&sel.g.gone)closeSheet()}
  for(const s of ST)upStaff(s,dt);
  secAcc+=dt;while(secAcc>=1){secAcc-=1;perSecond()}
  if(S.clock>=DAY){S.clock-=DAY;newDay()}
}
