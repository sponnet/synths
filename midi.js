// Web MIDI is opt-in. Only the selected input is opened, without SysEx.
let access=null,port=null,learn=-1,preference='',clockTimes=[],lastClock=0,activity=0
let ccMap={},ccLearn=null,ccSaveTimer
let mapping=[36,35,38,42,49,45]
const midiStatus=text=>$('midiStatus').textContent=text
for(let n=1;n<=16;n++)$('midiChan').add(new Option('Channel '+n,n))
try{
 const prefs=JSON.parse(localStorage.getItem('fault-midi'))
 if(prefs){
  ccMap=prefs.ccMap??{};mapping=prefs.mapping;preference=prefs.port
  $('midiChan').value=prefs.channel;$('notes').checked=prefs.notes;$('sync').checked=prefs.sync
 }
}catch{}
function saveMidi(){
 try{localStorage.setItem('fault-midi',JSON.stringify({mapping,ccMap,port:preference,channel:$('midiChan').value,notes:$('notes').checked,sync:$('sync').checked}))}catch{}
}
function refreshCC(){
 for(const [key,{button}] of fxKnobs){
  button.textContent=ccLearn===key?'Move CC':ccMap[key]===undefined?'Learn':'CC '+ccMap[key]
  button.setAttribute('aria-pressed',ccLearn===key)
  button.title='Click to learn · Right-click to clear'
 }
}
function armCC(key){
 learn=-1;showMap()
 ccLearn=ccLearn===key?null:key
 $('ccHint').textContent=ccLearn?(port?'Move a MIDI controller to assign this knob.':'Connect a controller with MIDI IN, then move its knob.'):'Learning cancelled.'
 refreshCC()
}
function clearCC(key){
 delete ccMap[key];ccLearn=null;saveMidi();refreshCC()
 $('ccHint').textContent='Mapping cleared.'
}
function receiveCC(cc,value){
 if(cc>=120)return
 if(ccLearn){
  for(const key of Object.keys(ccMap))if(ccMap[key]===cc)delete ccMap[key]
  ccMap[ccLearn]=cc;ccLearn=null;saveMidi();refreshCC()
  $('ccHint').textContent='CC '+cc+' assigned. Right-click a mapping to clear it.'
 }
 const key=Object.keys(ccMap).find(k=>ccMap[k]===cc)
 if(!fxKnobs.has(key))return
 activity=performance.now()
 fxKnobs.get(key).apply(value)
 clearTimeout(ccSaveTimer);ccSaveTimer=setTimeout(save,300)
}
refreshCC()
const pads=tracks.map((name,r)=>{
 const button=btn($('mapping'),name,()=>{ccLearn=null;refreshCC();learn=learn===r?-1:r;showMap()})
 button.style.setProperty('--tone',tones[r]
 )
 return button
})
function showMap(){
 pads.forEach((pad,r)=>{
  pad.textContent=tracks[r]+' · '+(learn===r?'…':mapping[r])
  pad.setAttribute('aria-pressed',learn===r)
  pad.disabled=!$('notes').checked
 })
}
showMap()
function syncMode(){
 const enabled=!!port&&$('sync').checked
 if(enabled!==externalClock){
  pause(true)
  if(enabled)internalTempo=bpm
  else bpm=internalTempo
  externalClock=enabled
  $('bpm').disabled=enabled;$('bpm').value=bpm
 }
 clockTimes=[];lastClock=0
 $('midiButton').classList.toggle('connected',!!port)
 $('midiButton').textContent=enabled?'MIDI EXT':'MIDI IN'
 if(port)midiStatus(enabled?'Waiting for MIDI Start':'Internal clock')
}
function midiStart(reset){
 if(reset){pause();index=0;midiPhase=0}
 audio();playing=true
 $('play').textContent='Ⅱ Pause'
 midiStatus('Waiting for clock')
}
function clockPulse(time){
 lastClock=performance.now()
 if(clockTimes.length&&time-clockTimes.at(-1)>250)clockTimes=[]
 clockTimes.push(time)
 if(clockTimes.length>=25){
  const elapsed=time-clockTimes[0]
  clockTimes=[time]
  const tempo=Math.round(60000/elapsed)
  if(tempo>=30&&tempo<=400&&tempo!==bpm){
   bpm=tempo;$('bpm').value=bpm;updateMix()
  }
  midiStatus(playing?'Clock active':'Clock · waiting for start')
 }
 if(!playing)return
 // 24 pulses per quarter, six pulses per sequencer step.
 if(midiPhase===0){
  playStep(index,context.currentTime,time)
  showStep(index)
  index=(index+1)%128
 }
 midiPhase=(midiPhase+1)%6
}
function receiveMidi(event){
 const [status,a,v]=event.data
 if(externalClock){
  if(status===0xf8)return clockPulse(event.timeStamp)
  if(status===0xfa)return midiStart(true)
  if(status===0xfb)return midiStart(false)
  if(status===0xfc){pause();midiStatus('Transport stopped');return}
  if(status===0xf2){index=(a+(v<<7))%128;midiPhase=0;return}
 }
 const channel=+$('midiChan').value
 if(channel&&channel!==(status&15)+1)return
 if((status&240)===176)return receiveCC(a,v)
 if((status&240)!==144||!v||!$('notes').checked)return
 if(learn>=0){
  const old=mapping.indexOf(a)
  if(old>=0)mapping[old]=mapping[learn]
  mapping[learn]=a;learn=-1;showMap();saveMidi()
 }
 const r=mapping.indexOf(a)
 midiStatus('Note '+a+' · '+(r<0?'unmapped':tracks[r]))
 if(r<0)return
 activity=performance.now()
 pads[r].classList.add('hit')
 setTimeout(()=>pads[r].classList.remove('hit'),120)
 if(!muted[r]){audio();sound(r,3,context.currentTime,v/127,{source:'MIDI',at:event.timeStamp})}
}
setInterval(()=>{
 const now=performance.now()
 $('midiButton').classList.toggle('receiving',!!port&&now-Math.max(activity,lastClock)<180)
 if(externalClock&&lastClock&&now-lastClock>600){
  if(playing)pause()
  clockTimes=[];lastClock=0;midiStatus('Clock lost · waiting for start')
 }
},100)
function releasePort(){
 if(port){port.onmidimessage=null;port.close().catch(()=>{});port=null}
 syncMode()
}
function scanPorts(){
 const list=Array.from(access.inputs.values()).filter(p=>p.state==='connected')
 const select=$('port')
 select.replaceChildren(new Option('Select input',''))
 for(const device of list)select.add(new Option(device.name||device.id,device.id))
 if(port&&!list.includes(port))releasePort()
 if(!port){
  const match=list.find(p=>p.id===preference)||(!preference&&list.length===1?list[0]:null)
  if(match){
   port=match;preference=port.id
   port.onmidimessage=receiveMidi
   syncMode();saveMidi()
  }else midiStatus(list.length?'Select an input':'No MIDI inputs found')
 }
 select.value=port?.id||''
}
$('port').onchange=e=>{
 releasePort();preference=e.target.value
 if(preference)scanPorts()
 else midiStatus('No input selected')
 saveMidi()
}
$('notes').onchange=()=>{learn=-1;showMap();saveMidi()}
$('sync').onchange=()=>{syncMode();saveMidi()}
$('midiChan').onchange=saveMidi
$('connect').onclick=async()=>{
 if(access){
  access.onstatechange=null;releasePort();access=null
  $('port').replaceChildren(new Option('No input',''))
  $('connect').textContent='Connect';midiStatus('Disconnected');return
 }
 if(!navigator.requestMIDIAccess){
  midiStatus('Web MIDI is unavailable. Open FAULT in Chrome or Edge.');return
 }
 audio()
 $('connect').disabled=true
 try{
  access=await navigator.requestMIDIAccess({sysex:false})
  access.onstatechange=scanPorts
  $('connect').textContent='Disconnect';scanPorts()
 }catch{
  midiStatus('MIDI access denied. Check your browser permissions.')
 }finally{$('connect').disabled=false}
}
$('midiButton').onclick=()=>{
 $('midiPanel').hidden=!$('midiPanel').hidden
 $('midiButton').setAttribute('aria-expanded',!$('midiPanel').hidden)
 if(!access&&!$('midiPanel').hidden)$('connect').click()
}
