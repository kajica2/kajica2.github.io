const tunes=[['01','River Steps','90'],['02','Night Bus','96'],['06','Last Tram','128']]
const pages={
 uteba:[['uteba','Practice room'],['Five-Notes-Bb','B♭ guide']],
 vamzh:[['vamzh','D Dorian'],['Seven-Colors-Scorebook','Ionian study']],
 zyzigw:[['zyzigw','Set planner'],['Show-File','Show checklist']],
 rzrgue:[['rzrgue','Bristol Pocket'],['rhodes','Rhodes and Smoke']],
 jxqijh:[['jxqijh','Opening lesson'],['uteba','Five Notes'],['zyzigw','Gig Book']],
 oztdyy:[...tunes,['oztdyy','Track map']],bqxtft:tunes
}
function peek(k){return 'media/'+pages[k][0][0]+'.jpg'}
const viewer=document.createElement('dialog')
viewer.className='viewer'
viewer.setAttribute('aria-label','Enlarged preview')
document.body.append(viewer)
function enlarge(){
 const img=$('.frame img')
 viewer.className='viewer'
 viewer.innerHTML='<button class="close" aria-label="Close enlarged preview" onclick="viewer.close()">✕</button><button class="hint" onclick="viewer.querySelector(\'img\').click()">Tap image to zoom</button>'
 const copy=img.cloneNode()
 copy.onclick=e=>{let rect=copy.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height
 if(viewer.classList.toggle('big'))viewer.scrollTo(x*copy.width-viewer.clientWidth/2,y*copy.height-viewer.clientHeight/2)}
 viewer.append(copy);viewer.showModal();viewer.scrollTo(0,0)
}
let active,raf
function stopMedia(){
 cancelAnimationFrame(raf)
 for(let m of modal.querySelectorAll('video,audio'))m.pause()
}
modal.addEventListener('close',()=>{stopMedia();$('#content').innerHTML=''})
function details(k){
 active=products.find(p=>p.k===k)
 const p=active
 show(`<div class="gallery"><div class="screen"><div class="switches">${pages[k].map((s,i)=>`<button onclick="slide(${i})">${s[1]}</button>`).join('')}</div><div id="sample"></div></div><div class="copy"><h2>${p.title}</h2><p>${p.summary}</p><p>${p.detail}</p><a class="buy" href="${p.url}" target="_blank" rel="noopener">Get on Gumroad · ${p.price}</a></div></div>`)
 slide(0)
}
function slide(i){
 stopMedia()
 const k=active.k,[id,name,bpm]=pages[k][i],clip=bpm&&k==='bqxtft',song=bpm?'media/'+id+'.mp3':(k==='uteba'||k==='jxqijh')?'media/'+k+'.mp3':null
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 document.querySelectorAll('.switches button').forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
 const caption=bpm?name+' · '+bpm+' BPM · '+(clip?'Silent loop. Optional audio from Belgrade After Dark.':'Audio excerpt with a Pulse Prints visual.'):k==='jxqijh'?'Two Bars In · Suite demo':k==='uteba'?'The Late Entrance · 80 BPM':name+' · '+active.title
 $('#sample').innerHTML=`<div class="frame">${bpm?`<video muted playsinline loop controls ${clip&&!reduced?'autoplay':''} poster="media/${id}.jpg" src="media/${id}.mp4" aria-label="${name} motion loop"></video>`:`<img alt="${name} preview" onclick="enlarge()" src="media/${id}.jpg"><button class="expand" onclick="enlarge()">Enlarge</button>`}</div><p class="caption">${caption}</p>${song?`<audio preload="metadata" src="${song}"></audio><div class="sound"><button class="play" aria-label="Play audio preview">▶</button><div class="seek">${peaks[bpm?id:k].map(h=>`<i style="height:${h}%"></i>`).join('')}<input aria-label="Seek audio" type="range" value="0" min="0" max="1000"></div><span class="time"></span></div>`:''}`
 if(!song)return
 const a=$('audio'),v=$('video'),play=$('.play'),seek=$('.seek input'),bars=[...document.querySelectorAll('.seek i')]
 function draw(){
 if(!a.isConnected)return
 let t=a.currentTime/(a.duration||1)
 seek.value=t*1000
 bars.forEach((b,n)=>b.classList.toggle('played',n<bars.length*t))
 $('.time').textContent='0:'+String(Math.floor(a.currentTime)).padStart(2,'0')+' / 0:'+String(Math.round(a.duration||0)).padStart(2,'0')
 }
 function sync(){if(v&&v.duration)v.currentTime=a.currentTime%v.duration}
 function tick(){if(a.isConnected&&!a.paused){draw();raf=requestAnimationFrame(tick)}}
 a.onloadedmetadata=draw
 a.onplay=()=>{play.textContent='Ⅱ';play.setAttribute('aria-label','Pause audio preview');tick()}
 a.onpause=()=>{if(!a.isConnected)return;cancelAnimationFrame(raf);play.textContent='▶';play.setAttribute('aria-label','Play audio preview');if(v&&!clip)v.pause();draw()}
 seek.oninput=()=>{if(a.duration){a.currentTime=seek.value*a.duration/1000;sync();draw()}}
 play.onclick=()=>{if(a.paused){if(a.ended)a.currentTime=0;sync();if(v&&!reduced)v.play().catch(()=>{});a.play().catch(()=>{a.controls=true})}else a.pause()}
 if(v&&!clip)v.onpause=()=>{if(!a.paused)a.pause()}
 draw()
}
