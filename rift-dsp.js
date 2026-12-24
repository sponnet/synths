// One engine for the AudioWorklet and the standalone WAV renderer.
export const ratios=[0,1,.5,1/3,.25,.2,1/6,1/8,1.5,2,3,4]
const clip=x=>x/Math.sqrt(1+x*x)
const bound=x=>Math.abs(x)<.85?x:Math.sign(x)*(.85+clip(Math.abs(x)-.85))
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))

// Two integrators with a trapezoidal update. The top of the resonance
// range crosses into negative damping. Soft limiting bounds both states.
class Filter {
 low=0
 band=0
 run(x,g,res,morph,notch){
  const k=2*(1-res*.01065)
  const b=(this.band+g*(x-this.low))/(1+g*(g+k))
  const l=this.low+g*b,h=x-l-k*b
  this.band=bound(2*b-this.band)
  this.low=bound(2*l-this.low)
  const shape=morph<0?b+(b-l)*morph*.01:b+(h-b)*morph*.01
  return clip(shape+(l+h-shape)*notch*.01)
 }
}
// Peak envelopes detect attacks on the unprocessed input. The slower peak
// prevents a sustained note from restarting the oscillator on every cycle.
class InputLfo {
 fast=0
 slow=0
 phase=1
 running=false
 ready=true
 lock=0
 hits=0
 value=0
 bipolar=0
 constructor(rate){
  this.dt=1/rate
  this.fastDecay=Math.exp(-1/(rate*.035))
  this.slowDecay=Math.exp(-1/(rate*.09))
  this.slew=1-Math.exp(-1/(rate*.0015))
 }
 step(mag,threshold,p,settings,hz){
  this.fast=Math.max(mag,this.fast*this.fastDecay)
  this.slow=Math.max(mag,this.slow*this.slowDecay)
  this.lock-=this.dt
  if(this.fast<threshold*.55||this.fast<this.slow*.65)this.ready=true
  if(this.ready&&this.lock<=0&&mag>=threshold&&mag>=this.slow*.9){
   this.ready=false
   this.lock=p.hitGap*.001
   this.phase=0
   this.running=true
   this.hits++
  }
  let wave=0
  if(this.running){
   const x=(this.phase+settings.hitPhase/360%1)%1
   wave=settings.hitWave===0?Math.sin(2*Math.PI*x):
    settings.hitWave===1?1-4*Math.abs(x-.5):settings.hitWave===2?1-2*x:x<.5?1:-1
   this.phase+=this.dt*hz
   if(this.phase>=1){
    this.phase--
    this.running=!!settings.hitLoop
   }
  }
  this.bipolar+=(wave-this.bipolar)*this.slew
  this.value=settings.hitAbs?Math.abs(this.bipolar):this.bipolar
  return this.value
 }
}
// Independent source state keeps oscillator phase and random events stable
// when the filter patch, clock or LFO waveform changes.
class Exciter {
 phase=0
 mod=0
 seed=728197
 energy=0
 slow=0
 mid=0
 fast=0
 constructor(rate){
  this.dt=1/rate
  this.coeffs=[32,280,2400].map(hz=>1-Math.exp(-2*Math.PI*hz/rate))
 }
 strike(){
  this.energy=1
  this.phase=this.mod=0
 }
 random(){
  let x=this.seed
  x^=x<<13;x^=x>>>17;x^=x<<5
  this.seed=x
  return x/2147483648
 }
 sample(mode,p,fade){
  if(mode>=11&&mode<=13){
   const w=this.random()
   if(mode===11)return .45*w
   const c=this.coeffs
   this.slow+=(w-this.slow)*c[0]
   if(mode===13)return .55*clip(10*this.slow)
   this.mid+=(w-this.mid)*c[1]
   this.fast+=(w-this.fast)*c[2]
   return .55*clip(4*this.slow+1.6*this.mid+.6*this.fast+.19*w)
  }
  if(mode>=14){
   if(this.random()+1<2*p.density*this.dt)this.strike()
   this.energy*=fade
   if(mode===14)return this.energy*this.random()*.8
  }
  const step=p.pitch*this.dt
  this.phase=(this.phase+step)%1
  const x=this.phase,angle=2*Math.PI*x
  if(mode===6)return .4*Math.sin(angle)
  if(mode===7||mode===8){
   // Correct discontinuities in the saw and variable-width pulse.
   if(mode===7){
    const width=.05+p.timbre*.0045
    return .3*((x<width?2:0)-2*width+blep(x,step)-blep((x+1-width)%1,step))
   }
   return .45*(2*x-1-blep(x,step))
  }
  this.mod=(this.mod+step*(1.01+p.timbre*.042))%1
  const m=Math.sin(2*Math.PI*this.mod)
  if(mode===9)return .55*Math.sin(angle)*m
  if(mode===10)return .38*Math.sin(angle+3.8*m)
  return this.energy*(.36*Math.sin(angle)+.28*m+.2*Math.sin(angle+4*m))
 }
}
function blep(x,d){
 if(x<d)return -((x/d-1)**2)
 if(x>1-d)return ((x-1)/d+1)**2
 return 0
}

export class Bank {
 constructor(rate,settings){
  this.rate=rate
  this.exciter=new Exciter(rate)
  this.exciter.strike()
  this.hit=new InputLfo(rate)
  this.a=new Filter()
  this.b=new Filter()
  this.p={...settings}
  this.target=settings
  this.keys=Object.keys(settings).filter(k=>!['mode','link','wave','sync','hitOn','hitLoop','hitWave','lfoAbs','hitAbs','lfoPhase','hitPhase'].includes(k))
  this.phase=this.clock=this.cycle=this.pos=this.env=this.vca=this.last=0
  this.rand=0x13c6ab
  this.clocked=this.bias=this.dc=this.prev=this.held=this.sample=this.follow=0
  this.trigger()
 }
 trigger(){
  this.attack=true
  this.burst=1
  this.pulse=this.p.width*.001
 }
 random(){
  let x=this.rand
  x^=x<<13;x^=x>>>17;x^=x<<5
  this.rand=x
  return x/2147483648
 }
 process(out,file,input,beat){
  const p=this.p,sr=this.rate,dt=1/sr
  const {mode,link,wave,sync}=this.target
  const speed=1-Math.exp(-out.length/(sr*.012))
  for(const key of this.keys)p[key]+=(this.target[key]-p[key])*speed
  let inputEnergy=0
  const jam=beat!==undefined
  const external=mode>=4||jam
  const offset=this.target.lfoPhase/360%1
  const fade=mode>=14?Math.exp(-1000*dt/p.tail):0
  const enabled=external&&this.target.hitOn
  const {bpm,division,hitDivision}=this.target
  // Jam supplies the transport beat at the first sample of this block.
  const locked=beat!==undefined&&hitDivision&&enabled
  if(beat!==undefined&&division)this.phase=(beat/division)%1
  if(locked){
   this.hit.phase=(beat/hitDivision)%1
   this.hit.running=true
  }
  const threshold=locked?Infinity:10**(p.hitThreshold/20)
  if(!enabled&&this.hitActive)this.hit=new InputLfo(sr)
  this.hitActive=enabled
  const hz=division?bpm/(60*division):p.rate
  const hitHz=hitDivision?bpm/(60*hitDivision):p.hitRate
  const gain=10**(p.level/20)
  const slew=ms=>1-Math.exp(-1000/(sr*ms))
  const attack=slew(p.attack),decay=slew(p.decay),release=slew(p.release)
  const rise=slew(p.rise),fall=slew(p.fall),dcPole=Math.exp(-2*Math.PI*22/sr)
  const g=f=>Math.tan(Math.PI*clamp(f*dt,12*dt,.395))
  for(let i=0;i<out.length;i++){
   const src=mode>=6?this.exciter.sample(mode,p,fade):(jam||mode===5)?(input?.[i]??0):mode===4&&file?.length?file[this.pos++%file.length]:0
   if(external){
    const mag=Math.abs(src)
    if(mag>this.follow*2+.06&&this.pulse<=0&&p.sense>0&&mag>1-p.sense*.01)this.trigger()
    this.follow+=(mag-this.follow)*(mag>this.follow ? .01 : .0004)
   }
   // Offset the waveform without moving the transport or retriggering a one-shot.
   const previous=(this.phase+offset)%1
   this.phase+=hz*dt
   if(this.phase>=1)this.phase--
   const phase=(this.phase+offset)%1
   if(phase<previous){
    this.sample=this.random()
    if(sync)this.trigger()
   }
   const bipolar=wave===0?1-4*Math.abs(phase-.5):wave===1?(phase<.5?1:-1):wave===2?this.sample:wave===4?Math.sin(2*Math.PI*phase):2*phase-1
   const lfo=this.target.lfoAbs?Math.abs(bipolar):bipolar
   if(i===out.length-1)this.lfoValue=lfo
   this.cycle+=p.repeat*dt
   if(this.cycle>=1){
    this.cycle--
    if(!sync&&this.target.repeat>0)this.trigger()
   }
   const gate=this.held||this.pulse>0
   this.pulse-=dt
   if(this.attack){
    this.env+=(1-this.env)*attack
    if(this.env>.97)this.attack=false
   }else if(gate)this.env+=(p.sustain*.01-this.env)*decay
   else this.env-=this.env*release
   this.vca+=gate?(1-this.vca)*rise:-this.vca*fall
   const amp=1-p.gate*.01*(1-this.vca)
   const motion=enabled?this.hit.step(Math.abs(src),threshold,p,this.target,hitHz):0
   const root=p.freq1*2**(p.lfo1*lfo+p.env1*this.env)
   const f1=root*2**(motion*p.hitOne)
   const f2=(ratios[link]?root*ratios[link]:p.freq2)*2**(p.lfo2*lfo+p.env2*this.env+motion*p.hitTwo)
   this.clock+=Math.min(.99,dt*f1*2**p.clock)
   if(this.clock>=1){
    this.clock--
    this.noise=this.random()
    this.clocked=this.last
   }
   const hiss=(this.noise||0)*p.noise*.005
   const seed=this.burst*this.random()*.32
   this.burst*=1-900*dt
   const tap=this.last+(this.clocked-this.last)*p.hold*.01
   this.bias+=(tap-this.bias)*110*dt
   const feedback=clamp(p.feedback+p.a_feedback*lfo+p.b_feedback*motion,0,100)
   const feed=(tap-this.bias)*feedback*.021
   // Jam can sum its two sends with the patch exciter before the filters.
   const excitation=mode>=4?0:mode<=1?hiss:seed
   if(jam)inputEnergy+=(src+excitation)**2
   const raw=src+excitation+(mode===0?0:feed)
   const drive=10**(clamp(p.drive+p.a_drive*lfo+p.b_drive*motion,-12,32)/20)
   // External feedback returns only to the filter path, never to the dry bus.
   const x=clip(raw*drive*p.send*.01)
   const fm=2**(p.fm*x)
   const a=this.a.run(x,g(f1*fm),
    clamp(p.res1+p.a_res1*lfo+p.b_res1*motion,0,100),
    clamp(p.shape1+p.a_shape1*lfo+p.b_shape1*motion,-100,100),
    clamp(p.notch1+p.a_notch1*lfo+p.b_notch1*motion,0,100))
   const b=this.b.run(x+(a-x)*p.series*.01,g(f2*fm),
    clamp(p.res2+p.a_res2*lfo+p.b_res2*motion,0,100),
    clamp(p.shape2+p.a_shape2*lfo+p.b_shape2*motion,-100,100),
    clamp(p.notch2+p.a_notch2*lfo+p.b_notch2*motion,0,100))
   const mix=a+(b-a)*p.balance*.01
   this.last=mode===3?b:mode===2?b*amp:mix*amp
   const volume=clamp(p.amplifier+p.a_amplifier*lfo+p.b_amplifier*motion,0,200)*.01
   const wet=mix*amp*(1+(x-1)*p.am*.01)
   this.dc=wet-this.prev+dcPole*this.dc
   this.prev=wet
   // Keep the dry path linear and independent of drive, modulation and VCA.
   const sum=((external?src:raw)*p.dry+this.dc*volume*p.returnLevel*1.23)*.01*gain
   out[i]=external ? (Math.abs(sum)>.7?Math.sign(sum)*(.7+.12*clip((Math.abs(sum)-.7)/.12)):sum) : .82*clip(sum/.82)
  }
  this.inputEnergy=inputEnergy
 }
}
