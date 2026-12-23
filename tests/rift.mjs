import assert from 'node:assert/strict'
import {Bank} from '../rift-dsp.js'
import {base,patches} from '../rift-patches.js'
for(const sr of [44100,48000]){
 for(const [name,settings] of Object.entries(patches)){
  const p={...base,...settings}
  const live=new Bank(sr,p),render=new Bank(sr,p)
  const a=new Float32Array(sr),b=new Float32Array(sr)
  for(let i=0;i<sr;i+=128)live.process(a.subarray(i,i+128))
  render.process(b)
  assert.deepEqual(a,b,name)
  assert(a.every(x=>Math.abs(x)<=.821),name)
  assert(a.some(x=>Math.abs(x)>.01),name)
  live.target={...p,feedback:100,drive:32,res1:100,res2:100,hold:100,env1:5,lfo1:4,fm:4}
  for(let i=0;i<sr;i+=128)live.process(a.subarray(i,i+128))
  assert(a.every(x=>Math.abs(x)<=.821),name)
 }
 const silent=new Float32Array(sr)
 new Bank(sr,{...base,mode:4}).process(silent,new Float32Array(512))
 assert(silent.every(x=>x===0))
}
console.log('RIFT patches pass at 44.1 and 48 kHz, including feedback stress and live/render parity')
const input=Float32Array.from({length:4096},(_,i)=>.18*Math.sin(i*.071))
function route(mode,dry,send,returnLevel){
 const out=new Float32Array(input.length)
 const bank=new Bank(48000,{...base,mode,dry,send,returnLevel,level:0})
 bank.process(out,mode===4?input:null,mode===5?input:null)
 return out
}
for(const mode of [4,5]){
 assert.deepEqual(route(mode,100,100,0),input)
 assert(route(mode,0,0,100).every(v=>v===0))
 const processed=route(mode,0,60,30)
 assert(processed.some(v=>Math.abs(v)>.001))
 const mix=route(mode,50,60,30)
 assert(mix.every((v,i)=>Math.abs(v-processed[i]-input[i]*.5)<1e-6))
}
assert.deepEqual(route(4,80,75,65),route(5,80,75,65))
console.log('Live and file inputs match, with independent dry, send and return paths')
