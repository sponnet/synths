// Factory arrangements are derived separately from the editable original loops.
const parts=['Intro','Kick intro','Groove','Buildup','Pre-drop','Drop','Main part','Break','Breakdown','Interlude','Bridge','Second drop','Climax','Anti-drop','Cooldown','Outro']
const mainPart=parts.indexOf('Main part')
const original=parts.length
const partName=i=>parts[i]??'Original loop'

// One-based source bars for phrases with pickups, early fills or missing downbeats.
// Keep the two- or four-bar motif intact and resolve the turnaround on bar eight.
const barPlans={
 'First impact':'12131218','Sidewinder':'12141218','Serration':'13121318',
 'Latchstep':'13141312','Pressure roll':'13141318','Gear train':'13141318',
 'Beacon fall':'13141312','Pulse 01 · Filter':'13321336',
 'Double hit':'12141217','Ritual':'12141217','Overload':'12341236','Last cut':'13441342',
 'Pulse 04 · Dropout':'12341238','Pulse 05 · Echo':'12341238',
 'Floodgate':'56785674','First breach':'56785673','Re-entry':'56785678',
 'Undertone':'12341238','Scatter roll':'12341238','Vox return':'12341237',
 'Rivet run':'13141316','Call break':'13121316','Hollow climb':'77787778',
 'Sinkhole':'67676768','Brass void':'13121318','Stair return':'56885687',
 'Chain drive':'12341236','Coast down':'12341234','Arc drive':'12141217',
 'Crosscurrent':'13121314','Jaw snap':'13141317','Dead air':'13121316',
 'Final release':'13141316','Valve march':'13741372'
}
function alignedMain(p){
 const raw=sequence(p),plan=barPlans[phrases[p][0]]??'12341238'
 const rows=raw.map(row=>[...plan].flatMap(b=>row.slice((+b-1)*16,+b*16)))
 // A sparse source may have no hat or snare lane at all. Give it a supporting pulse.
 for(const [lane,hits] of [[1,[2,6,10,14]],[2,[4,12]],[3,[2,6,10,14]]]){
  if(!rows[lane].slice(0,112).some(Boolean)){
   for(let b=0;b<8;b++)for(const j of hits)rows[lane][16*b+j] ||= lane===1?1:2
  }
 }
 // Preserve a solid return where the source was a full stop.
 if(!rows[0].slice(112,124).some(Boolean))for(const j of [112,116,120])rows[0][j]=2
 return rows
}
// Some originals already describe a complete transition. Reuse those phrases
// where they fit the track, keeping their original rests and pickups.
const transitions={
 'Floodgate':'Drop','First breach':'Kick intro','Re-entry':'Drop',
 'Hollow climb':'Buildup','Sinkhole':'Bridge','Brass void':'Break',
 'Stair return':'Second drop','Coast down':'Cooldown','Dead air':'Pre-drop',
 'Final release':'Outro'
}
function derivePart(p,s){
 if(transitions[phrases[p][0]]===parts[s])return sequence(p)
 const base=alignedMain(p)
 if(s===mainPart)return base
 const out=tracks.map(()=>Array(128).fill(0))
 for(let b=0;b<8;b++){
  const last=b===7,offset=b*16
  const hit=(r,j,v=2)=>{out[r][offset+j]=v}
  const keep=(...lanes)=>lanes.forEach(r=>out[r].splice(offset,16,...base[r].slice(offset,offset+16)))
  const gap=start=>out.forEach(row=>row.fill(0,offset+start,offset+16))
  const roll=(r,start,stride)=>{for(let j=start;j<16;j+=stride)hit(r,j,j%4?1:3)}
  switch(parts[s]){
   case 'Intro':
    keep(4);hit(3,2,1);if(b>=4)keep(3);if(!(b%2))hit(5,0);break
   case 'Kick intro':
    keep(0);if(b>=4)keep(1,3);if(last)gap(12);break
   case 'Groove':
    keep(0,1,3);if(b%2)keep(2);if(last){keep(5);hit(5,14,1)};break
   case 'Buildup':
    keep(0,1,3,4);roll(2,0,b<4?4:b<7?2:1);if(last)gap(14);break
   case 'Pre-drop':
    keep(2,3,5);if(b<4)keep(0,1);if(last){roll(2,0,1);gap(8)}break
   case 'Drop':
    keep(0,1,2,3);if(!(b%4)){hit(0,0,3);hit(4,0,3)}if(b>=4)keep(5);break
   case 'Break':
    keep(2,3,4);if(!(b%2))hit(0,0,3);if(last)roll(5,8,2);break
   case 'Breakdown':
    keep(5);if(!(b%2))hit(4,0,1);if(b>=4)hit(1,8,1);if(last)gap(12);break
   case 'Interlude':
    keep(3,5);hit(4,3+p%3);hit(4,11+p%3,1);if(b%2)hit(2,8);break
   case 'Bridge':
    keep(1,4,5);hit(0,0);hit(0,8);if(b>=4)keep(3);if(last)roll(2,8,1);break
   case 'Second drop':
    keep(0,1,2,3,4,5);hit(0,0,3);hit(5,3+p%4);hit(3,11,1);if(last)roll(5,12,1);break
   case 'Climax':
    keep(0,1,2,3,4,5);hit(0,0,3);roll(3,1,2);hit(4,10,3);if(last)roll(2,8,1);break
   case 'Anti-drop':
    keep(0,1);if(b===0)gap(4);else if(b%2)hit(4,14);if(last)gap(8);break
   case 'Cooldown':
    keep(0,3);if(b<4)keep(1,2);if(last)gap(8);break
   case 'Outro':
    if(b<4)keep(0,3);else if(!last)keep(3)
    hit(4,0,b<4?2:1);if(last)gap(4);break
  }
 }
 return out
}
function varyPart(rows){
 const result=structuredClone(rows)
 // Keep rests and downbeats. Vary an existing lane as a repeated rhythmic motif.
 const lanes=result.flatMap((row,r)=>row.some(Boolean)?[r]:[])
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 const lane=pick(lanes.filter(r=>r!==0))??lanes[0]??3
 const row=result[lane]
 const bars=Array.from({length:8},(_,b)=>b).filter(b=>row.slice(b*16,b*16+16).some(Boolean))
 const start=pick(bars)??0
 const slot=pick(lane===0?[2,6,10,14]:[1,3,5,6,7,9,10,11,13,14])
 for(const b of bars.length?bars:[0]){
  if(b%2!==start%2)continue
  const k=b*16+slot
  row[k]=row[k]?0:pick([1,1,2])
 }
 // Leave deliberate stops intact and let the last active bar answer the motif.
 if(bars.includes(7)&&row.slice(120).some(Boolean)){
  const end=127-row.slice(112).reverse().findIndex(Boolean)
  row[end-1]=pick([1,2,3])
 }
 // Vary offbeat dynamics without moving the downbeat.
 for(const r of lanes){
  const hits=result[r].flatMap((v,k)=>v&&k%4?[k]:[])
  if(hits.length){const k=pick(hits);result[r][k]=result[r][k]===1?2:1}
 }
 return result
}
