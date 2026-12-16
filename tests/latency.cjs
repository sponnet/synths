const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const display={noteSource:{},noteMs:{}}
const context={state:'running',currentTime:1,baseLatency:.01,outputLatency:.02}
const transportEvents=new EventTarget()
const sandbox={
 transportEvents,
 context,compressorLookahead:.006,performance:{now:()=>1000},
 document:{querySelectorAll:()=>[]},requestAnimationFrame:()=>{},$:id=>display[id]
}
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','meter.js'),'utf8'),sandbox)
const {updateNoteClock}=sandbox
const trackNote=(time,trigger)=>transportEvents.dispatchEvent(new CustomEvent('hit',{detail:{time,trigger}}))
const clearNoteClock=reset=>transportEvents.dispatchEvent(new CustomEvent('pause',{detail:reset}))
clearNoteClock(true)
// Queue a sequencer hit 80 ms ahead, then play an immediate MIDI note.
trackNote(1.08,{source:'Seq',at:1080})
trackNote(1,{source:'MIDI',at:995})
context.getOutputTimestamp=()=>({contextTime:1.02,performanceTime:1050})
updateNoteClock(1060)
assert.equal(display.noteSource.textContent,'MIDI')
assert.equal(display.noteMs.textContent,'≈41.0 ms')
context.getOutputTimestamp=()=>({contextTime:1.1,performanceTime:1130})
updateNoteClock(1170)
assert.equal(display.noteSource.textContent,'Seq')
assert.equal(display.noteMs.textContent,'≈36.0 ms')
clearNoteClock(true)
assert.equal(display.noteMs.textContent,'— ms')
delete context.getOutputTimestamp
trackNote(1.08,{source:'Seq',at:1080})
updateNoteClock(1100)
assert.equal(display.noteMs.textContent,'— ms')
updateNoteClock(1150)
assert.equal(display.noteMs.textContent,'≈36.0 ms')
console.log('Note timing, scheduling, reset and fallback passed')
