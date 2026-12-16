// Each stereo track feeds four independent sends before channel processing.
const defaultSends=channel=>tracks.map((_,track)=>channel===0||track===0?100:0)
const performanceDefaults={
 fxOff:false,lpHz:20000,lpRes:0,lpMix:100,bpHz:900,bpQ:16,bpMix:0,grit:0,gritMix:100
}
const initialMix=()=>({
 ...performanceDefaults,
 channels:[
  {on:true,level:84},
  {on:true,level:42,drive:57,tone:38},
  {on:true,level:47,drive:72,midHz:730,highHz:1360,low:-8,mid:17,high:8,presence:-4},
  {on:true,level:21,drive:56,tone:53}
 ].map((ch,i)=>({...ch,sends:defaultSends(i)})),
 echo:9,division:.75,feedback:31,space:8,tail:44,master:77,comp:true,threshold:-12,ratio:4,attack:5,release:110
})
const channelNames=['Dry','Body','PQ-4','Rasp']
const channelInfo=['Dry drums','Tube · low harmonics','EQ + overdrive','Hard clip · bright rasp']
const band=(i,x)=>Math.round([0,240,470,760][i]*2**(x/60))
function createMixer(ctx,mix,bpm,dest=ctx.destination){
 const gain=value=>{const g=ctx.createGain();g.gain.value=value;return g}
 function filter(type,freq,q=.707){
  const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=freq;n.Q.value=q;return n
 }
 function shape(fn){
  const n=ctx.createWaveShaper()
  n.curve=Float32Array.from({length:16385},(_,k)=>fn(k/8192-1))
  return n
 }
 const inputs=tracks.map(()=>gain(1)),sum=gain(.74)
 const sends=[]
 const strips=mix.channels.map((ch,i)=>{
  const input=gain(1)
  sends.push(inputs.map(track=>{
   const send=gain(0)
   track.connect(send).connect(input)
   return send
  }))
  const level=gain(ch.on?ch.level/100:0)
  level.connect(sum)
  if(!i){input.connect(level);return {level}}
  if(i===2){
   // PQ-4-style EQ between input saturation and a second clipping stage.
   const pre=gain(1),low=filter('lowshelf',100),mid=filter('peaking',730,3.8)
   const high=filter('peaking',1360,2.4),presence=filter('highshelf',7600)
   const push=shape(x=>Math.tanh(10*x+.28)-Math.tanh(.28))
   const clip=shape(x=>.85*Math.tanh(x*1.7))
   input.connect(pre).connect(push).connect(filter('highpass',205)).connect(low).connect(mid).connect(high).connect(presence)
    .connect(clip).connect(filter('highpass',155)).connect(filter('lowpass',6900)).connect(level)
   return {pre,level,eq:{low,mid,high,presence}}
  }
  const pre=gain(1),focus=filter(i===1?'lowpass':'bandpass',band(i,ch.tone),[0,1.3,2.4,1.65][i])
  const curve=shape([null,x=>Math.tanh(5*x+.54)-Math.tanh(.54),
   null,x=>Math.max(-1,Math.min(1,17*x))][i])
  // Shape the full kick before isolating the new harmonics.
  input.connect(pre).connect(curve).connect(filter('highpass',[0,30,155,470][i])).connect(focus).connect(level)
  return {pre,focus,level}
 })
 // Insert before both master sends. Smooth wet and dry gains to avoid switching clicks.
 function insert(input,processor,output=processor){
  const dry=gain(1),wet=gain(0),bus=gain(1)
  input.connect(dry).connect(bus)
  input.connect(processor)
  output.connect(wet).connect(bus)
  return {dry,wet,bus}
 }
 const lowpass=filter('lowpass',20000),bandpass=filter('bandpass',900)
 const lp=insert(sum,lowpass),bp=insert(lp.bus,bandpass)
 const drive=gain(1),saturator=shape(x=>Math.tanh(2*x)*.52)
 drive.connect(saturator)
 const fx=insert(bp.bus,drive,saturator)
 const echo=ctx.createDelay(1.1),feedback=gain(0),repeat=gain(0)
 const afterEcho=gain(1),out=gain(0),room=gain(0)
 fx.bus.connect(afterEcho)
 fx.bus.connect(filter('highpass',155)).connect(echo)
 const damp=filter('lowpass',4250)
 echo.connect(damp).connect(feedback).connect(echo)
 damp.connect(repeat).connect(afterEcho)
 afterEcho.connect(out)
 const ir=ctx.createBuffer(2,Math.round(ctx.sampleRate*3.25),ctx.sampleRate)
 let seed=3819
 for(let ch=0;ch<2;ch++){
  const data=ir.getChannelData(ch)
  for(let n=0;n<data.length;n++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   data[n]=(seed/2147483648-1)*Math.exp(-7*n/data.length)*Math.min(1,n/300)
  }
 }
 const verb=ctx.createConvolver();verb.buffer=ir
 const roomFilter=filter('lowpass',5000)
 afterEcho.connect(filter('highpass',235)).connect(roomFilter).connect(verb).connect(room).connect(out)
 // The compressor stays in line at 1:1 when bypassed, keeping latency constant.
 const compressor=ctx.createDynamicsCompressor()
 compressor.knee.value=5
 const trim=gain(1),headroom=gain(.125)
 // Allow up to 8x full scale into the soft knee without clamping the bus first.
 const ceiling=10**(-2.5/20),knee=.64
 const limiter=shape(x=>{
  const amplitude=Math.abs(x)*8
  if(amplitude<=knee)return 8*x
  return Math.sign(x)*(knee+(ceiling-knee)*Math.tanh((amplitude-knee)/(ceiling-knee)))
 })
 out.connect(compressor).connect(trim).connect(headroom).connect(limiter).connect(dest)
 const meters=[]
 if(ctx instanceof AudioContext){
  const split=ctx.createChannelSplitter(2)
  limiter.connect(split)
  for(let i=0;i<2;i++){
   const meter=ctx.createAnalyser()
   meter.fftSize=4096
   split.connect(meter,i)
   meters.push(meter)
  }
 }
 function update(state,tempo,init=false){
  const set=(param,value)=>{
   if(init)param.value=value
   else param.setTargetAtTime(value,ctx.currentTime,.009)
  }
  strips.forEach(({pre,level,focus,eq},i)=>{
   const ch=state.channels[i]
   sends[i].forEach((send,r)=>set(send.gain,ch.sends[r]/100))
   set(level.gain,ch.on?ch.level/100:0)
   if(i){
    set(pre.gain,[0,.25,.23,.22][i]*2**(ch.drive/26))
    if(eq){
     for(const key of Object.keys(eq))set(eq[key].gain,ch[key])
     set(eq.mid.frequency,ch.midHz);set(eq.high.frequency,ch.highHz)
    }else set(focus.frequency,band(i,ch.tone))
   }
  })
  function blend(stage,percent){
   const amount=state.fxOff?0:percent/100
   set(stage.dry.gain,1-amount);set(stage.wet.gain,amount)
  }
  set(lowpass.frequency,Math.min(state.lpHz,ctx.sampleRate*.48))
  set(lowpass.Q,state.lpRes)
  blend(lp,state.lpHz===20000?0:state.lpMix)
  set(bandpass.frequency,Math.min(state.bpHz,ctx.sampleRate*.48))
  set(bandpass.Q,state.bpQ/10)
  blend(bp,state.bpMix)
  set(drive.gain,2**(state.grit/22))
  blend(fx,state.gritMix*Math.min(1,state.grit/10))
  set(echo.delayTime,60/tempo*state.division)
  set(feedback.gain,state.feedback*.0076)
  set(repeat.gain,state.echo*.009)
  set(room.gain,state.space*.017)
  set(roomFilter.frequency,900*2**(state.tail/25))
  set(out.gain,state.master*.014)
  const ratio=state.comp?state.ratio:1
  set(compressor.threshold,state.threshold)
  set(compressor.ratio,ratio)
  set(compressor.attack,state.attack/1000)
  set(compressor.release,state.release/1000)
  // Counter the built-in makeup gain, leaving some lift for quiet hits.
  set(trim.gain,10**(state.threshold*(1-1/ratio)*.48/20))
 }
 update(mix,bpm,true)
 return {inputs,update,meters,compressor,dispose(){limiter.disconnect();feedback.disconnect();inputs.forEach(track=>track.disconnect());verb.disconnect()}}
}
function dryLoop(samples,rows,mutes,bpm,only=-1){
 const step=rate*15/bpm,size=Math.round(step*128)
 const buffer=new AudioBuffer({numberOfChannels:2,length:size,sampleRate:rate})
 for(let ch=0;ch<2;ch++){
  const data=buffer.getChannelData(ch)
  rows.forEach((row,r)=>{
   if(mutes[r]||(only!==-1&&only!==r))return
   const pan=Math.cos((1+(ch?-1:1)*spread[r])*Math.PI/4)
   row.forEach((hit,j)=>{
    if(!hit)return
    const offset=Math.round(step*j),sound=samples[r]
    for(let i=0;i<sound.length;i++)data[(offset+i)%size]+=sound[i]*pan*velocity[hit]
   })
  })
 }
 // Preserve transients on the dry 16-bit export with one constant stereo trim.
 return buffer
}
function encodeDry(buffer){
 let peak=0
 for(let ch=0;ch<2;ch++){
  const data=buffer.getChannelData(ch)
  for(let i=0;i<data.length;i++)peak=Math.max(peak,Math.abs(data[i]))
 }
 return encode(buffer,0,Math.min(1,.95/Math.max(.001,peak)))
}
async function renderMix(samples,rows,mutes,state,tempo){
 const size=Math.round(rate*15/tempo*128)
 // Pre-roll whole cycles to carry effects over the loop boundary.
 const tail=state.echo?Math.log(.0001)/Math.log(Math.max(.001,state.feedback*.0076))*60*state.division/tempo:0
 const offset=Math.ceil((tail+3.25)*rate/size)*size
 // Compensate for the Web Audio compressor's 6 ms lookahead.
 const start=offset+Math.floor(rate*.006)
 const ctx=new OfflineAudioContext(2,start+size,rate)
 const graph=createMixer(ctx,state,tempo)
 graph.inputs.forEach((input,r)=>{
  if(mutes[r]||!rows[r].some(Boolean))return
  const src=ctx.createBufferSource()
  src.buffer=dryLoop(samples,rows,mutes,tempo,r)
  src.loop=true;src.connect(input);src.start()
 })
 const audio=await ctx.startRendering()
 return encode(audio,start)
}
function encode(buffer,offset=0,trim=1){
 const size=buffer.length-offset
 const raw=new ArrayBuffer(44+size*4),v=new DataView(raw)
 const str=(i,s)=>[...s].forEach((ch,j)=>v.setUint8(i+j,ch.charCodeAt(0)))
 str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data')
 ;[36+size*4,16,rate,rate*4,size*4].forEach((x,i)=>v.setUint32([4,16,24,28,40][i],x,true))
 ;[1,2,4,16].forEach((x,i)=>v.setUint16([20,22,32,34][i],x,true))
 for(let ch=0;ch<2;ch++){
  const data=buffer.getChannelData(ch)
  for(let i=0;i<size;i++)v.setInt16(44+4*i+2*ch,Math.round(32767*Math.max(-1,Math.min(1,trim*data[offset+i]))),true)
 }
 return new Blob([raw],{type:'audio/wav'})
}
