import assert from 'node:assert/strict'
import {base} from '../rift-patches.js'

globalThis.sampleRate=48000
globalThis.currentFrame=0
globalThis.AudioWorkletProcessor=class {port={}}
let Processor
globalThis.registerProcessor=(_,processor)=>{Processor=processor}
await import('../jam-rift.js')
const fx=new Processor()
const send=data=>fx.port.onmessage({data})
const params={...base,mode:5,feedback:0,hitOn:1,wave:4,division:4,hitDivision:.5}
const input=new Float32Array(128).fill(.25),out=new Float32Array(128)
function block(frame){
 globalThis.currentFrame=frame
 fx.process([[input]],[[out]])
 assert(out.every(Number.isFinite))
}
function phases(beats){
 assert(Math.abs(fx.bank.phase-beats/4%1)<1e-8)
 assert(Math.abs(fx.bank.hit.phase-beats/.5%1)<1e-8)
 assert.equal(fx.bank.hit.hits,0)
}
send({params,clock:{start:0,bar:2},next:{start:1,bar:1.5}})
block(12000)
phases(12128/24000)
assert(out.some(x=>Math.abs(x)>.001))
// Split the block exactly at the new downbeat.
block(48000-53)
phases(75/18000)
block(48000+18000*32)
phases(32+128/18000)
send({params:{...params,hitDivision:0}})
block(48000+18000*32+128)
assert.equal(fx.bank.hit.hits,1)
console.log('Jam RIFT clock, mid-block tempo switch and input retrigger passed')
const messages=[]
fx.port.postMessage=data=>messages.push(structuredClone(data))
send({monitor:true,gate:true})
assert(fx.bank.held)
for(let i=0;i<32;i++)block(864000+i*128)
assert(messages.length>0)
const {points,step}=messages.find(m=>m.points)
assert.equal(step,128/sampleRate)
assert.equal(points.length%3,0)
assert(points.every(Number.isFinite))
assert(points.some(x=>x!==0))
send({monitor:false,gate:false})
assert(!fx.bank.held)
const count=messages.length
for(let i=0;i<32;i++)block(870000+i*128)
assert(messages.slice(count).every(m=>m.inputRms>0))
assert(messages.length>count)
console.log('Jam RIFT editor monitoring and manual trigger passed')
