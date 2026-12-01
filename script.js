// Set your ESP32 address here to connect automatically on page load.
// Leave empty to start in demo mode.
// Paste your Firebase Realtime Database URL here (no slash at the end).
// e.g. 'https://your-project-default-rtdb.firebaseio.com'
const FIREBASE_URL = '';

const DEFAULT_ESP32_URL = ''; // e.g. 'http://192.168.1.50'

const $=id=>document.getElementById(id);
const S={steps:0,cars:0,fV:0,sV:0,fA:0,sA:0,fE:0,sE:0,fH:[],sH:[],mode:'demo',url:''};
if(FIREBASE_URL)S.mode='cloud';
const LAMPS=5,STEPS_PER_LAMP=20;
// pages
function route(){const h=(location.hash||'#home').slice(1);const id=['home','footstep','speedbreaker','dashboard','about'].includes(h)?h:'home';
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('on',p.id==='p-'+id));
 document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id));draw();}
addEventListener('hashchange',route);
// lamps
$('lamps').innerHTML=Array.from({length:LAMPS},(_,i)=>`<div class="lamp" id="l${i}">${i+1}</div>`).join('');
function step(){S.steps++;S.fV=2.5+Math.random()*3;S.fA=10+Math.random()*30;S.fE+=S.fV*S.fA/1000*0.002;}
function car(){S.cars++;S.sV=3+Math.random()*4;S.sA=20+Math.random()*50;S.sE+=S.sV*S.sA/1000*0.004;}
$('stepBtn').onclick=step;$('carBtn').onclick=car;
$('cloud').onclick=()=>{if(!FIREBASE_URL){$('src').textContent='Set FIREBASE_URL in script.js first';return}S.mode='cloud'};
$('demo').onclick=()=>{S.mode='demo';$('src').textContent='Demo data'};
$('conn').onclick=()=>{S.url=$('ip').value.replace(/\/$/,'');if(!S.url)return;S.mode='esp';$('src').textContent='Connecting to '+S.url};
function push(a,v){a.push(v);if(a.length>60)a.shift();}
async function tick(){
 if(S.mode==='demo'){if(Math.random()<.6)step();if(Math.random()<.25)car();S.fV*=.8;S.sV*=.8;S.fA*=.8;S.sA*=.8;}
 else if(S.mode==='cloud'){try{const r=await fetch(FIREBASE_URL.replace(/\/$/,'')+'/live.json');const d=await r.json();
  if(!d){$('src').textContent='Waiting for the first reading from the device';}
  else{S.steps=d.steps||0;S.cars=d.cars||0;S.fE=d.fE||0;S.sE=d.sE||0;
   if((Date.now()-d.ts)/1000>15){S.fV=S.sV=S.fA=S.sA=0;$('src').textContent='Device offline. Showing last totals.';}
   else{S.fV=d.fV||0;S.sV=d.sV||0;S.fA=d.fA||0;S.sA=d.sA||0;$('src').textContent='Live from device (cloud)';}}}
  catch(e){$('src').textContent='Cannot reach the cloud database. Check FIREBASE_URL.';}}
 else{try{const r=await fetch(S.url+'/data');const d=await r.json();
  const dt=1/3600;S.steps=d.steps??S.steps;S.cars=d.cars??S.cars;S.fV=d.fV||0;S.fA=d.fA||0;S.sV=d.sV||0;S.sA=d.sA||0;
  S.fE+=S.fV*S.fA/1000*dt;S.sE+=S.sV*S.sA/1000*dt;$('src').textContent='ESP32 live';}
  catch(e){$('src').textContent='ESP32 not reachable. Check the address and Wi-Fi.';}}
 push(S.fH,S.fV);push(S.sH,S.sV);render();
}
function render(){
 const tot=S.fE+S.sE;
 $('homeTotal').textContent=tot.toFixed(3)+' Wh';
 $('fSteps').textContent=S.steps;$('fV').textContent=S.fV.toFixed(2);$('fA').textContent=S.fA.toFixed(1);$('fE').textContent=S.fE.toFixed(3);
 const lit=Math.min(LAMPS,Math.floor(S.steps/STEPS_PER_LAMP));
 for(let i=0;i<LAMPS;i++)$('l'+i).classList.toggle('on',i<lit);
 $('lampTxt').textContent=lit+' of '+LAMPS+' lit ('+STEPS_PER_LAMP+' steps per light)';
 $('sCount').textContent=S.cars;$('sV').textContent=S.sV.toFixed(2);$('sA').textContent=S.sA.toFixed(1);$('sE').textContent=S.sE.toFixed(3);
 $('dE').textContent=tot.toFixed(3);$('dV').textContent=(S.fV+S.sV).toFixed(2);$('dSt').textContent=S.steps;$('dVe').textContent=S.cars;
 const pf=tot?S.fE/tot*100:50;$('shF').style.width=pf+'%';$('shS').style.width=(100-pf)+'%';
 $('shT').textContent='Footsteps '+pf.toFixed(0)+'%, vehicles '+(100-pf).toFixed(0)+'%';
 draw();
}
function line(c,series){const cv=$(c);if(!cv||!cv.offsetWidth)return;const w=cv.width=cv.offsetWidth*devicePixelRatio,h=cv.height=170*devicePixelRatio;
 const x=cv.getContext('2d');x.clearRect(0,0,w,h);const css=getComputedStyle(document.documentElement);x.strokeStyle=css.getPropertyValue('--line');x.lineWidth=1;
 for(let i=1;i<4;i++){x.beginPath();x.moveTo(0,h*i/4);x.lineTo(w,h*i/4);x.stroke();}
 series.forEach(([d,col])=>{x.strokeStyle=css.getPropertyValue(col).trim();x.lineWidth=2.5*devicePixelRatio;x.beginPath();
  d.forEach((v,i)=>{const px=i/59*w,py=h-(v/8)*h*.9-4;i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke();});}
function draw(){line('fC',[[S.fH,'--leaf']]);line('sC',[[S.sH,'--sky']]);line('dC',[[S.fH,'--leaf'],[S.sH,'--sky']]);}
addEventListener('resize',draw);
route();setInterval(tick,1000);tick();
if(DEFAULT_ESP32_URL){S.url=DEFAULT_ESP32_URL;S.mode='esp';$('ip').value=DEFAULT_ESP32_URL;}

// ---- Professional extras: status pill, events log, CO2, CSV export ----
const hist=[['time','steps','footstep_V','footstep_mA','footstep_Wh','vehicles','speedbreaker_V','speedbreaker_mA','speedbreaker_Wh']];
let pS=null,pC=null;
function addLog(t,v){const ul=$('log');if(ul.firstElementChild&&ul.firstElementChild.classList.contains('sub'))ul.innerHTML='';
 const li=document.createElement('li');li.innerHTML='<span>'+t+'</span><span class="sub">'+new Date().toLocaleTimeString()+(v?' · '+v.toFixed(2)+' V':'')+'</span>';
 ul.prepend(li);while(ul.children.length>8)ul.lastChild.remove();}
function extras(){
 const tot=S.fE+S.sE,src=$('src').textContent,bad=/offline|Cannot|not reachable|Waiting|Set FIREBASE/i.test(src);
 $('co2').textContent=(tot*0.0007).toFixed(4)+' kg';$('hSteps').textContent=S.steps;$('hCars').textContent=S.cars;
 $('status').className='pill '+(bad?'off':'on');$('statusTxt').textContent=bad?'Offline':S.mode==='demo'?'Demo':'Live';
 document.querySelectorAll('.upd').forEach(e=>e.textContent='Updated '+new Date().toLocaleTimeString());
 if(pS===null){pS=S.steps;pC=S.cars;}
 if(S.steps>pS){addLog(S.steps-pS>1?'+'+(S.steps-pS)+' steps':'Footstep detected',S.fV);pS=S.steps;}
 if(S.cars>pC){addLog(S.cars-pC>1?'+'+(S.cars-pC)+' vehicles':'Vehicle detected',S.sV);pC=S.cars;}
 hist.push([new Date().toISOString(),S.steps,S.fV.toFixed(2),S.fA.toFixed(1),S.fE.toFixed(5),S.cars,S.sV.toFixed(2),S.sA.toFixed(1),S.sE.toFixed(5)]);
 if(hist.length>3601)hist.splice(1,1);
}
$('csv').onclick=()=>{const b=new Blob([hist.map(r=>r.join(',')).join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='energy-readings.csv';a.click();};
setInterval(extras,1000);
