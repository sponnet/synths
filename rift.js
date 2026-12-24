import {Bank,ratios} from './rift-dsp.js?v=7'
import {base,patches,inputLfo,routes,clockDefaults,generator} from './rift-patches.js?v=7'
const $=id=>document.getElementById(id)
let p,patch,ctx,node,analyser,source,playing=false,recording=false,take,armed=false
const controls=new Map(),status=s=>$('state').textContent=s
const send=d=>node?.port.postMessage(d)
const change=()=>send({params:p})
const freq=(n)=>['freq'+n,'Cutoff',20,16000,'Hz',true]
const filter=n=>[freq(n),['res'+n,'Resonance'],['shape'+n,'Shape',-100,100,v=>v===0?'BP':(v<0?'LP ':'HP ')+Math.abs(v)],['notch'+n,'Notch'],['env'+n,'ADSR',-5,5,'oct']]
const groups={
 motion:[['hitThreshold','Threshold',-60,0,'dB'],['hitGap','Gap',15,800,'ms',true],['hitRate','Rate',.1,40,'Hz',true]],
 input:[['drive','Drive',-12,32,'dB'],['noise','Noise'],['feedback','Feedback'],['clock','Clock',-3,6,'oct'],['hold','S&H'],['fm','FM',-4,4,'oct']],
 one:filter(1),two:filter(2),
 osc:[['rate','Speed',.03,100,'Hz',true],['sync','Env trig',0,1,['Repeat','LFO']]],
 mod:[['series','Series'],['balance','F1 → F2'],['link','Link',0,11,['Free','1:1','1:2','1:3','1:4','1:5','1:6','1:8','3:2','2:1','3:1','4:1']]],
 env:[['attack','Attack',1,2000,'ms',true],['decay','Decay',1,3000,'ms',true],['sustain','Sustain'],['release','Release',2,5000,'ms',true],['repeat','Repeat',0,16,v=>v?v+' Hz':'Off'],['sense','Input trig']],
 amp:[['width','Gate',1,2000,'ms',true],['rise','Attack',1,1000,'ms',true],['fall','Release',1,3500,'ms',true],['gate','AR depth'],['am','AM']],

}
// Each ring isolates one modulation source against the base parameter.
const rings=[]
function modulationRings(label,button,route,min,max){
 const {key,a,b,unit}=route
 const angle=v=>270*Math.max(0,Math.min(1,unit==='oct'?Math.log2(v/min)/Math.log2(max/min):(v-min)/(max-min)))-135
 label.classList.add('modulated')
 button.insertAdjacentHTML('beforeend','<svg class="rings" viewBox="-50 -50 100 100" aria-hidden="true"></svg>')
 const svg=button.firstChild
 for(const input of [false,true]){
  const r=input?46:39
  svg.insertAdjacentHTML('beforeend','<g class="'+(input?'triggered':'free')+'"><path class="rail"/><path class="range"/><circle cy="-'+r+'" r="3.5"/></g>')
  const group=svg.lastChild,[rail,range,dot]=group.children
  const point=a=>[r*Math.sin(a*Math.PI/180),-r*Math.cos(a*Math.PI/180)].join(' ')
  const arc=(a,b)=>'M '+point(a)+' A '+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+point(b)
  rail.setAttribute('d',arc(-135,135))
  let center,depth
  const position=value=>angle(unit==='oct'?center*2**(depth*value):center+depth*value)
  rings.push({
   update(){
    const linked=key==='freq2'&&p.link
    center=linked?p.freq1*ratios[p.link]:p[key]
    depth=input?p[b]:p[a]+(linked?p.lfo1:0)
    const start=position(-1),end=position(1)
    range.setAttribute('d',arc(Math.min(start,end),Math.max(start,end)))
    group.classList.toggle('inactive',!depth||input&&(!p.hitOn||p.mode<4)||key==='feedback'&&p.mode===0)
    if(linked){
     button.style.setProperty('--pos',angle(center)+135+'deg')
     label.lastChild.textContent=Math.round(center)+' Hz ↗'
    }
   },
   move(frame){
    const value=input?frame.input:frame.lfo
    dot.setAttribute('transform','rotate('+position(value)+')')
   }
  })
 }
}
let modulation={lfo:0,input:0}
function moveRings(frame){
 modulation=frame
 for(const ring of rings)ring.move(frame)
}
for(const [group,list] of Object.entries(groups))for(const [key,name,min=0,max=100,unit='%',log=false] of list){
 const label=document.createElement('label')
 label.innerHTML='<span>'+name+'</span><button class="dial" role="slider" aria-label="'+name+'"></button><output></output>'
 $(group).append(label)
 const b=label.querySelector('button'),out=label.lastChild
 const route=routes.find(r=>r.key===key)
 if(route)modulationRings(label,b,route,min,max)
 b.setAttribute('aria-valuemin',min);b.setAttribute('aria-valuemax',max)
 const fraction=()=>log?Math.log(p[key]/min)/Math.log(max/min):(p[key]-min)/(max-min)
 function paint(){
  const beats=key==='rate'?p.division:key==='hitRate'?p.hitDivision:0
  const v=beats?+(p.bpm/60/beats).toFixed(2):p[key]
  out.textContent=Array.isArray(unit)?unit[v]:typeof unit==='function'?unit(v):v+(unit==='%'?'%':' '+unit)
  b.setAttribute('aria-valuenow',v);b.setAttribute('aria-valuetext',out.textContent)
  b.style.setProperty('--pos',(beats?Math.log(v/min)/Math.log(max/min):fraction())*270+'deg')
  b.disabled=key==='freq2'&&p.link!==0||key==='repeat'&&p.sync===1||key==='sense'&&p.mode<4||key==='noise'&&p.mode>1||key==='feedback'&&p.mode===0||key==='hold'&&![1,2,3].includes(p.mode)||key==='rate'&&!!p.division||key==='hitRate'&&!!p.hitDivision||key==='clock'&&p.mode>=4
 }
 function set(x){
  const u=Math.max(0,Math.min(1,x))
  const v=log?min*(max/min)**u:min+(max-min)*u
  p[key]=+(v.toFixed(Array.isArray(unit)?0:max<=16||log&&v<20?2:0))
  refresh();change()
 }
 let y,start
 b.onpointerdown=e=>{y=e.clientY;start=fraction();b.setPointerCapture(e.pointerId)}
 b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))set(start+(y-e.clientY)/(e.shiftKey?940:145))}
 b.ondblclick=()=>{p[key]=key==='feedback'&&p.mode>=4?0:patches[patch][key]??base[key];refresh();change()}
 b.onkeydown=e=>{
  const dir={ArrowUp:1,ArrowRight:1,ArrowLeft:-1,ArrowDown:-1}[e.key]
  if(!dir&&!['Home','End'].includes(e.key))return
  e.preventDefault()
  set(dir?fraction()+dir/(Array.isArray(unit)?max:e.shiftKey?500:100):+(e.key==='End'))
 }
 controls.set(key,{paint,set,fraction})
}
for(const [key,names] of Object.entries({wave:['Triangle','Square','Random','Ramp','Sine'],hitWave:['Sine','Triangle','Saw','Square']})){
 for(const [index,name] of names.entries())$(key).add(new Option(name,index))
 $(key).onchange=()=>{p[key]=+$(key).value;change()}
}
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
const clocks=[['division','freqA'],['hitDivision','freqB']]
for(const [id] of clocks){
 for(const [text,beats] of [['Hz',0],['8 bars',32],['4 bars',16],['2 bars',8],['1 bar',4],['1/2',2],['1/4 ·',1.5],['1/4',1],['1/8 ·',.75],['1/4 T',2/3],['1/8',.5],['1/8 T',1/3],['1/16',.25],['1/32',.125]]){
  $(id).add(new Option(text,beats))
 }
 $(id).onchange=()=>{p[id]=+$(id).value;refresh();change()}
}
$('bpm').onchange=()=>{
 p.bpm=Math.max(30,Math.min(300,Math.round(+$('bpm').value||168)))
 $('bpm').value=p.bpm
 refresh();change()
}
const sliders=[]
for(const {key,title,limit,unit,a,b} of routes){
 const cell=document.createElement('div')
 cell.innerHTML='<b>'+title+'</b>'
 for(const param of [a,b]){
  const label=document.createElement('label')
  label.className=param===a?'free':'triggered'
  label.innerHTML='<input type="range"><output></output>'
  const slider=label.firstChild,out=label.lastChild
  slider.id=param
  slider.min=-limit;slider.max=limit;slider.step=unit==='oct' ? .05 : 1
  slider.setAttribute('aria-label',(param===a?'LFO':'Input LFO')+' to '+title)
  slider.oninput=()=>{p[param]=+slider.value;refresh();change()}
  slider.ondblclick=()=>{slider.value=0;slider.oninput()}
  sliders.push(()=>{
   const v=p[param]
   slider.value=v
   slider.disabled=key==='feedback'&&p.mode===0
   out.textContent=(v>0?'+':'')+v+(v?unit:'')
   slider.setAttribute('aria-valuetext',out.textContent)
   slider.style.setProperty('--lo',Math.min(50,50+50*v/limit)+'%')
   slider.style.setProperty('--hi',Math.max(50,50+50*v/limit)+'%')
  })
  cell.append(label)
 }
 $('routes').append(cell)
}
$('clearMatrix').onclick=()=>{
 for(const {a,b} of routes)p[a]=p[b]=0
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
for(const key of ['hitOn','hitLoop']){
 $(key).onclick=()=>{p[key]=1-p[key];refresh();change()}
}
let flash
function refresh(){
 $('wave').value=p.wave
 $('hitWave').value=p.hitWave
 for(const paint of sourceControls)paint()
 for(const paint of sliders)paint()
 for(const [id,out] of clocks){
  $(id).value=p[id]
  $(out).textContent=p[id]?(p.bpm/60/p[id]).toFixed(2)+' Hz':''
 }
 $('hitOn').textContent=p.hitOn?'Enabled':'Enable'
 $('hitLoop').textContent=p.hitLoop?'Loop':'One shot'
 for(const key of ['hitOn','hitLoop'])$(key).setAttribute('aria-pressed',!!p[key])
 $('hitHint').textContent=p.mode<4?'Input LFO needs a generator, file or live input.':p.hitOn?'Double-click a slider to zero it.':'Enable Input LFO to activate blue routes.'
 $('mode').value=p.mode
 $('devices').hidden=p.mode!==5
 $('live').setAttribute('aria-pressed',p.mode===5)
 $('render').disabled=rendering||p.mode===5
 $('length').disabled=p.mode===5
 for(const key of mixerKeys){
  $(key).value=p[key]
  $(key).nextElementSibling.textContent=p[key]+(key==='level'?' dB':'%')
 }
 for(const c of controls.values())c.paint()
 for(const ring of rings)ring.update()
 moveRings(modulation)
}
function choose(name){
 patch=name
 const external=p?.mode>=4
 const retained=[...Object.keys(generator),...Object.keys(inputLfo),...Object.keys(clockDefaults),...routes.filter(r=>r.unit!=='oct').flatMap(r=>[r.a,r.b])]
 const motion=p?Object.fromEntries(retained.map(k=>[k,p[k]])):{}
 p={...base,...patches[name],...motion,...(external?{mode:p.mode,feedback:p.feedback,...externalMix}:internalMix)}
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
 init??=ctx.audioWorklet.addModule('./rift-worklet.js?v=7')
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
// The horizontal time scale follows the audio clock even when UI frames drop.
function historyPlot(panel,channel){
 const canvas=panel.querySelector('canvas'),g=canvas.getContext('2d')
 const value=panel.querySelector('output'),windowSize=panel.querySelector('select')
 const color=getComputedStyle(panel).color
 let samples,attacks,cursor=0,count=0,interval=0,dirty=true
 windowSize.onchange=()=>{dirty=true}
 function push(points,step){
  if(step!==interval){
   interval=step
   samples=new Float32Array(Math.ceil(32/step)+1)
   attacks=new Uint8Array(samples.length)
   cursor=count=0
  }
  for(let i=0;i<points.length;i+=3){
   samples[cursor]=points[i+channel]
   attacks[cursor]=points[i+2]
   cursor=(cursor+1)%samples.length
   count=Math.min(samples.length,count+1)
  }
  dirty=true
 }
 function paint(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!dirty&&canvas.width===2*w&&canvas.height===2*h)return
  dirty=false
  if(canvas.width!==2*w||canvas.height!==2*h){canvas.width=w*2;canvas.height=h*2}
  g.setTransform(2,0,0,2,0,0)
  g.clearRect(0,0,w,h)
  const left=20,right=w-5,mid=h/2,amp=mid-6
  g.font='9px monospace'
  for(const n of [1,0,-1]){
   const y=mid-n*amp
   g.fillStyle='#959c91';g.fillText(['−1',' 0','+1'][n+1],0,y+3)
   g.fillStyle=n?'#282d28':'#41463f';g.fillRect(left,y,right-left,1)
  }
  for(let i=0;i<=8;i++){
   g.fillStyle='#262b26';g.fillRect(left+i*(right-left)/8,5,1,h-10)
  }
  const dx=(right-left)*interval/Number(windowSize.value)
  const last=count?(cursor+samples.length-1)%samples.length:0
  const v=count?samples[last]:0
  const str=(v>=.005?'+':'')+(Math.abs(v)<.005?0:v).toFixed(2)
  if(value.textContent!==str)value.textContent=str
  if(!count)return
  g.strokeStyle=color;g.lineWidth=1.5;g.lineJoin='round';g.beginPath()
  for(let j=0;j<count&&j*dx<=right-left;j++){
   const k=(last-j+samples.length)%samples.length,x=right-j*dx
   if(channel&&attacks[k]){
    g.fillStyle='#85d5f353';g.fillRect(x,3,1,h-6)
    g.fillStyle=color;g.fillRect(x-1,2,3,3)
   }
   g.lineTo(x,mid-amp*samples[k])
  }
  g.stroke()
  g.beginPath();g.arc(right,mid-amp*v,2.7,0,Math.PI*2);g.fillStyle='white';g.fill()
 }
 return {push,paint,clear(){count=cursor=0;dirty=true}}
}
const traces=Array.from(document.querySelectorAll('.trace'),historyPlot)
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
