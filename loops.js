// One-based bar numbers copy all six lanes and their velocities together.
// The final digit picks the source fill. No generated hits or section changes.
const loopLibrary=[
 ['Undertow','12341238'],
 ['Airlock','12121218'],
 ['Glass teeth','12323238'],
 ['Stagger','12325238'],
 ['Drop hammer','12321238'],
 ['Relay','12325238'],
 ['Serration','14341438'],
 ['Strobe','12341238'],
 ['Latchstep','13131314'],
 ['Scatter roll','12121218'],
 ['Sidewinder','12121218'],
 ['Vox return','12121217'],
 ['Crosscurrent','13131314'],
 ['Rivet run','13131316'],
 ['Call break','13131316'],
 ['Ritual','12121217'],
 ['Pressure roll','13131318'],
 ['Pulse 165','12121218'],
 ['Arc drive','12121217'],
 ['Gear train','13131318']
].map(([name,bars])=>{
 const source=phrases.findIndex(([title])=>title===name)
 const tempo=phrases[source][2]??(source>=8?165:160)
 return {source,bars,tempo,kit:phrases[source][3]}
})
function loopRows(i){
 const {source,bars}=loopLibrary[i]
 return sequence(source).map(row=>[...bars].flatMap(b=>row.slice((b-1)*16,b*16)))
}
