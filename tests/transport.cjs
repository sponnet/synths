// Exercise Play, Pause and Stop with no meter script loaded.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const code=fs.readFileSync(path.join(__dirname,'..','fault.js'),'utf8')
const hits=[]
const node=()=>({connect(){return this},gain:{},pan:{},start(t){hits.push(t)},stop(){}})
const context={state:'running',currentTime:0,createGain:node,createStereoPanner:node,createBufferSource:node}
const buttons={play:{},stop:{}}
const sandbox={
 EventTarget,CustomEvent,performance,context,velocity:[0,.2,.6,1],spread:[0],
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
