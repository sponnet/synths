const $=id=>document.getElementById(id)
const btn=(parent,text,action)=>{
 const b=document.createElement('button');b.textContent=text;b.onclick=action;parent.append(b);return b
}
let mix=initialMix(),graph,bypass=false
const defaultBpm=168
let kit=0,pattern=0,page=0,bpm=defaultBpm,follow=true,clip=null
let settings=kits.map(k=>k[2].slice()),patterns=loopLibrary.map((_,i)=>loopRows(i)),muted=tracks.map(()=>false)
try{
 const saved=JSON.parse(localStorage.getItem('fault-loops-v2')??localStorage.getItem('fault-loops-v1'))
 if(saved){
  ;({kit,settings,muted}=saved)
  // V1 stored the track tempo and numbered rows. Only V2 has a global BPM.
  const names=saved.names??legacyTracks.map(([name])=>name)
  if(saved.names)bpm=saved.bpm
  pattern=Math.max(0,loopLibrary.findIndex(l=>l.name===names[saved.pattern]))
  patterns=loopLibrary.map(({name},i)=>saved.patterns[names.indexOf(name)]??patterns[i])
  if(saved.mix)mix={...mix,...saved.mix}
  // Migrate untouched all-open sends once. Keep user-edited channels intact.
  mix.channels.forEach((ch,i)=>{
   if(!ch.sends||(!saved.sendVersion&&ch.sends.every(v=>v===100)))ch.sends=defaultSends(i)
  })
  while(settings.length<kits.length)settings.push(kits[settings.length][2].slice())
 }
}catch{}
function save(){
 try{localStorage.setItem('fault-loops-v2',JSON.stringify({kit,pattern,names:loopLibrary.map(l=>l.name),bpm:externalClock?internalTempo:bpm,settings,patterns,muted,mix,sendVersion:2}));$('status').textContent='Saved locally'}
 catch{$('status').textContent='Could not save'}
}
const history=[]
function remember(){
 history.push([pattern,structuredClone(patterns[pattern]),page])
 if(history.length>60)history.shift()
 $('undo').disabled=false
}
let externalClock=false,internalTempo=defaultBpm,midiPhase=0
let context,buffers=[],samples=[],playing=false,next=0,index=0,current=-1,queue=[]
const active=new Set()
// Meters are optional observers. Missing or failing listeners must never stall tick().
const transportEvents=new EventTarget()
function prepare(){
 samples=tracks.map((_,r)=>drum(kit,settings[kit],r));buffers=[]
}
function audio(){
 if(!context){
  context=new AudioContext()
 }
 if(!graph){
  graph=createMixer(context,effectiveMix(),bpm,context.destination,true)
  graph.ready.catch(()=>{$('ccHint').textContent='Crusher unavailable. Open FAULT on localhost or HTTPS in a browser with AudioWorklet support.'})
 }
 if(context.state!=='running')context.resume()
}
function sound(r,level=3,time=context.currentTime,volume=velocity[level],trigger){
 if(!buffers[r]){
  buffers[r]=context.createBuffer(1,samples[r].length,rate)
  buffers[r].copyToChannel(samples[r],0)
 }
 const source=context.createBufferSource(),gain=context.createGain(),pan=context.createStereoPanner()
 source.buffer=buffers[r];pan.pan.value=spread[r];gain.gain.value=volume
 source.connect(gain).connect(pan).connect(graph.inputs[r])
 active.add(source);source.onended=()=>active.delete(source);source.start(time)
 transportEvents.dispatchEvent(new CustomEvent('hit',{detail:{time,trigger}}))
 return source
}
let pending=null
const number=i=>String(i+1).padStart(2,'0')
// Keep only future subdivisions so a held modifier can replace scheduled
// sources without moving the playhead or replaying a track change.
const upcoming=[],held=new Map()
let modifier=null
function renderSlice(slice){
 const {step,half,time,rows,origin}=slice
 const trigger=slice.trigger={...origin}
 const hit=(lane,v)=>slice.sources.push(sound(lane,v,time,undefined,trigger))
 visitHits(rows,step,half,hit)
}
// The editor and the audio scheduler share both halves of each sixteenth.
function visitHits(rows,step,half,hit){
 const beat=step%4,pos=step%16
 if(modifier==='empty'){
  // Sparse offbeats, then short 32nd-note rattles leading into the downbeat.
  const hats=[0,0,1,0,3,1,2,0,0,0,1,0,2,0,1,1,0,0,1,0,3,1,2,1,0,0,1,1,3,2,1,0]
  const v=hats[pos*2+half]
  if(v)hit(3,v)
  if(!half&&rows[4]?.[step]&&!muted[4])hit(4,1)
  return
 }
 if(modifier==='fill'){
  if(half){
   if([3,6,10,12,13,14].includes(pos))hit(pos===6||pos===12?5:2,1)
   return
  }
  // Anchor the roll to the loop's kick accents, opening space before beat one.
  if(!muted[0]&&rows[0][step]&&beat===0)hit(0,rows[0][step])
  const lanes=[5,2,2,5,2,3,5,2,5,5,2,3,2,5,2,2]
  hit(lanes[pos],[2,1,2,2,3,1,2,1,3,2,2,2,3,2,2,3][pos])
  if(beat===2)hit(3,2)
  return
 }
 if(!half)rows.forEach((row,r)=>{if(row[step]&&!muted[r])hit(r,row[step])})
}
function refreshModifier(){
 const mode=Array.from(held.values()).at(-1)??null
 if(mode===modifier)return
 modifier=mode
 for(const name of ['empty','fill'])$(name).setAttribute('aria-pressed',mode===name)
 const now=context.currentTime
 for(const slice of upcoming){
  if(slice.time<=now)continue
  slice.trigger.cancelled=true
  for(const src of slice.sources)src.stop()
  slice.sources=[]
  renderSlice(slice)
 }
 transportEvents.dispatchEvent(new Event('modifier'))
}
function playStep(step,time,clockTime){
 if(step===0&&pending!==null){
  pattern=pending;pending=null;page=0
  requestAnimationFrame(()=>{showPattern();save()})
 }
 const now=context.currentTime
 while(upcoming.length&&upcoming[0].time<=now)upcoming.shift()
 const at=clockTime??(performance.now()+1000*(time-now))
 for(const half of [0,1]){
  const offset=half*7.5/bpm
  const origin={source:clockTime===undefined?'Seq':'Clock',at:at+offset*1000}
  const slice={step,half,time:time+offset,rows:patterns[pattern],origin,sources:[]}
  upcoming.push(slice)
  renderSlice(slice)
 }
}
function showStep(step){
 current=step
 if(step%16===0)showStatus()
 if(follow&&page!==(current>>4)){page=current>>4;paint()}
 else position()
}
function tick(){
 if(!playing||externalClock)return
 const now=context.currentTime,dt=15/bpm
 if(next<now-.15)next=now+.01
 while(next<now+.085){
  if(index===0&&pending!==null&&next>now+.032)break
  playStep(index,next)
  queue.push({time:next,step:index})
  next+=dt;index=(index+1)%128
 }
 while(queue.length&&queue[0].time<=now){
  showStep(queue.shift().step)
 }
}
setInterval(tick,18)
function pause(reset=false){
 if(playing)index=queue[0]?.step??index
 transportEvents.dispatchEvent(new CustomEvent('pause',{detail:reset}))
 playing=false;upcoming.length=0;held.clear();refreshModifier()
 queue=[];current=-1;$('play').textContent='▶ Start'
 active.forEach(s=>s.stop())
 if(reset){pending=null;midiPhase=0;graph?.dispose();graph=null;index=0;page=0;paint()}
 position();showStatus()
}
function toggle(){
 if(playing)return pause()
 if(externalClock)return midiStart(false)
 audio()
 playing=true;next=context.currentTime+.035;$('play').textContent='Ⅱ Pause';tick()
}
$('play').onclick=toggle
$('stop').onclick=()=>{pause(true)}
$('resetDefaults').onclick=()=>{
 if(!confirm('Reset FAULT to defaults? This stops playback and clears all loop edits, kit settings, tempo, mutes, mixer settings and MIDI mappings saved in this browser. This cannot be undone.'))return
 pause(true)
 try{
  localStorage.removeItem('fault-loops-v2')
  localStorage.removeItem('fault-loops-v1')
  localStorage.removeItem('fault-midi')
 }catch{
  $('status').textContent='Could not clear saved settings'
  return
 }
 location.reload()
}
$('bpm').value=bpm
$('bpm').onchange=e=>{e.target.value=bpm=Math.max(60,Math.min(220,Math.round(+e.target.value||defaultBpm)));updateMix();save()}
function waveform(canvas,sound){
 const ctx=canvas.getContext('2d'),w=canvas.width=360,h=canvas.height=94
 ctx.fillStyle=kitTones[Array.from($('kits').children).indexOf(canvas.parentElement)]
 for(let x=0;x<w;x+=2){
  let min=0,max=0
  for(let i=Math.floor(x*sound.length/w);i<Math.floor((x+2)*sound.length/w);i++){
   min=Math.min(min,sound[i]);max=Math.max(max,sound[i])
  }
  ctx.fillRect(x,h/2-max*43,1.7,1+(max-min)*43)
 }
}
const kitTones=[...tones,'#f8eaaf','#96d9c8','#f89984','#adbbff','#d6e47d','#a2d8ec','#e792ab','#e9c085','#ad99d9','#eab698','#84c9cb','#a7dc93','#e9bc6c','#91b5ea','#f08a72','#89e1be','#cfb4eb']
kits.forEach(([name,desc],k)=>{
 const b=btn($('kits'),'',()=>{
  kit=k;choose();save()
  if(!playing){audio();sound(0)}
 })
 b.style.setProperty('--tone',kitTones[k])
 b.innerHTML='<b>'+name+'</b><canvas></canvas><small>'+desc+'</small>'
 waveform(b.querySelector('canvas'),drum(k,settings[k],0))
})
function choose(){
 prepare()
 Array.from($('kits').children).forEach((el,k)=>el.setAttribute('aria-pressed',kit===k))
 $('params').replaceChildren()
 drumMacros.forEach((name,j)=>{
  const label=document.createElement('label')
  label.innerHTML=name+'<output></output><input type="range" min="0" max="100">'
  const input=label.lastChild,value=label.querySelector('output')
  const show=()=>value.textContent=j===0?(38.5*2**((input.value/100-.5)*1.5)).toFixed(1)+' Hz':input.value
  input.value=settings[kit][j];show()
  input.oninput=()=>{
   settings[kit][j]=+input.value;show();prepare()
   waveform($('kits').children[kit].querySelector('canvas'),samples[0])
  }
  input.onchange=()=>{save();if(!playing){audio();sound(j===5?1:0)}}
  input.ondblclick=()=>{input.value=kits[kit][2][j];input.oninput();input.onchange()}
  $('params').append(label)
 })
}
function setFollow(v){follow=v;$('follow').classList.toggle('on',v)}
function selectBar(b){
 page=b
 if(playing)setFollow(false)
 else if(!externalClock)index=b*16
 paint()
}
$('follow').onclick=()=>{setFollow(!follow);if(follow&&current>=0){page=current>>4;paint()}}
function selectTrack(i){
 if(playing){
  pending=i===pattern?null:i
  showStatus();return
 }
 pending=null;pattern=i;index=page=0
 showPattern();save()
}
function launchTrack(i){
 pause()
 selectTrack(i)
 toggle()
 showStatus()
}
const loopButtons=loopLibrary.map(({alternate},i)=>{
 const b=btn($('loops'),number(i),()=>selectTrack(i))
 b.ondblclick=()=>launchTrack(i)
 b.title='Double-click to start from bar 1'
 b.setAttribute('aria-label','Track '+number(i)+(alternate?' · Alternate':''))
 const canvas=document.createElement('canvas')
 canvas.width=272;canvas.height=24
 b.append(canvas)
 if(alternate)b.className='alternate'
 return b
})
function showAlternates(show){
 $('loops').classList.toggle('expanded',show)
 $('alternates').setAttribute('aria-pressed',show)
 $('alternates').textContent=show?'Hide alternates':'Show alternates'
 $('loops').scrollTop=show?$('loops').scrollHeight:0
}
$('alternates').onclick=()=>showAlternates(!$('loops').classList.contains('expanded'))
if(loopLibrary[pattern].alternate)showAlternates(true)
else $('loops').scrollTop=loopButtons[pattern].offsetTop
function drawLoop(i){
 const ctx=loopButtons[i].querySelector('canvas').getContext('2d')
 ctx.clearRect(0,0,272,24)
 patterns[i].forEach((row,r)=>{
  ctx.fillStyle=tones[r]
  row.forEach((v,k)=>{
   ctx.globalAlpha=v?.25+.25*v:.07
   ctx.fillRect(2*k+2*(k>>4),r*4,2,3)
  })
 })
}
function showStatus(){
 $('now').textContent=(playing?'Playing ':'Track ')+number(pattern)+' · '+(1+(Math.max(0,current)>>4))+'/8'
 $('cancel').hidden=pending===null
 $('upNext').textContent=pending===null?'':'Next → '+number(pending)
 loopButtons.forEach((b,i)=>{
  b.setAttribute('aria-pressed',i===pattern)
  b.classList.toggle('queued',i===pending)
 })
}
$('cancel').onclick=()=>{pending=null;showStatus()}
$('matchKit').onclick=()=>{
 kit=loopLibrary[pattern].kit;choose();save()
 if(!playing){audio();sound(0)}
}
function showPattern(){
 $('editing').textContent='Track '+number(pattern)+' · 8 bars'
 const match=loopLibrary[pattern].kit
 $('matchKit').hidden=match===undefined
 if(match!==undefined)$('matchKit').textContent='Load '+kits[match][0]+' kit'
 showStatus();paint()
}
loopButtons.forEach((_,i)=>drawLoop(i))
const bars=Array.from({length:8},(_,b)=>{
 const el=btn($('bars'),String(b+1).padStart(2,'0'),()=>selectBar(b))
 el.append(document.createElement('canvas'));return el
})
const grid=$('grid'),heads=[],cells=[],muteButtons=[]
grid.append(document.createElement('span'))
for(let i=0;i<16;i++){
 const h=document.createElement('small');h.textContent=i+1;grid.append(h);heads.push(h)
}
tracks.forEach((name,r)=>{
 const label=document.createElement('div');label.className='track';grid.append(label)
 const mute=btn(label,'M',()=>{muted[r]=!muted[r];paint();save()})
 mute.title='Mute '+name;muteButtons.push(mute)
 const pad=btn(label,name,event=>{audio();sound(r,3,context.currentTime,velocity[3],{source:'Pad',at:event.timeStamp})})
 pad.style.color=tones[r]
 cells[r]=Array.from({length:16},(_,i)=>{
  const el=btn(grid,'',e=>change(e.shiftKey?3:2))
  el.className='cell';el.style.setProperty('--tone',tones[r])
  function change(v){
   remember()
   const row=patterns[pattern][r],j=page*16+i
   row[j]=row[j]===v?0:v
   if(!playing&&row[j]){audio();sound(r,row[j])}
   paint();save()
  }
  el.oncontextmenu=e=>{e.preventDefault();change(1)}
  return el
 })
})
function position(){
 const bar=current>>4
 bars.forEach((el,b)=>el.classList.toggle('live',b===bar))
 heads.forEach((h,i)=>{
  const on=bar===page&&i===current%16
  h.classList.toggle('now',on);cells.forEach(row=>row[i].classList.toggle('now',on))
 })
}
function paint(){
 drawLoop(pattern)
 const rows=patterns[pattern]
 $('page').textContent='Bar '+(page+1)+' / 8'
 bars.forEach((el,b)=>{
  el.setAttribute('aria-pressed',b===page)
  const canvas=el.lastChild,ctx=canvas.getContext('2d')
  canvas.width=160;canvas.height=52
  rows.forEach((row,r)=>{
   for(let j=0;j<16;j++){
    const v=row[16*b+j]
    ctx.fillStyle=v&&!muted[r]?tones[r]:'#363734'
    ctx.fillRect(j*10,r*9,8,7)
   }
  })
 })
 paintCells()
 position()
}
transportEvents.addEventListener('modifier',paintCells)
function paintCells(){
 const rows=patterns[pattern]
 grid.classList.toggle('variation',!!modifier)
 cells.forEach((row,r)=>{
  muteButtons[r].setAttribute('aria-pressed',muted[r])
  row.forEach((el,i)=>{
   const v=rows[r][page*16+i]
   if(el.firstChild)el.replaceChildren()
   el.dataset.v=v;el.classList.toggle('muted',muted[r])
   el.setAttribute('aria-label',tracks[r]+' '+(i+1)+' '+['off','soft','on','accent'][v])
  })
 })
 if(!modifier)return
 for(let i=0;i<16;i++){
  for(const half of [0,1]){
   visitHits(rows,page*16+i,half,(r,v)=>{
    const el=cells[r][i]
    const mark=document.createElement('span')
    mark.className=half?'late':'early'
    mark.dataset.level=v
    el.append(mark)
    el.setAttribute('aria-label',el.getAttribute('aria-label')+', live hit '+(half?'second':'first')+' half')
   })
  }
 }
}
$('copy').onclick=()=>{clip=patterns[pattern].map(row=>row.slice(page*16,page*16+16));$('paste').disabled=false;$('status').textContent='Bar copied'}
function changeBar(data){
 remember();patterns[pattern].forEach((row,r)=>row.splice(page*16,16,...data[r]));paint();save()
}
$('paste').onclick=()=>changeBar(clip)
$('clear').onclick=()=>changeBar(tracks.map(()=>Array(16).fill(0)))
$('reset').onclick=()=>{remember();patterns[pattern]=loopRows(pattern);paint();save()}
$('undo').onclick=()=>{
 const [p,rows,b]=history.pop();patterns[p]=rows;drawLoop(p);if(!playing){pattern=p;page=b;pending=null;index=0}
 $('undo').disabled=!history.length;showPattern();save()
}
async function download(dryOnly){
 const button=$(dryOnly?'dryExport':'export'),title=button.textContent
 button.disabled=true;button.textContent='Rendering…'
 try{
  const a=document.createElement('a')
  a.download=['FAULT',kits[kit][0],'Track'+number(pattern),bpm+'bpm',dryOnly?'Dry':'Mix'].join('-')+'.wav'
  const blob=dryOnly?encodeDry(dryLoop(samples,patterns[pattern],muted,bpm))
   :await renderMix(samples,patterns[pattern],muted,structuredClone(effectiveMix()),bpm)
  a.href=URL.createObjectURL(blob)
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(err){$('status').textContent=err.message}
 finally{button.disabled=false;button.textContent=title}
}
$('export').onclick=()=>download(false)
$('dryExport').onclick=()=>download(true)
function hold(id,mode){
 if(!playing)return
 held.set(id,mode)
 refreshModifier()
}
function release(id){
 if(held.delete(id))refreshModifier()
}
for(const mode of ['empty','fill']){
 const button=$(mode)
 button.onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault()
  button.setPointerCapture(e.pointerId)
  hold(e.pointerId,mode)
 }
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>release(e.pointerId)
 button.oncontextmenu=e=>e.preventDefault()
 button.onkeydown=e=>{
  if(e.code==='Space'||e.code==='Enter'){
   e.preventDefault();e.stopPropagation()
   if(!e.repeat)hold(e.code,mode)
  }
 }
}
window.addEventListener('keyup',e=>release(e.code))
function releaseAll(){held.clear();refreshModifier()}
window.addEventListener('blur',releaseAll)
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll()})
window.onkeydown=e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||['INPUT','SELECT'].includes(e.target.tagName))return
 if(!e.altKey&&(e.code==='KeyE'||e.code==='KeyF'))hold(e.code,e.code==='KeyE'?'empty':'fill')
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(/^[1-8]$/.test(e.key))selectBar(+e.key-1)
}
const fxKnobs=new Map()
choose();showPattern();buildMixer()

function effectiveMix(){
 if(!bypass)return mix
 return {...mix,channels:mix.channels.map((ch,i)=>({...ch,on:i===0})),echo:0,space:0,comp:false,fxOff:true}
}
function updateMix(){graph?.update(effectiveMix(),bpm)}
function buildMixer(){
 const panel=$('mixer')
 panel.replaceChildren()
 $('masterRack').replaceChildren()
 $('performance').replaceChildren()
 fxKnobs.clear()
 function control(parent,obj,key,name,lo=0,hi=100,format=x=>x){
  const box=document.createElement('label')
  const rotary=document.createElement('div')
  rotary.className='rotary'
  rotary.tabIndex=0;rotary.setAttribute('role','slider')
  rotary.setAttribute('aria-label',name)
  rotary.setAttribute('aria-valuemin',lo);rotary.setAttribute('aria-valuemax',hi)
  const send=Array.isArray(obj)
  const sendIndex=send?mix.channels.findIndex(ch=>ch.sends===obj):-1
  if(send){
   const destination=channelNames[sendIndex]
   box.style.setProperty('--accent',tones[key])
   rotary.setAttribute('aria-label',name+' → '+destination)
   rotary.title=name+' → '+destination+' · Drag up or down · Double-click to reset to '+defaultSends(sendIndex)[key]+'%'
  }
  const log=!send&&key.endsWith('Hz')
  const norm=x=>log?Math.log(x/lo)/Math.log(hi/lo):(x-lo)/(hi-lo)
  const val=t=>Math.round(log?lo*(hi/lo)**t:lo+t*(hi-lo))
  const output=document.createElement('output')
  const defaults=initialMix(),idx=mix.channels.indexOf(obj)
  function show(){
   rotary.style.setProperty('--angle',270*norm(obj[key])+'deg')
   rotary.setAttribute('aria-valuenow',obj[key])
   output.textContent=format(obj[key])
   rotary.setAttribute('aria-valuetext',output.textContent)
  }
  function change(n){obj[key]=Math.max(lo,Math.min(hi,n));show();updateMix();save()}
  rotary.onpointerdown=e=>{
   e.preventDefault();rotary.setPointerCapture(e.pointerId)
   const y=e.clientY,t=norm(obj[key])
   rotary.onpointermove=ev=>change(val(t+(y-ev.clientY)/(ev.shiftKey?620:140)))
  }
  rotary.onlostpointercapture=()=>rotary.onpointermove=null
  rotary.ondblclick=()=>change(send?defaults.channels[sendIndex].sends[key]:(idx<0?defaults:defaults.channels[idx])[key])
  rotary.onkeydown=e=>{
   if(e.key==='Home'||e.key==='End'){e.preventDefault();change(e.key==='Home'?lo:hi);return}
   if(!e.key.startsWith('Arrow'))return
   e.preventDefault()
   change(obj[key]+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)*(log&&!e.shiftKey?10:1))
  }
  box.append(rotary,name,output);parent.append(box);show()
  if(parent.closest('#performance')){
   const unit=document.createElement('div')
   const learnButton=btn(unit,'Learn',()=>armCC(key))
   learnButton.setAttribute('aria-label','MIDI learn '+name)
   learnButton.oncontextmenu=e=>{e.preventDefault();clearCC(key)}
   unit.prepend(box);parent.append(unit)
   fxKnobs.set(key,{button:learnButton,apply:v=>{
    mix[key]=val(v/127);show();updateMix()
   }})
  }
 }
 function strip(color,container=panel){
  const section=document.createElement('div')
  section.style.setProperty('--accent',color)
  section.className='strip'
  container.append(section)
  return section
 }
 function row(parent){
  const el=document.createElement('div');el.className='dials';parent.append(el);return el
 }
 const hz=x=>x+' Hz',db=x=>(x>0?'+':'')+x+' dB'
 function switches(){
  $('compressor').setAttribute('aria-pressed',effectiveMix().comp)
  $('bypass').setAttribute('aria-pressed',bypass)
  panel.querySelectorAll('.route').forEach((el,i)=>el.setAttribute('aria-pressed',effectiveMix().channels[i].on))
  updateMix()
 }
 mix.channels.forEach((ch,i)=>{
  const box=strip(['#c3c6c1','#ff905d','#a9e3be','#c9afff'][i])
  const sends=row(box)
  sends.classList.add('sends')
  tracks.forEach((name,r)=>control(sends,ch.sends,r,name,0,100,v=>v+'%'))
  const button=btn(box,channelNames[i],()=>{
   if(!bypass||i)ch.on=bypass||!ch.on;bypass=false;switches();save()
  })
  button.className='route';button.title=channelInfo[i]
  const knobs=row(box)
  if(i)control(knobs,ch,'drive','Drive')
  if(i===2)control(knobs,ch,'midHz','Mid Hz',100,1600,hz)
  else if(i)control(knobs,ch,'tone','Tone',0,100,x=>hz(band(i,x)))
  control(knobs,ch,'level','Level')
  if(i===2){
   box.id='pqCard'
   const eq=document.createElement('div')
   eq.className='pqEq';box.append(eq)
   const eqRow=row(eq)
   for(const [key,name] of [['low','Low'],['mid','Middle'],['high','High'],['presence','Presence']])control(eqRow,ch,key,name,-18,18,db)
   control(eqRow,ch,'highHz','High Hz',500,8000,hz)
   const presets=document.createElement('div')
   presets.className='pqPresets'
   eq.append(presets)
   for(const [name,f] of [['Hollow',365],['Bark',730],['Bite',1360]]){
    const button=btn(presets,name,()=>{
     ch.midHz=f;ch.on=true;bypass=false;buildMixer();save()
    })
    button.title='Mid frequency · '+hz(f)
   }
  }
 })
 const period=i=>fxPeriods[i]+' beats'
 const controlsFX=[
  ['Low-pass','#87e8c7',[['lpHz','Cutoff',35,20000,hz],['lpRes','Resonance',0,12,db],['lpMix','LP mix']]],
  ['High-pass','#87c7e8',[['hpHz','HP cutoff',20,12000,hz],['hpRes','HP resonance',0,12,db],['hpMix','HP mix']]],
  ['Band-pass','#b5a2ff',[['bpHz','Center',45,16000,hz],['bpQ','Q',1,120,x=>(x/10).toFixed(1)],['bpMix','BP mix']]],
  ['Phaser','#db9de4',[['phaseRate','Sweep',0,7,period],['phaseDepth','Depth'],['phaseMix','Phase mix']]],
  ['Flanger','#75d8dd',[['flangeRate','Cycle',0,7,period],['flangeDepth','Width'],['flangeFeed','Feedback'],['flangeMix','Flange mix']]],
  ['Saturation','#ffad69',[['grit','Grit'],['gritMix','Drive mix']]],
  ['Overdrive','#ff9664',[['odGain','Gain'],['odTone','Color'],['odMix','OD mix']]],
  ['Crusher','#ff8165',[['crushBits','Bits',2,16,x=>x+' bit'],['crushHold','Hold',1,64,x=>x+'×'],['crushPush','Push'],['crushMix','Crush mix']]]
 ]
 for(const [name,color,params] of controlsFX){
  const module=strip(color,$('performance'))
  const title=document.createElement('b');title.textContent=name;module.append(title)
  const dials=row(module)
  for(const [key,label,lo,hi,format] of params)control(dials,mix,key,label,lo,hi,format??(x=>x+'%'))
 }
 $('fxBypass').setAttribute('aria-pressed',mix.fxOff)
 $('fxBypass').onclick=()=>{mix.fxOff=!mix.fxOff;$('fxBypass').setAttribute('aria-pressed',mix.fxOff);updateMix();save()}
 $('fxReset').onclick=()=>{Object.assign(mix,performanceDefaults);buildMixer();save()}
 if(window.refreshCC)refreshCC()
 const master=strip('#ffca76',$('masterRack'))
 master.classList.add('master')
 const head=document.createElement('div');head.className='row'
 head.innerHTML='<b>Master</b><span class="grow"></span><select aria-label="Delay sync"><option value=".25">1/16</option><option value=".5">1/8</option><option value=".75">1/8 ·</option><option value="1">1/4</option></select>'
 master.append(head)
 const select=head.querySelector('select')
 select.selectedIndex=[.25,.5,.75,1].indexOf(mix.division)
 select.onchange=()=>{mix.division=+select.value;updateMix();save()}
 const knobs=row(master)
 for(const [key,label] of [['echo','Delay'],['feedback','Feed'],['space','Reverb'],['tail','Air'],['master','Out']])control(knobs,mix,key,label)
 const dynamics=strip('#8ee4c5',$('masterRack'))
 dynamics.classList.add('dynamics')
 const comp=btn(dynamics,'Compressor',()=>{
  mix.comp=!mix.comp;bypass=false;switches();save()
 })
 comp.id='compressor'
 const controls=row(dynamics)
 control(controls,mix,'threshold','Threshold',-36,0,db)
 control(controls,mix,'ratio','Ratio',1,20,x=>x+':1')
 control(controls,mix,'attack','Attack',1,60,x=>x+' ms')
 control(controls,mix,'release','Release',20,600,x=>x+' ms')
 $('bypass').onclick=()=>{bypass=!bypass;switches()}
 $('pulse').onclick=()=>{
  kit=6;selectTrack(loopLibrary.findIndex(l=>l.source===8))
  if(!playing&&!externalClock)page=index=0
  bypass=false
  const previous=mix.channels
  mix=initialMix();mix.channels[3].on=true
  mix.channels.forEach((ch,i)=>ch.sends=previous[i].sends)
  choose();showPattern();buildMixer();save()
 }
 switches()
}
