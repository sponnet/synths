import {Bank} from './rift-dsp.js?v=8'

// The audio thread owns the switch so a throttled UI cannot delay a downbeat.
class JamRift extends AudioWorkletProcessor {
 constructor(){
  super()
  this.port.onmessage=({data})=>{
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
 }
 process(inputs,outputs){
  if(!this.bank||!this.clock)return true
  const out=outputs[0][0],input=inputs[0]?.[0]
  const split=this.next?Math.round(this.next.start*sampleRate)-currentFrame:Infinity
  if(split>=out.length)this.render(out,input,currentFrame)
  else{
   const n=Math.max(0,split)
   if(n)this.render(out.subarray(0,n),input?.subarray(0,n),currentFrame)
   this.clock=this.next
   this.next=null
   this.render(out.subarray(n),input?.subarray(n),currentFrame+n)
  }
  return true
 }
}
registerProcessor('jam-rift',JamRift)
