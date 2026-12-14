// Rectified average with 300 ms settling time. Peak markers hold for one second.
const meterRows=Array.from(document.querySelectorAll('.meterline'),row=>({
 fill:row.querySelector('i'),marker:row.querySelector('em'),value:row.querySelector('output'),
 average:0,peak:0,hold:0
}))
const readout=new Float32Array(4096)
const decibels=x=>20*Math.log10(Math.max(1e-8,x))
const percent=x=>Math.min(100,Math.max(0,100+x*100/36))+'%'
let previousFrame=0
function metering(now){
 requestAnimationFrame(metering)
 if(now-previousFrame<28)return
 const dt=(now-previousFrame)/1000
 previousFrame=now
 for(let c=0;c<2;c++){
  const row=meterRows[c]
  let sum=0,peak=0
  if(graph){
   graph.meters[c].getFloatTimeDomainData(readout)
   for(let j=0;j<readout.length;j++){
    const v=Math.abs(readout[j])
    sum+=v;peak=Math.max(peak,v)
   }
  }
  row.average+=(sum/readout.length*Math.PI/2-row.average)*(1-Math.exp(-dt/.065))
  if(peak>=row.peak){row.peak=peak;row.hold=now+1000}
  else if(now>row.hold)row.peak=Math.max(peak,row.peak*10**(-dt*1.6))
  const db=decibels(row.peak)
  row.fill.style.clipPath='inset(0 '+(100-parseFloat(percent(decibels(row.average))))+'% 0 0)'
  row.marker.style.left=percent(db)
  row.marker.hidden=db<-36
  row.value.textContent=db<-80?'−∞':db.toFixed(1)
 }
 const gr=meterRows[2],amount=graph&&effectiveMix().comp?Math.max(0,-graph.compressor.reduction):0
 gr.fill.style.width=Math.min(100,amount*100/24)+'%'
 gr.value.textContent=(amount>0?(-amount).toFixed(1):'0')+' dB'
}
requestAnimationFrame(metering)
