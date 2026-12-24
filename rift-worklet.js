import {Bank} from './rift-dsp.js?v=10'
class Rift extends AudioWorkletProcessor {
 constructor(){
  super()
  this.points=new Float32Array(3*32)
  this.used=0
  this.port.onmessage=({data:d})=>{
   if(d.stop){this.bank=null;this.used=0}
   if(d.patch){
    this.bank=new Bank(sampleRate,d.patch)
    this.fade=0
    this.nextDisplay=0
   }
   if(d.params&&this.bank)this.bank.target=d.params
   if(d.file)this.file=d.file
   if(this.bank&&'gate' in d){
    this.bank.held=d.gate
    if(d.gate){this.bank.trigger();if(this.bank.target.mode>=14)this.bank.exciter.strike()}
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
  // Keep one sample per audio block, batching messages at display rate.
  this.points[this.used++]=this.bank.lfoValue
  this.points[this.used++]=this.bank.hit.value
  this.points[this.used++]=+(this.bank.hit.hits>count)
  if(currentFrame>=this.nextDisplay||this.used===this.points.length){
   this.nextDisplay=currentFrame+sampleRate/60
   this.port.postMessage({points:this.points.subarray(0,this.used),step:out.length/sampleRate})
   this.used=0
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
