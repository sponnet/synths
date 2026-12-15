const $=id=>document.getElementById(id)
const pairings=[
 ['Choir Collapse','Hollow climb'],
 ['Bent Parade','Pressure roll'],
 ['Electric Choir','Arc drive'],
 ['Cable Tension','Dome pulse'],
 ['Last Resonance','Final release']
].map(([scene,pattern])=>{
 const index=phrases.findIndex(p=>p[0]===pattern)
 return {scene:scenes.findIndex(s=>s[0]===scene)+7,pattern:index,kit:phrases[index][3],bpm:phrases[index][2]}
})
for(const [id,items] of [['scene',titles],['pattern',phrases.map(p=>p[0])],['kit',kits.map(k=>k[0])]]){
 items.forEach((name,i)=>$(id).add(new Option(name,i)))
}
const channels=['s','f']
let ctx,master,choice,state,samples,live,active,queued,playing=false,revision=0
const buses=[]
function audio(){
 if(!ctx){
  ctx=new AudioContext()
  master=ctx.createDynamicsCompressor()
  master.threshold.value=-6;master.ratio.value=12;master.attack.value=.003
  master.connect(ctx.destination)
  for(const id of channels){
   const gain=ctx.createGain(),scope=ctx.createAnalyser()
   scope.fftSize=1024
   gain.connect(scope).connect(master)
   buses.push({gain,scope,data:new Float32Array(scope.fftSize)})
  }
  levels()
 }
 if(ctx.state!=='running')ctx.resume()
}
function levels(){
 channels.forEach((id,i)=>{
  const muted=$(id+'Mute').getAttribute('aria-pressed')==='true',level=+$(id+'Level').value
  $(id+'Value').textContent=level+'%'
  $(id+'Mute').textContent=muted?'Unmute':'Mute'
  buses[i]?.gain.gain.setTargetAtTime(muted?0:level/100,ctx.currentTime,.009)
 })
}
for(const id of channels){
 $(id+'Level').oninput=levels
 $(id+'Mute').onclick=e=>{
  const b=e.currentTarget
  b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
  levels()
 }
}
function clearPads(){
 live?.strata?.stop()
 live?.fault?.dispose()
 live=null
}
function hit(i,n){
 audio()
 live??={}
 if(i===0){
  live.strata??=rack(ctx,state,buses[0].gain)
  live.strata.play({id:n,a:state.voices[n],seed:state.seed},ctx.currentTime)
 }else{
  live.fault??=createMixer(ctx,initialMix(),choice.bpm,buses[1].gain)
  const src=ctx.createBufferSource(),pan=ctx.createStereoPanner()
  src.buffer=ctx.createBuffer(1,samples[n].length,rate)
  src.buffer.copyToChannel(samples[n],0)
  pan.pan.value=spread[n]
  src.connect(pan).connect(live.fault.inputs[n])
  src.start()
 }
}
function pads(i,ids){
 const parent=$(channels[i]+'Pads')
 parent.replaceChildren()
 for(const n of ids){
  const button=document.createElement('button')
  button.textContent=(i?tracks:names)[n]
  button.onpointerdown=e=>{if(e.button===0)hit(i,n)}
  button.onclick=e=>{if(!e.detail)hit(i,n)}
  parent.append(button)
 }
}

// Print two complete cycles. Keep the second so delay and room tails wrap around.
// Both stems have exactly the same sample count, including at fractional beat lengths.
async function renderLoops(config,s,drums,token){
 const size=Math.round(rate*1920/config.bpm),latency=Math.floor(rate*.006)
 const drumCtx=new OfflineAudioContext(2,size*2+latency,rate)
 const graph=createMixer(drumCtx,initialMix(),config.bpm)
 const rows=sequence(config.pattern)
 graph.inputs.forEach((input,i)=>{
  const src=drumCtx.createBufferSource()
  src.buffer=dryLoop(drums,rows,[],config.bpm,i)
  src.loop=true;src.connect(input);src.start()
 })
 const textureCtx=new OfflineAudioContext(2,size*2,rate)
 const texture=rack(textureCtx,s)
 for(let bar=0;bar<16;bar++){
  if(token!==revision)return
  texture.schedule(s,bar,bar*size/(8*rate))
  // Yield between bars so a new selection can supersede an expensive render.
  await new Promise(resolve=>setTimeout(resolve,0))
 }
 const rendered=await Promise.all([textureCtx.startRendering(),drumCtx.startRendering()])
 return rendered.map(buffer=>{
  const loop=new AudioBuffer({numberOfChannels:2,length:size,sampleRate:rate})
  for(let ch=0;ch<2;ch++)loop.copyToChannel(buffer.getChannelData(ch).subarray(buffer.length-size),ch)
  return loop
 })
}
const cache=new Map()
function release(group){
 if(group)for(const {src,gain} of group.nodes){src.stop();gain.disconnect()}
}
function advance(){
 if(queued&&ctx.currentTime>=queued.start){
  release(active);active=queued;queued=null
  $('status').textContent='Playing · '+active.bpm+' BPM'
 }
}
function cancelQueue(){
 advance()
 if(!queued)return
 release(queued);queued=null
 for(const {gain} of active.nodes){
  gain.gain.cancelScheduledValues(ctx.currentTime)
  gain.gain.setTargetAtTime(1,ctx.currentTime,.003)
 }
}
async function launch(){
 const token=++revision,key=JSON.stringify(choice)
 cancelQueue()
 $('status').textContent='Preparing · '+choice.bpm+' BPM'
 try{
  const loops=cache.get(key)??await renderLoops(choice,state,samples,token)
  if(token!==revision||!playing)return
  cache.set(key,loops)
  if(cache.size>5)cache.delete(cache.keys().next().value)
  // Use the old bar duration to find a downbeat, then restart both voices there.
  const earliest=ctx.currentTime+.06
  const start=active?active.start+Math.ceil((earliest-active.start)/active.bar)*active.bar:earliest
  const nodes=loops.map((buffer,i)=>{
   const src=ctx.createBufferSource(),gain=ctx.createGain()
   src.buffer=buffer;src.loop=true
   src.connect(gain).connect(buses[i].gain)
   gain.gain.setValueAtTime(0,start)
   gain.gain.linearRampToValueAtTime(1,start+.003)
   src.start(start)
   return {src,gain}
  })
  if(active)for(const {gain} of active.nodes){
   gain.gain.setValueAtTime(1,start-.008)
   gain.gain.linearRampToValueAtTime(0,start)
  }
  queued={nodes,start,bar:loops[0].duration/8,bpm:choice.bpm}
  $('status').textContent=active?'Queued · next bar':'Starting…'
 }catch(error){
  if(token!==revision)return
  stop();$('status').textContent='Could not start audio. Try again.'
  console.error(error)
 }
}
function stop(){
 playing=false;revision++
 release(queued);release(active);queued=active=null
 clearPads()
 $('play').textContent='▶ Play';$('status').textContent='Ready'
}
function toggle(){
 if(playing)return stop()
 audio();playing=true;$('play').textContent='■ Stop';launch()
}
function select(config){
 clearPads()
 choice={...config}
 for(const id of ['scene','kit','pattern'])$(id).value=choice[id]
 $('tempo').value=choice.bpm
 state=preset(choice.scene);state.bpm=choice.bpm;state.freeze=true
 samples=tracks.map((_,r)=>drum(choice.kit,kits[choice.kit][2],r))
 pads(0,state.layers.flatMap(layer=>layer.ids));pads(1,tracks.map((_,i)=>i))
 pairings.forEach((p,i)=>$('pairs').children[i].setAttribute('aria-pressed',Object.keys(p).every(k=>p[k]===choice[k])))
 if(playing)launch()
}
pairings.forEach((p,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<small>0'+(i+1)+'<span>'+p.bpm+' BPM</span></small><b>'+titles[p.scene]+'</b><span>'+phrases[p.pattern][0]+'</span>'
 b.onclick=()=>select(p);$('pairs').append(b)
})
for(const id of ['scene','pattern','kit'])$(id).onchange=()=>select({...choice,[id]:+$(id).value})
$('tempo').onchange=()=>select({...choice,bpm:Math.max(60,Math.min(220,Math.round(+$('tempo').value||choice.bpm)))})
$('play').onclick=toggle
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')stop()
 if(e.code==='Space'&&!e.repeat&&!e.target.matches('input,select,button,a')){e.preventDefault();toggle()}
})
const ticks=Array.from({length:128},(_,i)=>{
 if(i%16===0)$('timeline').append(document.createElement('div'))
 const tick=document.createElement('i')
 $('timeline').lastChild.append(tick);return tick
})
let previous=-2
function frame(){
 advance()
 if(!ctx&&previous===-1){requestAnimationFrame(frame);return}
 const step=active?Math.floor((ctx.currentTime-active.start)*16/active.bar)%128:-1
 if(step!==previous){
  ticks.forEach((tick,i)=>tick.className=i===step?'now':i<step?'played':'')
  $('position').textContent='0'+(1+Math.floor(Math.max(0,step)/16))+' / 08'
  previous=step
 }
 channels.forEach((id,i)=>{
  const canvas=$(id+'Scope'),pen=canvas.getContext('2d'),bus=buses[i]
  bus?.scope.getFloatTimeDomainData(bus.data)
  pen.clearRect(0,0,1000,128);pen.beginPath()
  pen.strokeStyle=i?'#ff7848':'#87e8c7';pen.lineWidth=2
  for(let x=0;x<1000;x++)pen.lineTo(x,64-(bus?.data[x]??0)*93)
  pen.stroke()
 })
 requestAnimationFrame(frame)
}
levels();select(pairings[0]);frame()
