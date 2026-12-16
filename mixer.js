const compressorLookahead=.006
// Each stereo track feeds four independent sends before channel processing.
const defaultSends=channel=>tracks.map((_,track)=>channel===0||track===0?100:0)
// Modulation periods in beats divide the eight-bar loop exactly.
const fxPeriods=[32,16,8,4,2,1,.5,.25]
const performanceDefaults={
 hpHz:20,hpRes:0,hpMix:100,
 phaseRate:2,phaseDepth:72,phaseMix:0,
 flangeRate:1,flangeDepth:70,flangeFeed:45,flangeMix:0,
 odGain:55,odTone:55,odMix:0,
 crushBits:5,crushHold:12,crushPush:48,crushMix:0,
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
// Load once per context, including when Stop recreates the mixer.
// The inline worklet keeps local file playback independent of a module server.
const crusherModules=new WeakMap()
function loadCrusher(ctx){
 if(!crusherModules.has(ctx)){
  const source=`
   class Crusher extends AudioWorkletProcessor {
    static get parameterDescriptors(){
     return ['bits','hold','push'].map(name=>({name,automationRate:'k-rate'}))
    }
    constructor(){
     super()
     this.port.onmessage=()=>{this.stopped=true}
     this.held=[0,0]
     this.left=0
    }
    process([input],[output],params){
     if(this.stopped)return false
     if(!input.length)return true
     const levels=2**(Math.round(params.bits[0])-1)
     const hold=Math.max(1,Math.round(params.hold[0]))
     const push=params.push[0]
     for(let i=0;i<output[0].length;i++){
      if(this.left<=0){
       for(let ch=0;ch<output.length;ch++){
        const x=(input[ch]||input[0])[i]*push
        this.held[ch]=Math.round(Math.tanh(x)*levels)/levels
       }
       this.left=hold
      }
      this.left--
      for(let ch=0;ch<output.length;ch++)output[ch][i]=this.held[ch]*.54
     }
     return true
    }
   }
   registerProcessor('fault-crusher',Crusher)`
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
  crusherModules.set(ctx,ctx.audioWorklet.addModule(url).finally(()=>URL.revokeObjectURL(url)))
 }
 return crusherModules.get(ctx)
}
const channelNames=['Dry','Body','PQ-4','Rasp']
const channelInfo=['Dry drums','Tube · low harmonics','EQ + overdrive','Hard clip · bright rasp']
const band=(i,x)=>Math.round([0,240,470,760][i]*2**(x/60))
function createMixer(ctx,mix,bpm,dest=ctx.destination,liveFX=false){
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
 const highpass=filter('highpass',20)
 const lp=insert(sum,lowpass),hp=insert(lp.bus,highpass),bp=insert(hp.bus,bandpass)
 const phaseLfo=ctx.createOscillator(),phaseRange=gain(0)
 phaseLfo.connect(phaseRange)
 const stages=[160,275,460,770,1280,2120].map(hz=>filter('allpass',hz,.78))
 stages.forEach((stage,i)=>{
  phaseRange.connect(stage.detune)
  if(i)stages[i-1].connect(stage)
 })
 const phaser=insert(bp.bus,stages[0],stages.at(-1))
 const flangeLfo=ctx.createOscillator(),flangeRange=gain(0)
 const comb=ctx.createDelay(.025),regen=gain(0)
 comb.delayTime.value=.005
 flangeLfo.connect(flangeRange).connect(comb.delayTime)
 comb.connect(filter('lowpass',7000)).connect(regen).connect(comb)
 const flanger=insert(phaser.bus,comb)
 phaseLfo.start();flangeLfo.start()
 const drive=gain(1),saturator=shape(x=>Math.tanh(2*x)*.52)
 drive.connect(saturator)
 const saturation=insert(flanger.bus,drive,saturator)
 const push=gain(1),tone=filter('lowpass',4800)
 const clip=shape(x=>.49*(Math.tanh(3*x+.22)-Math.tanh(.22)))
 clip.oversample='2x'
 push.connect(clip).connect(filter('highpass',28)).connect(tone)
 const overdrive=insert(saturation.bus,push,tone)
 const crushInput=gain(1),crushOutput=filter('highpass',25)
 const fx=insert(overdrive.bus,crushInput,crushOutput)
 let crusher,disposed=false,latest=mix
 async function prepareCrusher(){
  await loadCrusher(ctx)
  if(disposed)return
  crusher=new AudioWorkletNode(ctx,'fault-crusher',{outputChannelCount:[2]})
  crushInput.connect(crusher).connect(crushOutput)
  update(latest,bpm,ctx instanceof OfflineAudioContext)
 }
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
  latest=state;bpm=tempo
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
  set(highpass.frequency,Math.min(state.hpHz,ctx.sampleRate*.48))
  set(highpass.Q,state.hpRes)
  blend(hp,state.hpHz===20?0:state.hpMix)
  set(bandpass.frequency,Math.min(state.bpHz,ctx.sampleRate*.48))
  set(bandpass.Q,state.bpQ/10)
  blend(bp,state.bpMix)
  set(drive.gain,2**(state.grit/22))
  // The moving notches are deepest with equal dry and shifted levels.
  set(phaseLfo.frequency,tempo/(60*fxPeriods[state.phaseRate]))
  set(phaseRange.gain,state.phaseDepth*23)
  blend(phaser,state.phaseMix*.5)
  set(flangeLfo.frequency,tempo/(60*fxPeriods[state.flangeRate]))
  set(flangeRange.gain,state.flangeDepth*.000046)
  set(regen.gain,state.fxOff||!state.flangeMix?0:state.flangeFeed*.008)
  blend(flanger,state.flangeMix*.5)
  blend(saturation,state.gritMix*Math.min(1,state.grit/10))
  set(push.gain,2**(state.odGain/19))
  set(tone.frequency,450*2**(state.odTone/20))
  blend(overdrive,state.odMix)
  if(crusher){
   set(crusher.parameters.get('bits'),state.crushBits)
   set(crusher.parameters.get('hold'),state.crushHold)
   set(crusher.parameters.get('push'),2**(state.crushPush/21))
  }
  blend(fx,crusher?state.crushMix:0)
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
 const ready=liveFX||mix.crushMix?prepareCrusher():Promise.resolve()
 return {inputs,update,meters,compressor,ready,dispose(){
  disposed=true
  phaseLfo.stop();flangeLfo.stop();regen.disconnect()
  crusher?.port.postMessage('stop')
  crushInput.disconnect();crusher?.disconnect()
  limiter.disconnect();feedback.disconnect();inputs.forEach(track=>track.disconnect());verb.disconnect()
 }}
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
 const start=offset+Math.floor(rate*compressorLookahead)
 const ctx=new OfflineAudioContext(2,start+size,rate)
 const graph=createMixer(ctx,state,tempo)
 graph.inputs.forEach((input,r)=>{
  if(mutes[r]||!rows[r].some(Boolean))return
  const src=ctx.createBufferSource()
  src.buffer=dryLoop(samples,rows,mutes,tempo,r)
  src.loop=true;src.connect(input);src.start()
 })
 await graph.ready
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
