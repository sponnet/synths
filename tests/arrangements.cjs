const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const code=['drums.js','arrangements.js'].map(file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')).join('\n')
const {phrases,parts,derivePart,mainPart,varyPart,sequence,barPlans}=new Function(code+'\nreturn {phrases,parts,derivePart,mainPart,varyPart,sequence,barPlans}')()
function verify(rows){
 assert.equal(rows.length,6)
 for(const lane of rows){
  assert.equal(lane.length,128)
  assert(lane.every(v=>[0,1,2,3].includes(v)))
 }
 assert(rows.flat().some(Boolean))
}
assert(phrases.length>=50)
assert.equal(parts.length,16)
for(const [title,plan] of Object.entries(barPlans)){
 assert(phrases.some(p=>p[0]===title))
 assert.match(plan,/^[1-8]{8}$/)
}
const mains=new Set()
for(const [p,[name]] of phrases.entries()){
 const before=sequence(p),seen=new Set()
 for(const [s,part] of parts.entries()){
  const rows=derivePart(p,s)
  verify(rows)
  const key=JSON.stringify(rows)
  assert(!seen.has(key),name+' duplicate '+part)
  seen.add(key)
  const variation=varyPart(rows)
  verify(variation)
  assert.notDeepEqual(variation,rows)
  assert.equal(JSON.stringify(rows),key)
  if(s===mainPart){
   mains.add(key)
   for(const lane of rows)assert.deepEqual(lane.slice(64,112),lane.slice(0,48),name)
  }
 }
 assert.deepEqual(sequence(p),before)
}
assert.equal(mains.size,phrases.length)
console.log(mains.size+' distinct arrangements / '+mains.size*parts.length+' sections passed')
