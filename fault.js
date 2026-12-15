const $=id=>document.getElementById(id)
const btn=(parent,text,action)=>{
 const b=document.createElement('button');b.textContent=text;b.onclick=action;parent.append(b);return b
}
let mix=initialMix(),graph,bypass=false
let part=mainPart,trackMode=false,edits={},inclusion={},fills={}
const storageKey='fault-arrangements-v1'
const factory=new Map()
const scoresByPattern=phrases.map((_,p)=>scoreFor(p))
const defaultsByPattern=phrases.map((_,p)=>suggested(p))
function destinationFor(p,s){
 if((playing||paused)&&sounding?.p===p&&sounding.s===s){
  const next=nextSection()
  return next?.s===original?mainPart:next?.s??-1
 }
 return trackMode?following(p,s,included(p)):s
}
function rowsFor(p=pattern,s=part){
 if(s===original)return patterns[p]
 const key=p+'/'+s
 const to=destinationFor(p,s)
 if(edits[key]){
  // Manual edits take precedence. Rerolled phrases can still follow a new destination.
  if(fills[key]&&fills[key].to!==to){
   const {body,variation}=fills[key]
   const rows=structuredClone(body)
   transition(rows,p,s,to,variation)
   edits[key]=rows;fills[key].to=to
  }
  return edits[key]
 }
 const version=key+'/'+to
 if(!factory.has(version))factory.set(version,derivePart(p,s,to))
 return factory.get(version)
}
function replaceRows(p,s,rows){
 if(s===original)patterns[p]=rows
 else{
  edits[p+'/'+s]=rows
  delete fills[p+'/'+s]
 }
}
function included(p=pattern){
 return inclusion[p]??defaultsByPattern[p]
}
let kit=0,pattern=0,page=0,bpm=160,follow=true,clip=null
let settings=kits.map(k=>k[2].slice()),patterns=phrases.map((_,i)=>sequence(i)),muted=tracks.map(()=>false)
try{
 const saved=JSON.parse(localStorage.getItem(storageKey)??localStorage.getItem('fault-v1'))
 if(saved){
  ;({kit,pattern,bpm,settings,patterns,muted}=saved)
  if(saved.arrangement){
   ;({part,trackMode,edits,inclusion,fills={}}=saved.arrangement)
   // Earlier versions stored every untouched selection as all sixteen sections.
   if(!saved.arrangement.routes)for(const p of Object.keys(inclusion)){
    if(inclusion[p].every(Boolean))delete inclusion[p]
   }
  }
  if(saved.mix)mix={...mix,...saved.mix}
  // Migrate untouched all-open sends once. Keep user-edited channels intact.
  mix.channels.forEach((ch,i)=>{
   if(!ch.sends||(!saved.sendVersion&&ch.sends.every(v=>v===100)))ch.sends=defaultSends(i)
  })
  while(settings.length<kits.length)settings.push(kits[settings.length][2].slice())
  while(patterns.length<phrases.length)patterns.push(sequence(patterns.length))
 }
}catch{}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify({arrangement:{part,trackMode,edits,inclusion,fills,routes:1},kit,pattern,bpm:externalClock?internalTempo:bpm,settings,patterns,muted,mix,sendVersion:2}));$('status').textContent='Saved locally'}
 catch{$('status').textContent='Could not save'}
}
const history=[]
function remember(s=part){
 const rows=rowsFor(pattern,s)
 const key=pattern+'/'+s
 history.push([pattern,s,structuredClone(rows),page,!!edits[key],structuredClone(fills[key])])
 if(history.length>60)history.shift()
 $('undo').disabled=false
 // Never mutate the cached factory loop when editing a cell.
 replaceRows(pattern,s,structuredClone(rows))
 return rowsFor(pattern,s)
}
let externalClock=false,internalTempo=160,midiPhase=0
let context,buffers=[],samples=[],playing=false,next=0,index=0,current=-1,queue=[]
const active=new Set()
function prepare(){
 samples=tracks.map((_,r)=>drum(kit,settings[kit],r));buffers=[]
}
function audio(){
 if(!context){
  context=new AudioContext()
 }
 if(!graph){
  graph=createMixer(context,effectiveMix(),bpm)
 }
 if(context.state!=='running')context.resume()
}
function sound(r,level=3,time=context.currentTime,volume=velocity[level]){
 if(!buffers[r]){
  buffers[r]=context.createBuffer(1,samples[r].length,rate)
  buffers[r].copyToChannel(samples[r],0)
 }
 const source=context.createBufferSource(),gain=context.createGain(),pan=context.createStereoPanner()
 source.buffer=buffers[r];pan.pan.value=spread[r];gain.gain.value=volume
 source.connect(gain).connect(pan).connect(graph.inputs[r])
 active.add(source);source.onended=()=>active.delete(source);source.start(time)
}
// The editor may point to a different loop from the audio transport.
let sounding=null,pending=null,wrapped=false,paused=false
const same=(a,b)=>a?.p===b?.p&&a?.s===b?.s
const selection=()=>({p:pattern,s:part})
function nextChecked(p,after=-1){
 const s=following(p,after,included(p))
 return s<0?null:{p,s}
}
function startSection(){
 if(!paused){
  sounding=trackMode?nextChecked(pattern):selection()
  if(!sounding){$('upNext').textContent='Check at least one section to play a track';return false}
  if(trackMode){index=0;page=0;part=sounding.s}
  wrapped=false
 }
 paused=false
 return true
}
function nextSection(){
 if(!trackMode)return pending??sounding
 if(pending)return nextChecked(pending.p)
 return nextChecked(sounding.p,sounding.s)
}
function switchSection(){
 const target=nextSection()
 if(!target)return false
 wrapped=false;pending=null
 if(!same(target,sounding)){
  sounding=target
  pattern=target.p;part=target.s;page=0
  // Schedule the downbeat before doing any canvas work.
  requestAnimationFrame(showPattern)
 }
 return true
}
function playStep(step,time){
 rowsFor(sounding.p,sounding.s).forEach((row,r)=>{if(row[step]&&!muted[r])sound(r,row[step],time)})
 index=(step+1)%128
 wrapped=index===0
}
function finishTrack(){
 playing=false;paused=false;wrapped=false;sounding=pending=null
 index=page=0;current=-1;queue=[]
 $('play').textContent='▶ Start'
 showPattern();$('upNext').textContent='Track complete'
}
function showStep(step){
 current=step
 if(step%16===0)arrangementReadout()
 if(follow&&same(selection(),sounding)&&page!==(current>>4)){page=current>>4;paint()}
 else position()
}
function tick(){
 if(!playing||externalClock)return
 const now=context.currentTime
 if(next<now-.15)next=now+.01
 while(next<now+.085){
  if(wrapped){
   // Decide as late as the scheduler allows, even for a request in the last bar.
   if(next>now+.025)break
   if(!switchSection()){
    if(next>now)break
    finishTrack();return
   }
  }
  queue.push({time:next,step:index})
  playStep(index,next)
  next+=15/bpm
 }
 while(queue.length&&queue[0].time<=now)showStep(queue.shift().step)
}
setInterval(tick,18)
function pause(reset=false){
 if(playing){
  paused=true
  if(queue.length){index=queue[0].step;wrapped=false}
 }
 playing=false;queue=[];current=-1;$('play').textContent='▶ Start'
 active.forEach(s=>s.stop())
 if(reset){
  paused=false;wrapped=false;sounding=pending=null
  midiPhase=0;graph?.dispose();graph=null;index=0;page=0
 }
 showPattern()
 position()
}
function toggle(){
 if(playing)return pause()
 if(externalClock)return midiStart(false)
 if(!startSection())return
 audio()
 playing=true;showPattern();next=context.currentTime+.035;$('play').textContent='Ⅱ Pause';tick()
}
$('play').onclick=toggle
$('stop').onclick=()=>{pause(true)}
$('resetDefaults').onclick=()=>{
 if(!confirm('Reset FAULT to defaults? This stops playback and clears all experimental arrangement and pattern edits, kit settings, tempo, mutes, mixer settings and MIDI mappings saved in this browser. This cannot be undone.'))return
 pause(true)
 try{
  localStorage.setItem(storageKey,'null')
  localStorage.removeItem('fault-midi')
 }catch{
  $('status').textContent='Could not clear saved settings'
  return
 }
 location.reload()
}
$('bpm').value=bpm
$('bpm').onchange=e=>{e.target.value=bpm=Math.max(60,Math.min(220,Math.round(+e.target.value||160)));updateMix();save()}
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
const groups=['Core · 160 BPM','Pulse · 165 BPM','Live · 8 bars'].map(label=>{
 const group=document.createElement('optgroup')
 group.label=label;$('patterns').append(group);return group
})
const phraseTempo=i=>phrases[i][2]??(i>=8?165:160)
phrases.forEach(([title,_,tempo],i)=>groups[i>=liveStart?2:i>=8?1:0].append(new Option(tempo?title+' · '+tempo+' BPM':title,i)))
$('matchKit').onclick=()=>{
 kit=phrases[pattern][3];choose();save()
 if(!playing){audio();sound(0)}
}
function showPattern(){
 $('patterns').value=pattern
 const match=phrases[pattern][3]
 $('matchKit').hidden=match===undefined
 if(match!==undefined)$('matchKit').textContent='Load '+kits[match][0]+' kit'
 paint();refreshParts()
}
function requestSection(p,s){
 pattern=p;part=s;page=0
 if(playing){
  if(trackMode){
   pending=p===sounding.p?null:{p}
  }else pending=same(selection(),sounding)?null:selection()
 }else{
  index=0;paused=false;wrapped=false;sounding=pending=null
 }
 showPattern();save()
}
$('patterns').onchange=e=>{
 const p=+e.target.value
 // Keep the live clock and kit steady across arrangement changes.
 if(!playing&&!externalClock){
  bpm=phraseTempo(p);$('bpm').value=bpm;updateMix()
 }
 requestSection(p,mainPart)
}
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
 const pad=btn(label,name,()=>{audio();sound(r)})
 pad.style.color=tones[r]
 cells[r]=Array.from({length:16},(_,i)=>{
  const el=btn(grid,'',e=>change(e.shiftKey?3:2))
  el.className='cell';el.style.setProperty('--tone',tones[r])
  function change(v){
   const row=remember()[r],j=page*16+i
   row[j]=row[j]===v?0:v
   if(!playing&&row[j]){audio();sound(r,row[j])}
   paint();refreshParts();save()
  }
  el.oncontextmenu=e=>{e.preventDefault();change(1)}
  return el
 })
})
function position(){
 const bar=sounding&&!same(selection(),sounding)?-1:current>>4
 bars.forEach((el,b)=>el.classList.toggle('live',b===bar))
 heads.forEach((h,i)=>{
  const on=bar===page&&i===current%16
  h.classList.toggle('now',on);cells.forEach(row=>row[i].classList.toggle('now',on))
 })
}
function paint(){
 const rows=rowsFor()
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
 cells.forEach((row,r)=>{
  muteButtons[r].setAttribute('aria-pressed',muted[r])
  row.forEach((el,i)=>{
   const v=rows[r][page*16+i]
   el.dataset.v=v;el.classList.toggle('muted',muted[r])
   el.setAttribute('aria-label',tracks[r]+' '+(i+1)+' '+['off','soft','on','accent'][v])
  })
 })
 position()
}
$('copy').onclick=()=>{clip=rowsFor().map(row=>row.slice(page*16,page*16+16));$('paste').disabled=false;$('status').textContent='Bar copied'}
function changeBar(data){
 remember().forEach((row,r)=>row.splice(page*16,16,...data[r]));showPattern();save()
}
$('paste').onclick=()=>changeBar(clip)
$('clear').onclick=()=>changeBar(tracks.map(()=>Array(16).fill(0)))
$('reset').onclick=()=>{
 remember()
 if(part===original)patterns[pattern]=sequence(pattern)
 else delete edits[pattern+'/'+part]
 showPattern();save()
}
$('undo').onclick=()=>{
 const [p,s,rows,b,edited,fill]=history.pop()
 replaceRows(p,s,rows)
 if(s!==original&&!edited)delete edits[p+'/'+s]
 if(fill)fills[p+'/'+s]=fill
 if(!playing){pattern=p;part=s;page=b;index=0;paused=false;pending=sounding=null}
 $('undo').disabled=!history.length;showPattern();save()
}
async function download(dryOnly){
 const button=$(dryOnly?'dryExport':'export'),title=button.textContent
 button.disabled=true;button.textContent='Rendering…'
 try{
  const a=document.createElement('a')
  a.download=['FAULT',kits[kit][0],phrases[pattern][0],partName(part),bpm+'bpm',dryOnly?'Dry':'Mix'].join('-')+'.wav'
  const blob=dryOnly?encodeDry(dryLoop(samples,rowsFor(),muted,bpm))
   :await renderMix(samples,rowsFor(),muted,structuredClone(effectiveMix()),bpm)
  a.href=URL.createObjectURL(blob)
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(err){$('status').textContent=err.message}
 finally{button.disabled=false;button.textContent=title}
}
$('export').onclick=()=>download(false)
$('dryExport').onclick=()=>download(true)
window.onkeydown=e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||['INPUT','SELECT'].includes(e.target.tagName))return
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(/^[1-8]$/.test(e.key))selectBar(+e.key-1)
}
const partControls=parts.map((name,s)=>{
 const row=document.createElement('div')
 row.className='part';$('parts').append(row)
 const check=document.createElement('input')
 check.type='checkbox';check.setAttribute('aria-label','Include '+name)
 check.onchange=()=>{
  const flags=included().slice()
  flags[s]=check.checked;inclusion[pattern]=flags
  showPattern();save()
 }
 row.append(check)
 const launch=btn(row,name,()=>requestSection(pattern,s))
 launch.className='launch'
 const canvas=document.createElement('canvas')
 canvas.width=272;canvas.height=24
 launch.append(canvas)
 const shuffle=btn(row,'Randomize',()=>{
  const key=pattern+'/'+s
  const rows=edits[key]&&!fills[key]?rowsFor(pattern,s):sectionBody(pattern,s)
  const prior=fills[key]?.body
  remember(s)
  const to=destinationFor(pattern,s),variation=Math.random()<.5?1:2
  const body=varyPart(rows,pattern,s)
  if(prior&&JSON.stringify(body)===JSON.stringify(prior)){
   body[3][2]=body[3][2]?0:1
  }
  const variationRows=structuredClone(body)
  transition(variationRows,pattern,s,to,variation)
  replaceRows(pattern,s,variationRows)
  fills[pattern+'/'+s]={body,to,variation}
  showPattern();save()
 })
 shuffle.className='shuffle';shuffle.setAttribute('aria-label','Randomize '+name)
 return {check,launch,canvas,row}
})
function checksSummary(){
 const order=scoresByPattern[pattern].order
 return order.filter(s=>included()[s]).map(partName).join(' → ')||'No sections selected'
}
function arrangementReadout(){
 const label=target=>phrases[target.p][0]+' / '+partName(target.s)
 const running=playing||paused
 $('now').textContent=running?(paused?'Paused · ':'Playing · ')+label(sounding)+' · '+(1+((paused?index:Math.max(0,current))>>4))+'/8':label(selection())
 const target=running?nextSection():null
 $('upNext').textContent=target&&!same(target,sounding)?'Next → '+label(target):running&&trackMode&&!target?'Ends after this section':''
 $('cancel').hidden=!pending
 const count=included().filter(Boolean).length
 $('length').textContent=count+' sections · '+count*8+' bars'
 $('arrangementGuide').textContent=checksSummary()
 for(const [s,b] of [...partControls.map(({launch},s)=>[s,launch]),[original,$('original')]]){
  const item={p:pattern,s}
  b.setAttribute('aria-pressed',s===part)
  b.classList.toggle('sounding',running&&same(item,sounding))
  b.classList.toggle('queued',running&&!same(target,sounding)&&same(item,target))
 }
}
let listedPattern=-1
function refreshParts(){
 if(listedPattern!==pattern){
  for(const s of scoresByPattern[pattern].order)$('parts').append(partControls[s].row)
  listedPattern=pattern
 }
 const checks=included()
 $('suggested').setAttribute('aria-pressed',checks.every((v,i)=>v===defaultsByPattern[pattern][i]))
 $('editing').textContent=partName(part)
 $('loopMode').setAttribute('aria-pressed',!trackMode)
 $('trackMode').setAttribute('aria-pressed',trackMode)
 $('hint').textContent=trackMode?'Track plays checked sections once. Suggested restores the section choices. Automatic fills follow the next checked section.':'Select a row to queue it for the next eight-bar boundary. Checkboxes only affect Track.'
 if(part!==original&&edits[pattern+'/'+part]&&!fills[pattern+'/'+part]){
  $('hint').textContent+=' Manual edits keep the ending fixed. Reset section restores automatic fills.'
 }
 $('reset').textContent=part===original?'Reset original':'Reset section'
 partControls.forEach(({check,canvas},s)=>{
  check.checked=checks[s]
  check.parentNode.classList.toggle('skipped',!checks[s])
  const ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,272,24)
  rowsFor(pattern,s).forEach((row,r)=>{
   ctx.fillStyle=tones[r]
   row.forEach((v,k)=>{
    ctx.globalAlpha=v?(.22+.26*v):.08
    ctx.fillRect(2*k+2*(k>>4),r*4,2,3)
   })
  })
 })
 arrangementReadout()
}
$('original').onclick=()=>requestSection(pattern,original)
$('cancel').onclick=()=>{pending=null;pattern=sounding.p;part=sounding.s;showPattern();save()}
$('suggested').onclick=()=>{delete inclusion[pattern];showPattern();save()}
for(const id of ['all','none'])$(id).onclick=()=>{inclusion[pattern]=parts.map(()=>id==='all');showPattern();save()}
for(const id of ['loopMode','trackMode'])$(id).onclick=()=>{
 if(trackMode===(id==='trackMode'))return
 trackMode=id==='trackMode'
 if(playing){
  pending=trackMode?{p:pattern}:same(selection(),sounding)?null:selection()
 }else{paused=false;sounding=pending=null;index=page=0}
 showPattern();save()
}
choose();showPattern();buildMixer()

function effectiveMix(){
 if(!bypass)return mix
 return {...mix,channels:mix.channels.map((ch,i)=>({...ch,on:i===0})),echo:0,space:0,comp:false}
}
function updateMix(){graph?.update(effectiveMix(),bpm)}
function buildMixer(){
 const panel=$('mixer')
 panel.replaceChildren()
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
 }
 function strip(color){
  const section=document.createElement('div')
  section.style.setProperty('--accent',color)
  section.className='strip'
  panel.append(section)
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
 })
 const master=strip('#ffca76')
 master.classList.add('master')
 const head=document.createElement('div');head.className='row'
 head.innerHTML='<b>Master</b><span class="grow"></span><select aria-label="Delay sync"><option value=".25">1/16</option><option value=".5">1/8</option><option value=".75">1/8 ·</option><option value="1">1/4</option></select>'
 master.append(head)
 const select=head.querySelector('select')
 select.selectedIndex=[.25,.5,.75,1].indexOf(mix.division)
 select.onchange=()=>{mix.division=+select.value;updateMix();save()}
 const knobs=row(master)
 for(const [key,label] of [['echo','Delay'],['feedback','Feed'],['space','Reverb'],['tail','Air'],['master','Out']])control(knobs,mix,key,label)
 const dynamics=strip('#8ee4c5')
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
 const eq=document.createElement('details')
 eq.innerHTML='<summary>PQ-4 · Four-band EQ</summary>'
 panel.append(eq)
 const eqRow=row(eq),pq=mix.channels[2]
 for(const [key,name] of [['low','Low'],['mid','Middle'],['high','High'],['presence','Presence']])control(eqRow,pq,key,name,-18,18,db)
 control(eqRow,pq,'highHz','High Hz',500,8000,hz)
 for(const [name,f] of [['Hollow',365],['Bark',730],['Bite',1360]]){
  btn(eqRow,name,()=>{pq.midHz=f;pq.on=true;bypass=false;buildMixer();panel.querySelector('details').open=true;save()})
 }
 $('bypass').onclick=()=>{bypass=!bypass;switches()}
 $('pulse').onclick=()=>{
  kit=6;if(!externalClock)bpm=165;$('bpm').value=bpm
  if(!playing&&!externalClock)page=index=0
  bypass=false
  const previous=mix.channels
  mix=initialMix();mix.channels[3].on=true
  mix.channels.forEach((ch,i)=>ch.sends=previous[i].sends)
  choose();requestSection(pattern<8||pattern>=liveStart?8:pattern,mainPart);buildMixer()
 }
 switches()
}
