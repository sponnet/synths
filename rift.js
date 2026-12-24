import {createEditor} from './rift-editor.js?v=11'
import {Bank} from './rift-dsp.js?v=11'
import {base,patches,inputLfo,routes,clockDefaults,generator} from './rift-patches.js?v=11'
const p={}
const $=id=>document.getElementById(id)
let patch,ctx,node,analyser,source,playing=false,recording=false,take,armed=false
const status=s=>$('state').textContent=s
const send=d=>node?.port.postMessage(d)
const change=()=>send({params:p})
const {refresh:paintEditor,controls,traces,moveRings}=createEditor(document,p,key=>patches[patch][key]??base[key],change)
const sourceControls=[]
for(const [key,title,unit,min,max,modes] of [
 ['pitch','Pitch',' Hz',24,2400,[6,7,8,9,10,15]],
 ['timbre','Timbre','%',0,100,[7,9,10,15]],
 ['density','Density','/s',0,40,[14,15]],
 ['tail','Decay',' ms',2,800,[14,15]]
]){
 const label=document.createElement('label')
 label.innerHTML='<span></span><input type="range" id="'+key+'"><output></output>'
 const slider=label.querySelector('input')
 const log=min>0
 slider.max=log?1000:max
 slider.oninput=()=>{
  p[key]=log?Math.round(min*(max/min)**(+slider.value/1000)):+slider.value
  refresh();change()
 }
 slider.ondblclick=()=>{p[key]=generator[key];refresh();change()}
 $('generator').append(label)
 sourceControls.push(()=>{
  label.hidden=!modes.includes(p.mode)
  label.firstChild.textContent=key==='timbre'&&p.mode===7?'Width':title
  slider.value=log?1000*Math.log(p[key]/min)/Math.log(max/min):p[key]
  label.lastChild.textContent=(key==='timbre'&&p.mode===7?(5+.45*p[key]).toFixed(1):p[key])+unit
 })
}
$('bpm').onchange=()=>{
 p.bpm=Math.max(30,Math.min(300,Math.round(+$('bpm').value||168)))
 $('bpm').value=p.bpm
 refresh();change()
}
const mixerKeys=['dry','send','returnLevel','level']
const externalMix={dry:80,send:75,returnLevel:65,level:-12}
const internalMix={dry:0,send:100,returnLevel:100,level:-12}
function mixer(){
 return p.mode>=4?externalMix:internalMix
}
for(const [i,key] of mixerKeys.entries()){
 const label=document.createElement('label')
 label.innerHTML=['Dry','Send','Return','Master'][i]+'<input type="range" id="'+key+'"><output></output>'
 const slider=label.querySelector('input')
 slider.min=key==='level'?-60:0
 slider.max=key==='level'?0:100
 slider.oninput=()=>{
  p[key]=mixer()[key]=+slider.value
  if(key==='level')internalMix.level=externalMix.level=p.level
  refresh();change()
 }
 $('output').append(label)
}
let rendering=false
let flash
function refresh(){
 for(const paint of sourceControls)paint()
 $('mode').value=p.mode
 $('devices').hidden=p.mode!==5
 $('live').setAttribute('aria-pressed',p.mode===5)
 $('render').disabled=rendering||p.mode===5
 $('length').disabled=p.mode===5
 for(const key of mixerKeys){
  $(key).value=p[key]
  $(key).nextElementSibling.textContent=p[key]+(key==='level'?' dB':'%')
 }
 paintEditor()
}
function choose(name){
 const external=p?.mode>=4
 const retained=['lfoPhase','lfoAbs',...Object.keys(generator),...Object.keys(inputLfo),...Object.keys(clockDefaults),...routes.filter(r=>r.unit!=='oct').flatMap(r=>[r.a,r.b])]
 const motion=patch?Object.fromEntries(retained.map(k=>[k,p[k]])):{}
 Object.assign(p,base,patches[name],motion,external?{mode:p.mode,feedback:p.feedback,...externalMix}:internalMix)
 patch=name
 for(const b of $('patches').children)b.setAttribute('aria-pressed',b.textContent===name)
 refresh();if(playing)external?change():send({patch:p})
}
for(const name of Object.keys(patches)){
 const b=document.createElement('button')
 b.textContent=name;b.onclick=()=>choose(name);$('patches').append(b)
}
choose('Siren')
$('reset').onclick=()=>choose(patch)
$('mutate').onclick=()=>{
 for(const key of ['freq1','freq2','shape1','shape2','res1','res2','feedback','clock','rate','env2','fm','fall']){
  const c=controls.get(key)
  c.set(c.fraction()+(Math.random()-.5)*.37)
 }
 send({gate:true});send({gate:false})
}
let stream,inlet,connecting=false
function disconnect(){
 inlet?.disconnect()
 stream?.getTracks().forEach(t=>t.stop())
 stream=inlet=null
}
function selectMode(mode){
 if(p.mode===5&&mode!==5)disconnect()
 if(mode===5&&playing)stop()
 if(mode>=4&&p.mode<4)p.feedback=0
 if(mode<4&&p.mode>=4)p.feedback=patches[patch].feedback??base.feedback
 p.mode=mode
 Object.assign(p,mixer())
 refresh()
 if(playing)send({patch:p})
 if(mode===5)status('Press Start to connect')
 else status(playing?'Playing':'Ready')
}
$('mode').onchange=e=>selectMode(+e.target.value)
$('live').onclick=()=>selectMode(5)
$('device').onchange=()=>{if(playing)stop()}
window.addEventListener('pagehide',()=>{if(stream)stop()})
async function connect(){
 const id=$('device').value
 const constraints={echoCancellation:false,noiseSuppression:false,autoGainControl:false}
 if(id)constraints.deviceId={exact:id}
 stream=await navigator.mediaDevices.getUserMedia({audio:constraints})
 const track=stream.getAudioTracks()[0]
 track.onended=()=>{if(stream?.getAudioTracks()[0]===track){stop();status('Input disconnected')}}
 inlet=ctx.createMediaStreamSource(stream)
 inlet.connect(node)
 const devices=await navigator.mediaDevices.enumerateDevices()
 const menu=$('device')
 menu.replaceChildren(new Option('Default input',''))
 for(const d of devices.filter(d=>d.kind==='audioinput'&&d.deviceId)){
  menu.add(new Option(d.label||'Input '+menu.length,d.deviceId))
 }
 menu.value=track.getSettings().deviceId||id
}
let init
async function audio(){
 if(!ctx)ctx=new AudioContext()
 await ctx.resume()
 if(node)return
 init??=ctx.audioWorklet.addModule('./rift-worklet.js?v=11')
 await init
 if(node)return
 node=new AudioWorkletNode(ctx,'rift',{numberOfInputs:1,channelCount:1,channelCountMode:'explicit',outputChannelCount:[1]})
 node.onprocessorerror=()=>status('Audio error · reload RIFT')
 analyser=ctx.createAnalyser();analyser.fftSize=2048
 node.connect(analyser).connect(ctx.destination)
 node.port.onmessage=({data})=>{
  if(data.points){
   if(playing){
    const {points,step}=data
    traces.forEach(t=>t.push(points,step))
    moveRings({lfo:points.at(-3),input:points.at(-2)})
   }
   return
  }
  if(data.transient){
   $('led').classList.add('on')
   clearTimeout(flash)
   flash=setTimeout(()=>$('led').classList.remove('on'),75)
   return
  }
  take=data;recording=false
  $('rec').textContent='● Record';$('save').disabled=!take.length
  $('take').textContent='Take · '+(take.length/ctx.sampleRate).toFixed(2)+' s'
 }
 if(source)send({file:source})
}
async function start(){
 if(connecting)return false
 if(playing)return true
 connecting=true
 const lock=['play','live','mode','load','device','rec','gate']
 for(const id of lock)$(id).disabled=true
 try{
  await audio()
  if(p.mode===5){
   status('Connecting input…')
   await connect()
  }
  send({patch:p})
  playing=true
  $('play').textContent='■ Stop'
  status(p.mode===5?'Monitoring · Record to capture':'Playing')
  return true
 }catch(e){
  disconnect()
  status(e.name==='NotAllowedError'?'Input access denied':e.name==='NotFoundError'?'No audio input found':'Audio unavailable · check input and HTTPS')
  return false
 }finally{
  connecting=false
  for(const id of lock)$(id).disabled=false
 }
}
function stop(){
 if(recording)send({record:false})
 send({stop:true});playing=false
 moveRings({lfo:0,input:0})
 traces.forEach(t=>t.clear())
 disconnect()
 $('play').textContent='▶ Start';status('Stopped')
}
$('play').onclick=()=>playing?stop():start()
$('rec').onclick=async()=>{
 if(recording){send({record:false});return}
 if(!await start())return
 send({record:true});recording=true;$('rec').textContent='■ End take'
 $('save').disabled=true
}
async function gate(on){
 armed=on
 $('gate').setAttribute('aria-pressed',on)
 if(on&&!playing&&!(await start()))return
 if(playing)send({gate:armed})
}
$('gate').onpointerdown=e=>{$('gate').setPointerCapture(e.pointerId);gate(true)}
$('gate').onlostpointercapture=()=>gate(false)
window.onblur=()=>gate(false)
window.onkeydown=e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||['INPUT','SELECT'].includes(e.target.tagName))return
 if(e.code==='KeyT'||e.target===$('gate')&&['Space','Enter'].includes(e.code)){e.preventDefault();gate(true)}
 else if(e.code==='Space'){e.preventDefault();$('play').click()}
}
window.onkeyup=e=>{if(['KeyT','Space','Enter'].includes(e.code)&&armed)gate(false)}
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 try{
  ctx??=new AudioContext()
  const decoded=await ctx.decodeAudioData(await file.arrayBuffer())
  const mono=new Float32Array(decoded.length)
  for(let c=0;c<decoded.numberOfChannels;c++){
   const channel=decoded.getChannelData(c)
   for(let i=0;i<mono.length;i++)mono[i]+=channel[i]/decoded.numberOfChannels
  }
  source=mono
  const opt=$('mode').querySelector('[value="4"]')
  opt.disabled=false;opt.textContent='Loop · '+file.name
  send({file:source});selectMode(4);status('File ready')
 }catch{status('Cannot decode audio')}
 e.target.value=''
}
function wav(samples,sr,name){
 const size=samples.length*3,buffer=new ArrayBuffer(44+size+(size%2)),v=new DataView(buffer)
 const str=(i,s)=>[...s].forEach((ch,k)=>v.setUint8(i+k,ch.charCodeAt(0)))
 str(0,'RIFF');v.setUint32(4,buffer.byteLength-8,true);str(8,'WAVEfmt ')
 v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true)
 v.setUint32(24,sr,true);v.setUint32(28,sr*3,true);v.setUint16(32,3,true);v.setUint16(34,24,true)
 str(36,'data');v.setUint32(40,size,true)
 for(let i=0,j=44;i<samples.length;i++,j+=3){
  const n=Math.round(samples[i]*8388607*Math.min(1,i/(.002*sr),(samples.length-1-i)/(.005*sr)))
  v.setUint8(j,n);v.setUint8(j+1,n>>8);v.setUint8(j+2,n>>16)
 }
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}))
 a.download='RIFT-'+name+'.wav';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('save').onclick=()=>wav(take,ctx.sampleRate,'take')
$('render').onclick=async()=>{
 const rate=ctx?.sampleRate??48000,bank=new Bank(rate,{...p}),input=source,name=patch
 const out=new Float32Array(rate*Number($('length').value))
 rendering=true;$('render').disabled=true
 try{
  for(let j=0;j<out.length;j+=32768){
   bank.process(out.subarray(j,j+32768),input)
   await new Promise(resolve=>setTimeout(resolve,0))
  }
  wav(out,rate,name)
 }finally{rendering=false;refresh()}
}
const canvas=$('scope'),g=canvas.getContext('2d'),data=new Float32Array(2048)
function draw(){
 requestAnimationFrame(draw)
 for(const trace of traces)trace.paint()
 const w=canvas.clientWidth*2,h=canvas.clientHeight*2
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 else g.clearRect(0,0,w,h)
 if(playing)analyser.getFloatTimeDomainData(data)
 else data.fill(0)
 let peak=0
 g.strokeStyle='#e2ed79';g.lineWidth=2;g.beginPath()
 data.forEach((v,i)=>{g.lineTo(i*w/data.length,h*(.5-v*.55));peak=Math.max(peak,Math.abs(v))})
 g.stroke()
 const label=(peak?Math.round(20*Math.log10(peak)):'−∞')+' dB'
 if($('peak').textContent!==label)$('peak').textContent=label
}
draw()
