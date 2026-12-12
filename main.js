/* Pretpark Tycoon · Opstarten */
/* ---------- start ---------- */
if('serviceWorker'in navigator&&/github\.io$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
if(!load())fresh();
resize();buildTools();initPark();
setInterval(()=>{updHeader();live();updTut();drawMini()},400);
if(document.fonts)document.fonts.ready.then(()=>document.querySelectorAll('#tools button[data-tool]').forEach(b=>iconFor(b.dataset.tool,b.querySelector('canvas'))));
let last=performance.now();
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;realT+=dt;updFX(dt);if(S.fwPend&&darkness()>.6&&speed)startShow();if(speed)step(dt*speed);draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
setTimeout(()=>addFeed('Tip','Leg een pad, zet er een draaimolen naast en kijk wie er komt!'),800);
