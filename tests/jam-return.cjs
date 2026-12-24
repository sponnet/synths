// Run with Playwright and a local Studio server. Override JAM_URL for other ports.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch()
try{
const p=await b.newPage();p.setDefaultTimeout(5000);let errors=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e)})
p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
// Tap the signal immediately before the speakers, after master compression.
await p.addInitScript(()=>{
 const orig=AudioNode.prototype.connect
 AudioNode.prototype.connect=function(dest,...args){
  if(dest instanceof AudioDestinationNode&&this.context instanceof AudioContext){
   window.meter=this.context.createAnalyser()
   window.meter.fftSize=8192
   orig.call(this,window.meter)
  }
  return orig.call(this,dest,...args)
 }
})
await p.goto(process.env.JAM_URL||'http://127.0.0.1:8732/jam.html')
p.setDefaultTimeout(30000)
const range=(id,v)=>p.locator('#'+id).evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},v)
const measure=async(label)=>{
 await p.waitForTimeout(360)
 const peak=await p.evaluate(async()=>{
  let peak=0
  const data=new Float32Array(window.meter.fftSize)
  for(let n=0;n<16;n++){
   await new Promise(r=>setTimeout(r,90))
   window.meter.getFloatTimeDomainData(data)
   for(const v of data)peak=Math.max(peak,Math.abs(v))
  }
  return peak
 })
 console.log(label,peak)
 return peak
}
await range('sLevel',0);await range('sSend',100)
await p.click('#fMute')
await p.click('#play')
await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('Playing'))
await p.click('#sPads button')
const wet=await measure('STRATA dry 0, send 100, master peak')
{
 assert(wet>.005)
 await p.click('#sPads button')
 await p.waitForFunction(()=>document.querySelector('#riftIn').value>-60&&document.querySelector('#riftOut').value>-60)
 await range('sLevel',84)
 await p.click('#soloRift')
 await p.click('#sPads button')
 assert(await measure('RIFT solo')>.005)
 await range('wet',0)
 assert(await measure('return off')<.0001)
 await range('wet',65)
 await p.click('#sMute')
 assert(await measure('STRATA muted')<.0001)
 await p.click('#sMute')
 await range('sSend',0)
 assert(await measure('send off')<.0001)
 await range('sLevel',100)
 assert.equal(await p.getAttribute('#soloRift','aria-pressed'),'false')
 await p.click('#sPads button')
 assert(await measure('dry restored')>.005)
 await range('driveMix',60)
 await range('echoMix',40)
 await p.selectOption('#echoClock','0.5')
 assert.equal(await p.textContent('#echoTime + output'),'194 ms')
 await p.click('#sPads button')
 assert(await measure('master effects')>.005)
 assert.equal(await p.textContent('#fxTempo'),'155 BPM')
}
await p.click('#play')
assert.deepEqual(errors,[])
}finally{await b.close()}})()
