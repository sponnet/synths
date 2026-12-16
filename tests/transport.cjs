// Exercise Play, Pause and Stop with no meter script loaded.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const code=fs.readFileSync(path.join(__dirname,'..','fault.js'),'utf8')
const hits=[],stops=[]
const node=()=>({connect(){return this},gain:{},pan:{},start(t){hits.push(t)},stop(){stops.push(this)}})
const context={state:'running',currentTime:0,createGain:node,createStereoPanner:node,createBufferSource:node}
const buttons={play:{},stop:{},empty:{setAttribute(){}},fill:{setAttribute(){}}}
const sandbox={
 Event,EventTarget,CustomEvent,performance,context,velocity:[0,.2,.6,1],spread:[0],
 buffers:[{}],graph:{inputs:[{}],dispose(){}},patterns:[[[3,3,3]]],pattern:0,muted:[false],
 bpm:150,index:0,current:-1,queue:[],playing:false,externalClock:false,follow:false,
 page:0,midiPhase:0,$:id=>buttons[id],setInterval(){},showStatus(){},position(){},paint(){}
}
vm.runInNewContext(code.slice(code.indexOf('const active='),code.indexOf("$('resetDefaults').onclick")),sandbox)
buttons.play.onclick()
assert.equal(sandbox.index,1)
context.currentTime=.1
sandbox.tick()
assert.equal(sandbox.index,2)
assert.equal(hits.length,2)
buttons.play.onclick()
assert.equal(sandbox.playing,false)
buttons.stop.onclick()
assert.equal(sandbox.index,0)
console.log('Transport advances and stops without meter.js')
// Change twice before a queued kick lands. Only the restored kick should survive.
sandbox.graph={inputs:Array(6),dispose(){}}
sandbox.buffers=Array.from({length:6},()=>({}))
sandbox.patterns=[[[3,3,3],[2,2,2],[0,0,0],[0,0,0],[0,0,0],[0,0,0]]]
sandbox.muted=[false,true,true,true,true,true]
const original=JSON.stringify(sandbox.patterns)
const scheduled=[]
vm.runInContext('transportEvents',sandbox).addEventListener('hit',e=>scheduled.push(e.detail))
const mode=name=>vm.runInContext(`held.clear();if('${name}')held.set('test','${name}');refreshModifier()`,sandbox)
buttons.play.onclick()
const first=scheduled.at(-1),stopCount=stops.length
mode('empty')
assert(first.trigger.cancelled)
assert.equal(stops.length,stopCount+1)
mode('fill')
const fill=scheduled.at(-1)
assert.equal(fill.time,first.time)
mode('')
assert(fill.trigger.cancelled)
assert.equal(scheduled.at(-1).time,first.time)
assert.equal(sandbox.index,1)
assert.equal(JSON.stringify(sandbox.patterns),original)
buttons.stop.onclick()
console.log('Modifiers replace upcoming hits without shifting the beat')
