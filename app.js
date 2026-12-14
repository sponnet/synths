const $=id=>document.getElementById(id)
const titles=['Mineral Drift','Alien Rainforest','Subterranean','Biomechanical','Digital Swamp','Dark Ritual','Micro Universe',...scenes.map(scene=>scene[0])]
let page=0
let saved=[]
try{saved=JSON.parse(localStorage.getItem('strata-v1')||'[]')}catch{}
function options(el,items){items.forEach((v,i)=>el.add(new Option(v,i)))}
options($('bank'),titles.concat(saved.map(x=>x.title)))
options($('stem'),labels)
for(let i=-12;i<=12;i++)$('root').add(new Option((i>0?'+':'')+i,i))
let s=preset(),id=0,c,fx,running=false,next=0,bar=0,url
const colors=['#b5a2ff','#80dec1','#ffac75','#f4ce69']
const group=i=>groups.findIndex(g=>g.includes(i))
function startAudio(){
 if(!c)c=new AudioContext()
 if(c.state!=='running')c.resume()
 if(!fx)fx=rack(c,s)
}
function hit(i=id){
 startAudio()
 if(i!==id){id=i;editor()}
 fx.play({id,a:s.voices[id],seed:s.seed},c.currentTime)
 flash(id)
}
function flash(i){
 const el=page===Math.floor(i/12)?$('pads').children[i]:$('sections').children[Math.floor(i/12)]
 el.animate([{backgroundColor:colors[group(i)]+'77'},{backgroundColor:'transparent'}],{duration:420})
}
function draw(canvas,i,full=false){
 const w=canvas.width=full?1440:210,h=canvas.height=full?180:66,ctx=canvas.getContext('2d')
 const sr=full?24000:12000
 const data=twistShot(synth(i,s.voices[i],s.seed,sr),s.twists[i],s.bpm,sr,s.seed)
 ctx.fillStyle=colors[group(i)]
 for(let x=0;x<w;x+=3){
  let max=0
  for(let j=Math.floor(x*data.length/w);j<Math.floor((x+3)*data.length/w);j++)max=Math.max(max,Math.abs(data[j]))
  const y=Math.max(1,max*h*.86)
  ctx.fillRect(x,h/2-y,2,y*2)
 }
}
names.forEach((n,i)=>{
 const b=document.createElement('button')
 b.style.setProperty('--color',colors[group(i)])
 b.innerHTML='<span>'+n+'</span><kbd>'+keys[i%12]+'</kbd><canvas></canvas>'
 b.hidden=i>=12
 b.onclick=()=>hit(i)
 $('pads').append(b)
})
sections.forEach((title,i)=>{
 const b=document.createElement('button')
 b.textContent=title
 b.onclick=()=>{id=i*12;showPage(i);editor()}
 $('sections').append(b)
})
function showPage(n){
 page=n
 ;[...$('sections').children].forEach((el,j)=>el.classList.toggle('active',j===page))
 ;[...$('pads').children].forEach((el,i)=>{
  el.classList.toggle("processed",!!s.twists[i]?.enabled)
  el.hidden=Math.floor(i/12)!==page
  if(!el.hidden)draw(el.querySelector('canvas'),i)
 })
}
function wave(){
 draw($('wave'),id,true)
 draw($('pads').children[id].querySelector('canvas'),id)
 $('pads').children[id].classList.toggle('processed',!!s.twists[id]?.enabled)
 $('duration').textContent=(twistTail(s.twists[id],s.bpm)+length[id]*2**((s.voices[id][1]/100-.5)*3)).toFixed(2)+' s'
}
function dials(el,nms,arr,defaults,update){
 el.replaceChildren()
 nms.forEach((name,i)=>{
  const div=document.createElement('div')
  div.innerHTML='<div class="dial" tabindex="0" role="slider" aria-label="'+name+'" aria-valuemin="0" aria-valuemax="100"><i></i></div><span>'+name+'</span><small></small>'
  el.append(div)
  const d=div.firstChild
  function paint(){
   d.style.setProperty('--rot',arr[i]*2.7+'deg')
   d.setAttribute('aria-valuenow',arr[i])
   div.lastChild.textContent=name==='Pitch'?Math.round((arr[i]-50)*.48)+' st':name==='Pan'?arr[i]-50:arr[i]
  }
  function change(v){arr[i]=Math.round(100*clamp(v/100));paint();update()}
  d.onpointerdown=e=>{
   const y=e.clientY,v=arr[i];d.setPointerCapture(e.pointerId)
   d.onpointermove=e=>change(v+(y-e.clientY)*(e.shiftKey?.2:.8))
  }
  d.onlostpointercapture=()=>d.onpointermove=null
  d.ondblclick=()=>change(defaults[i])
  d.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();change(arr[i]+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1))}}
  paint()
 })
}
let frame
const patchNames=Object.keys(twistPatches)
options($('fxPatch'),['Choose FX…',...patchNames])
$('fxPatch').options[0].disabled=true
options($('fxRate'),twistRates)
function insertEditor(){
 const patch=s.twists[id]??twistPatch()
 const enabled=!!s.twists[id]?.enabled
 const defaults=twistPatch(patch.name)
 function power(on){
  patch.enabled=on;s.twists[id]=patch
  $('fxPatch').selectedIndex=patchNames.indexOf(patch.name)+1
  $('fxEnable').setAttribute('aria-pressed',on)
  $('fxEnable').textContent=on?'On':'Off'
  cancelAnimationFrame(frame);frame=requestAnimationFrame(wave)
 }
 $('fxEnable').setAttribute('aria-pressed',enabled)
 $('fxEnable').textContent=enabled?'On':'Off'
 $('fxEnable').onclick=()=>power(!s.twists[id]?.enabled)
 $('fxPatch').selectedIndex=s.twists[id]?patchNames.indexOf(patch.name)+1:0
 $('fxPatch').onchange=e=>{
  if(e.target.selectedIndex===0)return
  s.twists[id]=twistPatch(patchNames[e.target.selectedIndex-1]);editor();hit()
 }
 $('fxMode').value=patch.mode??'Scatter'
 $('fxMode').onchange=e=>{patch.mode=e.target.value;power(true)}
 $('fxRate').value=patch.rate
 $('fxRate').onchange=e=>{patch.rate=+e.target.value;power(true)}
 $('fxFilter').value=patch.type
 $('fxFilter').onchange=e=>{patch.type=e.target.value;power(true)}
 $('fxWet').value=patch.mix
 $('fxAmount').textContent=patch.mix+'%'
 $('fxWet').oninput=e=>{patch.mix=+e.target.value;$('fxAmount').textContent=patch.mix+'%';power(true)}
 $('fxRoll').onclick=()=>{
  patch.values=patch.values.map((v,i)=>Math.round(100*clamp((v+(Math.random()-.5)*(i===4?30:62))/100)))
  patch.rate=Math.floor(Math.random()*twistRates.length);patch.enabled=true
  s.twists[id]=patch;editor();hit()
 }
 $('fxClear').onclick=()=>{delete s.twists[id];editor()}
 dials($('fxDials'),twistControls,patch.values,defaults.values,()=>power(true))
}
function editor(){
 insertEditor()
 $('description').textContent=expansion[id-12]?.[7]??labels[group(id)]+' · '+names[id]
 $('name').textContent='▶ '+names[id]
 ;[...$('pads').children].forEach((el,i)=>el.classList.toggle('active',i===id))
 $('knobs').parentNode.style.setProperty('--color',colors[group(id)])
 dials($('knobs'),controls,s.voices[id],preset().voices[id],()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(wave)})
 wave()
}
function ui(){
 $('tempo').value=s.bpm;$('seed').value=s.seed;$('root').value=s.root
 $('freeze').classList.toggle('active',s.freeze)
 $('layers').replaceChildren()
 s.layers.forEach((layer,i)=>{
  const div=document.createElement('div')
  div.style.setProperty('--color',colors[i])
  div.innerHTML='<div class="line"><button class="toggle">'+labels[i]+'</button><input type="range" min="0" max="100" aria-label="'+labels[i]+' volume" value="'+layer.gain+'"></div>'
  const btn=div.querySelector('button')
  btn.classList.toggle('active',layer.on)
  btn.onclick=()=>btn.classList.toggle('active',layer.on=!layer.on)
  div.querySelector('input').oninput=e=>layer.gain=+e.target.value
  groups[i].forEach(n=>{
   const b=document.createElement('button')
   b.textContent=names[n];b.className='chip'
   b.classList.toggle('active',layer.ids.includes(n))
   b.onclick=()=>{
    if(layer.ids.includes(n))layer.ids=layer.ids.filter(x=>x!==n)
    else layer.ids.push(n)
    b.classList.toggle('active',layer.ids.includes(n))
   }
   div.append(b)
  })
  $('layers').append(div)
 })
 dials($('macros'),macros,s.m,preset().m,()=>fx?.update(s))
 showPage(Math.floor(id/12))
 editor();fx?.update(s)
}
function stop(){
 running=false;fx?.stop();fx=null;bar=0
 $('play').textContent='▶ Autoplay';$('bar').textContent='STANDBY'
}
function tick(){
 if(!running||next>c.currentTime+.14)return
 next=Math.max(next,c.currentTime+.04)
 fx.schedule(s,bar,next)
 const current=fx
 for(const e of events(s,bar))setTimeout(()=>{if(fx===current)flash(e.id)},1000*(next+e.at-c.currentTime))
 $('bar').textContent='BAR '+(1+(s.freeze?bar%8:bar))
 next+=240/s.bpm;bar++
}
setInterval(tick,35)
$('play').onclick=()=>{
 if(running)return stop()
 startAudio();running=true;next=c.currentTime+.09;bar=0;tick()
 $('play').textContent='■ Stop'
}
$('stop').onclick=stop
$('scope').onclick=()=>hit()
$('reset').onclick=()=>{s.voices[id]=preset().voices[id];editor();hit()}
$('mutate').onclick=()=>{s.voices[id]=s.voices[id].map((x,i)=>i<8?Math.round(15+Math.random()*70):x);editor();hit()}
$('tempo').onchange=e=>{e.target.value=s.bpm=Math.max(50,Math.min(240,Math.round(+e.target.value)));fx?.update(s);wave()}
$('root').onchange=e=>s.root=+e.target.value
$('seed').onchange=e=>{s.seed=Math.min(999999,Math.max(1,Math.round(+e.target.value)));ui()}
$('shuffle').onclick=()=>{s.seed=1+Math.floor(Math.random()*999999);ui()}
$('freeze').onclick=()=>{s.freeze=!s.freeze;bar=0;$('freeze').classList.toggle('active',s.freeze)}
$('bank').onchange=e=>{
 const i=+e.target.value
 s=i<titles.length?preset(i):structuredClone(saved[i-titles.length].s)
 s.twists??={}
 if(s.voices.length<names.length)s.voices.push(...preset().voices.slice(s.voices.length))
 if(i<titles.length)id=i<7?0:([12,19,25,30,35,42,43,47,57,60,61][i-7]??s.layers[0].ids[0])
 bar=0;ui()
}
$('save').onclick=()=>{
 const title=prompt('Name your preset')
 if(!title)return
 const list=saved.concat({title,s:structuredClone(s)})
 try{localStorage.setItem('strata-v1',JSON.stringify(list))}catch{return alert('This browser could not save the preset.')}
 saved=list;$('bank').add(new Option(title,titles.length+saved.length-1));$('bank').selectedIndex=$('bank').length-1
}
$('load').onclick=()=>$('file').click()
$('file').onchange=e=>{
 const f=e.target.files[0];if(!f)return
 if(url)URL.revokeObjectURL(url)
 $('audio').src=url=URL.createObjectURL(f);$('filename').textContent=f.name
}
$('audio').volume=.45
window.onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||['SELECT','INPUT','AUDIO'].includes(e.target.tagName))return
 const i=keys.indexOf(e.key.toUpperCase())
 if(i>=0)hit(page*12+i)
 if(e.key==='Escape'){stop();$('audio').pause()}
}
async function render(shot){
 const state=structuredClone(s),n=id,bars=parseInt($('bars').value),layer=+$('stem').value
 const btn=$(shot?'shot':'render'),old=btn.textContent
 btn.disabled=true;btn.textContent='Rendering…'
 try{
  const dur=shot?twistTail(state.twists[n],state.bpm)+length[n]*2**((state.voices[n][1]/100-.5)*3)+5:bars*240/state.bpm
  // Render the end of the sequence before bar one so tails cross the loop boundary.
  const sr=44100,pre=shot?0:Math.ceil(24*state.bpm/240),offset=Math.round(pre*240/state.bpm*sr)
  const ctx=new OfflineAudioContext(2,offset+Math.round(dur*sr),sr)
  const master=ctx.createGain();master.connect(ctx.destination)
  if(shot){master.gain.setValueAtTime(1,dur-.04);master.gain.linearRampToValueAtTime(0,dur)}
  const r=rack(ctx,state,master)
  if(shot)r.play({id:n,a:state.voices[n],seed:state.seed},0)
  else for(let j=-pre;j<bars;j++){
   r.schedule(state,(j+bars*pre)%bars,(j+pre)*240/state.bpm,layer)
   if(j%4===0)await new Promise(resolve=>setTimeout(resolve,1))
  }
  const b=await ctx.startRendering()
  const a=document.createElement('a')
  a.href=URL.createObjectURL(wav(b,offset));a.download='STRATA-'+(shot?names[n]:(labels[layer]||'mix')+'-'+bars+'bars-'+state.bpm+'bpm')+'-'+state.seed+'.wav'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(e){alert('Export failed. '+e.message)}finally{btn.disabled=false;btn.textContent=old}
}
$('shot').onclick=()=>render(true)
$('render').onclick=()=>render(false)
ui()
