/* Pretpark Tycoon · Geluid: kermismuziek en effecten (Web Audio) */
/* ---------- geluid ---------- */
const snd=(()=>{let ac=null,mus,sfx,rainSrc=null,rainG=null,mi=0,bi=0,mt=0,bt=0,lastScream=-9;const BEAT=.38;
  const pref=(()=>{try{return Object.assign({m:1,s:1},JSON.parse(localStorage.getItem('pretpark-snd'))||{})}catch(e){return{m:1,s:1}}})();
  const savep=()=>{try{localStorage.setItem('pretpark-snd',JSON.stringify(pref))}catch(e){}};
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const MEL=[[76,1],[79,1],[84,1],[83,2],[79,1],[81,1],[77,1],[74,1],[79,3],[76,1],[79,1],[84,1],[86,2],[84,1],[83,1],[81,1],[79,1],[84,3],
    [81,1],[84,1],[81,1],[79,2],[76,1],[77,1],[79,1],[81,1],[79,3],[74,1],[77,1],[81,1],[79,2],[77,1],[76,1],[74,1],[71,1],[72,3]];
  const CH=[[48,[64,67]],[43,[65,71]],[43,[65,71]],[48,[64,67]],[48,[64,67]],[43,[62,65]],[43,[65,71]],[48,[64,67]],[41,[65,69]],[48,[64,67]],[41,[65,69]],[48,[64,67]],[43,[62,65]],[43,[65,71]],[43,[65,71]],[48,[64,67]]];
  function note(m,t,d,type,vol,dest){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=hz(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.05)}
  function sched(){if(!ac||!pref.m||ac.state!=='running')return;const now=ac.currentTime,ah=now+.4;if(mt<now-.1){mt=bt=now+.05;mi=bi=0}
    while(mt<ah){const[m,b]=MEL[mi];note(m,mt,b*BEAT*.9,'square',.2,mus);note(m+12,mt,b*BEAT*.45,'triangle',.07,mus);mt+=b*BEAT;mi=(mi+1)%MEL.length}
    while(bt<ah){const[bs,ch]=CH[bi];note(bs,bt,BEAT*.9,'triangle',.5,mus);for(let k=1;k<3;k++)for(const m of ch)note(m,bt+k*BEAT,BEAT*.5,'square',.06,mus);bt+=3*BEAT;bi=(bi+1)%CH.length}}
  function init(){try{if(ac){if(ac.state==='suspended')ac.resume();return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ac=new AC();const mg=ac.createGain();mg.gain.value=.8;mg.connect(ac.destination);
    mus=ac.createGain();mus.gain.value=pref.m?.07:0;mus.connect(mg);sfx=ac.createGain();sfx.gain.value=pref.s?.5:0;sfx.connect(mg);setInterval(sched,100);if(S&&S.wx.t==='regen')rain(true)}catch(e){ac=null}}
  const ok=()=>ac&&pref.s&&ac.state==='running';
  function cash(){if(!ok())return;const t=ac.currentTime;note(91,t,.12,'sine',.3,sfx);note(96,t+.08,.28,'sine',.3,sfx)}
  function fix(){if(!ok())return;const t=ac.currentTime;note(81,t,.08,'triangle',.25,sfx);note(88,t+.1,.12,'triangle',.25,sfx)}
  function tada(){if(!ok())return;const t=ac.currentTime;[72,76,79,84].forEach((m,i)=>note(m,t+i*.1,.45,'triangle',.25,sfx))}
  function brk(){if(!ok())return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.setValueAtTime(180,t);o.frequency.exponentialRampToValueAtTime(55,t+.5);g.gain.setValueAtTime(.1,t);g.gain.exponentialRampToValueAtTime(.001,t+.55);o.connect(g);g.connect(sfx);o.start(t);o.stop(t+.6)}
  function scream(delay){if(!ok())return;const t=ac.currentTime+(delay||0);if(t-lastScream<4)return;lastScream=t;
    for(const[f0,v]of[[950,.1],[1250,.06]]){const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter(),lfo=ac.createOscillator(),lg=ac.createGain();o.type='sawtooth';f.type='bandpass';f.frequency.value=1700;f.Q.value=1.5;
      o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*1.2,t+.25);o.frequency.exponentialRampToValueAtTime(f0*.6,t+1.1);lfo.frequency.value=8+Math.random()*3;lg.gain.value=f0*.05;lfo.connect(lg);lg.connect(o.frequency);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.08);g.gain.exponentialRampToValueAtTime(.001,t+1.2);o.connect(f);f.connect(g);g.connect(sfx);o.start(t);o.stop(t+1.3);lfo.start(t);lfo.stop(t+1.3)}}
  function rain(on){if(!ac)return;if(on&&!rainSrc){const len=ac.sampleRate*2,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
      rainSrc=ac.createBufferSource();rainSrc.buffer=buf;rainSrc.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=900;rainG=ac.createGain();rainG.gain.setValueAtTime(0,ac.currentTime);rainG.gain.linearRampToValueAtTime(.12,ac.currentTime+2);rainSrc.connect(f);f.connect(rainG);rainG.connect(sfx);rainSrc.start()}
    else if(!on&&rainSrc){const s=rainSrc;rainG.gain.linearRampToValueAtTime(0,ac.currentTime+1.5);setTimeout(()=>{try{s.stop()}catch(e){}},1700);rainSrc=null}}
  function boom(){if(!ok())return;const t=ac.currentTime,len=ac.sampleRate*.7|0,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();src.buffer=buf;f.type='lowpass';f.frequency.value=700;g.gain.value=.45;src.connect(f);f.connect(g);g.connect(sfx);src.start(t);note(40,t,.5,'sine',.3,sfx)}
  function set(k,v){pref[k]=v;savep();if(!ac)return;if(k==='m')mus.gain.value=v?.07:0;else sfx.gain.value=v?.5:0}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&S)save();if(ac)document.hidden?ac.suspend():ac.resume()});
  document.addEventListener('pointerdown',init,{capture:true});
  return{init,cash,fix,tada,brk,scream,rain,boom,set,pref}})();
