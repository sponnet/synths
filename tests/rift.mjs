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
for(const sr of [44100,48000]){
 const settings={...base,mode:5,hitOn:1,hitRate:4,hitGap:100,hitThreshold:-24}
 const signal=new Float32Array(sr)
 for(const t of [0,.05,.22,.47])signal[Math.round(t*sr)]=.5
 signal[Math.round(sr*.75)]=.01
 const live=new Bank(sr,settings),render=new Bank(sr,{...settings,mode:4})
 const a=new Float32Array(sr),b=new Float32Array(sr)
 for(let i=0;i<sr;i+=128)live.process(a.subarray(i,i+128),null,signal.subarray(i,i+128))
 render.process(b,signal)
 assert.deepEqual(a,b)
 assert.equal(live.hit.hits,3)
 assert(!live.hit.running)
 const sustained=Float32Array.from(signal,(_,i)=>.3*Math.sin(2*Math.PI*40*i/sr))
 const loop=new Bank(sr,{...settings,hitLoop:1})
 loop.process(a,null,sustained)
 assert.equal(loop.hit.hits,1)
 assert(loop.hit.running)
 const bypass=new Bank(sr,{...settings,hitOn:0})
 bypass.process(b,null,sustained)
 assert(a.some((x,i)=>Math.abs(x-b[i])>.001))
 const dry=new Bank(sr,{...settings,dry:100,returnLevel:0,level:0})
 dry.process(a,null,sustained)
 assert.deepEqual(a,sustained)
}
console.log('Input LFO trigger count, sustained bass, retrigger gap, dry isolation and render parity passed')
const {routes}=await import('../rift-patches.js')
const sr=48000,signal=Float32Array.from({length:sr},(_,i)=>.33*Math.cos(i*.052))
const clocked={...base,mode:5,feedback:0,hitOn:1,hitLoop:1,bpm:120,division:1,hitDivision:.5,hitOne:0,hitTwo:0,lfo1:0,lfo2:0}
const clockTest=new Bank(sr,clocked)
clockTest.process(new Float32Array(6000),null,signal)
assert(Math.abs(clockTest.phase-.25)<1e-8)
assert(Math.abs(clockTest.hit.phase-.5)<1e-8)
function testRoute(settings){
 const bank=new Bank(sr,settings),out=new Float32Array(12000)
 bank.process(out,null,signal)
 assert(out.every(x=>Math.abs(x)<=.821))
 return out
}
for(const {a,b,limit} of routes){
 for(const key of [a,b]){
  const pos=testRoute({...clocked,[key]:limit})
  const neg=testRoute({...clocked,[key]:-limit})
  assert(pos.some((v,i)=>Math.abs(v-neg[i])>.001),key)
 }
}
testRoute({...clocked,...Object.fromEntries(routes.flatMap(({a,b,limit})=>[[a,limit],[b,limit]]))})
console.log('All 22 bipolar modulation routes and independent tempo divisions passed')

const sources=new Set()
for(let mode=6;mode<=15;mode++){
 const settings={...base,mode,feedback:0,dry:100,send:0,returnLevel:0,level:0}
 const live=new Bank(sr,settings),a=new Float32Array(sr),b=new Float32Array(sr)
 for(let i=0;i<sr;i+=128)live.process(a.subarray(i,i+128))
 new Bank(sr,settings).process(b)
 assert.deepEqual(a,b,'excitation '+mode)
 assert(a.every(Number.isFinite)&&a.some(x=>Math.abs(x)>.01))
 sources.add(a.slice(0,128).join())
}
assert.equal(sources.size,10)
const sineBank=new Bank(sr,{...base,mode:5,wave:4,hitOn:1,hitWave:0,rate:1,hitRate:1})
sineBank.process(new Float32Array(sr/4),null,new Float32Array(sr/4).fill(.4))
assert(sineBank.lfoValue>.99&&sineBank.hit.value>.99)
console.log('All ten excitation sources match offline renders and both LFOs support sine')

for(const lfoAbs of [0,1])for(const hitAbs of [0,1]){
 const bank=new Bank(sr,{...clocked,wave:4,hitWave:0,hitDivision:1,lfoAbs,hitAbs})
 bank.process(new Float32Array(18000),null,new Float32Array(18000).fill(.4))
 assert(bank.lfoValue*(lfoAbs?1:-1)>.99)
 assert(bank.hit.value*(hitAbs?1:-1)>.99)
}
assert(testRoute({...clocked,amplifier:0}).every(x=>x===0))
const dryOnly={...clocked,dry:100,returnLevel:0}
assert.deepEqual(testRoute({...clocked,dry:100,amplifier:0}),testRoute(dryOnly))
assert(testRoute({...clocked,wave:1,lfoAbs:1,a_amplifier:-100}).every(x=>x===0))
console.log('Independent ABS, full-depth attenuation and dry isolation passed')

for(const [lfoPhase,hitPhase] of [[90,270],[270,90],[0,360],[360,0]]){
 const bank=new Bank(sr,{...clocked,wave:4,hitWave:0,hitDivision:1,lfoPhase,hitPhase})
 bank.process(new Float32Array(sr/2),null,null,0)
 const sine=degrees=>Math.sin(degrees*Math.PI/180)
 assert(Math.abs(bank.lfoValue-sine(lfoPhase))<1e-6)
 assert(Math.abs(bank.hit.value-sine(hitPhase))<.021)
}
for(const [name,patch] of Object.entries(patches)){
 const settings={...base,...patch,hitOn:1,division:4,hitDivision:1}
 const solo=new Float32Array(sr),blend=new Float32Array(sr)
 new Bank(sr,settings).process(solo,null,null,0)
 new Bank(sr,settings).process(blend,null,signal,0)
 assert(solo.some(x=>Math.abs(x)>.001),name)
 assert(blend.some((x,i)=>Math.abs(x-solo[i])>.001),name)
}
console.log('Independent phase offsets and Jam patch excitation with and without sends passed')
