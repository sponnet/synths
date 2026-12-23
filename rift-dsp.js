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
export class Bank {
 constructor(rate,settings){
  this.rate=rate
  this.a=new Filter()
  this.b=new Filter()
  this.p={...settings}
  this.target=settings
  this.keys=Object.keys(settings).filter(k=>!['mode','link','wave','sync'].includes(k))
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
 process(out,file,input){
  const p=this.p,sr=this.rate,dt=1/sr
  const {mode,link,wave,sync}=this.target
  const speed=1-Math.exp(-out.length/(sr*.012))
  for(const key of this.keys)p[key]+=(this.target[key]-p[key])*speed
  const external=mode>=4
  const drive=10**(p.drive/20),gain=10**(p.level/20)
  const slew=ms=>1-Math.exp(-1000/(sr*ms))
  const attack=slew(p.attack),decay=slew(p.decay),release=slew(p.release)
  const rise=slew(p.rise),fall=slew(p.fall),dcPole=Math.exp(-2*Math.PI*22/sr)
  const g=f=>Math.tan(Math.PI*clamp(f*dt,12*dt,.395))
  for(let i=0;i<out.length;i++){
   const src=mode===5?(input?.[i]??0):mode===4&&file?.length?file[this.pos++%file.length]:0
   if(external){
    const mag=Math.abs(src)
    if(mag>this.follow*2+.06&&this.pulse<=0&&p.sense>0&&mag>1-p.sense*.01)this.trigger()
    this.follow+=(mag-this.follow)*(mag>this.follow ? .01 : .0004)
   }
   this.phase+=p.rate*dt
   if(this.phase>=1){
    this.phase--
    this.sample=this.random()
    if(sync)this.trigger()
   }
   const lfo=wave===0?1-4*Math.abs(this.phase-.5):wave===1?(this.phase<.5?1:-1):wave===2?this.sample:2*this.phase-1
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
   const f1=p.freq1*2**(p.lfo1*lfo+p.env1*this.env)
   const f2=(ratios[link]?f1*ratios[link]:p.freq2)*2**(p.lfo2*lfo+p.env2*this.env)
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
   const feed=(tap-this.bias)*p.feedback*.021
   const raw=external?src:mode===0?hiss:mode===1?hiss+feed:seed+feed
   const x=clip(raw*drive*p.send*.01)
   const fm=2**(p.fm*x)
   const a=this.a.run(x,g(f1*fm),p.res1,p.shape1,p.notch1)
   const b=this.b.run(x+(a-x)*p.series*.01,g(f2*fm),p.res2,p.shape2,p.notch2)
   const mix=a+(b-a)*p.balance*.01
   this.last=mode===3?b:mode===2?b*amp:mix*amp
   const wet=mix*amp*(1+(x-1)*p.am*.01)
   this.dc=wet-this.prev+dcPole*this.dc
   this.prev=wet
   // Keep the dry path linear and independent of drive, modulation and VCA.
   const sum=(raw*p.dry+this.dc*p.returnLevel*1.23)*.01*gain
   out[i]=external ? (Math.abs(sum)>.7?Math.sign(sum)*(.7+.12*clip((Math.abs(sum)-.7)/.12)):sum) : .82*clip(sum/.82)
  }
 }
}
