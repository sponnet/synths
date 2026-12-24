import {createEditor,waves,divisions} from './rift-editor.js?v=11'
import {base,patches,inputLfo,routes} from './rift-patches.js?v=11'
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
let rift,wet,scope,scopeData,failed=false
const params={...base,...patches['Dry ice'],mode:5,feedback:0,hitOn:1,wave:4,division:4,hitDivision:1,
 lfo1:1,lfo2:-.5,hitOne:-.25,hitTwo:.5}
for(const name of Object.keys(patches))$('patch').add(new Option(name,name))
$('patch').value='Dry ice'
for(const [id,names] of Object.entries(waves)){
 names.forEach((name,i)=>$(id).add(new Option(name,i)))
}
for(const id of ['division','hitDivision']){
 for(const [name,n] of divisions)$(id).add(new Option(n?name:id==='division'?'Free · Hz':'Input hits',n))
}
const panel=$('editor').attachShadow({mode:'open'})
panel.innerHTML='<link rel="stylesheet" href="studio.css"><link rel="stylesheet" href="rift.css?v=11"><div id="lfoPanel"></div><div id="filterPanel"></div>'
const defaults=key=>patches[$('patch').value][key]??base[key]
const editor=createEditor(panel,params,defaults,()=>updateRift(),true)
const menus=['wave','hitWave','division','hitDivision']
for(const id of menus)$(id).onchange=()=>{
 params[id]=+$(id).value
 updateRift()
}
let sourceOn=false,sendFeedback=0
function sourceMode(){
 return sourceOn?defaults('mode'):5
}
function setSource(on){
 if(on===sourceOn)return
 if(on)sendFeedback=params.feedback
 sourceOn=on
 params.mode=sourceMode()
 params.feedback=on?defaults('feedback'):sendFeedback
 $('patchSource').setAttribute('aria-pressed',String(on))
 $('patchSource').textContent='Patch source · '+(on?'On':'Off')
 updateRift(true)
 levels()
}
$('patchSource').onclick=()=>{
 if(!sourceOn)audio()
 setSource(!sourceOn)
}
function choosePatch(reset){
 const keep={bpm:params.bpm}
 if(!reset){
  for(const key of ['lfoPhase','lfoAbs',...menus,...Object.keys(inputLfo),...routes.flatMap(r=>[r.a,r.b]),'feedback'])keep[key]=params[key]
 }else{
  Object.assign(keep,{hitOn:1,division:4,hitDivision:1,feedback:0})
  $('cut').value=0
 }
 if(sourceOn)keep.feedback=defaults('feedback')
 Object.assign(params,base,patches[$('patch').value],keep,{mode:sourceMode()})
 updateRift(sourceOn)
}
$('patch').onchange=()=>choosePatch(false)
$('resetRift').onclick=()=>choosePatch(true)
$('mutateRift').onclick=()=>{
 for(const key of ['freq1','freq2','shape1','shape2','res1','res2','feedback','rate','env2','fm','fall']){
  const control=editor.controls.get(key)
  control.set(control.fraction()+(Math.random()-.5)*.37)
 }
}
$('triggerRift').onpointerdown=e=>{
 e.currentTarget.setPointerCapture(e.pointerId)
 rift?.port.postMessage({gate:true})
}
$('triggerRift').onlostpointercapture=()=>rift?.port.postMessage({gate:false})
$('triggerRift').onclick=e=>{
 if(!e.detail){rift?.port.postMessage({gate:true});rift?.port.postMessage({gate:false})}
}
$('cut').oninput=()=>updateRift()
$('depthA').oninput=()=>{
 params.lfo1=+$('depthA').value/100
 params.lfo2=-params.lfo1*.5
 updateRift()
}
$('depthB').oninput=()=>{
 params.hitTwo=+$('depthB').value/100
 params.hitOne=-params.hitTwo*.5
 updateRift()
}
function updateRift(reset=false){
 for(const id of menus)$(id).value=params[id]
 const shift=+$('cut').value
 $('cutValue').textContent=shift+' st'
 $('depthA').value=params.lfo1*100
 $('depthB').value=params.hitTwo*100
 $('depthAValue').textContent=params.lfo1.toFixed(2)+' oct'
 $('depthBValue').textContent=params.hitTwo.toFixed(2)+' oct'
 editor.refresh()
 const scale=2**(shift/12)
 // Give the send-only return 6 dB more gain on the way into the mix.
 const level=sourceOn?params.level:params.level+6
 rift?.port.postMessage({params:{...params,level,freq1:params.freq1*scale,freq2:params.freq2*scale},reset})
}
let masterFx,fxFailed=false,inputRms=0
const effects={}
for(const id of ['driveClock','echoClock']){
 const menu=$(id)
 for(const [label,beats] of divisions){
  if(id==='echoClock'&&beats>4)continue
  menu.add(new Option(beats?label:'Free',beats))
 }
 menu.value=id==='driveClock'?1:.75
}
const fxControls=document.querySelectorAll('.master input,.master select')
function setEffects(){
 for(const control of fxControls)effects[control.id]=+control.value
 masterFx?.port.postMessage({fx:effects})
 paintEffects()
}
function paintEffects(){
 const bpm=active?.bpm??choice?.bpm??155
 $('fxTempo').textContent=fxFailed?'Effects unavailable · bypass':bpm+' BPM'
 for(const control of fxControls){
  const key=control.id
  if(control.tagName!=='INPUT')continue
  let value=effects[key]
  const unit={drive:' dB',drivePhase:'°',driveRate:' Hz',echoTime:' ms'}[key]??'%'
  const synced=key==='driveRate'?effects.driveClock:key==='echoTime'?effects.echoClock:0
  control.disabled=!!synced||fxFailed
  if(synced)value=key==='driveRate'?(bpm/(60*synced)).toFixed(2):Math.round(60000*synced/bpm)
  control.nextElementSibling.textContent=value+unit
 }
}
for(const control of fxControls)control.oninput=setEffects
setEffects()
async function connectMaster(compressor){
 function bypass(){
  if(fxFailed)return
  fxFailed=true
  master.disconnect()
  master.connect(compressor)
  masterFx?.disconnect()
  masterFx=null
  for(const control of fxControls)control.disabled=true
  paintEffects()
 }
 try{
  await ctx.audioWorklet.addModule('./jam-master.js?v=13')
  masterFx=new AudioWorkletNode(ctx,'jam-master',{channelCount:2,channelCountMode:'explicit',outputChannelCount:[2]})
  masterFx.onprocessorerror=bypass
  setEffects();clockRift()
  master.disconnect()
  master.connect(masterFx).connect(compressor)
 }catch(error){bypass();console.error(error)}
}
// Use the audio clock for consistent meter response at different frame rates.
const meters=new Map()
function meter(id,rms){
 const bar=$(id)
 const now=ctx.currentTime
 const state=meters.get(id)??{level:0,time:now}
 const elapsed=now-state.time
 const response=rms>state.level ? .065 : .18
 state.level+=(rms-state.level)*(1-Math.exp(-elapsed/response))
 state.time=now
 meters.set(id,state)
 const db=20*Math.log10(Math.max(1e-6,state.level))
 bar.value=Math.max(-60,Math.min(0,db))
 const text=db<=-60?'−∞ dBFS':db.toFixed(1)+' dBFS'
 if($(id+'Db').textContent!==text)$(id+'Db').textContent=text
}
function displayMotion({data}){
 if('inputRms' in data){inputRms=data.inputRms;return}
 if(!$('fullRift').open)return
 const {points,step}=data
 for(const trace of editor.traces)trace.push(points,step)
 editor.moveRings({lfo:points.at(-3),input:points.at(-2)})
 panel.getElementById('led').classList.toggle('on',data.hit)
}
$('fullRift').ontoggle=()=>{
 rift?.port.postMessage({monitor:$('fullRift').open})
 for(const trace of editor.traces)trace.clear()
}
function clockRift(){
 paintEffects()
 const timing=group=>group&&({start:group.start,bar:group.bar})
 const bpm=active?.bpm??choice.bpm
 params.bpm=bpm;editor.refresh()
 if(!failed)$('clock').textContent='Master · '+bpm+' BPM'
 const timingMessage={clock:timing(active)??{start:0,bar:240/bpm},next:timing(queued)}
 rift?.port.postMessage(timingMessage)
 masterFx?.port.postMessage(timingMessage)
}
async function connectRift(){
 function unavailable(){
  failed=true
  $('patchSource').disabled=true
  $('soloRift').disabled=true
  $('soloRift').setAttribute('aria-pressed','false')
  levels()
  $('clock').textContent='RIFT unavailable · dry mix only'
  for(const id of channels)$(id+'Send').disabled=true
 }
 try{
  await ctx.audioWorklet.addModule('./jam-rift.js?v=13')
  rift=new AudioWorkletNode(ctx,'jam-rift',{channelCount:1,channelCountMode:'explicit',outputChannelCount:[1]})
  rift.onprocessorerror=e=>{console.error(e.message,e.filename,e.lineno);unavailable()}
  rift.port.onmessage=displayMotion
  rift.port.postMessage({monitor:$('fullRift').open})
  wet=ctx.createGain()
  wet.gain.value=0
  scope=ctx.createAnalyser()
  scope.fftSize=1024
  scopeData=new Float32Array(scope.fftSize)
  for(const bus of buses)bus.send.connect(rift)
  rift.connect(wet).connect(scope).connect(master)
  updateRift(true);clockRift();levels()
 }catch(error){unavailable();console.error(error)}
}
$('soloRift').onclick=({currentTarget:button})=>{
 button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true')
 levels()
}
$('wet').oninput=levels
updateRift()
function audio(){
 if(!ctx){
  ctx=new AudioContext()
  master=ctx.createGain()
  const compressor=ctx.createDynamicsCompressor()
  compressor.threshold.value=-6;compressor.ratio.value=12;compressor.attack.value=.003
  master.connect(compressor).connect(ctx.destination)
  connectMaster(compressor)
  for(const id of channels){
   const gain=ctx.createGain(),scope=ctx.createAnalyser()
   scope.fftSize=1024
   // Mute at the channel input, then split into independent dry and send paths.
   const dry=ctx.createGain()
   gain.connect(scope).connect(dry).connect(master)
   const send=ctx.createGain()
   send.gain.value=0
   gain.connect(send)
   buses.push({gain,dry,send,scope,data:new Float32Array(scope.fftSize)})
  }
  levels();connectRift()
 }
 if(ctx.state!=='running')ctx.resume()
}
function levels(){
 const solo=$('soloRift').getAttribute('aria-pressed')==='true'
 const sources=sourceOn?['Patch']:[]
 channels.forEach((id,i)=>{
  const muted=$(id+'Mute').getAttribute('aria-pressed')==='true',level=+$(id+'Level').value
  const amount=+$(id+'Send').value
  if(!muted&&amount)sources.push(i?'FAULT':'STRATA')
  buses[i]?.dry.gain.setTargetAtTime(solo?0:level/100,ctx.currentTime,.009)
  $(id+'Amount').textContent=amount+'%'
  buses[i]?.send.gain.setTargetAtTime(amount/100,ctx.currentTime,.009)
  $(id+'Value').textContent=muted?'Muted':solo?'Solo cut':level+'%'
  $(id+'Level').parentElement.classList.toggle('blocked',muted||solo)
  $(id+'Mute').textContent=muted?'Unmute':'Mute'
  buses[i]?.gain.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.009)
 })
 $('wetValue').textContent=$('wet').value+'%'
 $('routing').textContent=failed?'RIFT unavailable':!sources.length?'No input · raise a send or enable Patch source':
  sources.join(' + ')+' → RIFT → '+(+$('wet').value?'Master':'Return at zero')
 wet?.gain.setTargetAtTime(sources.length?+$('wet').value/100:0,ctx.currentTime,.009)
}
for(const id of channels){
 $(id+'Send').oninput=levels
 $(id+'Level').oninput=()=>{
  if(+$(id+'Level').value>0)$('soloRift').setAttribute('aria-pressed','false')
  levels()
 }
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
  release(active);active=queued;queued=null;clockRift()
  $('status').textContent='Playing · '+active.bpm+' BPM'
 }
}
function cancelQueue(){
 advance()
 if(!queued)return
 release(queued);queued=null;clockRift()
 if(!active)return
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
  clockRift()
  $('status').textContent=active?'Queued · next bar':'Starting…'
 }catch(error){
  if(token!==revision)return
  stop();$('status').textContent='Could not start audio. Try again.'
  console.error(error)
 }
}
function stop(){
 playing=false;revision++
 setSource(false)
 release(queued);release(active);queued=active=null
 updateRift(true);clockRift()
 clearPads()
 masterFx?.port.postMessage({clear:true})
 $('play').textContent='▶ Play';$('status').textContent='Ready'
}
function toggle(){
 if(playing)return stop()
 audio();playing=true;$('play').textContent='■ Stop';launch()
}
function select(config){
 clearPads()
 choice={...config}
 if(!playing)clockRift()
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
 if(!ctx&&previous===-1&&!$('fullRift').open){requestAnimationFrame(frame);return}
 if($('fullRift').open)for(const trace of editor.traces)trace.paint()
 const step=active?Math.floor((ctx.currentTime-active.start)*16/active.bar)%128:-1
 if(step!==previous){
  ticks.forEach((tick,i)=>tick.className=i===step?'now':i<step?'played':'')
  $('position').textContent='0'+(1+Math.floor(Math.max(0,step)/16))+' / 08'
  previous=step
 }
 for(const [i,id] of ['s','f','r'].entries()){
  const canvas=$(id+'Scope'),pen=canvas.getContext('2d'),bus=i===2?(scope&&{scope,data:scopeData}):buses[i]
  bus?.scope.getFloatTimeDomainData(bus.data)
  if(i===2&&bus){
   let energy=0
   for(const sample of bus.data)energy+=sample*sample
   meter('riftIn',inputRms)
   meter('riftOut',Math.sqrt(energy/bus.data.length))
  }
  pen.clearRect(0,0,1000,128);pen.beginPath()
  pen.strokeStyle=['#87e8c7','#ff7848','#c2a2ff'][i];pen.lineWidth=2
  for(let x=0;x<1000;x++)pen.lineTo(x,64-(bus?.data[x]??0)*93)
  pen.stroke()
 }
 requestAnimationFrame(frame)
}
levels();select(pairings[0]);frame()
