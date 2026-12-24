import {ratios} from './rift-dsp.js?v=11'
import {routes} from './rift-patches.js?v=11'

export const waves={wave:['Triangle','Square','Random','Ramp','Sine'],hitWave:['Sine','Triangle','Saw','Square']}
export const divisions=[['Hz',0],['8 bars',32],['4 bars',16],['2 bars',8],['1 bar',4],['1/2',2],['1/4 ·',1.5],['1/4',1],['1/8 ·',.75],['1/4 T',2/3],['1/8',.5],['1/8 T',1/3],['1/16',.25],['1/32',.125]]

export function createEditor(root,p,defaults,change,jam=false){
 const $=id=>root.getElementById(id)
 const controls=new Map()
 $('lfoPanel').innerHTML=`<div class="oscillators">
  <section class="motion free">
   <div class="row"><h2>LFO</h2><select id="wave" aria-label="LFO waveform"></select><select id="division" aria-label="LFO timing"></select><label class="absolute" title="Fold negative values above zero"><input type="checkbox" id="lfoAbs" aria-label="LFO ABS">ABS</label><small id="freqA"></small></div>
   <div class="trace">
    <canvas aria-label="LFO output history"></canvas>
    <div><output aria-label="LFO output" aria-live="off">0.00</output>
    <select aria-label="LFO history length"><option value=".25">250 ms</option><option value="2" selected>2 s</option><option value="8">8 s</option><option value="32">32 s</option></select></div>
   </div>
   <div class="dials" id="osc"></div>
  </section>
  <section class="motion triggered">
   <div class="row"><h2><i id="led"></i> Input LFO</h2><select id="hitWave" aria-label="Input LFO waveform"></select><select id="hitDivision" aria-label="Input LFO timing"></select><label class="absolute" title="Fold negative values above zero"><input type="checkbox" id="hitAbs" aria-label="Input LFO ABS">ABS</label><small id="freqB"></small>
    <button id="hitOn" aria-pressed="false">Enable</button><button id="hitLoop" aria-pressed="false">One shot</button></div>
   <div class="trace">
    <canvas aria-label="Input LFO output history"></canvas>
    <div><output aria-label="Input LFO output" aria-live="off">0.00</output>
    <select aria-label="Input LFO history length"><option value=".25">250 ms</option><option value="2" selected>2 s</option><option value="8">8 s</option><option value="32">32 s</option></select></div>
   </div>
   <div class="dials" id="motion"></div>
  </section>
 </div>

 `
 $('filterPanel').innerHTML=`<section class="matrix">
  <div class="row"><h2>Modulation matrix</h2><span class="free">LFO</span><span class="triggered">Input LFO</span><small id="hitHint"></small><span class="grow"></span><button id="clearMatrix">Clear routes</button></div>
  <div id="routes"></div>
 </section>
 <div class="rack">
  <section><h2>03 / Input stage</h2><div class="dials" id="input"></div></section>
  <section class="filter"><h2>04 / Filter 1</h2><div class="dials" id="one"></div></section>
  <section class="filter blue"><h2>05 / Filter 2</h2><div class="dials" id="two"></div></section>
  <section><h2>06 / Routing</h2><div class="dials" id="mod"></div></section>
  <section><h2>07 / Filter envelope</h2><div class="dials" id="env"></div></section>
  <section><h2>08 / Amplifier</h2><div class="dials" id="amp"></div></section>
 </div>
 `
 const freq=(n)=>['freq'+n,'Cutoff',20,16000,'Hz',true]
 const filter=n=>[freq(n),['res'+n,'Resonance'],['shape'+n,'Shape',-100,100,v=>v===0?'BP':(v<0?'LP ':'HP ')+Math.abs(v)],['notch'+n,'Notch'],['env'+n,'ADSR',-5,5,'oct']]
 const groups={
  motion:[['hitThreshold','Threshold',-60,0,'dB'],['hitGap','Gap',15,800,'ms',true],['hitRate','Rate',.1,40,'Hz',true],['hitPhase','Phase',0,360,v=>v+'°']],
  input:[['drive','Drive',-12,32,'dB'],['noise','Noise'],['feedback','Feedback'],['clock','Clock',-3,6,'oct'],['hold','S&H'],['fm','FM',-4,4,'oct']],
  one:filter(1),two:filter(2),
  osc:[['rate','Speed',.03,100,'Hz',true],['lfoPhase','Phase',0,360,v=>v+'°'],['sync','Env trig',0,1,['Repeat','LFO']]],
  mod:[['series','Series'],['balance','F1 → F2'],['link','Link',0,11,['Free','1:1','1:2','1:3','1:4','1:5','1:6','1:8','3:2','2:1','3:1','4:1']]],
  env:[['attack','Attack',1,2000,'ms',true],['decay','Decay',1,3000,'ms',true],['sustain','Sustain'],['release','Release',2,5000,'ms',true],['repeat','Repeat',0,16,v=>v?v+' Hz':'Off'],['sense','Input trig']],
  amp:[['width','Gate',1,2000,'ms',true],['rise','Attack',1,1000,'ms',true],['fall','Release',1,3500,'ms',true],['gate','AR depth'],['am','AM'],['amplifier','Amplifier',0,200]],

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
     const absolute=input?p.hitAbs:p.lfoAbs
     const start=position(absolute?0:-1),end=position(1)
     range.setAttribute('d',arc(Math.min(start,end),Math.max(start,end)))
     group.classList.toggle('inactive',!depth||input&&(!p.hitOn||(!jam&&p.mode<4))||key==='feedback'&&p.mode===0)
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
   b.disabled=key==='freq2'&&p.link!==0||key==='repeat'&&p.sync===1||key==='sense'&&(!jam&&p.mode<4)||key==='noise'&&p.mode>1||key==='feedback'&&p.mode===0||key==='hold'&&![1,2,3].includes(p.mode)||key==='rate'&&!!p.division||key==='hitRate'&&!!p.hitDivision||key==='clock'&&p.mode>=4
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
  b.ondblclick=()=>{p[key]=key==='feedback'&&p.mode>=4?0:defaults(key);refresh();change()}
  b.onkeydown=e=>{
   const dir={ArrowUp:1,ArrowRight:1,ArrowLeft:-1,ArrowDown:-1}[e.key]
   if(!dir&&!['Home','End'].includes(e.key))return
   e.preventDefault()
   set(dir?fraction()+dir/(max===360?360:Array.isArray(unit)?max:e.shiftKey?500:100):+(e.key==='End'))
  }
  controls.set(key,{paint,set,fraction,button:b})
 }
 for(const [key,names] of Object.entries(waves)){
  for(const [index,name] of names.entries())$(key).add(new Option(name,index))
  $(key).onchange=()=>{p[key]=+$(key).value;change()}
 }
 const clocks=[['division','freqA'],['hitDivision','freqB']]
 for(const [id] of clocks){
  for(const [text,beats] of divisions){
   $(id).add(new Option(text,beats))
  }
  $(id).onchange=()=>{p[id]=+$(id).value;refresh();change()}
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
 for(const key of ['hitOn','hitLoop']){
  $(key).onclick=()=>{p[key]=1-p[key];refresh();change()}
 }
 for(const key of ['lfoAbs','hitAbs']){
  $(key).onchange=()=>{p[key]=+$(key).checked;refresh();change()}
 }
 function refresh(){
  $('lfoAbs').checked=!!p.lfoAbs
  $('hitAbs').checked=!!p.hitAbs
  $('wave').value=p.wave
  $('hitWave').value=p.hitWave
  for(const paint of sliders)paint()
  for(const [id,out] of clocks){
   $(id).value=p[id]
   $(out).textContent=p[id]?(p.bpm/60/p[id]).toFixed(2)+' Hz':''
  }
  $('hitOn').textContent=p.hitOn?'Enabled':'Enable'
  $('hitLoop').textContent=p.hitLoop?'Loop':'One shot'
  for(const key of ['hitOn','hitLoop'])$(key).setAttribute('aria-pressed',!!p[key])
  $('hitHint').textContent=(!jam&&p.mode<4)?'Input LFO needs a generator, file or live input.':p.hitOn?'Double-click a slider to zero it.':'Enable Input LFO to activate blue routes.'
  if(jam){
   $('hitLoop').disabled=!!p.hitDivision
   if(p.hitDivision)$('hitLoop').textContent='Master sync'
   for(const key of ['hitThreshold','hitGap'])controls.get(key).button.disabled=!!p.hitDivision
  }
  for(const c of controls.values())c.paint()
  for(const ring of rings)ring.update()
  moveRings(modulation)
 }
 // The horizontal time scale follows the audio clock even when UI frames drop.
 function historyPlot(panel,channel){
  const canvas=panel.querySelector('canvas'),g=canvas.getContext('2d')
  const value=panel.querySelector('output'),windowSize=panel.querySelector('select')
  const color=channel?'#85d5f3':'#d39cff'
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
 const traces=Array.from(root.querySelectorAll('.trace'),historyPlot)
 return {refresh,controls,traces,moveRings}
}
