// Stereo master insert. Both effects use the same scheduled downbeat as RIFT.
class JamMaster extends AudioWorkletProcessor {
 constructor(){
  super()
  this.size=Math.ceil(sampleRate*4)+1
  this.buffers=[new Float32Array(this.size),new Float32Array(this.size)]
  this.index=this.valid=this.phase=this.driveMix=this.echoMix=0
  this.slew=1-Math.exp(-1/(sampleRate*.008))
  this.port.onmessage=({data})=>{
   if(data.clock){this.clock=data.clock;this.next=data.next}
   if(data.fx)this.fx=data.fx
   if(data.clear){this.valid=0;this.phase=0}
  }
 }
 process(inputs,outputs){
  const input=inputs[0],out=outputs[0],p=this.fx
  if(!p||!this.clock){
   for(let c=0;c<2;c++)if(input[c])out[c].set(input[c])
   return true
  }
  for(let i=0;i<out[0].length;i++){
   const time=(currentFrame+i)/sampleRate
   if(this.next&&time>=this.next.start){this.clock=this.next;this.next=null}
   const beat=this.clock.bar/4
   const phase=p.driveClock?(time-this.clock.start)/(beat*p.driveClock):this.phase
   this.phase=(this.phase+p.driveRate/sampleRate)%1
   const pulse=.5+.5*Math.cos(Math.PI*2*(phase+p.drivePhase/360))
   const amount=p.drive*(1-p.driveDepth*.01*(1-pulse))
   const gain=10**(amount/20)
   this.driveMix+=(p.driveMix*.01-this.driveMix)*this.slew
   this.echoMix+=(p.echoMix*.01-this.echoMix)*this.slew
   const delay=Math.round(sampleRate*(p.echoClock?beat*p.echoClock:p.echoTime*.001))
   if(delay!==this.delay){
    this.previous=this.delay??delay
    this.delay=delay
    this.fade=0
   }
   this.fade=Math.min(1,this.fade+1/(sampleRate*.02))
   const read=(this.index+this.size-delay)%this.size
   const old=(this.index+this.size-this.previous)%this.size
   for(let c=0;c<2;c++){
    const x=input[c]?.[i]??input[0]?.[i]??0
    const driven=x+(Math.tanh(x*gain)-x)*this.driveMix
    const buffer=this.buffers[c]
    const echo=(this.valid>=delay?buffer[read]*this.fade:0)+(this.valid>=this.previous?buffer[old]*(1-this.fade):0)
    buffer[this.index]=driven+echo*p.echoFeedback*.01
    out[c][i]=driven*(1-this.echoMix)+echo*this.echoMix
   }
   this.valid=Math.min(this.valid+1,this.size)
   this.index=(this.index+1)%this.size
  }
  return true
 }
}
registerProcessor('jam-master',JamMaster)
