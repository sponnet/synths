import assert from 'node:assert/strict'
globalThis.sampleRate=48000
globalThis.currentFrame=0
globalThis.AudioWorkletProcessor=class {port={}}
let Master
globalThis.registerProcessor=(_,processor)=>{Master=processor}
await import('../jam-master.js')
const fx={drive:18,driveDepth:100,driveClock:1,drivePhase:0,driveRate:2,driveMix:0,
 echoTime:250,echoClock:.5,echoFeedback:0,echoMix:0}
const clock={start:0,bar:2}
function create(settings){
 const processor=new Master()
 const send=data=>processor.port.onmessage({data})
 send({clock,fx:{...fx,...settings}})
 return {send,run(start,input){
  globalThis.currentFrame=start
  const out=input.map(c=>new Float32Array(c.length))
  processor.process([input],[out])
  return out
 }}
}
function stereo(n){return [new Float32Array(n),new Float32Array(n)]}
const impulse=stereo(13000)
impulse[0][0]=.6
impulse[1][10]=-.4
assert.deepEqual(create({}).run(0,impulse),impulse)
const echo=create({echoMix:100})
const [left,right]=echo.run(0,impulse)
assert(Math.abs(left[12000]-.6)<1e-6&&Math.abs(right[12010]+.4)<1e-6)
assert.equal(left[12010],0)
assert.equal(right[12000],0)
echo.send({clear:true,clock:{start:0,bar:1.5}})
assert(echo.run(0,stereo(13000)).every(c=>c.every(v=>v===0)))
assert(Math.abs(echo.run(13000,impulse)[0][9000]-.6)<1e-6)
const drive=create({driveMix:100})
drive.send({clock,next:{start:1,bar:1.5}})
const signal=stereo(34000)
signal[0].fill(.1)
const [processed]=drive.run(33000,signal)
assert(processed[3000]<.11&&processed[15000]>.6)
assert(processed[24000]<.11&&processed[33000]>.6)
console.log('Stereo bypass, delay taps, clear and drive pulse across tempo change passed')
