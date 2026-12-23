import {Bank} from './rift-dsp.js?v=4'
class Rift extends AudioWorkletProcessor {
 constructor(){
  super()
  this.port.onmessage=({data:d})=>{
   if(d.stop)this.bank=null
   if(d.patch){
    this.bank=new Bank(sampleRate,d.patch)
    this.fade=0
    this.nextDisplay=0
   }
   if(d.params&&this.bank)this.bank.target=d.params
   if(d.file)this.file=d.file
   if(this.bank&&'gate' in d){
    this.bank.held=d.gate
    if(d.gate)this.bank.trigger()
   }
   if(d.record===true){
    this.take=new Float32Array(sampleRate*60)
    this.n=0
   }
   if(d.record===false)this.finish()
  }
 }
 finish(){
  if(!this.take)return
  const samples=this.take.subarray(0,this.n)
  this.port.postMessage(samples,[samples.buffer])
  this.take=null
 }
 process(inputs,outputs){
  if(!this.bank)return true
  const out=outputs[0][0]
  const count=this.bank.hit.hits
  this.bank.process(out,this.file,inputs[0]?.[0])
  if(this.bank.hit.hits>count)this.port.postMessage({transient:true})
  for(let i=0;i<out.length&&this.fade<1;i++)out[i]*=(this.fade=Math.min(1,this.fade+120/sampleRate))
  // Sample the real oscillator state once per display frame, never per sample.
  if(currentFrame>=this.nextDisplay){
   this.nextDisplay=currentFrame+sampleRate/60
   this.port.postMessage({lfo:this.bank.lfoValue,input:this.bank.hit.value})
  }
  if(this.take){
   const count=Math.min(this.take.length-this.n,out.length)
   this.take.set(out.subarray(0,count),this.n)
   this.n+=count
   if(this.n===this.take.length)this.finish()
  }
  return true
 }
}
registerProcessor('rift',Rift)
