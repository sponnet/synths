const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const code=['drums.js','arrangements.js'].map(file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')).join('\n')
const {phrases,parts,derivePart,mainPart,varyPart,sequence,barPlans,scoreFor,suggested,following,transition}=new Function(code+'\nreturn {phrases,parts,derivePart,mainPart,varyPart,sequence,barPlans,scoreFor,suggested,following,transition}')()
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
const mains=new Set(),routes=new Set()
const weight=rows=>rows.flat().reduce((a,b)=>a+b,0)
for(const [p,[name]] of phrases.entries()){
 const before=sequence(p),seen=new Set()
 const {route,order}=scoreFor(p),checks=suggested(p)
 routes.add(route.join())
 assert.deepEqual(order.filter(i=>checks[i]),route,name)
 assert.equal(route[0],0)
 assert.equal(route.at(-1),15)
 assert(route.indexOf(3)>0&&route.indexOf(3)<route.indexOf(5))
 assert(route.indexOf(5)<route.indexOf(12)&&route.indexOf(12)<route.indexOf(14))
 const levels=route.map(i=>weight(derivePart(p,i)))
 assert.equal(levels[route.indexOf(12)],Math.max(...levels),name)
 assert(levels[0]<levels[route.indexOf(5)]/2,name)
 assert(levels.at(-1)<levels.at(-2)&&levels.at(-2)<Math.max(...levels),name)
 route.forEach((s,j)=>{
  const to=following(p,s,checks)
  assert.equal(to,route[j+1]??-1)
  const rows=derivePart(p,s)
  if(to===5||to===11||to===12){
   assert(rows.every(row=>!row[127]),name)
   assert.equal(derivePart(p,to)[0][0],3,name)
  }
  if(to===-1)assert(rows.every(row=>!row.slice(116).some(Boolean)))
 })
 for(const [s,part] of parts.entries()){
  const rows=derivePart(p,s)
  verify(rows)
  const key=JSON.stringify(rows)
  assert(!seen.has(key),name+' duplicate '+part)
  seen.add(key)
  const variation=varyPart(rows,p,s)
  transition(variation,p,s,following(p,s,checks),1)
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
assert(routes.size>=20)
console.log(routes.size+" distinct track structures")
assert.equal(mains.size,phrases.length)
console.log(mains.size+' distinct arrangements / '+mains.size*parts.length+' sections passed')
