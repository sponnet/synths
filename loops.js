// One-based bar numbers copy all six lanes and their velocities together.
// The final digit picks the source fill. No generated hits or section changes.
// This order also identifies saved edits from the original 20-track browser.
const legacyTracks=[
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
]
const barMaps=new Map([...legacyTracks,
 ['Double hit','12145218'],
 ['Overload','12145218'],
 ['Last cut','16341638'],
 ['Pulse 01 · Filter','12345236'],
 ['Pulse 02 · Drive','12312318'],
 ['Pulse 04 · Dropout','12341238'],
 ['Pulse 05 · Echo','12341238'],
 ['Floodgate','15615564'],
 ['First breach','12356568'],
 ['Undertone','12341238'],
 ['Re-entry','12565658'],
 ['Hollow climb','34567678'],
 ['Sinkhole','13567678'],
 ['Brass void','12145128'],
 ['Valve march','12141218'],
 ['Chain drive','12161218'],
 ['Stair return','45657568'],
 ['Coast down','12343125'],
 ['Jaw snap','12146128'],
 ['Dead air','12141216'],
 ['Beacon fall','12141218'],
 ['Final release','12145216']
])
// Two close Pulse pairs share nearly all hit positions. Keep the second takes
// available separately. Source names remain stable when the display order changes.
const alternates=new Set(['Pulse 02 · Drive','Pulse 05 · Echo'])
function arrange(source,bars){
 return sequence(source).map(row=>[...bars].flatMap(b=>row.slice((b-1)*16,b*16)))
}
function variation(rows){
 // Compare all pairs of bars. Repeated hits add nothing and velocity-only
 // changes count less than moving a hit. Give kick changes extra weight.
 let score=0
 for(const [lane,row] of rows.entries()){
  const bars=Array.from({length:8},(_,b)=>row.slice(b*16,b*16+16))
  const shapes=new Set(bars.map(bar=>bar.map(v=>+!!v).join('')))
  let changes=0
  for(let a=0;a<8;a++)for(let b=0;b<a;b++){
   for(let j=0;j<16;j++){
    const x=bars[a][j],y=bars[b][j]
    if(x!==y)changes+=(x&&y) ? .15 : 1
   }
  }
  score+=(changes/28+shapes.size-1)*[2,.6,1.2,1,1,1][lane]
 }
 return score
}
const loopLibrary=phrases.map(([name,,,kit],source)=>{
 const bars=barMaps.get(name)??'12345678'
 return {source,name,bars,kit,alternate:alternates.has(name),score:variation(arrange(source,bars))}
}).sort((a,b)=>a.alternate-b.alternate||b.score-a.score||a.source-b.source)
function loopRows(i){
 const {source,bars}=loopLibrary[i]
 return arrange(source,bars)
}
