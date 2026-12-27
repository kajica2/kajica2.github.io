const $=id=>document.getElementById(id);
const settings=new URLSearchParams(location.search);
const start='1010100';
let pattern=/^[01]{7}$/.test(settings.get('beat'))?settings.get('beat'):start;
const tempo=Number(settings.get('speed'));
if(Number.isInteger(tempo)&&tempo>=60&&tempo<=240)$('speed').value=tempo;
const pads=Array.from({length:7},(_,i)=>{
  const b=document.createElement('button');
  b.textContent=i+1;b.setAttribute('aria-label','Accent '+(i+1));
  b.onclick=()=>{pattern=pattern.slice(0,i)+(pattern[i]==='1'?'0':'1')+pattern.slice(i+1);draw()};
  $('steps').append(b);return b;
});
function draw(){
  pads.forEach((b,i)=>b.setAttribute('aria-pressed',pattern[i]==='1'));
  $('rate').value='♪ '+$('speed').value+'/min';
  $('status').textContent='';
}
draw();$('speed').oninput=draw;
let audio,timer,pos=0,playing=false;
function tick(){
  if(!playing)return;
  pads.forEach((p,i)=>p.classList.toggle('now',i===pos));
  const t=audio.currentTime,osc=audio.createOscillator(),level=audio.createGain(),on=pattern[pos]==='1';
  osc.frequency.value=on?1050:610;
  level.gain.setValueAtTime(on?.22:.065,t);
  level.gain.exponentialRampToValueAtTime(.0001,t+.06);
  osc.connect(level).connect(audio.destination);osc.start(t);osc.stop(t+.065);
  pos=(pos+1)%7;timer=setTimeout(tick,60000/Number($('speed').value));
}
function stop(){playing=false;clearTimeout(timer);pos=0;pads.forEach(p=>p.classList.remove('now'));$('play').textContent='▶ Play'}
$('play').onclick=async()=>{
  if(playing)return stop();
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    await audio.resume();if(playing)return;
    playing=true;$('play').textContent='■ Stop';tick();
  }catch{stop();$('status').textContent='Audio unavailable. Try another browser.'}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
$('reset').onclick=()=>{stop();pattern=start;$('speed').value=150;draw()};
$('share').onclick=async()=>{
  const url=new URL(location.pathname,location.origin);
  url.searchParams.set('beat',pattern);url.searchParams.set('speed',$('speed').value);
  try{await navigator.clipboard.writeText(url.href);$('status').textContent='Rhythm link copied. Send it to someone to play back.'}
  catch{$('status').textContent='Copy this link: '+url.href}
};
const cards=[...document.querySelectorAll('article')];
for(const category of ['All','Music','Visuals','Practice']){
  const b=document.createElement('button');b.className='filter';b.textContent=category;
  b.setAttribute('aria-pressed',category==='All');
  b.onclick=()=>{
    for(const other of $('filters').children)other.setAttribute('aria-pressed',other===b);
    cards.forEach(card=>card.hidden=category!=='All'&&!card.dataset.type.includes(category));
  };
  $('filters').append(b);
}
$('filters').hidden=false;
