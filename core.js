/* Pretpark Tycoon · Basis: constanten, soorten gebouwen, spelstand, opslaan en laden */
const N=28,DAY=15,MONTHS=['maart','april','mei','juni','juli','augustus','september','oktober'];
const ENT={x:14,y:N-1};
const T={
 look:{name:'Bekijken',cost:0},
 path:{name:'Pad',cost:10},
 carousel:{name:'Draaimolen',w:2,h:2,cost:900,price:2,cap:8,dur:8,exc:12,int:1,run:4,kind:'ride',top:90},
 wheel:{name:'Reuzenrad',w:2,h:2,cost:1600,price:3,cap:12,dur:12,exc:16,int:2,run:6,kind:'ride',top:122},
 ghost:{name:'Spookhuis',w:2,h:2,cost:1200,price:3,cap:8,dur:10,exc:18,int:4,run:5,kind:'ride',top:95},
 bumper:{name:"Botsauto's",w:3,h:3,cost:1400,price:3,cap:10,dur:9,exc:20,int:5,run:6,kind:'ride',top:52},
 coaster:{name:'Achtbaan',w:4,h:4,cost:5000,price:6,cap:16,dur:11,exc:38,int:8,run:18,kind:'ride',top:88},
 swing:{name:'Schommelschip',w:3,h:2,cost:1800,price:3,cap:12,dur:9,exc:22,int:6,run:6,kind:'ride',top:78},
 drop:{name:'Vrije val',w:2,h:2,cost:2600,price:4,cap:8,dur:8,exc:28,int:9,run:8,kind:'ride',top:156},
 golf:{name:'Minigolf',w:3,h:3,cost:900,price:2,cap:8,dur:14,exc:11,int:0,run:3,kind:'ride',top:26},
 fries:{name:'Patatkraam',w:1,h:1,cost:250,price:3,run:1.5,kind:'food',letter:'P',col:'#f2b632',col2:'#c98f14',top:40},
 ice:{name:'IJskraam',w:1,h:1,cost:200,price:2,run:1.5,kind:'food',letter:'IJS',col:'#f07aa6',col2:'#c9517e',top:40},
 drink:{name:'Limonade',w:1,h:1,cost:200,price:2,run:1.5,kind:'drink',letter:'L',col:'#3fb6ea',col2:'#1f8cbd',top:40},
 toilet:{name:'Toilet',w:1,h:1,cost:350,price:.5,run:2,kind:'toilet',letter:'WC',col:'#5c7cfa',col2:'#3d5ad6',top:48},
 bin:{name:'Prullenbak',w:1,h:1,cost:30,price:0,run:0,kind:'bin',top:14},
 bench:{name:'Bankje',w:1,h:1,cost:40,price:0,run:0,kind:'bench',top:14},
 fountain:{name:'Fontein',w:1,h:1,cost:250,price:0,run:.5,kind:'deco',top:34},
 flowers:{name:'Bloemen',w:1,h:1,cost:60,price:0,run:0,kind:'deco',top:12},
 balloon:{name:'Ballonnenkraam',short:'Ballon',w:1,h:1,cost:200,price:2,run:1.5,kind:'shop',item:'balloon',letter:'B',col:'#ff5d73',col2:'#c9354b',top:40,buy:.6},
 shop:{name:'Souvenirwinkel',short:'Souvenir',w:1,h:1,cost:300,price:4,run:2,kind:'shop',item:'souv',letter:'S',col:'#7c5cff',col2:'#5a3fd6',top:40,buy:1.6},
 atm:{name:'Geldautomaat',short:'Pinnen',w:1,h:1,cost:350,price:0,run:2,kind:'atm',top:30},
 custom:{name:'Eigen achtbaan',w:1,h:1,cost:0,price:5,cap:12,dur:10,exc:20,int:5,run:8,kind:'ride',top:60},
 raise:{name:'Ophogen',cost:25},
 lower:{name:'Afgraven',cost:25},
 build:{name:'Eigen achtbaan',short:'Bouw baan',cost:0},
 flume:{name:'Wildwaterbaan',short:'Wildwater',w:4,h:3,cost:3200,price:4,cap:12,dur:12,exc:30,int:5,run:10,kind:'ride',top:72},
 water:{name:'Water',cost:40},
 tree:{name:'Boom',cost:15,top:50},
 bulldoze:{name:'Slopen',cost:0},
};
const CATS=[['Basis',['look','path','bulldoze','toilet','atm']],['Rustig',['carousel','wheel','golf','ghost']],['Spannend',['bumper','swing','drop','coaster','build']],['Kramen',['fries','ice','drink','balloon','shop']],['Decor',['bin','bench','fountain','flowers','tree']],['Land',['raise','lower','water','flume']],['Team',[]]];
T.fries.buy=1.1;T.ice.buy=.7;T.drink.buy=.5;T.look.short='Bekijk';T.swing.short='Schommel';T.bumper.short="Botsauto's";T.fountain.short='Fontein';
const RES=['ice','wheel','balloon','ghost','fountain','atm','shop','swing','coaster','drop','flume'],RESB=[0,40,80,150];
const locked=k=>RES.includes(k)&&!S.res.done.includes(k),resCur=()=>RES.find(k=>!S.res.done.includes(k)),resNeed=k=>Math.round(T[k].cost*.6);
const INC=[['entree','Entree'],['ritten','Attracties'],['kramen','Kramen en winkels'],['prijzen','Prijzen']],COST=[['bouw','Bouwen'],['lonen','Personeel'],['onderhoud','Onderhoud'],['inkoop','Inkoop kramen'],['rente','Rente'],['reclame','Reclame'],['onderzoek','Onderzoek'],['vuurwerk','Vuurwerk']];
const MS=['mrt','apr','mei','jun','jul','aug','sep','okt'];const SC={weide:{name:'Groene weide',desc:'Gras, wat bomen en een pad. Het klassieke begin.',goal:'200 bezoekers tegelijk en waardering 600 vóór eind oktober jaar 1',Y:1,money:12000,tp:0,rp:1},
  strand:{name:'Zonnig strand',desc:'Zee aan de linkerkant, warm en weinig regen.',goal:'300 bezoekers tegelijk en waardering 650 vóór eind oktober jaar 2',Y:2,money:15000,tp:4,rp:.7},
  bos:{name:'Diep bos',desc:'Overal bomen. Eerst ruimte maken.',goal:'Waardering 700 en 6 attracties vóór eind oktober jaar 1',Y:1,money:10000,tp:-1,rp:1.1},
  woestijn:{name:'Woestijn',desc:'Heet en droog: bezoekers krijgen snel dorst.',goal:'€ 40.000 eigen vermogen (kas min lening) vóór eind oktober jaar 2',Y:2,money:14000,tp:7,rp:.25}};
const DF={makkelijk:{name:'Makkelijk',m:1.5,c:.8,p:1.2,s:1.15},normaal:{name:'Normaal',m:1,c:1,p:1,s:1},moeilijk:{name:'Moeilijk',m:.7,c:1.25,p:.85,s:.9}};
const DD=()=>DF[S.diff]||DF.normaal,SCN=()=>SC[S.sc]||SC.weide;
function goalParts(){const sc=S.sc||'weide',rides=S.blds.filter(b=>T[b.type].kind==='ride'&&b.ok).length;
  if(sc==='strand')return[['Bezoekers',G.length,300],['Waardering',rating,650]];
  if(sc==='bos')return[['Waardering',rating,700],['Attracties',rides,6]];
  if(sc==='woestijn')return[['Eigen vermogen',Math.round(S.money-S.loan),40000]];
  return[['Bezoekers',G.length,200],['Waardering',rating,600]]}
const CHL=[['ride','Eerste attractie','Bouw een attractie die bezoekers kunnen bereiken',500],['g50','Gezellige drukte','50 bezoekers tegelijk in het park',1000],['g150','Volle bak','150 bezoekers tegelijk in het park',2000],
  ['c30','Kriebels in je buik','Bouw een eigen achtbaan met spanning 30 of meer',2500],['c45','Adrenaline','Bouw een eigen achtbaan met spanning 45 of meer',4000],['loop','Over de kop','Bouw een eigen achtbaan met een looping',1500],
  ['r800','Topwaardering','Haal een waardering van 800',3000],['team','Compleet team','Neem van elk soort personeel minstens één aan',1000],['water','Waterpret','Graaf een meer van minstens 10 tegels',800],
  ['fw','Knallend feest','Geef een vuurwerkshow',500],['res','Uitvinder','Onderzoek alles',5000],['rich','Rijk','Heb € 50.000 in kas',2000],['fam','Gezinspark','40 kinderen tegelijk in het park',1500]];
function chCheck(){const done=S.ch||(S.ch=[]),cu=S.blds.filter(b=>b.cells),mx=Math.max(0,...cu.map(b=>b.st.exc)),rides=S.blds.filter(b=>T[b.type].kind==='ride'&&b.ok).length;
  const ok={ride:rides>0,g50:G.length>=50,g150:G.length>=150,c30:mx>=30,c45:mx>=45,loop:cu.some(b=>b.st.inv>0),r800:rating>=800,team:Object.keys(CREW).every(k=>crewN(k)>0),water:S.tiles.filter(t=>t.wd).length>=10,fw:!!S.fwDone,res:!resCur(),rich:S.money>=50000,fam:G.filter(g=>g.kid).length>=40};
  for(const[id,n,,rw]of CHL)if(!done.includes(id)&&ok[id]){done.push(id);earn('prijzen',rw);snd.tada();toast('Uitdaging gehaald: '+n+' · +'+eur0.format(rw))}}
const WXN={zon:'Zonnig',bewolkt:'Bewolkt',regen:'Regen'};
const CREW={clean:{name:'Schoonmakers',one:'Schoonmaker',cost:300,wage:30,job:'ruimen afval op, maken vernielingen heel',shirt:'#2f9a4c'},mech:{name:'Monteurs',one:'Monteur',cost:400,wage:38,job:'repareren attracties',shirt:'#f08a1e'},ent:{name:'Entertainers',one:'Entertainer',cost:250,wage:25,job:'maken bezoekers en wachtrijen vrolijk',shirt:'#8b5a2b'},sec:{name:'Beveiligers',one:'Beveiliger',cost:350,wage:35,job:'houden vandalen tegen',shirt:'#24406b'}};
const CF={clean:'staff',mech:'mech',ent:'ent',sec:'sec'};
const crewN=k=>S[CF[k]]||0;
function hire(k){const c=CREW[k];if(S.money<c.cost)return toast('Niet genoeg geld');spend('lonen',c.cost);snd.cash();S[CF[k]]=crewN(k)+1;spawnStaff(k);toast(c.one+' aangenomen');updCrew();live()}
function fire(k){if(!crewN(k))return;S[CF[k]]--;fireStaff(k);updCrew();live()}
function updCrew(){for(const k in CREW){const el=document.getElementById('cn-'+k);if(el)el.textContent=crewN(k)}};
let cat=0;
const PAINT=new Set(['path','tree','bulldoze','water','raise','lower']);
const KIND={ride:'Attractie',food:'Eetkraam',drink:'Drinkkraam',toilet:'Voorziening',bin:'Inrichting',bench:'Inrichting',deco:'Decoratie',shop:'Winkel',atm:'Voorziening'};
const FREE=new Set(['bin','bench','deco']);
const CAMP={park:{name:'Reclame voor het park',cost:1500,days:14,info:'meer bezoekers'},free:{name:'Gratis entree',cost:600,days:14,info:'veel meer bezoekers, geen entreegeld'},food:{name:'Actie eten en drinken',cost:400,days:14,info:'bezoekers kopen sneller iets'}};
const NAMES=['Sanne','Daan','Emma','Bram','Lotte','Joris','Fleur','Thijs','Noor','Sem','Julia','Luuk','Anouk','Ruben','Iris','Tim','Eva','Jesse','Mila','Kees','Femke','Bas','Roos','Gijs','Lieke','Niels','Mees','Ilse','Wout','Fenna','Jan','Mirthe','Stijn','Tess'];
const SHIRTS=['#e23b2e','#2d7dd2','#f2b632','#7bd15b','#b28cff','#ff8f3a','#ffffff','#17a2a2','#ff6fa5'];
const PANTS=['#2b3a55','#3b3b3b','#5a4632','#1f4e79'];
const SKIN=['#f1c9a5','#d9a477','#a8714a','#7a4f2e','#f5d6bb'];
const MISS={atm:'Ik moet nodig pinnen',food:'Ik heb honger, maar ik vind nergens eten',drink:'Ik heb zo\'n dorst!',toilet:'Ik moet echt naar de wc!',bench:'Ik wil even ergens zitten',bin:'Waar is hier een prullenbak?'};
const RIDEOK=['{r} was geweldig!','Wauw, {r}!','Nog een keer {r}!','{r} was echt leuk','Wat een vaart in {r}!'];
const R=n=>Math.random()*n, pick=a=>a[(Math.random()*a.length)|0];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const eur0=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const eur2=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR',minimumFractionDigits:2,maximumFractionDigits:2});
const fmt=v=>(Math.abs(v%1)>.001?eur2:eur0).format(v);
const KEY='pretpark-tycoon-v1';
const D8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],D4=[[1,0],[-1,0],[0,1],[0,-1]],HZ=8,MAXH=6;
const th=(x,y)=>inb(x,y)?(S.tiles[y*N+x].h||0):0,hk=k=>S.tiles[k].h||0,walkOK=(x1,y1,x2,y2)=>Math.abs(th(x1,y1)-th(x2,y2))<=1;

let BUILD={cells:[],hs:[],mode:0,pt:[],piece:''},FX=[],fwT=0,lastVand=-99,hasAtm=false,S,G=[],ST=[],gid=0,adj=[],byId=new Map(),reach=new Uint8Array(N*N),rating=500,speed=1,tool='look',sel=null,hover=null,realT=0,feedT=-9;
const inb=(x,y)=>x>=0&&y>=0&&x<N&&y<N;
const tile=(x,y)=>S.tiles[y*N+x];
const hash=(x,y)=>(((x+1)*73856093)^((y+1)*19349663))>>>0;

function fresh(sc,diff,tut){sc=SC[sc]?sc:'weide';diff=DF[diff]?diff:'normaal';
  const tiles=[];for(let i=0;i<N*N;i++)tiles.push({p:0,b:-1,t:0,l:0});
  S={tiles,blds:[],nid:1,money:12000,fee:8,day:1,month:0,year:1,clock:0,total:0,staff:0,mech:0,loan:0,camp:{park:0,free:0,food:0},dInc:0,dCost:0,yInc:0,yCost:0,goal:0,fin:{cur:{},hist:[]},wx:{t:'zon',temp:12},res:{done:[],pts:0,lvl:1},ent:0,sec:0,name:'Mijn pretpark',awards:[],ys:{hap:0,n:0,lit:0,peak:0}};
  S.sc=sc;S.diff=diff;S.money=Math.round(SC[sc].money*DF[diff].m);S.ch=[];
  for(let y=N-1;y>=N-8;y--)tile(ENT.x,y).p=1;
  for(let x=ENT.x-4;x<=ENT.x+4;x++)tile(x,N-8).p=1;
  const free=(x,y)=>{const t=tile(x,y);return!t.p&&!t.w&&Math.abs(x-ENT.x)>1};
  if(sc==='strand'){for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=tile(x,y),edge=4+Math.round(Math.sin(y*.5)*1.2);if(x<=edge)t.w=1;else if(x<=edge+3)t.g=1}for(let i=0;i<40;i++){const x=(Math.random()*N)|0,y=(Math.random()*N)|0;if(free(x,y))tile(x,y).t=1}}
  else if(sc==='bos'){for(let i=0;i<480;i++){const x=(Math.random()*N)|0,y=(Math.random()*N)|0;if(free(x,y))tile(x,y).t=1}}
  else if(sc==='woestijn'){for(const t of S.tiles)t.g=1;for(let i=0;i<45;i++){const x=(Math.random()*N)|0,y=(Math.random()*N)|0;if(free(x,y))tile(x,y).t=1}}
  else for(let i=0;i<110;i++){const x=(Math.random()*N)|0,y=(Math.random()*N)|0;if(free(x,y))tile(x,y).t=1}
  const hills=(n,mx,pl)=>{for(let i=0;i<n;i++){const cx=2+R(N-4),cy=2+R(N-12),r=2.5+R(3.5),hm=1+Math.round(R(mx-1));for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=Math.hypot(x-cx,y-cy);if(d>r)continue;const v=pl?(d<r*.7?hm:Math.round(hm*(1-(d-r*.7)/(r*.3)))):Math.round(hm*(1-d/r)+.4),t=tile(x,y);if(!t.p&&!t.w&&!(y>=16&&x>=8&&x<=20))t.h=Math.max(t.h||0,Math.min(MAXH,v))}}};
  if(sc==='bos')hills(5,4);else if(sc==='woestijn')hills(4,5,true);else if(sc==='strand')hills(2,2);else hills(3,3);
  S.wx={t:'zon',temp:12+SC[sc].tp};S.clock=DAY*.15;if(tut!==false){S.tut=0;S.tutP=S.tiles.filter(t=>t.p).length}else S.tut=-1;
}

const IDX='pretpark-saves',CURK='pretpark-cur',DK=id=>'pretpark-save-'+id;let curId=null,saveWarn=0;
const newId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function idx(){try{return JSON.parse(localStorage.getItem(IDX))||[]}catch(e){return[]}}
function setIdx(a){try{localStorage.setItem(IDX,JSON.stringify(a))}catch(e){}}
const meta=(id,s,at)=>({id,name:s.name||'Mijn pretpark',at,day:s.day,month:s.month,year:s.year,money:Math.round(s.money),total:s.total||0});
function migrate(){try{if(localStorage.getItem(IDX)!==null)return;const a=[];let old=+localStorage.getItem('pretpark-slot')||1,cur=null;
  for(let n=1;n<=3;n++){const raw=localStorage.getItem(n===1?KEY:KEY+'-'+n);if(!raw)continue;let o;try{o=JSON.parse(raw)}catch(e){continue}const id=newId()+n;localStorage.setItem(DK(id),raw);a.push(meta(id,o,Date.now()-n*1000));if(n===old)cur=id}
  setIdx(a);if(cur||a[0])localStorage.setItem(CURK,cur||a[0].id)}catch(e){}}
function writeSave(id,data,m){localStorage.setItem(DK(id),data);const a=idx().filter(x=>x.id!==id);a.push(m);setIdx(a)}

function serial(){return{...S,blds:S.blds.map(b=>({id:b.id,type:b.type,x:b.x,y:b.y,price:b.price,name:b.name,count:b.count,inc:b.inc,rel:b.rel,broken:b.broken,cells:b.cells,hs:b.hs,pt:b.pt,trains:b.trains,col:b.col,spent:b.spent,bcost:b.bcost,vandal:b.vandal}))}}
function save(){if(!curId)curId=newId();try{writeSave(curId,JSON.stringify(serial()),meta(curId,S,Date.now()));localStorage.setItem(CURK,curId)}catch(e){if(!saveWarn){saveWarn=1;toast('Opslaan mislukt: het geheugen van de browser is vol. Wis een oud spel.')}}}

function adopt(s){if(!(s&&s.tiles&&s.tiles.length===N*N&&Array.isArray(s.blds)))return false;S=s;S.mech=S.mech||0;S.staff=S.staff||0;S.ent=S.ent||0;S.sec=S.sec||0;S.name=S.name||'Mijn pretpark';S.sc=S.sc||'weide';S.diff=S.diff||'normaal';S.ch=S.ch||[];if(S.tut==null)S.tut=-1;S.awards=S.awards||[];S.ys=S.ys||{hap:0,n:0,lit:0,peak:0};S.loan=S.loan||0;S.camp=Object.assign({park:0,free:0,food:0},S.camp||{});S.fin=S.fin||{cur:{},hist:[]};S.wx=S.wx||{t:'zon',temp:15};S.res=S.res||{done:RES.slice(),pts:0,lvl:1};if(!S.res.done.includes('flume')&&S.res.done.length>=10&&!s.awards)S.res.done.push('flume');S.dCost=S.dCost||0;S.blds=S.blds.filter(b=>T[b.type]);S.blds.forEach(b=>{Object.assign(b,{queue:[],riders:[],run:false,timer:0,anim:R(10),claim:0});if(b.rel==null)b.rel=100;b.spent=b.spent||0;if(b.cells){b.st=coasterStats(b.cells,b.hs,b.pt);b.st.cap=12*(b.trains||1)}});return true}
function load(){migrate();try{curId=localStorage.getItem(CURK)||(idx().sort((a,b)=>b.at-a.at)[0]||{}).id||null;if(!curId)return false;return adopt(JSON.parse(localStorage.getItem(DK(curId))))}catch(e){}return false}
function rebuild(){
  byId=new Map(S.blds.map(b=>[b.id,b]));
  adj=Array.from({length:N*N},()=>[]);
  for(const b of S.blds){const d=T[b.type];b.adjT=[];
    if(b.cells){const st=b.cells[0],sx=st%N,sy=(st/N)|0,cs=new Set(b.cells);for(const[dx,dy]of D4){const x=sx+dx,y=sy+dy;if(!inb(x,y))continue;const k=y*N+x;if(cs.has(k))continue;adj[k].push(b.id);b.adjT.push(k)}continue}
    for(let yy=b.y-1;yy<=b.y+d.h;yy++)for(let xx=b.x-1;xx<=b.x+d.w;xx++){
      if(!inb(xx,yy))continue;const ox=xx<b.x||xx>=b.x+d.w,oy=yy<b.y||yy>=b.y+d.h;
      if(ox!==oy){adj[yy*N+xx].push(b.id);b.adjT.push(yy*N+xx)}}}
}
const adjB=(x,y)=>adj[y*N+x].map(id=>byId.get(id));

function bfs(sx,sy,goal){
  const prev=new Int32Array(N*N).fill(-1),s=sy*N+sx,q=[s];prev[s]=s;
  for(let i=0;i<q.length;i++){const c=q[i],x=c%N,y=(c/N)|0;
    if(i>0&&goal(x,y)){const p=[];let k=c;while(k!==s){p.push(k);k=prev[k]}return p.reverse()}
    for(const[dx,dy]of D4){const nx=x+dx,ny=y+dy;if(!inb(nx,ny))continue;const k=ny*N+nx;if(prev[k]!==-1||!S.tiles[k].p||Math.abs(hk(k)-hk(c))>1)continue;prev[k]=c;q.push(k)}}
  return null;
}
function floodReach(){
  reach.fill(0);const q=[ENT.y*N+ENT.x];reach[q[0]]=1;
  for(let i=0;i<q.length;i++){const c=q[i],x=c%N,y=(c/N)|0;for(const[dx,dy]of D4){const nx=x+dx,ny=y+dy;if(!inb(nx,ny))continue;const k=ny*N+nx;if(reach[k]||!S.tiles[k].p||Math.abs(hk(k)-hk(c))>1)continue;reach[k]=1;q.push(k)}}
  for(const b of S.blds)b.ok=false;
  for(let k=0;k<N*N;k++)if(reach[k])for(const id of adj[k])byId.get(id).ok=true;
}
