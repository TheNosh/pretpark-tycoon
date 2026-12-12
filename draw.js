/* Pretpark Tycoon · Tekenen: landschap, gebouwen, achtbanen, nacht, weer en vuurwerk */
/* ---------- drawing ---------- */
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
let cam={x:0,y:0,z:1},dpr=1,W=0,H=0;
const P=(X,Y,Z=0)=>[(X-Y)*32,(X+Y)*16-Z];
function toTile(sx,sy){let best=null,bd=-1;for(let hl=0;hl<=MAXH;hl++){const[x,y]=toTileRaw(sx,sy+hl*HZ*cam.z);if(inb(x,y)&&th(x,y)===hl&&x+y>bd){bd=x+y;best=[x,y]}}return best||toTileRaw(sx,sy)}
function toTileRaw(sx,sy){const wx=(sx-cam.x)/cam.z,wy=(sy-cam.y)/cam.z,a=wx/32,b=wy/16;return[Math.floor((a+b)/2),Math.floor((b-a)/2)]}
function poly(c,pts,fill,stroke){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}}
function ell(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill()}
function line(c,a,b,x,y){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()}
function box(c,x,y,w,h,z0,z1,top,l,r){
  poly(c,[P(x+w,y,z0),P(x+w,y+h,z0),P(x+w,y+h,z1),P(x+w,y,z1)],r);
  poly(c,[P(x,y+h,z0),P(x+w,y+h,z0),P(x+w,y+h,z1),P(x,y+h,z1)],l);
  poly(c,[P(x,y,z1),P(x+w,y,z1),P(x+w,y+h,z1),P(x,y+h,z1)],top);
}
function lift(h,f){if(!h)return f();ctx.save();ctx.translate(0,-h*HZ);f();ctx.restore()}
function dia(c,x,y,w,h,z=0){c.beginPath();const a=P(x,y,z),b=P(x+w,y,z),d=P(x+w,y+h,z),e=P(x,y+h,z);c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.lineTo(...e);c.closePath()}

function dTree(c,x,y){if(c!==ctx)return dTreeRaw(c,x,y);const h=hash(x,y),kind=S.sc==='woestijn'?'c':S.sc==='strand'&&tile(x,y).g?'p':'t',k=kind+(h%3)+','+((h>>3)%5)+','+(kind==='t'?(S.month>=7?'a':S.month===6&&h%3===0?'b':'n'):h%4);
  let sp=TSPR.get(k);if(!sp){sp=document.createElement('canvas');sp.width=108;sp.height=168;const g=sp.getContext('2d'),[ox,oy]=P(x+.5,y+.5);g.setTransform(3,0,0,3,54-ox*3,144-oy*3);dTreeRaw(g,x,y);TSPR.set(k,sp)}
  const[cx,cy]=P(x+.5,y+.5);c.drawImage(sp,cx-18,cy-48,36,56)}
function dTreeRaw(c,x,y){if(S&&S.sc==='woestijn')return dCactus(c,x,y);if(S&&S.sc==='strand'&&tile(x,y).g)return dPalm(c,x,y);const h=hash(x,y),[cx,cy]=P(x+.5,y+.5),s=.85+((h>>3)%5)*.07,au=S&&S.month>=7,au2=S&&S.month===6&&h%3===0;
  const pal=au?[['#c9822b','#d49a33','#b5652a'][h%3],'#9c4f1f','#e0b04a']:au2?['#b9a336','#7d6a22','#d2bd4f']:[['#2f7d32','#3b8f3c','#2a6e2e'][h%3],'#256628','#57a84f'];
  ell(c,cx,cy,13,6,'rgba(0,0,0,.18)');c.fillStyle='#7a4e2c';c.fillRect(cx-2,cy-16,4,16);
  ell(c,cx-7*s,cy-20*s,9*s,9*s,pal[0]);ell(c,cx+7*s,cy-21*s,9*s,9*s,pal[1]);ell(c,cx,cy-27*s,12*s,12*s,pal[0]);ell(c,cx-3*s,cy-32*s,7*s,7*s,pal[2])}
function dCactus(c,x,y){const[cx,cy]=P(x+.5,y+.5),h=hash(x,y),s=.8+(h%4)*.1;ell(c,cx,cy,8,4,'rgba(0,0,0,.15)');c.fillStyle='#4f8f3a';c.beginPath();c.roundRect(cx-3.5,cy-26*s,7,26*s,3.5);c.fill();
  c.beginPath();c.roundRect(cx-11,cy-18*s,5,10,2.5);c.fill();c.fillRect(cx-8,cy-11*s,5,3);c.beginPath();c.roundRect(cx+6,cy-22*s,5,11,2.5);c.fill();c.fillRect(cx+3,cy-14*s,5,3)}
function dPalm(c,x,y){const[cx,cy]=P(x+.5,y+.5),h=hash(x,y);ell(c,cx,cy,9,4,'rgba(0,0,0,.15)');c.strokeStyle='#8a6a3a';c.lineWidth=3;c.beginPath();c.moveTo(cx,cy);c.quadraticCurveTo(cx+6,cy-16,cx+3,cy-32);c.stroke();
  c.fillStyle='#3b9a3c';for(let i=0;i<6;i++){const a=i/6*Math.PI*2+h;c.beginPath();c.ellipse(cx+3+Math.cos(a)*8,cy-32+Math.sin(a)*3,9,2.6,a,0,7);c.fill()}}
function dLamp(c,x,y){const[a,b]=P(x+.1,y+.1),br=tile(x,y).lb;c.strokeStyle='#3b3f46';c.lineWidth=1.6;if(br){line(c,a,b,a+8,b-16);ell(c,a+9,b-17,2.4,2.4,'#555')}else{line(c,a,b,a,b-20);ell(c,a,b-21,2.6,2.6,'#fff3c4')}}
function dAtm(c,b){const{x,y}=b;box(c,x+.28,y+.3,.44,.4,0,26,'#4f5966','#76828f','#66717d');poly(c,[P(x+.36,y+.7,13),P(x+.64,y+.7,13),P(x+.64,y+.7,21),P(x+.36,y+.7,21)],'#7fd0f5');
  poly(c,[P(x+.4,y+.7,6),P(x+.6,y+.7,6),P(x+.6,y+.7,9),P(x+.4,y+.7,9)],'#22262c');const[sx,sy]=P(x+.5,y+.5,34);bubble(c,sx,sy,'PIN','#2f9a4c','#fff')}
/* ---------- eigen achtbaan ---------- */
const LV=13,CC=[['#0d4f55','#17b3b3'],['#5a1610','#e23b2e'],['#2b2a6b','#7c5cff'],['#6b5200','#ffc531'],['#1f4a1f','#38d26b'],['#3a3a3a','#e8e8e8']];
const cdir=(a,b)=>[b%N-a%N,((b/N)|0)-((a/N)|0)];
function coasterStats(cells,hs,pt){const n=cells.length,G=4,FR=.22,spd=[];let v=2,maxV=2,drops=0,run=0,maxRun=0,turns=0,crests=0,inv=0,nau=0,fail=-1,why='',lat=0,len=0;const ct=[0];
  for(let i=0;i<n;i++){const j=(i+1)%n,dh=hs[j]-hs[i],pa=cells[(i-1+n)%n],a=cells[i],b2=cells[j],tp=pt?pt[j]||'':(dh>0?'lift':''),sn=j+1;
    const d1=cdir(pa,a),d2=cdir(a,b2),open1=Math.hypot(d1[0],d1[1])>1.5,open2=Math.hypot(d2[0],d2[1])>1.5,L=open2?1:Math.hypot(d2[0],d2[1]),ang=open1||open2?0:Math.acos(clamp((d1[0]*d2[0]+d1[1]*d2[1])/(Math.hypot(d1[0],d1[1])*L),-1,1))/Math.PI*180;len+=L;
    if(ang>10){turns+=ang>60?1:.6;lat=Math.max(lat,v*ang/90)}
    const prevUp=hs[i]-hs[(i-1+n)%n]>0;let nv;
    if(tp==='lift'&&dh>=0){nv=Math.max(v*.92,1.7);run=0}
    else if(dh>0){const v2=v*v-2*G*dh-FR*2*L;if(v2<.3&&fail<0){fail=j;why='Bij stuk '+sn+' komt de trein de helling niet op: zet daar een lift'}nv=Math.sqrt(Math.max(.64,v2));run=0}
    else{nv=Math.sqrt(Math.max(.64,v*v+2*G*(-dh)-FR*2*L));if(dh<0){drops-=dh;run-=dh;maxRun=Math.max(maxRun,run);if(prevUp)crests++}else run=0}
    if(tp==='loop'){if(v<4.2&&fail<0){fail=j;why='Bij stuk '+sn+' is de trein te langzaam voor de looping: zet er eerst een afdaling of boost voor'}inv++;nau+=2.5}
    if(tp==='kurk'){if(v<3.2&&fail<0){fail=j;why='Bij stuk '+sn+' is de trein te langzaam voor de kurkentrekker'}inv+=.7;nau+=1.8}
    if(tp==='rem')nv=Math.min(nv,2.3);if(tp==='boost')nv=Math.max(nv,5.5);
    if(j===0||i===0)nv=Math.min(nv,2.2);ct.push(ct[i]+2*L/(v+nv));v=nv;maxV=Math.max(maxV,v);spd.push(Math.round(nv*11))}
  const latI=Math.max(0,lat-4.5)*.7;
  return{spd,exc:Math.round(clamp(6+maxV*2.2+drops*1.1+turns*.5+crests*1.5+len*.12+inv*6-latI*1.5,5,70)),int:Math.round(clamp(maxRun*.8+maxV*.45+turns*.12+inv*1.6+latI,0,10)*10)/10,dur:ct[n],ct,cap:12,run:Math.round((3+len*.25+inv*2)*10)/10,maxV:Math.round(maxV*11),nau:Math.round((nau+latI)*10)/10,inv:Math.round(inv),fail,why,lat:Math.round(lat*10)/10,sharp:lat>4.5}}
function ccPos(cells,hs,i){const k=cells[i];return[k%N+.5,((k/N)|0)+.5,hs[i]*LV+6]}
function dCell(c,cells,hs,i,closed,ghost,pt,col){const cc=CC[col||0],gzr=(hk(cells[i])-hk(cells[0]))*HZ;const tp=pt?pt[i]||'':'';const n=cells.length,[u,v,h]=ccPos(cells,hs,i),pi=i>0?i-1:(closed?n-1:-1),ni=i<n-1?i+1:(closed?0:-1),g=P(u,v,gzr),t=P(u,v,h);
  if(h<gzr+3){const[mx,my]=P(u,v,gzr);ell(c,mx,my-2,9,6,'#2b2117');ell(c,mx,my-1,7,4.5,'#120d08');return}
  if(ghost)c.globalAlpha=.75;
  if(i===0)box(c,u-.42,v-.42,.84,.84,0,5,'#d9c9a6','#bba984','#a8966f');
  if(h>gzr+8){c.strokeStyle='#d8cfbe';c.lineWidth=2;line(c,g[0]-3,g[1],t[0]-3,t[1]);line(c,g[0]+3,g[1],t[0]+3,t[1])}
  c.lineCap='round';
  if(pi>=0&&ni>=0){const a=ccPos(cells,hs,pi),q=ccPos(cells,hs,ni),m1=P((u+a[0])/2,(v+a[1])/2,(h+a[2])/2),m2=P((u+q[0])/2,(v+q[1])/2,(h+q[2])/2);c.beginPath();c.moveTo(m1[0],m1[1]);c.quadraticCurveTo(t[0],t[1],m2[0],m2[1]);c.strokeStyle=cc[0];c.lineWidth=5;c.stroke();c.strokeStyle=cc[1];c.lineWidth=2.6;c.stroke()}
  else for(const j of[pi,ni]){if(j<0)continue;const[u2,v2,h2]=ccPos(cells,hs,j),m=P((u+u2)/2,(v+v2)/2,(h+h2)/2);c.strokeStyle=cc[0];c.lineWidth=5;line(c,t[0],t[1],m[0],m[1]);c.strokeStyle=cc[1];c.lineWidth=2.6;line(c,t[0],t[1],m[0],m[1])}
  if(n===1){c.strokeStyle=cc[1];c.lineWidth=3;line(c,t[0]-8,t[1],t[0]+8,t[1])}
  if(tp==='lift'){c.setLineDash([2,2]);c.strokeStyle='#22262c';c.lineWidth=1.3;for(const j of[pi,ni]){if(j<0)continue;const[u2,v2,h2]=ccPos(cells,hs,j),m=P((u+u2)/2,(v+v2)/2,(h+h2)/2);line(c,t[0],t[1]-1,m[0],m[1]-1)}c.setLineDash([])}
  else if(tp==='rem'){c.lineWidth=3;c.strokeStyle='#ffc531';line(c,t[0]-6,t[1]-2,t[0]-1,t[1]+1);c.strokeStyle='#22262c';line(c,t[0]+1,t[1]-1,t[0]+6,t[1]+2)}
  else if(tp==='boost'){c.strokeStyle='#38d26b';c.lineWidth=2;for(const o of[-4,3]){line(c,t[0]+o-3,t[1]-4,t[0]+o,t[1]);line(c,t[0]+o,t[1],t[0]+o-3,t[1]+4)}}
  else if(tp==='loop'){c.lineWidth=5;c.strokeStyle=cc[0];c.beginPath();c.ellipse(t[0],t[1]-24,13,24,0,0,7);c.stroke();c.lineWidth=2.6;c.strokeStyle=cc[1];c.stroke();c.strokeStyle='#d8cfbe';c.lineWidth=1.5;line(c,g[0]-10,g[1],t[0]-10,t[1]-24);line(c,g[0]+10,g[1],t[0]+10,t[1]-24)}
  else if(tp==='kurk'){for(const r of[-.7,.7]){c.lineWidth=4.5;c.strokeStyle=cc[0];c.beginPath();c.ellipse(t[0],t[1]-10,15,8,r,0,7);c.stroke();c.lineWidth=2.2;c.strokeStyle=cc[1];c.stroke()}}
  c.lineCap='butt';
  if(i===0){c.strokeStyle='#8a7a5a';c.lineWidth=1.5;for(const[a,q]of[[-.38,-.38],[.38,-.38],[.38,.38],[-.38,.38]]){const p0=P(u+a,v+q,5),p1=P(u+a,v+q,34);line(c,p0[0],p0[1],p1[0],p1[1])}poly(c,[P(u-.46,v-.46,34),P(u+.46,v-.46,34),P(u+.46,v+.46,34),P(u-.46,v+.46,34)],cc[1],cc[0])}
  c.globalAlpha=1}
function trainAt(b,sg){const n=b.cells.length;sg=((sg%n)+n)%n;const i=Math.floor(sg),f=sg-i,ci=f<.5?i:(i+1)%n,tt=f<.5?f+.5:f-.5;
  const C=ccPos(b.cells,b.hs,ci),A=ccPos(b.cells,b.hs,(ci-1+n)%n),Q=ccPos(b.cells,b.hs,(ci+1)%n),w0=(1-tt)*(1-tt),w1=2*(1-tt)*tt,w2=tt*tt,bz=k=>w0*(A[k]+C[k])/2+w1*C[k]+w2*(C[k]+Q[k])/2;
  let z=bz(2);if(b.pt){const tp=b.pt[ci];if(tp==='loop')z+=Math.sin(tt*Math.PI)*46;else if(tp==='kurk')z+=Math.sin(tt*Math.PI)*12}
  return[bz(0),bz(1),z]}
function segAt(b){if(!b.run)return 0;const ct=b.st.ct,t=b.timer;let i=0;while(i<ct.length-2&&ct[i+1]<=t)i++;return i+Math.min(1,(t-ct[i])/Math.max(.01,ct[i+1]-ct[i]))}
function darkness(){const f=S.clock/DAY;return f<.1?1-f/.1:f<.62?0:f<.78?(f-.62)/.16:1}
function dCarousel(c,b){const[cx,cy]=P(b.x+1,b.y+1),a=b.anim*1.6,top=cy-48;
  ell(c,cx,cy+4,46,23,'#9c7a4a');ell(c,cx,cy,46,23,'#f1dfb8');
  const hs=[];for(let i=0;i<8;i++){const t=a+i*Math.PI/4;hs.push({s:Math.sin(t),x:cx+Math.cos(t)*33,y:cy+Math.sin(t)*16.5,bob:Math.sin(b.anim*5+i)*3,c:['#fff','#f7c6c7','#c7e3f7','#fff3b0'][i%4]})}
  hs.sort((p,q)=>p.s-q.s);
  const dh=h=>{c.strokeStyle='#d4af37';c.lineWidth=1.5;line(c,h.x,h.y,h.x,top+h.s*16+2);c.fillStyle=h.c;c.fillRect(h.x-6,h.y-14+h.bob,12,6);c.fillRect(h.x+3,h.y-19+h.bob,3,6);c.strokeStyle='#8a6a3a';c.lineWidth=.8;c.strokeRect(h.x-6,h.y-14+h.bob,12,6)};
  hs.filter(h=>h.s<0).forEach(dh);c.fillStyle='#f6c945';c.fillRect(cx-5,top,10,48);hs.filter(h=>h.s>=0).forEach(dh);
  const Rr=50,ry=24,ap=cy-88,ws=[];
  for(let i=0;i<14;i++){const t0=i/14*Math.PI*2,t1=(i+1)/14*Math.PI*2;ws.push({t0,t1,s:Math.sin((t0+t1)/2),col:i%2?'#fff':'#e23b2e'})}
  ws.sort((p,q)=>p.s-q.s).forEach(w=>poly(c,[[cx,ap],[cx+Math.cos(w.t0)*Rr,top+Math.sin(w.t0)*ry],[cx+Math.cos(w.t1)*Rr,top+Math.sin(w.t1)*ry]],w.col));
  for(let i=0;i<14;i++){const t=(i+.5)/14*Math.PI*2;if(Math.sin(t)<-.2)continue;ell(c,cx+Math.cos(t)*Rr*.96,top+Math.sin(t)*ry+2,5,4,i%2?'#fff':'#e23b2e')}
  c.strokeStyle='#555';c.lineWidth=1.2;line(c,cx,ap,cx,ap-12);poly(c,[[cx,ap-12],[cx+10,ap-9],[cx,ap-6]],'#ffc531')}
function dWheel(c,b){const[cx,cy]=P(b.x+1,b.y+1);box(c,b.x+.25,b.y+.25,1.5,1.5,0,5,'#d4ccbb','#a69e90','#8f887c');
  const hy=cy-68,Rr=50,a=b.anim*.5;c.lineCap='round';
  c.strokeStyle='#4b5966';c.lineWidth=4;line(c,cx-30,cy-2,cx,hy);line(c,cx+30,cy-2,cx,hy);
  c.strokeStyle='#f08a80';c.lineWidth=1;for(let i=0;i<16;i++){const t=a+i*Math.PI/8;line(c,cx,hy,cx+Math.cos(t)*Rr,hy+Math.sin(t)*Rr)}
  c.strokeStyle='#e23b2e';c.lineWidth=3;c.beginPath();c.arc(cx,hy,Rr,0,7);c.stroke();c.lineWidth=1.5;c.beginPath();c.arc(cx,hy,Rr-7,0,7);c.stroke();
  const cols=['#ffc531','#3fb6ea','#7bd15b','#f07aa6'];
  for(let i=0;i<8;i++){const t=a+i*Math.PI/4,gx=cx+Math.cos(t)*Rr,gy=hy+Math.sin(t)*Rr;c.strokeStyle='#333';c.lineWidth=1;line(c,gx,gy,gx,gy+5);c.fillStyle=cols[i%4];c.beginPath();c.roundRect(gx-6,gy+5,12,9,3);c.fill()}
  ell(c,cx,hy,5,5,'#333');c.strokeStyle='#5d6d7c';c.lineWidth=3;line(c,cx-24,cy+4,cx,hy);line(c,cx+24,cy+4,cx,hy);c.lineCap='butt'}
function dBumper(c,b){const{x,y}=b;box(c,x+.12,y+.12,2.76,2.76,0,6,'#5b6170','#d35445','#b8443a');
  const k=b.anim,cars=[];for(let i=0;i<6;i++)cars.push([x+1.5+Math.sin(k*.9+i*1.9)*1.05,y+1.5+Math.cos(k*.7+i*2.6)*1.05,['#ffcf33','#4fc3f7','#7bd15b','#ff7aa8','#ff8f3a','#b28cff'][i]]);
  cars.sort((p,q)=>p[0]+p[1]-q[0]-q[1]).forEach(([u,v,col])=>{const[sx,sy]=P(u,v,6);ell(c,sx,sy,9,5.5,'#222');ell(c,sx,sy-2,8,4.5,col);c.strokeStyle='#aaa';c.lineWidth=1;line(c,sx,sy-3,sx,sy-40);ell(c,sx,sy-6,2.6,2.6,'#f1c9a5')});
  c.strokeStyle='#e8e2d6';c.lineWidth=2.2;for(const[u,v]of[[x+.2,y+.2],[x+2.8,y+.2],[x+2.8,y+2.8],[x+.2,y+2.8]]){const a=P(u,v,6),t=P(u,v,46);line(c,a[0],a[1],t[0],t[1])}
  c.globalAlpha=.4;poly(c,[P(x+.1,y+.1,46),P(x+2.9,y+.1,46),P(x+2.9,y+2.9,46),P(x+.1,y+2.9,46)],'#e23b2e');c.globalAlpha=1;
  box(c,x+.1,y+2.75,2.8,.15,42,50,'#ffc531','#e23b2e','#c22f24');box(c,x+2.75,y+.1,.15,2.8,42,50,'#ffc531','#fff','#e8e2d6')}
function dGhost(c,b){const{x,y}=b;box(c,x+.15,y+.15,1.7,1.7,0,32,'#3b2b4f','#5b4578','#493663');
  const ap=P(x+1,y+1,64);poly(c,[P(x+.05,y+1.95,32),P(x+1.95,y+1.95,32),ap],'#2b2038');poly(c,[P(x+1.95,y+.05,32),P(x+1.95,y+1.95,32),ap],'#211a2d');
  const fl=.7+.3*Math.sin(b.anim*7),win=`rgba(255,214,90,${fl})`;
  for(const i of[.35,1.25]){poly(c,[P(x+i,y+1.85,15),P(x+i+.35,y+1.85,15),P(x+i+.35,y+1.85,25),P(x+i,y+1.85,25)],win);poly(c,[P(x+1.85,y+i,15),P(x+1.85,y+i+.35,15),P(x+1.85,y+i+.35,25),P(x+1.85,y+i,25)],win)}
  poly(c,[P(x+.85,y+1.85,0),P(x+1.15,y+1.85,0),P(x+1.15,y+1.85,12),P(x+.85,y+1.85,12)],'#1a1222');
  const[gx,gy]=P(x+1,y+1,84+Math.sin(b.anim*2)*5);c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.arc(gx,gy,9,Math.PI,0);c.lineTo(gx+9,gy+10);for(let i=0;i<4;i++)c.lineTo(gx+9-(i*2+1)*2.25,gy+(i%2?10:6));c.lineTo(gx-9,gy+10);c.closePath();c.fill();
  ell(c,gx-3,gy-1,1.6,2.2,'#222');ell(c,gx+3,gy-1,1.6,2.2,'#222')}
const KH=[[0,4],[.07,4],[.3,74],[.36,72],[.46,8],[.58,44],[.68,10],[.8,32],[.9,6],[1,4]];
function hAt(t){for(let i=1;i<KH.length;i++){const[a,ha]=KH[i-1],[e,he]=KH[i];if(t<=e){const f=(t-a)/(e-a),s=(1-Math.cos(f*Math.PI))/2;return ha+(he-ha)*s}}return 4}
function cpt(b,t){const a=t*Math.PI*2+Math.PI*.15,r=1.5+.22*Math.sin(3*a);return[b.x+2+Math.cos(a)*r,b.y+2+Math.sin(a)*r,hAt(t)]}
function dCoaster(c,b){
  const st=cpt(b,.035);box(c,st[0]-.4,st[1]-.4,.8,.8,0,6,'#d9c9a6','#bba984','#a8966f');
  const M=72,segs=[];for(let i=0;i<M;i++){const p=cpt(b,i/M),q=cpt(b,(i+1)/M);segs.push({p,q,d:p[0]+p[1]+q[0]+q[1],i})}
  segs.sort((A,B)=>A.d-B.d);c.lineCap='round';
  for(const s of segs){const[u,v,h]=s.p,g=P(u,v,0),t=P(u,v,h),t2=P(s.q[0],s.q[1],s.q[2]);
    if(s.i%3===0&&h>7){c.strokeStyle='#d8cfbe';c.lineWidth=1.6;line(c,g[0],g[1],t[0],t[1])}
    c.strokeStyle='#7a1d17';c.lineWidth=5;line(c,t[0],t[1],t2[0],t2[1]);c.strokeStyle='#e23b2e';c.lineWidth=2.6;line(c,t[0],t[1],t2[0],t2[1])}
  c.lineCap='butt';
  const tt=b.run?b.timer/T.coaster.dur:.035;
  for(let k=3;k>=0;k--){let q=tt-k*.022;if(q<0)q+=1;const[u,v,h]=cpt(b,q),[sx,sy]=P(u,v,h+3);c.fillStyle='#ffcf33';c.strokeStyle='#5a3d00';c.lineWidth=1;c.beginPath();c.roundRect(sx-6,sy-4,12,7,2);c.fill();c.stroke();if(b.run){ell(c,sx-2.5,sy-5,2,2,'#f1c9a5');ell(c,sx+2.5,sy-5,2,2,'#d9a477')}}
}
function dStall(c,b){const d=T[b.type],{x,y}=b,wc=b.type==='toilet',tall=wc?26:18;
  if(wc)box(c,x+.18,y+.18,.64,.64,0,tall,'#dfe6ff','#c3cff5','#aebcec');else box(c,x+.18,y+.18,.64,.64,0,tall,'#f7f1e3','#e9dfc9','#d8cbb0');
  if(!wc)poly(c,[P(x+.3,y+.82,7),P(x+.7,y+.82,7),P(x+.7,y+.82,15),P(x+.3,y+.82,15)],'#4a3b2a');
  else poly(c,[P(x+.4,y+.82,0),P(x+.62,y+.82,0),P(x+.62,y+.82,16),P(x+.4,y+.82,16)],d.col2);
  for(let i=0;i<4;i++){const a=i%2;box(c,x+.12+i*.19,y+.12,.19,.76,tall,tall+4,a?'#fff':d.col,a?'#eee':d.col2,a?'#ddd':d.col2)}
  const[sx,sy]=P(x+.5,y+.5,tall+17);c.font='700 9px Fredoka,system-ui,sans-serif';const w=c.measureText(d.letter).width+8;c.fillStyle='#fff';c.beginPath();c.roundRect(sx-w/2,sy-7,w,13,4);c.fill();c.fillStyle=d.col2;c.textAlign='center';c.textBaseline='middle';c.fillText(d.letter,sx,sy);
  c.strokeStyle='#888';c.lineWidth=1;line(c,sx,sy+6,sx,sy+11)}
function dBin(c,b){const[sx,sy]=P(b.x+.5,b.y+.5);if(b.vandal){ell(c,sx,sy,7,3,'#2f3a2f');c.save();c.translate(sx,sy-3);c.rotate(1.2);c.fillStyle='#4f6b4f';c.fillRect(-5,-6,10,12);c.restore();ell(c,sx+6,sy+1,2,1,'#c7843d');ell(c,sx-5,sy+2,2,1,'#f4f0e4');return}ell(c,sx,sy,6,3,'#2f3a2f');c.fillStyle='#4f6b4f';c.fillRect(sx-5,sy-12,10,12);ell(c,sx,sy,5,2.5,'#4f6b4f');ell(c,sx,sy-12,5,2.5,'#2f3a2f')}
function dBench(c,b){const{x,y}=b;if(b.vandal){box(c,x+.2,y+.42,.28,.2,0,4,'#8a6a4a','#6a4a2a','#5a3e22');box(c,x+.52,y+.45,.28,.18,0,3,'#8a6a4a','#6a4a2a','#5a3e22');return}box(c,x+.2,y+.42,.6,.2,6,8,'#b07a42','#8a5a2a','#76491f');box(c,x+.2,y+.4,.6,.05,8,16,'#b07a42','#9a6632','#76491f');c.strokeStyle='#333';c.lineWidth=1.5;for(const u of[x+.25,x+.75]){const a=P(u,y+.6,0),t=P(u,y+.6,6);line(c,a[0],a[1],t[0],t[1])}}
function dGate(c){const{x,y}=ENT;box(c,x-.38,y+.32,.3,.3,0,54,'#f1e4c8','#d8c7a3','#c4b18b');box(c,x+1.08,y+.32,.3,.3,0,54,'#f1e4c8','#d8c7a3','#c4b18b');
  box(c,x-.42,y+.36,1.84,.24,46,62,'#ffc531','#e23b2e','#b52a20');
  const[sx,sy]=P(x+.5,y+.6,54);c.save();c.translate(sx,sy);c.transform(1,.5,0,1,0,0);c.fillStyle='#fff';c.font='700 9px Fredoka,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('PRETPARK',0,0);c.restore()}
/* Poppetjes en bomen als kant-en-klaar plaatje: één drawImage in plaats van tien tekenopdrachten */
const PSPR=new Map(),TSPR=new Map();
function dPerson(c,u,v,shirt,pants,skin,st,sit,staff){const[sx,sy]=P(u,v);if(c!==ctx)return dPersonRaw(c,u,v,shirt,pants,skin,st,sit,staff);
  const q=Math.round(st),k=shirt+pants+skin+q+(sit?'s':'')+(staff||'');let sp=PSPR.get(k);
  if(!sp){if(PSPR.size>900)PSPR.clear();sp=document.createElement('canvas');sp.width=60;sp.height=96;const g=sp.getContext('2d');g.setTransform(3,0,0,3,30,84);dPersonRaw(g,0,0,shirt,pants,skin,q,sit,staff);PSPR.set(k,sp)}
  if(staff==='kid')c.drawImage(sp,sx-7.5,sy-21,15,24);else c.drawImage(sp,sx-10,sy-28,20,32);return[sx,sy]}
function dPersonRaw(c,u,v,shirt,pants,skin,st,sit,staff){const[sx,sy]=P(u,v);ell(c,sx,sy,4,2,'rgba(0,0,0,.2)');
  c.strokeStyle=pants;c.lineWidth=1.8;if(!sit){line(c,sx-1.2,sy-6,sx-1.2+st,sy);line(c,sx+1.2,sy-6,sx+1.2-st,sy)}
  const by=sit?sy-9:sy-13;c.fillStyle=shirt;c.fillRect(sx-3,by,6,7);ell(c,sx,by-2.8,2.8,2.8,skin);
  if(staff==='ent'){ell(c,sx,by+3,4.6,5.2,'#8b5a2b');ell(c,sx,by-3.5,4.2,4,'#8b5a2b');ell(c,sx-3.4,by-7,1.8,1.8,'#8b5a2b');ell(c,sx+3.4,by-7,1.8,1.8,'#8b5a2b');ell(c,sx,by-2.6,2,1.5,'#e9cfa4');ell(c,sx-1.4,by-4.4,.7,.7,'#222');ell(c,sx+1.4,by-4.4,.7,.7,'#222')}
  else if(staff==='sec'){c.fillStyle='#16233d';c.fillRect(sx-3.2,by-6.2,6.4,2.4);ell(c,sx-1.4,by+2,1,1,'#ffc531')}
  else if(staff==='mech'){c.fillStyle='#24406b';c.fillRect(sx-3,by-6,6,2);c.strokeStyle='#9aa5b1';c.lineWidth=1.6;line(c,sx+3,by+3,sx+7,by)}
  else if(staff&&staff!=='kid'){c.fillStyle='#1f6f37';c.fillRect(sx-3,by-6,6,2);c.strokeStyle='#8a6a3a';c.lineWidth=1.2;line(c,sx+4,by,sx+7,sy+1)}
  return[sx,sy]}
function dSwing(c,b){const{x,y}=b;box(c,x+.1,y+.1,2.8,1.8,0,3,'#d9cfbd','#b3a891','#9f957f');
  const pv=P(x+1.5,y+1,64),th=b.run?Math.sin(b.anim*2.2)*Math.min(1,b.timer/2)*1.1:0,ex=[.894,.447];
  const legs=u=>{c.strokeStyle='#4b5966';c.lineWidth=3.5;c.lineCap='round';const t=P(u,y+1,64);for(const v of[y+.25,y+1.75]){const g=P(u,v,3);line(c,g[0],g[1],t[0],t[1])}};
  legs(x+.35);
  const dn=[Math.sin(th)*ex[0],Math.sin(th)*ex[1]+Math.cos(th)],pp=[Math.cos(th)*ex[0],Math.cos(th)*ex[1]-Math.sin(th)];
  const cx=pv[0]+dn[0]*46,cy=pv[1]+dn[1]*46,pt=(a,b)=>[cx+pp[0]*a+dn[0]*b,cy+pp[1]*a+dn[1]*b];
  c.strokeStyle='#8a97a3';c.lineWidth=2;for(const a of[-22,22]){const e=pt(a,0);line(c,pv[0],pv[1],e[0],e[1])}
  poly(c,[pt(-38,-2),pt(38,-2),pt(26,13),pt(-26,13)],'#8a4b23');poly(c,[pt(-36,-2),pt(36,-2),pt(33,3),pt(-33,3)],'#e23b2e');
  if(b.run)for(let i=-3;i<=3;i++){const h=pt(i*8,-5);ell(c,h[0],h[1],2.2,2.2,i%2?'#f1c9a5':'#a8714a')}
  poly(c,[pt(36,-2),pt(44,-14),pt(40,-2)],'#ffc531');
  c.strokeStyle='#5d6d7c';c.lineWidth=3;const a1=P(x+.35,y+1,64),a2=P(x+2.65,y+1,64);line(c,a1[0],a1[1],a2[0],a2[1]);
  legs(x+2.65);c.lineCap='butt'}
function dDrop(c,b){const{x,y}=b;box(c,x+.2,y+.2,1.6,1.6,0,4,'#d4ccbb','#a69e90','#8f887c');
  const t=b.run?b.timer/T.drop.dur:0,z=!b.run?12:t<.55?12+128*(t/.55):t<.7?140:Math.max(12,140-128*Math.sqrt((t-.7)/.3));
  const[cx,cy]=P(x+1,y+1,0),rz=cy-z;
  c.fillStyle='#e8a33a';c.beginPath();c.ellipse(cx,rz,22,11,0,Math.PI,0);c.lineTo(cx+22,rz+5);c.ellipse(cx,rz+5,22,11,0,0,Math.PI,true);c.closePath();c.fill();
  box(c,x+.85,y+.85,.3,.3,0,150,'#e3e7ec','#b9c2cc','#9aa5b1');box(c,x+.78,y+.78,.44,.44,150,160,'#e23b2e','#c22f24','#a8281f');
  c.fillStyle='#ffc531';c.beginPath();c.ellipse(cx,rz+5,22,11,0,0,Math.PI);c.lineTo(cx-22,rz);c.ellipse(cx,rz,22,11,0,Math.PI,0,true);c.closePath();c.fill();
  for(let i=0;i<5;i++){const a=.35+i*.6,sx=cx+Math.cos(a)*20,sy=rz+Math.sin(a)*10;c.fillStyle='#22190f';c.fillRect(sx-2,sy-1,4,6);if(b.run)ell(c,sx,sy-3,2.2,2.2,i%2?'#f1c9a5':'#d9a477')}}
function dGolf(c,b){const{x,y}=b;box(c,x+.08,y+.08,2.84,2.84,0,3,'#3e9b52','#6b4a2a','#5a3e22');
  for(const v of[.6,1.5,2.4]){poly(c,[P(x+.3,y+v-.22,3),P(x+2.7,y+v-.22,3),P(x+2.7,y+v+.22,3),P(x+.3,y+v+.22,3)],'#82d66d','#2f7a3f');
    const[hx,hy]=P(x+2.45,y+v,3);ell(c,hx,hy,3,1.6,'#1d2a1d');c.strokeStyle='#eee';c.lineWidth=1;line(c,hx,hy,hx,hy-14);poly(c,[[hx,hy-14],[hx+7,hy-11],[hx,hy-8]],'#e23b2e')}
  box(c,x+1.2,y+1.35,.3,.3,3,20,'#f1e4c8','#d8c7a3','#c4b18b');const[mx,my]=P(x+1.35,y+1.65,17);c.strokeStyle='#7a4e2c';c.lineWidth=2;
  for(let i=0;i<4;i++){const a=b.anim*1.5+i*Math.PI/2;line(c,mx,my,mx+Math.cos(a)*10,my+Math.sin(a)*10)}
  const[bx,by]=P(x+.6+((b.anim*.15)%1)*1.8,y+1.5,4);ell(c,bx,by,1.6,1.6,'#fff')}
function dFountain(c,b){const[cx,cy]=P(b.x+.5,b.y+.5);ell(c,cx,cy+2,20,10,'#9aa3ad');ell(c,cx,cy,18,9,'#c9d1d9');ell(c,cx,cy,14,7,'#4fb4e8');
  c.fillStyle='#c9d1d9';c.fillRect(cx-2,cy-14,4,14);ell(c,cx,cy-14,6,3,'#9aa3ad');
  c.strokeStyle='rgba(225,245,255,.9)';c.lineWidth=1.4;for(let i=0;i<6;i++){const a=i*Math.PI/3+b.anim*.3,h=10+Math.sin(b.anim*4+i)*2;c.beginPath();c.moveTo(cx,cy-16);c.quadraticCurveTo(cx+Math.cos(a)*7,cy-16-h,cx+Math.cos(a)*12,cy+Math.sin(a)*5);c.stroke()}
  c.beginPath();c.moveTo(cx,cy-16);c.lineTo(cx,cy-30-Math.sin(b.anim*5)*3);c.stroke()}
function dFlowers(c,b){const{x,y}=b;box(c,x+.12,y+.12,.76,.76,0,4,'#6b4a2a','#5a3e22','#4a321b');const h=hash(x,y),cols=['#ff5d73','#ffc531','#b28cff','#fff','#ff8f3a'];
  for(let i=0;i<9;i++){const[sx,sy]=P(x+.25+(i%3)*.25,y+.25+((i/3)|0)*.25,6);ell(c,sx,sy+1,2.6,1.6,'#2f7d32');ell(c,sx,sy-1,2.2,2.2,cols[(h>>i)%5])}}
const FKH=[[0,4],[.18,4],[.42,50],[.48,50],[.56,4],[1,4]];
function fH(t){for(let i=1;i<FKH.length;i++){const[a,ha]=FKH[i-1],[e,he]=FKH[i];if(t<=e){const f=(t-a)/(e-a);return ha+(he-ha)*((1-Math.cos(f*Math.PI))/2)}}return 4}
function fpt(b,t){const a=t*Math.PI*2+Math.PI*.2;return[b.x+2+Math.cos(a)*1.55,b.y+1.5+Math.sin(a)*1.05,fH(t)]}
function dFlume(c,b){const{x,y}=b;box(c,x+.08,y+.08,3.84,2.84,0,3,'#6aa84f','#4f7d3a','#456d32');
  const st=fpt(b,.06);box(c,st[0]-.4,st[1]-.35,.8,.7,3,9,'#c9a46a','#a68250','#8f6f43');
  const M=60,sg=[];for(let i=0;i<M;i++){const p=fpt(b,i/M),q=fpt(b,(i+1)/M);sg.push({p,q,d:p[0]+p[1]+q[0]+q[1],i})}sg.sort((A,B)=>A.d-B.d);c.lineCap='round';
  for(const z of sg){const[u,v,h]=z.p,g=P(u,v,0),t=P(u,v,h),t2=P(z.q[0],z.q[1],z.q[2]);if(z.i%3===0&&h>8){c.strokeStyle='#8a6a3a';c.lineWidth=2;line(c,g[0],g[1],t[0],t[1])}
    c.strokeStyle='#7a5228';c.lineWidth=9;line(c,t[0],t[1],t2[0],t2[1]);c.strokeStyle='#4fb4e8';c.lineWidth=5;line(c,t[0],t[1],t2[0],t2[1])}
  c.lineCap='butt';const tt=b.run?b.timer/T.flume.dur:.06;
  for(let k=0;k<3;k++){let q=(tt-k*.08+1)%1;if(!b.run&&k)continue;const[u,v,h]=fpt(b,q),[sx,sy]=P(u,v,h+3);c.fillStyle='#8a5a2b';c.beginPath();c.roundRect(sx-8,sy-3,16,6,3);c.fill();if(b.run){ell(c,sx-3,sy-5,2,2,'#f1c9a5');ell(c,sx+3,sy-5,2,2,'#a8714a')}
    if(b.run&&q>.55&&q<.62){c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<7;i++){const a=i/7*Math.PI*2+realT*3;ell(c,sx+Math.cos(a)*10,sy-6+Math.sin(a)*4-Math.abs(Math.sin(a*3))*5,1.8,1.8,'rgba(235,248,255,.9)')}}}}
const DRAW={flume:dFlume,atm:dAtm,balloon:dStall,shop:dStall,swing:dSwing,drop:dDrop,golf:dGolf,fountain:dFountain,flowers:dFlowers,carousel:dCarousel,wheel:dWheel,ghost:dGhost,bumper:dBumper,coaster:dCoaster,fries:dStall,ice:dStall,drink:dStall,toilet:dStall,bin:dBin,bench:dBench};

function bubble(c,sx,sy,txt,bg,fg){c.font='700 10px Fredoka,system-ui,sans-serif';const w=Math.max(16,c.measureText(txt).width+10);c.fillStyle=bg;c.beginPath();c.roundRect(sx-w/2,sy-8,w,16,8);c.fill();c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,sx,sy+.5)}
function isFlat(type,ox,oy){const d=T[type],h0=th(ox,oy);for(let y=oy;y<oy+d.h;y++)for(let x=ox;x<ox+d.w;x++)if(th(x,y)!==h0)return false;return true}
function canPlace(type,ox,oy){const d=T[type];if(!isFlat(type,ox,oy))return false;for(let y=oy;y<oy+d.h;y++)for(let x=ox;x<ox+d.w;x++){if(!inb(x,y))return false;const t=tile(x,y);if(t.p||t.w||t.b>=0||(x===ENT.x&&y>=N-2))return false}return true}
function origin(type,tx,ty){const d=T[type];return[tx-((d.w-1)>>1),ty-((d.h-1)>>1)]}

/* Ondergrond in een buffer: alleen opnieuw tekenen als paden, water, zand, seizoen of scenario veranderen */
let GC=null,gSig=null;const GS=1.5,GRS=[['#7ac65e','#72bd56'],['#6fc154','#67b84d'],['#6cbf4f','#64b649'],['#6cbf4f','#64b649'],['#72bd4c','#6ab446'],['#7cba4a','#74b244'],['#8db74a','#85ae45'],['#a3b548','#9aac44']];
function groundSig(){let h=S.month*7+(S.sc||'').length*131;const t=S.tiles;for(let i=0;i<t.length;i++){const x=t[i];h=(h*31+((x.p?1:0)|(x.w?2:0)|(x.g?4:0)|((x.h||0)<<3)))|0}return h}
function buildGround(){if(!GC){GC=document.createElement('canvas');GC.width=N*64*GS;GC.height=(N*32+MAXH*HZ+8)*GS}const g=GC.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,GC.width,GC.height);g.setTransform(GS,0,0,GS,N*32*GS,(MAXH*HZ+8)*GS);
  const GR=GRS[S.month]||GRS[2];
  for(let d=0;d<2*N-1;d++)for(let x=Math.max(0,d-N+1);x<=Math.min(N-1,d);x++){const y=d-x,t=tile(x,y),z=th(x,y)*HZ;
    if(z>0){const zr=x+1<N?th(x+1,y)*HZ:0,zl=y+1<N?th(x,y+1)*HZ:0,sd=t.g?['#dcc28a','#c9ab72']:['#a17b55','#8a6743'];
      const face=(pts,col,stair)=>{poly(g,pts,col);if(stair){g.strokeStyle='rgba(90,70,40,.55)';g.lineWidth=.8;for(let q=1;q<4;q++){const f=q/4,a=[pts[0][0]+(pts[3][0]-pts[0][0])*f,pts[0][1]+(pts[3][1]-pts[0][1])*f],b2=[pts[1][0]+(pts[2][0]-pts[1][0])*f,pts[1][1]+(pts[2][1]-pts[1][1])*f];line(g,a[0],a[1],b2[0],b2[1])}}};
      if(z>zr)face([P(x+1,y,zr),P(x+1,y+1,zr),P(x+1,y+1,z),P(x+1,y,z)],t.p&&x+1<N&&tile(x+1,y).p&&z-zr===HZ?'#b49d6f':sd[1],t.p&&x+1<N&&tile(x+1,y).p&&z-zr===HZ);
      if(z>zl)face([P(x,y+1,zl),P(x+1,y+1,zl),P(x+1,y+1,z),P(x,y+1,z)],t.p&&y+1<N&&tile(x,y+1).p&&z-zl===HZ?'#c2ab7c':sd[0],t.p&&y+1<N&&tile(x,y+1).p&&z-zl===HZ)}
    dia(g,x,y,1,1,z);
    if(t.w){g.fillStyle=(x+y)%2?'#3d9be0':'#3a95d9';g.fill();if(t.p){dia(g,x+.15,y,.7,1,z);g.fillStyle='#a0703c';g.fill();g.strokeStyle='#6e4a22';g.lineWidth=.8;for(let q=1;q<5;q++){const a=P(x+.15,y+q/5,z),b2=P(x+.85,y+q/5,z);line(g,a[0],a[1],b2[0],b2[1])}}}
    else if(t.p){g.fillStyle='#cdb98f';g.fill();g.strokeStyle='#ad9566';g.lineWidth=.8;g.stroke()}
    else{g.fillStyle=t.g?((x+y)%2?'#f3e4b5':'#eedcaa'):GR[(x+y)%2];g.fill();if(z){g.strokeStyle='rgba(0,0,0,.06)';g.lineWidth=.6;g.stroke()}}}
  g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;dia(g,0,0,N,N);g.stroke()}
/* Gloed voor nachtverlichting: per kleur één keer gemaakt */
const GLOW=new Map();
function glowSprite(col){let c=GLOW.get(col);if(!c){c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);GLOW.set(col,c)}return c}
function draw(){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle={woestijn:'#c9ae74',strand:'#2f86c9',bos:'#2f6a2a'}[S.sc]||'#3f7d35';ctx.fillRect(0,0,W,H);
  ctx.setTransform(dpr*cam.z,0,0,dpr*cam.z,dpr*cam.x,dpr*cam.y);
  const sig=groundSig();if(sig!==gSig){gSig=sig;buildGround()}ctx.drawImage(GC,-N*32,-(MAXH*HZ+8),N*64,N*32+MAXH*HZ+8);
  const vx0=-cam.x/cam.z-90,vx1=(W-cam.x)/cam.z+90,vy0=-cam.y/cam.z-40,vy1=(H-cam.y)/cam.z+170,vis=(X,Y)=>X>vx0&&X<vx1&&Y>vy0&&Y<vy1;
  const L=[];
  const litter=(x,y,t,tz)=>{const h=hash(x,y);for(let k=0;k<Math.min(t.l,6);k++){const[sx,sy]=P(x+.2+((h>>(k*3))&7)/11,y+.2+((h>>(k*3+12))&7)/11,tz);ctx.fillStyle=k%2?'#f4f0e4':'#c7843d';ctx.fillRect(sx-1.6,sy-1,3.2,2)}};
  ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=tile(x,y),hh=t.h||0;if(!t.w&&!t.l&&!hh)continue;const tz=hh*HZ,[wx,wy]=P(x+.5,y+.5,tz);if(!vis(wx,wy))continue;
    if(t.w&&!t.p&&!hh){const ph=Math.sin(realT*1.6+x*1.3+y*.7);line(ctx,wx-8+ph*3,wy-2,wx+2+ph*3,wy-2);line(ctx,wx-2-ph*2,wy+3,wx+7-ph*2,wy+3)}
    if(t.l>0){if(hh)L.push([x+y+.46,()=>litter(x,y,t,tz)]);else litter(x,y,t,0)}
    /* opgehoogde tegel opnieuw over wat erachter staat leggen, zodat heuvels dingen verbergen */
    if(hh&&(hh>th(x-1,y)||hh>th(x,y-1)||hh>th(x-1,y-1)))L.push([x+y+.45,()=>{const X0=(x-y-1)*32,Y0=(x+y)*16-tz,w=64,h2=32+tz;ctx.save();ctx.beginPath();const pp=[P(x,y,tz),P(x+1,y,tz),P(x+1,y,0),P(x+1,y+1,0),P(x,y+1,0),P(x,y+1,tz)];ctx.moveTo(pp[0][0],pp[0][1]);for(let i=1;i<6;i++)ctx.lineTo(pp[i][0],pp[i][1]);ctx.closePath();ctx.clip();
      ctx.drawImage(GC,(X0+N*32)*GS,(Y0+MAXH*HZ+8)*GS,w*GS,h2*GS,X0,Y0,w,h2);ctx.restore()}])}
  if(sel&&sel.b){const d=T[sel.b.type];ctx.strokeStyle='#ffc531';ctx.lineWidth=3;if(sel.b.cells)for(const k of sel.b.cells){dia(ctx,k%N,(k/N)|0,1,1,hk(k)*HZ);ctx.stroke()}else{dia(ctx,sel.b.x,sel.b.y,d.w,d.h,th(sel.b.x,sel.b.y)*HZ);ctx.stroke()}}
  if(tool==='build'){const bc=BUILD.cells;if(!bc.length){if(hover&&bFree(hover[0],hover[1])){dia(ctx,hover[0],hover[1],1,1,th(hover[0],hover[1])*HZ);ctx.fillStyle='rgba(255,255,255,.45)';ctx.fill()}}else{const l=bc[bc.length-1],lx=l%N,ly=(l/N)|0;
    for(const[dx,dy]of D8){const x=lx+dx,y=ly+dy;if(!inb(x,y)||!turnOK(x,y))continue;const k=y*N+x;if(k===bc[0]&&canClose()){dia(ctx,x,y,1,1,th(x,y)*HZ);ctx.fillStyle='rgba(47,154,76,.6)';ctx.fill()}else if(bFree(x,y)){dia(ctx,x,y,1,1,th(x,y)*HZ);ctx.fillStyle='rgba(255,255,255,.4)';ctx.fill()}}}}
  if(hover&&T[tool].w){const[ox,oy]=origin(tool,hover[0],hover[1]),d=T[tool];dia(ctx,ox,oy,d.w,d.h,th(ox,oy)*HZ);ctx.fillStyle=canPlace(tool,ox,oy)?'rgba(255,255,255,.4)':'rgba(226,59,46,.45)';ctx.fill()}
  else if(hover&&PAINT.has(tool)&&inb(hover[0],hover[1])){dia(ctx,hover[0],hover[1],1,1,th(hover[0],hover[1])*HZ);ctx.fillStyle=tool==='bulldoze'?'rgba(226,59,46,.4)':'rgba(255,255,255,.4)';ctx.fill()}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=tile(x,y);if(!t.t&&!t.p)continue;const[X,Y]=P(x+.5,y+.5);if(!vis(X,Y))continue;const hh=t.h||0;if(t.t)L.push([x+y+1,()=>lift(hh,()=>dTree(ctx,x,y))]);else if(hash(x,y)%5===0&&!(x===ENT.x&&y>N-3))L.push([x+y+.3,()=>lift(hh,()=>dLamp(ctx,x,y))])}
  if(tool==='build'&&BUILD.cells.length){const bb=hk(BUILD.cells[0]);BUILD.cells.forEach((k,i)=>L.push([k%N+((k/N)|0)+1,()=>lift(bb,()=>dCell(ctx,BUILD.cells,BUILD.hs,i,false,true,BUILD.pt))]))}
  for(const b of S.blds){const d=T[b.type];
    const bh=th(b.x,b.y);
    if(b.cells){b.cells.forEach((k,i)=>L.push([k%N+((k/N)|0)+1,()=>lift(bh,()=>dCell(ctx,b.cells,b.hs,i,true,false,b.pt,b.col))]));const s0=segAt(b);
      const nT=b.trains||1,nC=b.cells.length;for(let tn=0;tn<nT;tn++)for(let q=0;q<3;q++){const[u,v,h]=trainAt(b,s0-q*.42+tn*nC/nT);if(h+4<(th(Math.floor(u),Math.floor(v))-bh)*HZ)continue;L.push([u+v+.05,()=>lift(bh,()=>{const[sx,sy]=P(u,v,h+4);ctx.fillStyle='#ffcf33';ctx.strokeStyle='#5a3d00';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(sx-6,sy-4,12,7,2);ctx.fill();ctx.stroke();if(b.run){ell(ctx,sx-2.5,sy-5,2,2,'#f1c9a5');ell(ctx,sx+2.5,sy-5,2,2,'#d9a477')}})])}}
    L.push([b.cells?b.x+b.y+1.2:b.x+b.y+(d.w+d.h)/2,()=>lift(bh,()=>{if(!b.cells)DRAW[b.type](ctx,b);
    const[sx,sy]=b.cells?P(b.x+.5,b.y+.5,52):P(b.x+d.w/2,b.y+d.h/2,d.top+6);
    if(!b.ok&&!FREE.has(d.kind))bubble(ctx,sx,sy,'!','#e23b2e','#fff');else if(b.broken)bubble(ctx,sx,sy,'kapot','#ff8f1f','#fff');else if(b.queue&&b.queue.length)bubble(ctx,sx,sy,String(b.queue.length),'#fff','#22190f')})]);
    if(b.queue&&b.queue.length&&b.qt&&b.qt.length)b.queue.forEach((g,i)=>{const k=b.qt[Math.min(b.qt.length-1,(i/9)|0)],s=i%9,u=k%N+.2+(s%3)*.3,v=((k/N)|0)+.2+((s/3)|0)*.3;{const[X,Y]=P(u,v);if(!vis(X,Y))return}const qh=hk(k);
      L.push([u+v,()=>lift(qh,()=>dPerson(ctx,u,v,g.shirt,g.pants,g.skin,0,false,g.kid?'kid':undefined))])})}
  L.push([ENT.x+ENT.y+1.6,()=>dGate(ctx)]);
  for(const g of G){if(g.state==='queue'||g.state==='ride')continue;const u=g.x+(g.nx-g.x)*g.t+.5+g.ox,v=g.y+(g.ny-g.y)*g.t+.5+g.oy;{const[X,Y]=P(u,v);if(!vis(X,Y))continue}const gh=th(g.x,g.y)+(th(g.nx,g.ny)-th(g.x,g.y))*g.t;
    L.push([u+v,()=>lift(gh,()=>{const mv=g.state==='walk'&&(g.nx!==g.x||g.ny!==g.y);const[sx,sy]=dPerson(ctx,u,v,g.shirt,g.pants,g.skin,mv?Math.sin(g.t*Math.PI*4)*2:0,g.state==='sit',g.kid?'kid':undefined);
      if(sel&&sel.g===g){ctx.strokeStyle='#ffc531';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(sx,sy,8,4,0,0,7);ctx.stroke()}
      if(g.carry){ctx.fillStyle='#f2b632';ctx.fillRect(sx+3,sy-11,2.5,3)}
      if(g.item==='balloon'){ctx.strokeStyle='#666';ctx.lineWidth=.6;line(ctx,sx+3,sy-9,sx+5,sy-26);ell(ctx,sx+5,sy-30,4,5,g.icol)}
      else if(g.item==='hat'){ctx.fillStyle=g.icol;ctx.fillRect(sx-3.5,sy-18.5,7,1.6);ctx.fillRect(sx-2.5,sy-21,5,2.6)}
      else if(g.item==='umbrella'&&S.wx.t==='regen'){ctx.fillStyle=g.icol;ctx.beginPath();ctx.ellipse(sx,sy-22,8,4,0,Math.PI,0);ctx.fill();ctx.strokeStyle='#333';ctx.lineWidth=.8;line(ctx,sx,sy-22,sx,sy-11)}})])}
  for(const s of ST){const u=s.x+(s.nx-s.x)*s.t+.5,v=s.y+(s.ny-s.y)*s.t+.5;{const[X,Y]=P(u,v);if(!vis(X,Y))continue}const sh=th(s.x,s.y)+(th(s.nx,s.ny)-th(s.x,s.y))*s.t;L.push([u+v,()=>lift(sh,()=>dPerson(ctx,u,v,CREW[s.kind].shirt,'#25303f','#e8b88f',s.sw>0?Math.sin(realT*20)*2:Math.sin(s.t*Math.PI*4)*2,false,s.kind))])}
  L.sort((a,b)=>a[0]-b[0]);for(const[,f]of L)f();
  const dk=darkness();ctx.setTransform(dpr,0,0,dpr,0,0);
  if(S.wx.t!=='zon'){ctx.fillStyle=S.wx.t==='regen'?'rgba(50,60,85,.22)':'rgba(90,100,115,.12)';ctx.fillRect(0,0,W,H)}
  if(dk>.02){ctx.fillStyle=`rgba(12,16,48,${dk*.58})`;ctx.fillRect(0,0,W,H);
    ctx.setTransform(dpr*cam.z,0,0,dpr*cam.z,dpr*cam.x,dpr*cam.y);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=dk;
    const glow=(x,y,r,col)=>{if(x+r<vx0||x-r>vx1||y+r<vy0-100||y-r>vy1)return;ctx.drawImage(glowSprite(col),x-r,y-r,2*r,2*r)};
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=tile(x,y);if(t.p&&!t.t&&!t.lb&&hash(x,y)%5===0&&!(x===ENT.x&&y>N-3)){const[a,b]=P(x+.1,y+.1,th(x,y)*HZ);glow(a,b-21,30,'rgba(255,214,140,.55)')}}
    for(const b of S.blds){const d=T[b.type];if(d.kind==='bin'||d.kind==='bench'||b.type==='flowers')continue;const bz=th(b.x,b.y)*HZ;if(b.cells){const[a,q]=P(b.x+.5,b.y+.5,30+bz);glow(a,q,40,'rgba(120,230,230,.5)');continue}
      const[a,q]=P(b.x+d.w/2,b.y+d.h/2,d.top*.55+bz);const col=d.kind==='ride'?(b.broken?'rgba(255,120,60,.45)':'rgba(255,190,110,.6)'):'rgba(255,225,160,.5)';glow(a,q,24+d.w*20,col);
      if(d.kind==='ride'&&!b.broken)for(let i=0;i<6;i++){const ph=(realT*2+i)%6<3;const[lx,ly]=P(b.x+d.w*(i+.5)/6,b.y+d.h,8+(i%2)*4+bz);glow(lx,ly,7,ph?'rgba(255,90,90,.9)':'rgba(255,230,120,.9)')}}
    {const[a,q]=P(ENT.x+.5,ENT.y+.5,58);glow(a,q,46,'rgba(255,180,90,.7)')}
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.setTransform(dpr,0,0,dpr,0,0)}
  drawFX();
  if(S.wx.t==='regen'){ctx.strokeStyle='rgba(205,220,245,.5)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<120;i++){const x=((i*97.3+realT*70)%(W+40))-20,y=((i*53.7+realT*560)%(H+40))-20;ctx.moveTo(x,y);ctx.lineTo(x-4,y+12)}ctx.stroke()}
}
