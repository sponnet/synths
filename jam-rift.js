import {Bank} from './rift-dsp.js?v=13'

// The audio thread owns the switch so a throttled UI cannot delay a downbeat.
class JamRift extends AudioWorkletProcessor {
 constructor(){
  super()
  this.energy=this.samples=0
  this.points=new Float32Array(96)
  this.used=0
  this.port.onmessage=({data})=>{
   if('monitor' in data){this.monitor=data.monitor;this.used=0}
   if(this.bank&&'gate' in data){
    this.bank.held=data.gate
    if(data.gate)this.bank.trigger()
   }
   if(data.params){
    this.params=data.params
    if(!this.bank||data.reset)this.bank=new Bank(sampleRate,this.params)
    this.bank.target=this.params
   }
   if(data.clock){
    this.clock=data.clock
    this.next=data.next
   }
  }
 }
 render(out,input,frame){
  const {start,bar}=this.clock
  const beat=Math.max(0,frame/sampleRate-start)*4/bar
  this.params.bpm=240/bar
  this.bank.process(out,null,input,beat)
  this.energy+=this.bank.inputEnergy
  this.samples+=out.length
 }
 process(inputs,outputs){
  if(!this.bank||!this.clock)return true
  const out=outputs[0][0],input=inputs[0]?.[0]
  const before=this.bank.hit.hits
  const split=this.next?Math.round(this.next.start*sampleRate)-currentFrame:Infinity
  if(split>=out.length)this.render(out,input,currentFrame)
  else{
   const n=Math.max(0,split)
   if(n)this.render(out.subarray(0,n),input?.subarray(0,n),currentFrame)
   this.clock=this.next
   this.next=null
   this.render(out.subarray(n),input?.subarray(n),currentFrame+n)
  }
  if(this.samples>=sampleRate/30){
   this.port.postMessage({inputRms:Math.sqrt(this.energy/this.samples)})
   this.energy=this.samples=0
  }
  if(this.monitor){
   const hit=this.bank.hit.hits>before
   if(hit)this.flash=currentFrame+sampleRate*.075
   this.points[this.used++]=this.bank.lfoValue
   this.points[this.used++]=this.bank.hit.value
   this.points[this.used++]=+hit
   if(this.used>=this.points.length||this.used*out.length>=sampleRate/20){
    this.port.postMessage({points:this.points.subarray(0,this.used),step:out.length/sampleRate,hit:currentFrame<this.flash})
    this.used=0
   }
  }
  return true
 }
}
registerProcessor('jam-rift',JamRift)
