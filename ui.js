/* Pretpark Tycoon · Schermen en bediening: werkbalk, vensters, bouwen, invoer, uitleg en kaartje */
/* ---------- UI ---------- */
const $=id=>document.getElementById(id);
const feed=$('feed'),toastEl=$('toast'),sheet=$('sheet');
function addFeed(n,t){const el=document.createElement('div');el.className='th';const b=document.createElement('b');b.textContent=n;el.append(b,' '+t);feed.prepend(el);while(feed.children.length>3)feed.lastChild.remove()}
let toastT;function toast(t){toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),2200)}
function banner(h,p){const el=$('banner');el.innerHTML='<h2></h2><p></p><button class="btn red">Verder spelen</button>';el.querySelector('h2').textContent=h;el.querySelector('p').textContent=p;el.hidden=false;el.querySelector('button').onclick=()=>el.hidden=true}

function iconFor(type,cnv){const c=cnv.getContext('2d'),r=2;cnv.width=60*r;cnv.height=44*r;c.scale(r,r);
  const d=T[type];
  if(type==='look'){c.strokeStyle='#22190f';c.lineWidth=3;c.beginPath();c.arc(26,19,9,0,7);c.stroke();c.lineWidth=4;line(c,33,26,41,34);return}
  if(type==='path'||type==='bulldoze'){c.translate(30,14);c.scale(.8,.8);dia(c,0,0,1,1);c.fillStyle=type==='path'?'#cdb98f':'#6cbf4f';c.fill();c.translate(-32,0);dia(c,1,1,1,1);c.fillStyle=type==='path'?'#cdb98f':'#6cbf4f';c.fill();
    if(type==='bulldoze'){c.setTransform(r,0,0,r,0,0);c.strokeStyle='#e23b2e';c.lineWidth=4;c.lineCap='round';line(c,20,12,40,32);line(c,40,12,20,32)}return}
  if(type==='raise'||type==='lower'){c.translate(30,30);c.scale(.75,.75);box(c,-.5,-.5,1,1,0,type==='raise'?18:6,'#6cbf4f','#a17b55','#8a6743');c.setTransform(r,0,0,r,0,0);c.strokeStyle='#22190f';c.lineWidth=2.6;c.lineCap='round';const u=type==='raise';line(c,46,u?30:10,46,u?10:30);line(c,46,u?10:30,41,u?15:25);line(c,46,u?10:30,51,u?15:25);return}
  if(type==='water'){c.translate(30,14);c.scale(.8,.8);dia(c,0,0,1,1);c.fillStyle='#3d9be0';c.fill();c.translate(-32,0);dia(c,1,1,1,1);c.fill();c.setTransform(r,0,0,r,0,0);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.5;line(c,20,22,30,22);line(c,30,28,40,28);return}
  if(type==='build'){c.lineCap='round';c.strokeStyle='#d8cfbe';c.lineWidth=1.5;for(const[x,y]of[[13,16],[20,10],[41,24],[48,20]])line(c,x,40,x,y);c.beginPath();c.moveTo(5,36);c.bezierCurveTo(14,2,24,4,30,26);c.bezierCurveTo(35,40,44,12,55,22);c.strokeStyle='#0d4f55';c.lineWidth=5;c.stroke();c.strokeStyle='#17b3b3';c.lineWidth=2.5;c.stroke();return}
  if(type==='tree'){c.translate(30,40);c.scale(.8,.8);c.translate(0,-32);dTree(c,0,0);return}
  const w=d.w,h=d.h,width=(w+h)*32,height=(w+h)*16+d.top,s=Math.min(56/width,40/height,.9);
  c.translate(30,42-s*(w+h)*16);c.scale(s,s);DRAW[type](c,{x:0,y:0,anim:1.3,run:false,timer:0,type})}
function buildTools(){const cs=$('cats');cs.innerHTML='';CATS.forEach(([n],i)=>{const b=document.createElement('button');b.textContent=n;b.dataset.cat=i;b.setAttribute('role','tab');cs.append(b)});showCat(cat)}
function showCat(i){cat=i;document.querySelectorAll('#cats button').forEach(b=>{const on=+b.dataset.cat===i;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  const nav=$('tools');nav.innerHTML='';nav.classList.remove('crewgrid');
  if(CATS[i][0]==='Team'){for(const[k,c]of Object.entries(CREW)){const d=document.createElement('div');d.className='crew';
      d.innerHTML=`<canvas></canvas><div><b>${c.name}</b><small>${eur0.format(c.cost)} + ${eur0.format(c.wage)}/dag</small></div><div class="st"><button data-crew="${k}" data-d="-1" aria-label="Ontslaan">−</button><span class="n" id="cn-${k}"></span><button data-crew="${k}" data-d="1" aria-label="Aannemen">+</button></div>`;
      nav.append(d);const cn=d.querySelector('canvas'),cx=cn.getContext('2d');cn.width=68;cn.height=80;cx.setTransform(3,0,0,3,34,74);dPerson(cx,0,0,c.shirt,'#25303f','#e8b88f',0,false,k);}nav.classList.add('crewgrid');
    updCrew();return}
  for(const k of CATS[i][1]){const b=document.createElement('button');b.dataset.tool=k;b.classList.toggle('on',k===tool);const lk=locked(k);b.classList.toggle('locked',lk);const cn=document.createElement('canvas');const sp=document.createElement('span');sp.textContent=T[k].short||T[k].name;const sm=document.createElement('small');sm.textContent=lk?'onderzoek':T[k].cost?fmt(T[k].cost):k==='look'?'tik & schuif':k==='bulldoze'?'tik of sleep':k==='build'?'€ 100/stuk':'\u00a0';b.append(cn,sp,sm);nav.append(b);iconFor(k,cn)}}
$('cats').addEventListener('click',e=>{const b=e.target.closest('button');if(b)showCat(+b.dataset.cat)});
function selTool(k){if(locked(k)){const rk=resCur();return toast(T[k].name+' moet nog onderzocht worden'+(rk===k?' (bezig)':'')+' · Park → Onderzoek')}
  if(k!=='build'||tool!=='build'){BUILD={cells:[],hs:[],mode:0,pt:[],piece:''}}
  tool=k;document.querySelectorAll('#tools button').forEach(b=>b.classList.toggle('on',b.dataset.tool===k));hover=null;
  const bl=$('builder');bl.hidden=k!=='build';$('stage').classList.toggle('bld',k==='build');if(k==='build'){closeSheet();updBuilder()}
  if(k==='path')toast('Tik of sleep om pad te leggen · schuif met twee vingers');else if(k==='water')toast('Sleep om een meer te graven · een pad over water wordt een brug');else if(k==='raise'||k==='lower')toast('Tik of sleep om grond '+(k==='raise'?'op te hogen':'af te graven')+' · paden met 1 hoogteverschil worden trappen');else if(k==='bulldoze')toast('Tik op iets om het te slopen');else if(T[k].w)toast('Tik waar '+T[k].name.toLowerCase()+' moet komen, naast een pad')}
$('tools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.crew){+b.dataset.d>0?hire(b.dataset.crew):fire(b.dataset.crew);return}selTool(b.dataset.tool)});
document.querySelector('.seg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;speed=+b.dataset.sp;document.querySelectorAll('.seg button').forEach(x=>x.classList.toggle('on',x===b))});

function updHeader(){document.querySelector('header h1').textContent=S.name;$('sWx').textContent=(darkness()>.5?'Nacht':WXN[S.wx.t])+' '+S.wx.temp+'°';const m=$('sMoney');m.textContent=eur0.format(S.money);m.classList.toggle('neg',S.money<0);$('sGuests').textContent=G.length+' gasten';$('sRate').textContent='★ '+rating;$('sDate').textContent=S.day+' '+MS[S.month]+(S.year>1?' · jaar '+S.year:'')}

function closeSheet(){sel=null;sheet.hidden=true}
function openB(b){sel={b};const d=T[b.type];const priced=!FREE.has(d.kind)&&d.kind!=='atm';
  sheet.innerHTML=`<button class="x" data-act="close" aria-label="Sluiten">×</button><h3></h3><p class="sub">${KIND[d.kind]}</p>${priced?'<div class="row"><span>Prijs</span><div class="step"><button data-act="p-" aria-label="Goedkoper">−</button><b id="pv"></b><button data-act="p+" aria-label="Duurder">+</button></div></div>':''}${b.cells?coasterUI(b):''}<div class="live"></div><div class="btns"><button class="btn red" data-act="demo">Slopen (+${eur0.format(Math.round((b.bcost||d.cost)/2))})</button></div>`;
  sheet.querySelector('h3').textContent=b.name;sheet.hidden=false;live()}
function graphSvg(b){const sp=b.st.spd,hs=b.hs,n=sp.length,w=300,h=90,mx=Math.max(...sp,10),mh=Math.max(...hs,1);
  const pts=(arr,m)=>arr.map((v,i)=>(i/(n-1||1)*w).toFixed(1)+','+(h-5-(v/m)*(h-14)).toFixed(1)).join(' ');
  return`<svg viewBox="0 0 ${w} ${h}" class="graph" preserveAspectRatio="none" role="img" aria-label="Snelheid en hoogte langs de baan"><polyline points="${pts(hs.slice(1).concat([hs[0]]),mh)}" fill="none" stroke="#17a2a2" stroke-width="2.5" vector-effect="non-scaling-stroke"/><polyline points="${pts(sp,mx)}" fill="none" stroke="#e23b2e" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><p class="legend">Rood = snelheid (max ${b.st.maxV} km/u) · blauw = hoogte, van station tot station</p>`}
function coasterUI(b){return`<div class="row"><span>Treinen<br><small>meer treinen = meer bezoekers per rit</small></span><div class="step"><button data-act="tr-" aria-label="Minder treinen">−</button><b id="trv"></b><button data-act="tr+" aria-label="Meer treinen">+</button></div></div>
  <div class="row"><span>Kleur</span><div class="sw">${CC.map((c,i)=>`<button data-act="col:${i}" style="background:${c[1]};border-color:${c[0]}" aria-label="Kleur ${i+1}"></button>`).join('')}</div></div>${graphSvg(b)}`}
function openG(g){sel={g};sheet.innerHTML='<button class="x" data-act="close" aria-label="Sluiten">×</button><h3></h3><p class="sub"></p><div class="live"></div>';sheet.querySelector('h3').textContent=g.name;sheet.querySelector('.sub').textContent=g.kid?'Kind'+(g.lead?' · hoort bij '+g.lead.name:''):g.lead?'Bezoeker · samen met '+g.lead.name:g.grp?'Bezoeker · met een groep van '+g.grp:'Bezoeker · alleen';sheet.hidden=false;live()}
function openFin(){sel={fin:1};sheet.innerHTML='<button class="x" data-act="close" aria-label="Sluiten">×</button><h3>Geld</h3><p class="sub">Inkomsten, uitgaven en winst</p><div class="live"></div>';sheet.hidden=false;live()}
function openThoughts(){sel={th:1};sheet.innerHTML='<button class="x" data-act="close" aria-label="Sluiten">×</button><h3>Wat vinden bezoekers?</h3><p class="sub">De laatste gedachte van iedereen in het park, gebundeld</p><div class="live"></div>';sheet.hidden=false;live()}
const stepRow=(lbl,sub,m,p,id)=>`<div class="row"><span>${lbl}${sub?'<br><small>'+sub+'</small>':''}</span><div class="step"><button data-act="${m}" aria-label="Minder">−</button><b id="${id}"></b><button data-act="${p}" aria-label="Meer">+</button></div></div>`;
function openPark(){sel={park:1};S.tutPark=1;sheet.innerHTML=`<button class="x" data-act="close" aria-label="Sluiten">×</button><input id="pname" class="pname" maxlength="30" aria-label="Naam van je park"><p class="sub">Tik op de naam om hem te veranderen</p>
 <div class="live"></div>
 <h4>Prijzen</h4>
 ${stepRow('Entreeprijs','','f-','f+','fv')}
 <p class="help" style="margin:4px 0">Personeel neem je aan in het tabblad <b>Team</b> onderin.</p>
 <h4>Onderzoek</h4>
 <div id="resl"></div>
 ${stepRow('Budget per dag','meer budget = sneller nieuwe attracties','r-','r+','rv')}
 <h4>Lening</h4>
 ${stepRow('Geleend','stappen van € 5.000 · max € 30.000 · 1% rente per maand','l-','l+','lv')}
 <h4>Reclamecampagnes</h4>
 ${Object.entries(CAMP).map(([k,c])=>`<div class="row"><span>${c.name}<br><small>${c.days} dagen · ${c.info}</small></span><button class="btn" data-act="c-${k}" id="cb-${k}"></button></div>`).join('')}
 <h4>Vuurwerk</h4>
 <div class="row"><span>Vuurwerkshow<br><small>maakt alle bezoekers blij · begint zodra het donker is</small></span><button class="btn" data-act="fw" id="fwb">Start · € 800</button></div>
 <h4>Uitdagingen</h4>
 <div id="chl"></div>
 <h4>Prijzen van het jaar</h4>
 <div id="awl"></div>
 <h4>Geluid</h4>
 <div class="row"><span>Kermismuziek</span><button class="btn" data-act="mus" id="musb"></button></div>
 <div class="row"><span>Geluidseffecten</span><button class="btn" data-act="sfx" id="sfxb"></button></div>
 <p class="help">Leg paden vanaf de ingang en bouw attracties en kraampjes direct naast een pad. Een rood uitroepteken betekent dat bezoekers er niet bij kunnen. Attracties slijten en gaan soms kapot: monteurs repareren en onderhouden ze. Bloemen en fonteinen maken bezoekers blij. Te hoge prijzen schrikken bezoekers af; te heftige ritten maken ze misselijk.</p>
 <p class="help">Opslaan, laden, nieuwe parken en delen vind je onder de knop <b>Spellen</b> bovenin.</p>`;sheet.hidden=false;
  const pn=$('pname');pn.value=S.name;pn.addEventListener('input',()=>{S.name=pn.value.trim()||'Mijn pretpark';updHeader()});pn.addEventListener('change',save);live()}
const when=t=>new Date(t).toLocaleString('nl-NL',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function openSaves(){sel={sv:1};sheet.innerHTML=`<button class="x" data-act="close" aria-label="Sluiten">×</button><h3>Spellen</h3><p class="sub">Je parken worden automatisch opgeslagen in deze browser</p>
  <label class="lbl" for="pname2">Naam van dit park</label><input id="pname2" class="pname" maxlength="30">
  <div class="btns"><button class="btn red" data-act="sv-new">Nieuw park</button><button class="btn" data-act="sv-copy">Kopie opslaan</button><button class="btn" data-act="sv-now">Nu opslaan</button></div>
  <div id="ngbox"></div>
  <h4>Al je parken</h4><div id="svlist"></div>
  <h4>Als app op je telefoon</h4><div id="inst"></div>
  <h4>Park delen</h4><p class="help" style="margin:2px 0 6px">Maak een code van dit park en plak die op een ander apparaat. Een ingeladen code wordt een nieuw spel; er wordt niets overschreven.</p>
  <div class="btns" style="margin:0 0 6px"><button class="btn" data-act="mkcode">Code maken</button><button class="btn" data-act="cpcode">Kopiëren</button><button class="btn" data-act="ldcode">Code inladen</button></div>
  <textarea id="pcode" rows="3" placeholder="Plak hier een parkcode"></textarea><div class="live"></div>`;sheet.hidden=false;
  const pn=$('pname2');pn.value=S.name;pn.addEventListener('input',()=>{S.name=pn.value.trim()||'Mijn pretpark';updHeader()});pn.addEventListener('change',()=>{save();renderSaves()});save();renderSaves();renderInst()}
let instEv=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;renderInst()});
function renderInst(){const el=$('inst');if(!el)return;const gh=/github\.io$/.test(location.hostname),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  el.innerHTML=standalone?'<p class="help" style="margin:2px 0">Je speelt al in de app.</p>':!gh?'<p class="help" style="margin:2px 0">Installeren kan vanaf de GitHub-versie: open <b>thenosh.github.io/pretpark-tycoon</b> op je telefoon.</p>':instEv?'<div class="btns" style="margin:2px 0"><button class="btn red" data-act="inst">Installeer als app</button></div>':'<p class="help" style="margin:2px 0"><b>iPhone:</b> tik in Safari op Delen → <i>Zet op beginscherm</i>.<br><b>Android:</b> tik in Chrome op het menu (⋮) → <i>App installeren</i>.<br>Daarna werkt het spel ook zonder internet.</p>'}
function renderSaves(conf){const el=$('svlist');if(!el)return;const a=idx().sort((x,y)=>y.at-x.at);
  el.innerHTML=a.map(m=>{const cur=m.id===curId;return`<div class="srow${cur?' cur':''}"><div class="si"><b>${esc(m.name)}</b><small>${m.day} ${MS[m.month||0]} jaar ${m.year} · ${eur0.format(m.money)} · ${m.total} bezoekers<br>opgeslagen ${when(m.at)}</small></div><div class="sb">${cur?'<span class="tag">Speel je nu</span>':conf===m.id?`<button class="btn red" data-act="sv-delyes:${m.id}">Echt wissen</button><button class="btn" data-act="sv-delno">Nee</button>`:`<button class="btn red" data-act="sv-load:${m.id}">Laden</button><button class="btn" data-act="sv-del:${m.id}">Wissen</button>`}</div></div>`}).join('')||'<p class="help">Nog geen opgeslagen parken.</p>'}
function loadSave(id){save();curId=id;try{localStorage.setItem(CURK,id)}catch(e){}G=[];FX=[];fwT=0;if(!load()){fresh();save()}initPark();openSaves();toast('Geladen: '+S.name)}
let ngSc='weide',ngD='normaal',ngT=true;
function ngHtml(){return`<div class="ng"><h4>Kies een scenario</h4><div class="scg">${Object.entries(SC).map(([k,c])=>`<button class="scb${k===ngSc?' on':''}" data-act="ng-sc:${k}"><b>${c.name}</b><small>${c.desc}</small><small class="gl">Doel: ${c.goal}</small></button>`).join('')}</div>
  <h4>Moeilijkheid</h4><div class="seg2" role="group" aria-label="Moeilijkheid">${Object.entries(DF).map(([k,d])=>`<button data-act="ng-d:${k}" class="${k===ngD?'on':''}">${d.name}</button>`).join('')}</div><p class="legend" style="margin-top:4px">${ngD==='makkelijk'?'Meer startgeld, lagere kosten en bezoekers die meer betalen.':ngD==='moeilijk'?'Minder startgeld, hogere kosten en kritische bezoekers.':'De gewone instelling.'}</p>
  <label class="chk"><input type="checkbox" id="ngtut" ${ngT?'checked':''}> Uitleg voor beginners tonen</label>
  <div class="btns"><button class="btn red" data-act="ng-go">Start nieuw park</button><button class="btn" data-act="ng-x">Annuleren</button></div></div>`}
function newGame(){save();curId=newId();G=[];FX=[];fwT=0;fresh(ngSc,ngD,ngT);S.name=SC[ngSc].name+' '+(idx().length+1);save();initPark();openSaves();toast('Nieuw park gestart: '+S.name)}
function saveCopy(){save();const id=newId(),c=serial();c.name=(S.name+' (kopie)').slice(0,30);try{writeSave(id,JSON.stringify(c),meta(id,c,Date.now()-1));toast('Kopie opgeslagen. Je speelt verder in '+S.name)}catch(e){toast('Opslaan mislukt: het geheugen is vol')}renderSaves()}
function delSave(id){try{localStorage.removeItem(DK(id))}catch(e){}setIdx(idx().filter(x=>x.id!==id));renderSaves();toast('Spel gewist')}
function initPark(){rebuild();floodReach();ST=[];for(const k in CREW)for(let i=0;i<crewN(k);i++)spawnStaff(k);updCrew();showCat(cat);centerCam();snd.rain(S.wx.t==='regen');updHeader()}

async function exportCode(){const json=JSON.stringify(serial());try{if(window.CompressionStream){const st=new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw')),buf=new Uint8Array(await new Response(st).arrayBuffer());let bin='';for(let i=0;i<buf.length;i+=8192)bin+=String.fromCharCode(...buf.subarray(i,i+8192));return'PT1.'+btoa(bin)}}catch(e){}return'PT0.'+btoa(unescape(encodeURIComponent(json)))}
async function importCode(code){code=code.trim().replace(/\s/g,'');const tag=code.slice(0,4),bin=atob(code.slice(4));let json;
  if(tag==='PT1.'){const st=new Blob([Uint8Array.from(bin,c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'));json=await new Response(st).text()}else if(tag==='PT0.')json=decodeURIComponent(escape(bin));else throw new Error('code');return JSON.parse(json)}

function bars(rows){return rows.map(([l,v,c])=>`<div class="row"><span>${l}</span><div class="bar"><i style="width:${clamp(v,0,100)}%;background:${c}"></i></div></div>`).join('')}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function live(){if(!sel)return;const el=sheet.querySelector('.live');if(!el)return;
  if(sel.b){const b=sel.b,d=T[b.type],rs=RS(b);const pv=$('pv');if(pv)pv.textContent=fmt(b.price);const tv=$('trv');if(tv)tv.textContent=b.trains||1;
    let h='';if(!b.ok&&!FREE.has(d.kind))h+=`<div class="warn">Niet bereikbaar: leg een pad vanaf de ingang tot naast ${b.cells?'het station':'dit gebouw'}.</div>`;
    if(b.broken)h+=`<div class="warn">Kapot! ${S.mech?'Een monteur is onderweg.':'Neem een monteur aan via het tabblad Team.'}</div>`;
    if(d.kind==='ride')h+=`<div class="row"><span>Status</span><b>${b.broken?'Kapot':b.run?'Draait':'Wacht op bezoekers'}</b></div><div class="row"><span>Betrouwbaarheid</span><b>${Math.round(b.rel)}%</b></div><div class="row"><span>Wachtrij</span><b>${b.queue.length}</b></div><div class="row"><span>Ritten totaal</span><b>${b.count}</b></div><div class="row"><span>Spanning · heftigheid</span><b>${rs.exc} · ${rs.int}/10</b></div>${b.st?`<div class="row"><span>Topsnelheid · lengte</span><b>${b.st.maxV} km/u · ${b.cells.length} stukken</b></div><div class="row"><span>Inversies · misselijkheid</span><b>${b.st.inv} · ${b.st.nau}</b></div><div class="row"><span>Zijwaartse kracht</span><b>${b.st.lat>4.5?'hoog':b.st.lat>2.5?'middel':'laag'}</b></div>`:''}<div class="row"><span>Eerlijke prijs</span><b>tot ${fmt(Math.round((rs.exc/4.5*1.6+.5)*2)/2)}</b></div>`;
    if(d.kind==='shop')h+=`<div class="row"><span>Verkoopt</span><b>${d.item==='balloon'?'Ballonnen':'Petten, en paraplu’s bij regen'}</b></div>`;
    if(d.buy)h+=`<div class="row"><span>Inkoop per stuk</span><b>${fmt(d.buy)}</b></div>`;
    if(!FREE.has(d.kind)&&d.kind!=='atm'){const pr=b.inc-(b.spent||0);h+=`<div class="row"><span>Opbrengst totaal</span><b>${fmt(Math.round(b.inc))}</b></div><div class="row"><span>Winst totaal</span><b class="${pr<0?'ng':'pos'}">${eur0.format(pr)}</b></div>`}
    h+=`<div class="row"><span>Kosten per dag</span><b>${fmt(Math.round((b.st?b.st.run+((b.trains||1)-1)*2:d.run)*25*DD().c)/10)}</b></div>`;el.innerHTML=h}
  else if(sel.g){const g=sel.g;const st={walk:g.leaving?'Op weg naar huis':'Loopt rond',queue:'In de rij',ride:'Zit in een attractie',sit:'Zit op een bankje',stall:'Koopt iets'}[g.state];
    el.innerHTML=`<div class="row"><span>Bezig</span><b>${st}</b></div><div class="row"><span>Geld</span><b>${fmt(Math.max(0,Math.round(g.money*2)/2))}</b></div>`+bars([['Blijheid',g.hap,'#2f9a4c'],['Honger',g.hun,'#e9962f'],['Dorst',g.thi,'#3fb6ea'],['Toilet',g.wc,'#8b6cd9'],['Energie',g.en,'#ffc531']])+'<ul class="thl"></ul>';
    const ul=el.querySelector('ul');for(const t of g.th){const li=document.createElement('li');li.textContent='“'+t+'”';ul.append(li)}}
  else if(sel.fin){const c=S.fin.cur,ti=INC.reduce((a,[k])=>a+(c[k]||0),0),tc=COST.reduce((a,[k])=>a+(c[k]||0),0);
    const ms=[...S.fin.hist,{m:MS[S.month]+' (nu)',inc:ti,cost:tc}],mx=Math.max(1,...ms.flatMap(x=>[x.inc,x.cost]));
    const top=S.blds.filter(b=>!FREE.has(T[b.type].kind)&&T[b.type].kind!=='atm').map(b=>[b.name,b.inc-(b.spent||0)]).sort((a,b)=>b[1]-a[1]);
    el.innerHTML=`<h4>Deze maand</h4>`+INC.map(([k,l])=>`<div class="row"><span>${l}</span><b class="pos">+ ${eur0.format(c[k]||0)}</b></div>`).join('')+COST.filter(([k])=>c[k]).map(([k,l])=>`<div class="row"><span>${l}</span><b class="ng">− ${eur0.format(c[k]||0)}</b></div>`).join('')+
      `<div class="row"><span><b>Resultaat</b></span><b class="${ti-tc<0?'ng':'pos'}">${eur0.format(ti-tc)}</b></div><div class="row"><span>Lening</span><b>${eur0.format(S.loan)}</b></div>`+
      `<h4>Per maand</h4><p class="legend">Groen = inkomsten, rood = uitgaven</p>`+ms.map(x=>`<div class="mrow"><span>${x.m}</span><div class="mb"><i class="in" style="width:${x.inc/mx*100}%"></i><i class="out" style="width:${x.cost/mx*100}%"></i></div></div>`).join('')+
      `<h4>Winst per attractie en kraam</h4>`+(top.length?top.slice(0,12).map(([n,v])=>`<div class="row"><span>${esc(n)}</span><b class="${v<0?'ng':'pos'}">${eur0.format(v)}</b></div>`).join(''):'<p class="help">Nog niets gebouwd.</p>')}
  else if(sel.th){const m=new Map();for(const g of G)if(g.th[0])m.set(g.th[0],(m.get(g.th[0])||0)+1);
    const rows=[...m].sort((a,b)=>b[1]-a[1]).slice(0,15),avg=G.length?Math.round(G.reduce((a,g)=>a+g.hap,0)/G.length):0;
    el.innerHTML=`<div class="row"><span>Bezoekers in park</span><b>${G.length}</b></div><div class="row"><span>Waarvan kinderen</span><b>${G.filter(g=>g.kid).length}</b></div><div class="row"><span>Gemiddelde blijheid</span><div class="bar"><i style="width:${avg}%;background:#2f9a4c"></i></div></div>`+
      (rows.length?'<div class="tlist">'+rows.map(([t,n])=>`<div class="trow"><b>${n}</b><span>“${esc(t)}”</span></div>`).join('')+'</div>':'<p class="help">Nog geen gedachten. Er moeten eerst bezoekers in je park zijn.</p>')}
  else if(sel.park){$('fv').textContent=fmt(S.fee)+(S.camp.free?' (gratis)':'');$('lv').textContent=eur0.format(S.loan);$('fwb').textContent=S.fwPend||fwT>0?(fwT>0?'Bezig!':'Wacht op donker'):'Start · € 800';
    $('chl').innerHTML=`<p class="legend">${(S.ch||[]).length} van ${CHL.length} gehaald</p>`+CHL.map(([id,n,dsc,rw])=>{const d=(S.ch||[]).includes(id);return`<div class="row"><span>${d?'<b>✓ '+n+'</b>':n}<br><small>${dsc}</small></span><b class="${d?'pos':''}">${eur0.format(rw)}</b></div>`}).join('');
    $('awl').innerHTML=S.awards.length?S.awards.slice().reverse().map(a=>`<div class="row"><span>Seizoen ${a.y}</span><b>${a.list.length?esc(a.list.join(', ')):'geen'}</b></div>`).join(''):'<p class="help" style="margin:2px 0">Aan het eind van elk seizoen (oktober) worden prijzen uitgereikt, met € 2.500 per prijs.</p>';$('rv').textContent=S.res.lvl?eur0.format(RESB[S.res.lvl]):'Uit';$('musb').textContent=snd.pref.m?'Aan':'Uit';$('sfxb').textContent=snd.pref.s?'Aan':'Uit';
    {const rk=resCur(),rl=$('resl');if(rl)rl.innerHTML=rk?`<div class="row"><span>Nu bezig<br><small>daarna: ${RES.filter(k=>!S.res.done.includes(k)).slice(1,4).map(k=>T[k].name).join(', ')||'niets meer'}</small></span><b>${T[rk].name}</b></div><div class="bar" style="width:100%"><i style="width:${Math.min(100,S.res.pts/resNeed(rk)*100)}%;background:#17a2a2"></i></div>${S.res.lvl?'':'<p class="help">Onderzoek staat stil: zet het budget aan.</p>'}`:'<div class="row"><span>Alles is onderzocht</span></div>'}
    for(const k in CAMP){const bt=$('cb-'+k);if(bt){bt.textContent=S.camp[k]?'Nog '+S.camp[k]+' dagen':'Start · '+eur0.format(CAMP[k].cost);bt.classList.toggle('red',!!S.camp[k])}}
    el.innerHTML=`<div class="goal"><b>${SCN().name} · ${DD().name}</b><small style="display:block;opacity:.8">Doel: ${SCN().goal}</small>${goalParts().map(([l,c,m])=>`<div class="row" style="border:0;padding:4px 0 0"><span>${l} ${l==='Eigen vermogen'?eur0.format(c)+' / '+eur0.format(m):c+' / '+m}</span></div><div class="bar" style="width:100%"><i style="width:${clamp(c/m*100,0,100)}%;background:var(--red)"></i></div>`).join('')}${S.goal===1?'<p style="margin:6px 0 0"><b>Gehaald!</b></p>':S.goal===-1?'<p style="margin:6px 0 0">Niet op tijd gehaald</p>':''}</div>
    <div class="row"><span>Gisteren ontvangen</span><b>${eur0.format(S.yInc)}</b></div><div class="row"><span>Gisteren uitgegeven</span><b>${eur0.format(S.yCost)}</b></div><div class="row"><span>Bezoekers sinds opening</span><b>${S.total}</b></div>`}}
sheet.addEventListener('click',e=>{const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;
  const b=sel&&sel.b;
  if(a==='close')closeSheet();
  else if(a==='p-'&&b){b.price=Math.max(0,b.price-.5);live()}
  else if(a==='p+'&&b){b.price=Math.min(20,b.price+.5);live()}
  else if(a==='tr+'&&b&&b.cells){const mx=Math.min(3,Math.floor(b.cells.length/6));if((b.trains||1)>=mx)return toast(mx<=1?'Deze baan is te kort voor meer treinen':'Maximaal '+mx+' treinen op deze baan');b.trains=(b.trains||1)+1;b.st.cap=12*b.trains;live()}
  else if(a==='tr-'&&b&&b.cells){if((b.trains||1)>1){b.trains--;b.st.cap=12*b.trains;live()}}
  else if(a.startsWith('col:')&&b){b.col=+a.slice(4)}
  else if(a==='demo'&&b){demolish(b);closeSheet()}
  else if(a==='f-'){S.fee=Math.max(0,S.fee-1);live()}
  else if(a==='f+'){S.fee=Math.min(60,S.fee+1);live()}
  else if(a==='s+')hire('clean');
  else if(a==='s-')fire('clean');
  else if(a==='m+')hire('mech');
  else if(a==='m-')fire('mech');
  else if(a==='l+'){if(S.loan>=30000)return toast('Je mag niet meer lenen');S.loan+=5000;S.money+=5000;toast('€ 5.000 geleend');live()}
  else if(a==='l-'){if(!S.loan)return;if(S.money<5000)return toast('Niet genoeg geld om af te lossen');S.loan-=5000;S.money-=5000;toast('€ 5.000 afgelost');live()}
  else if(a.startsWith('c-')){const k=a.slice(2),c=CAMP[k];if(S.camp[k])return toast('Deze campagne loopt al');if(S.money<c.cost)return toast('Niet genoeg geld');spend('reclame',c.cost);S.camp[k]=c.days;toast(c.name+' gestart');live()}
  else if(a==='fw'){if(S.fwPend||fwT>0)return;if(S.money<800)return toast('Niet genoeg geld');spend('vuurwerk',800);if(darkness()>.6)startShow();else{S.fwPend=true;toast('Het vuurwerk begint zodra het donker is')}live()}
  else if(a==='sv-new'){$('ngbox').innerHTML=ngHtml();$('ngbox').scrollIntoView({block:'nearest'})}
  else if(a.startsWith('ng-sc:')){ngSc=a.slice(6);ngT=$('ngtut').checked;$('ngbox').innerHTML=ngHtml()}
  else if(a.startsWith('ng-d:')){ngD=a.slice(5);ngT=$('ngtut').checked;$('ngbox').innerHTML=ngHtml()}
  else if(a==='ng-x'){$('ngbox').innerHTML=''}
  else if(a==='ng-go'){ngT=$('ngtut').checked;newGame()}
  else if(a==='sv-copy')saveCopy();
  else if(a==='inst'&&instEv){instEv.prompt();instEv.userChoice.finally(()=>{instEv=null;renderInst()})}
  else if(a==='sv-now'){save();renderSaves();toast('Opgeslagen')}
  else if(a.startsWith('sv-load:'))loadSave(a.slice(8));
  else if(a.startsWith('sv-delyes:'))delSave(a.slice(10));
  else if(a.startsWith('sv-del:'))renderSaves(a.slice(7));
  else if(a==='sv-delno')renderSaves();
  else if(a==='mkcode'){exportCode().then(c=>{$('pcode').value=c;toast('Code gemaakt · '+Math.round(c.length/1000)+' kB')})}
  else if(a==='cpcode'){const v=$('pcode').value;if(!v)return toast('Maak eerst een code');navigator.clipboard.writeText(v).then(()=>toast('Code gekopieerd'),()=>{$('pcode').select();toast('Selecteer de code en kopieer hem zelf')})}
  else if(a==='ldcode'){importCode($('pcode').value).then(o=>{if(!o||!o.tiles||o.tiles.length!==N*N)throw 0;save();if(idx().some(m=>m.name===(o.name||'Mijn pretpark')))o.name=((o.name||'Mijn pretpark')+' (ingeladen)').slice(0,30);const id=newId();writeSave(id,JSON.stringify(o),meta(id,o,Date.now()));loadSave(id);toast('Park ingeladen als nieuw spel: '+(o.name||'Mijn pretpark'))}).catch(()=>toast('Deze code klopt niet'))}
  else if(a==='r-'){S.res.lvl=Math.max(0,S.res.lvl-1);live()}
  else if(a==='r+'){S.res.lvl=Math.min(3,S.res.lvl+1);live()}
  else if(a==='mus'){snd.init();snd.set('m',snd.pref.m?0:1);live()}
  else if(a==='sfx'){snd.init();snd.set('s',snd.pref.s?0:1);live()}
});
$('parkBtn').onclick=()=>sel&&sel.park?closeSheet():openPark();
$('svBtn').onclick=()=>sel&&sel.sv?closeSheet():openSaves();
$('finBtn').onclick=()=>sel&&sel.fin?closeSheet():openFin();
$('thBtn').onclick=()=>sel&&sel.th?closeSheet():openThoughts();

/* ---------- actions ---------- */
function demolish(b){const d=T[b.type];for(const g of b.queue.concat(b.riders||[]))release(g);
  if(b.cells)for(const k of b.cells)S.tiles[k].b=-1;else for(let y=b.y;y<b.y+d.h;y++)for(let x=b.x;x<b.x+d.w;x++)tile(x,y).b=-1;
  S.blds=S.blds.filter(o=>o!==b);spend('bouw',-Math.round((b.bcost||d.cost)/2));rebuild();floodReach();toast(b.name+' gesloopt')}
function place(type,tx,ty){const d=T[type],[ox,oy]=origin(type,tx,ty);
  if(!isFlat(type,ox,oy))return toast('De grond moet hier vlak zijn');
  if(!canPlace(type,ox,oy))return toast('Hier past het niet');
  if(S.money<d.cost)return toast('Niet genoeg geld');
  const n=S.blds.filter(b=>b.type===type).length+1;
  const b={id:S.nid++,type,x:ox,y:oy,price:d.price,name:d.name+(FREE.has(d.kind)?'':' '+n),queue:[],riders:[],run:false,timer:0,anim:R(10),count:0,inc:0,rel:100,broken:false,claim:0};
  for(let y=oy;y<oy+d.h;y++)for(let x=ox;x<ox+d.w;x++){const t=tile(x,y);t.b=b.id;t.t=0}
  S.blds.push(b);spend('bouw',d.cost);snd.cash();rebuild();floodReach();toast(b.name+' gebouwd'+(b.ok||FREE.has(d.kind)?'':' · leg nog een pad ernaast'))}
function paint(tx,ty,tapped){if(!inb(tx,ty))return;const t=tile(tx,ty);
  if(tool==='path'){if(t.p||t.b>=0)return;if(S.money<10)return toast('Niet genoeg geld');t.p=1;t.t=0;spend('bouw',10);floodReach()}
  else if(tool==='raise'||tool==='lower'){if(t.b>=0)return tapped&&toast('Haal eerst het gebouw weg');if(t.w)return tapped&&toast('Water kun je niet ophogen');if(tx===ENT.x&&ty>=N-2)return;const nh=(t.h||0)+(tool==='raise'?1:-1);if(nh<0||nh>MAXH)return tapped&&toast(nh<0?'Lager kan niet':'Hoger kan niet');if(S.money<25)return toast('Niet genoeg geld');t.h=nh;spend('bouw',25);floodReach()}
  else if(tool==='water'){if(t.p||t.b>=0||t.w||(tx===ENT.x&&ty>=N-2))return;if(S.money<40)return toast('Niet genoeg geld');t.w=1;t.wd=1;t.t=0;spend('bouw',40)}
  else if(tool==='tree'){if(t.p||t.b>=0||t.t||t.w)return;if(S.money<15)return toast('Niet genoeg geld');t.t=1;spend('bouw',15)}
  else if(tool==='bulldoze'){if(t.b>=0){if(tapped)demolish(byId.get(t.b));return}
    if(t.t){t.t=0;return}if(t.p&&!(tx===ENT.x&&ty===ENT.y)){t.p=0;t.l=0;t.lb=0;floodReach();return}if(t.w){t.w=0;t.wd=0}}}
function bFree(x,y){if(!inb(x,y))return false;const t=tile(x,y);return (!t.p||t.w)&&!(t.p&&t.w)&&t.b<0&&!(x===ENT.x&&y>=N-2)&&!BUILD.cells.includes(y*N+x)}
function turnOK(x,y){const c=BUILD.cells,n=c.length;if(n<2)return true;const d1=cdir(c[n-2],c[n-1]),d2=[x-c[n-1]%N,y-((c[n-1]/N)|0)];if(d1[0]*d2[0]+d1[1]*d2[1]<0)return false;if(y*N+x===c[0]){const d3=cdir(c[0],c[1]);return d2[0]*d3[0]+d2[1]*d3[1]>=0}return true}
function canClose(){const c=BUILD.cells;return c.length>=6&&BUILD.hs[c.length-1]<=1}
function buildCost(n){return n?400+100*(n-1):0}
function updBuilder(){const c=BUILD.cells,n=c.length;document.querySelectorAll('.seg2 button[data-m]').forEach(x=>x.classList.toggle('on',+x.dataset.m===BUILD.mode));document.querySelectorAll('.seg2 button[data-p]').forEach(x=>x.classList.toggle('on',x.dataset.p===BUILD.piece));
  let st=n+' stukken · '+eur0.format(buildCost(n));let wn='';if(n>=4){const r=coasterStats(c,BUILD.hs,BUILD.pt);st+=' · spanning ±'+r.exc+' · heftigheid ±'+r.int;if(r.fail>=0&&r.fail<n-1)wn=r.why;else if(r.sharp)wn='Tip: een haakse bocht op hoge snelheid is heftig. Leg snelle bochten schuin aan (eerst een schuin stuk).'}
  $('bStats').textContent=st;{let w=$('bWarn');if(!w){w=document.createElement('div');w.id='bWarn';w.className='warn';$('bHint').after(w)}w.textContent=wn;w.hidden=!wn}
  $('bHint').textContent=!n?'Tik op een vrije tegel naast een pad: daar komt het station.':n<6?'Tik op een witte tegel naast het laatste stuk, recht of schuin. Kies eerst Omhoog, Vlak of Omlaag.':BUILD.hs[n-1]>1?'Ga weer omlaag: het station ligt op de grond. Hoogte nu: '+BUILD.hs[n-1]+'.':'Kom terug bij het station en tik erop (groen) om de baan te sluiten, of bouw verder.'}
function buildTap(x,y){const c=BUILD.cells,n=c.length,k=y*N+x;if(!inb(x,y))return;
  if(!n){if(!bFree(x,y))return toast('Hier kan het station niet');if(!D4.some(([dx,dy])=>inb(x+dx,y+dy)&&tile(x+dx,y+dy).p))return toast('Het station moet naast een pad liggen');c.push(k);BUILD.hs.push(0);BUILD.pt.push('');snd.fix();return updBuilder()}
  const l=c[n-1],lx=l%N,ly=(l/N)|0;if(Math.max(Math.abs(lx-x),Math.abs(ly-y))!==1)return toast('Tik op een tegel direct naast het laatste stuk (schuin mag ook)');
  if(!turnOK(x,y))return toast('Die bocht is te scherp: de trein kan niet omkeren');
  if(k===c[0]){if(n<6)return toast('De baan moet minstens 6 stukken lang zijn');if(BUILD.hs[n-1]>1)return toast('Kom eerst lager uit: het station ligt op de grond');return finishCoaster()}
  if(!bFree(x,y))return toast('Deze tegel is bezet');
  const flat=n===1||BUILD.piece==='loop'||BUILD.piece==='kurk',nh=BUILD.hs[n-1]+(flat?0:BUILD.mode);if(nh<0)return toast('Lager dan de grond kan niet');if(nh>10)return toast('Hoger kan niet');
  c.push(k);BUILD.hs.push(nh);BUILD.pt.push(n===1?'':BUILD.piece);if(BUILD.piece==='loop'||BUILD.piece==='kurk')BUILD.piece='';updBuilder()}
function finishCoaster(){const c=BUILD.cells,cost=buildCost(c.length),ts=coasterStats(c,BUILD.hs,BUILD.pt);if(ts.fail>=0)return toast(ts.why);if(S.money<cost)return toast('Niet genoeg geld: deze baan kost '+eur0.format(cost));
  const n=S.blds.filter(b=>b.type==='custom').length+1,x=c[0]%N,y=(c[0]/N)|0;
  const b={id:S.nid++,type:'custom',x,y,cells:c.slice(),hs:BUILD.hs.slice(),pt:BUILD.pt.slice(),price:5,name:'Eigen achtbaan '+n,queue:[],riders:[],run:false,timer:0,anim:0,count:0,inc:0,rel:100,broken:false,claim:0,spent:0,bcost:cost};
  b.st=coasterStats(b.cells,b.hs,b.pt);b.price=Math.max(2,Math.round(b.st.exc/4.5*1.2*2)/2);
  for(const k of c){S.tiles[k].b=b.id;S.tiles[k].t=0}
  S.blds.push(b);spend('bouw',cost);snd.cash();snd.tada();rebuild();floodReach();BUILD={cells:[],hs:[],mode:0,pt:[],piece:''};selTool('look');openB(b);toast('Klaar! Spanning '+b.st.exc+', heftigheid '+b.st.int)}
$('builder').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.m!=null){BUILD.mode=+t.dataset.m;updBuilder()}
  else if(t.dataset.p!=null){BUILD.piece=t.dataset.p;if(t.dataset.p==='loop'||t.dataset.p==='kurk')toast('Een '+(t.dataset.p==='loop'?'looping':'kurkentrekker')+' ligt altijd vlak en vraagt snelheid');updBuilder()}
  else if(t.dataset.b==='undo'){BUILD.cells.pop();BUILD.hs.pop();BUILD.pt.pop();updBuilder()}else if(t.dataset.b==='stop'){selTool('look')}});
function tap(sx,sy){const[tx,ty]=toTile(sx,sy);
  if(tool==='build')return buildTap(tx,ty);
  if(tool==='look'){let best=null,bd=16;for(const g of G){if(g.state==='queue'||g.state==='ride')continue;const[wx,wy]=P(g.x+(g.nx-g.x)*g.t+.5+g.ox,g.y+(g.ny-g.y)*g.t+.5+g.oy);const gh=th(g.x,g.y)*HZ,dd=Math.hypot(cam.x+wx*cam.z-sx,cam.y+(wy-10-gh)*cam.z-sy);if(dd<bd){bd=dd;best=g}}
    if(best)return openG(best);
    for(const[dx,dy]of[[0,0],[1,1],[2,2]]){const x=tx+dx,y=ty+dy;if(inb(x,y)&&tile(x,y).b>=0)return openB(byId.get(tile(x,y).b))}
    return closeSheet()}
  if(PAINT.has(tool))return paint(tx,ty,true);
  place(tool,tx,ty)}

/* ---------- input ---------- */
const pts=new Map();let gest=null,drag=null;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.offsetX,y:e.offsetY});
  if(pts.size===2){drag=null;const[a,b]=[...pts.values()];gest={d:Math.hypot(a.x-b.x,a.y-b.y)||1,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,z:cam.z,cx:cam.x,cy:cam.y};return}
  if(pts.size>2)return;
  drag={sx:e.offsetX,sy:e.offsetY,cx:cam.x,cy:cam.y,moved:false,pan:!PAINT.has(tool)||e.button===1||e.button===2,last:null}});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);
  if(e.pointerType==='mouse')hover=toTile(e.offsetX,e.offsetY);
  if(!p)return;p.x=e.offsetX;p.y=e.offsetY;
  if(gest&&pts.size>=2){const[a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y),z=clamp(gest.z*d/gest.d,.4,2.6),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,wx=(gest.mx-gest.cx)/gest.z,wy=(gest.my-gest.cy)/gest.z;cam.z=z;cam.x=mx-wx*z;cam.y=my-wy*z;return}
  if(!drag)return;const dx=e.offsetX-drag.sx,dy=e.offsetY-drag.sy;
  if(!drag.moved&&Math.hypot(dx,dy)>7)drag.moved=true;if(!drag.moved)return;
  if(drag.pan){cam.x=drag.cx+dx;cam.y=drag.cy+dy}
  else{const t=toTile(e.offsetX,e.offsetY);if(!drag.last){const s=toTile(drag.sx,drag.sy);paint(s[0],s[1],false);drag.last=s}
    if(t[0]!==drag.last[0]||t[1]!==drag.last[1]){drag.last=t;paint(t[0],t[1],false)}}});
function up(e){const had=pts.delete(e.pointerId);if(!had)return;
  if(gest){if(pts.size<2)gest=null;drag=null;return}
  if(drag&&!drag.moved&&e.type==='pointerup')tap(e.offsetX,e.offsetY);drag=null}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hover=null});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();const z=clamp(cam.z*Math.exp(-e.deltaY*.0015),.4,2.6),wx=(e.offsetX-cam.x)/cam.z,wy=(e.offsetY-cam.y)/cam.z;cam.z=z;cam.x=e.offsetX-wx*z;cam.y=e.offsetY-wy*z},{passive:false});

function resize(){const r=cv.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
function centerCam(){cam.z=W<600?.85:1.15;const[wx,wy]=P(ENT.x+.5,N-6);cam.x=W/2-wx*cam.z;cam.y=H/2-wy*cam.z}
const ro=new ResizeObserver(resize);ro.observe(cv);

/* ---------- uitleg ---------- */
const TUT=[['Welkom in je pretpark! Leg eerst een pad: kies onderin Basis → Pad en sleep vanaf het bestaande pad over het gras.',()=>S.tiles.filter(t=>t.p).length>=S.tutP+3],
  ['Mooi! Bouw nu een draaimolen direct naast een pad: tabblad Rustig → Draaimolen, en tik op het gras naast het pad.',()=>S.blds.some(b=>T[b.type].kind==='ride'&&b.ok)],
  ['Bezoekers krijgen honger en moeten naar de wc. Zet een patatkraam (tabblad Kramen) en een toilet (Basis) naast een pad.',()=>S.blds.some(b=>T[b.type].kind==='food'&&b.ok)&&S.blds.some(b=>b.type==='toilet'&&b.ok)],
  ['Afval maakt bezoekers ontevreden. Neem een schoonmaker aan in het tabblad Team.',()=>S.staff>0],
  ['Tik bovenin op Park: daar staan je doel, de uitdagingen, de entreeprijs en het onderzoek.',()=>S.tutPark],
  ['Klaar! Met ▶▶ gaat de tijd sneller. Het kaartje rechtsboven brengt je snel naar een plek. Veel plezier!',null]];
function updTut(){const el=$('tut'),on=S.tut!=null&&S.tut>=0&&S.tut<TUT.length;el.hidden=!on;$('stage').classList.toggle('tuton',on);if(!on)return;
  const st=TUT[S.tut];if(st[1]&&st[1]()){S.tut++;snd.fix();return updTut()}
  $('tutt').textContent=st[0];$('tuts').textContent='Stap '+(S.tut+1)+' van '+TUT.length;$('tutx').textContent=st[1]?'Overslaan':'Begrepen'}
$('tutx').onclick=()=>{S.tut=-1;updTut();save()};
/* ---------- kaartje ---------- */
const mini=$('mini'),mc=mini.getContext('2d'),MW=112,MH=60,MS2=MW/(N*64);
function drawMini(){const r=2;if(mini.width!==MW*r){mini.width=MW*r;mini.height=MH*r}mc.setTransform(r,0,0,r,0,0);mc.clearRect(0,0,MW,MH);mc.save();mc.translate(MW/2,(MH-N*32*MS2)/2);mc.scale(MS2,MS2);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=tile(x,y);let col;if(t.b>=0){const b=byId.get(t.b),k=b&&T[b.type].kind;col=b&&b.cells?'#17b3b3':k==='ride'?'#e23b2e':FREE.has(k)?'#8a8f96':'#ffc531'}else col=t.w&&!t.p?'#3d9be0':t.p?'#f1e2bd':t.t?(S.sc==='woestijn'?'#4f8f3a':'#2c6b2e'):t.g?'#e0cb90':'#5fb045';
    const hh=t.h||0;if(hh&&t.b<0&&!t.p)col=hh>3?'#8fbf6a':hh>1?'#76b75a':col;mc.fillStyle=col;mc.beginPath();const a=P(x,y),b2=P(x+1,y),c=P(x+1,y+1),d=P(x,y+1);mc.moveTo(a[0],a[1]);mc.lineTo(b2[0],b2[1]);mc.lineTo(c[0],c[1]);mc.lineTo(d[0],d[1]);mc.closePath();mc.fill()}
  mc.strokeStyle='#fff';mc.lineWidth=1.5/MS2;mc.strokeRect(-cam.x/cam.z,-cam.y/cam.z,W/cam.z,H/cam.z);mc.restore()}
mini.addEventListener('pointerdown',e=>{e.stopPropagation();const r=mini.getBoundingClientRect(),mx=(e.clientX-r.left)*MW/r.width,my=(e.clientY-r.top)*MH/r.height,X=(mx-MW/2)/MS2,Y=(my-(MH-N*32*MS2)/2)/MS2;cam.x=W/2-X*cam.z;cam.y=H/2-Y*cam.z;drawMini()});
