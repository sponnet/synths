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

// Each family has a two-bar percussion call and response, and its own fill vocabulary.
// Hex digits are sixteenths. Lane numbers follow the six tracks in drums.js.
const styles={
 hammer:{roll:[0,0,5,2,0],voice:5,answer:4,call:'36b',reply:'27a',fill:['8acde','89bcef','8abde']},
 spring:{roll:[5,0,5,0,5],voice:5,answer:0,call:'67b',reply:'3ab',fill:['89bcde','8abcef','89acd']},
 ritual:{roll:[5,5,4,5,4],voice:5,answer:4,call:'0369c',reply:'258be',fill:['8bde','8abdf','89bcf']},
 steel:{roll:[4,5,4,2,4],voice:4,answer:5,call:'37bf',reply:'16b',fill:['8acef','89bde','8abce']},
 pulse:{roll:[2,2,2,3,2],voice:2,answer:5,call:'4c',reply:'47bc',fill:['8abcde','89acdef','89bcd']},
 hollow:{roll:[5,5,5,2,5],voice:5,answer:2,call:'3b',reply:'679',fill:['8bcef','8adf','89bde']},
 relay:{roll:[4,3,4,2,4],voice:4,answer:2,call:'2a',reply:'36b',fill:['8acdf','89acde','8bcef']},
 drive:{roll:[0,5,2,0,2],voice:3,answer:5,call:'37bf',reply:'179b',fill:['89bcdef','8abcde','89abde']}
}
// One score per source. Digits here select section IDs, so saved edits keep
// their original identities even when a score places the anti-drop earlier.
const scores={
 'First impact':['hammer','01234567abcef'],
 'Double hit':['spring','0134567bcef'],
 'Ritual':['ritual','012345689abcef'],
 'Foundry':['steel','01235678abcef'],
 'Pressure':['hammer','0123456dabcef'],
 'Elastic':['spring','01235679abcef'],
 'Overload':['drive','0134567abcdef'],
 'Last cut':['steel','01234568dbcef'],
 'Pulse 165':['pulse','012356abcef'],
 'Pulse 01 · Filter':['pulse','012345689abcef'],
 'Pulse 02 · Drive':['drive','0123567bcef'],
 'Pulse 03 · Lift':['relay','0134569abcef'],
 'Pulse 04 · Dropout':['pulse','0123456dbcef'],
 'Pulse 05 · Echo':['hollow','012356789bcef'],
 'Pulse 06 · Rush':['drive','0134567bcdef'],
 'Undertow':['hollow','012345689abcef'],
 'Airlock':['steel','0134568abcef'],
 'Glass teeth':['relay','01235679bcef'],
 'Floodgate':['hammer','0123456dabcef'],
 'Cutback':['spring','0134567bcef'],
 'First breach':['hollow','0123568abcef'],
 'Stagger':['spring','01234567bcef'],
 'Drop hammer':['hammer','0134567abcef'],
 'Relay':['relay','01235689abcef'],
 'Serration':['steel','01234567bcef'],
 'Strobe':['pulse','012356dabcef'],
 'Undertone':['hollow','012345689bcef'],
 'Re-entry':['hammer','012345678abcef'],
 'Latchstep':['spring','01235679bcef'],
 'Scatter roll':['drive','0134567bcef'],
 'Vox return':['relay','012345689abcef'],
 'Sidewinder':['ritual','0123567abcef'],
 'Hollow climb':['hollow','0134568abcef'],
 'Rivet run':['steel','0123567bcdef'],
 'Call break':['relay','012345679bcef'],
 'Sinkhole':['hollow','01345689abcef'],
 'Brass void':['ritual','01234567dbcef'],
 'Valve march':['ritual','01235679abcef'],
 'Pressure roll':['drive','0134567abcef'],
 'Stair return':['relay','012345689bcef'],
 'Chain drive':['steel','0123567bcef'],
 'Coast down':['steel','0123456cef'],
 'Arc drive':['drive','01234567bcdef'],
 'Crosscurrent':['pulse','01235689bcef'],
 'Jaw snap':['spring','0134567dbcef'],
 'Dome pulse':['hollow','012356abcef'],
 'Dead air':['pulse','01234568abcef'],
 'Beacon fall':['hammer','01345679bcef'],
 'Gear train':['drive','01234567abcef'],
 'Final release':['relay','012345689abcef']
}
function scoreFor(p){
 const [style,code]=scores[phrases[p][0]]
 const route=[...code].map(c=>parseInt(c,16))
 const order=parts.map((_,s)=>s)
 if(route.includes(13)&&route.indexOf(13)<route.indexOf(12)){
  order.splice(13,1)
  order.splice(route[route.indexOf(13)+1],0,13)
 }
 return {style:styles[style],route,order}
}
function suggested(p){
 const {route}=scoreFor(p)
 return parts.map((_,s)=>route.includes(s))
}
function following(p,s,checks){
 const {order}=scoreFor(p)
 return order.slice(order.indexOf(s)+1).find(i=>checks[i])??-1
}

// Leave the groove in place through beat two of bar eight. Hand the last
// two beats to the next section, leaving room before its first accent.
function transition(rows,p,s,to,variation=0){
 const {style}=scoreFor(p)
 const name=parts[s],destination=parts[to]
 const n=(p+s+variation)%3
 const clear=k=>rows.forEach(row=>row.fill(0,112+k))
 const hit=(r,k,v=2)=>{rows[r][112+k]=v}
 if(name==='Outro'||to===-1){
  clear(0)
  hit(name==='Outro'?4:0,0,2)
  if(name!=='Outro')hit(style.voice,3,1)
  return
 }
 if(to===s){
  // A repeated live loop gets a short answer instead of a full drop fill.
  if(s!==mainPart){
   clear(12)
   hit(style.voice,12)
   if(name!=='Intro'&&name!=='Breakdown')hit(style.answer,14,1)
  }
  return
 }
 clear(8)
 if(destination==='Outro'){
  hit(5,8,2);hit(4,11,1)
  return
 }
 if(['Break','Breakdown','Interlude','Anti-drop','Cooldown','Intro'].includes(destination)){
  hit(0,8,name==='Climax'?3:1)
  hit(style.voice,9+n,2)
  hit(4,12,1)
  if(destination==='Breakdown'||destination==='Anti-drop')clear(12)
  return
 }
 if(['Intro','Breakdown','Interlude','Cooldown'].includes(name)&&destination!=='Second drop'){
  hit(style.voice,8,1);hit(style.answer,11+n,2);hit(3,14,1)
  return
 }
 const lift=['Drop','Second drop','Climax'].includes(destination)
 const stop=destination==='Drop'?13:destination==='Second drop'?14:15
 if(lift){
  // The roll starts on beat two and changes hands before the downbeat.
  clear(4)
  hit(0,4);hit(style.voice,6,1);hit(2,7,1)
 }
 const rhythm=style.fill[n]
 for(const [j,c] of [...rhythm].entries()){
  const k=parseInt(c,16)
  if(k>=stop)continue
  const r=style.roll[j%style.roll.length]
  hit(r,k,j===0?3:j%2?1:2)
 }
 if(lift){
  // A short choke before the first drop, a double pickup into the peak.
  if(destination==='Climax'){hit(0,12,2);hit(0,14,3)}
  else hit(style.roll.at(-1),stop-1,3)
 }else{
  if(name!=='Pre-drop')hit(0,8)
  hit(style.voice,14,2)
 }
}

function sectionBody(p,s){
 const base=alignedMain(p),{style}=scoreFor(p)
 const rows=tracks.map(()=>Array(128).fill(0))
 const name=parts[s]
 for(let b=0;b<8;b++){
  const offset=b*16,second=b>=4,answer=b%2===1
  const keep=(...lanes)=>lanes.forEach(r=>rows[r].splice(offset,16,...base[r].slice(offset,offset+16)))
  const hit=(r,j,v=2)=>{rows[r][offset+j]=v}
  const phrase=(r,word,v=2)=>{for(const c of word)hit(r,parseInt(c,16),v)}
  const call=(v=2)=>phrase(answer?style.answer:style.voice,answer?style.reply:style.call,v)
  const thinning=()=>{for(const row of rows)for(let j=1;j<16;j+=2)row[offset+j]=0}
  const accent=()=>{hit(0,0,3);hit(4,0,3)}
  switch(name){
   case 'Intro':
    if(!answer)hit(4,0,second?2:1)
    if(answer)hit(style.voice,parseInt(style.reply[0],16),1)
    if(second){phrase(3,'2a',1);if(answer)hit(5,11)}
    break
   case 'Kick intro':
    phrase(0,b<2?'0':b<4?'08':'048c')
    if(second){keep(1);phrase(3,'2a');if(answer)call(1)}
    break
   case 'Groove':
    keep(0,1,3);if(answer)keep(2)
    if(second)call(1)
    if(b===3)hit(5,14)
    break
   case 'Buildup':
    keep(0,1,3);call(1)
    phrase(2,b<2?'c':b<4?'4c':b<6?'48ac':'2468ace',1)
    hit(2,12,2)
    if(second)phrase(3,'37bf',1)
    break
   case 'Pre-drop':
    if(!second){keep(0,3);phrase(2,'4c')}
    else{phrase(0,b===4?'08':'0');phrase(3,'26ae',1);phrase(2,b===4?'48c':b===5?'468ace':'24689abcde',1)}
    if(answer)call()
    break
   case 'Drop':
    keep(0,1,2,3)
    if(b%4===0)accent()
    if(second)keep(5)
    if(answer)call()
    break
   case 'Main part':
    keep(0,1,2,3,4,5)
    break
   case 'Break':
    keep(2,3,4);if(!answer)hit(0,0,3);else call(1)
    if(!second)thinning()
    break
   case 'Breakdown':
    if(!answer)hit(4,0,1)
    hit(5,answer?11:3,1)
    if(second){hit(1,8,1);if(answer)phrase(3,'6e',1)}
    break
   case 'Interlude':
    keep(5);call(1);phrase(3,answer?'6e':'2a')
    if(second&&answer)hit(2,8)
    break
   case 'Bridge':
    keep(1,4);phrase(0,second?'048c':'08');call()
    if(second){keep(3);phrase(2,answer?'48ac':'4c',1)}
    break
   case 'Second drop':
    keep(0,1,2,3,4,5)
    if(b%4===0)accent()
    call(2);if(answer)phrase(0,'67',1)
    if(second)phrase(3,'37bf',1)
    break
   case 'Climax':
    keep(0,1,2,3,4,5);call()
    hit(0,0,3);phrase(3,'1379bf',1);phrase(2,'4c',3)
    if(second){phrase(3,'5d',1);hit(4,10,3)}
    if(answer)phrase(5,'6b',2)
    break
   case 'Anti-drop':
    if(b===0){hit(0,0,3);break}
    keep(0,1);if(answer)hit(4,14)
    if(second)phrase(3,'2a',1)
    break
   case 'Cooldown':
    keep(0,3)
    if(!second){keep(1,2);if(answer)call(1)}
    else{thinning();if(b>=6)rows[0].fill(0,offset+9,offset+16)}
    break
   case 'Outro':
    if(b<4){phrase(0,b<2?'08':'0');phrase(3,'2a',1)}
    else if(b<6)hit(3,10,1)
    if(!answer)hit(4,0,1)
    if(answer&&b<6)hit(5,11,1)
    break
  }
 }
 return rows
}
function derivePart(p,s,to=following(p,s,suggested(p)),variation=0){
 const rows=sectionBody(p,s)
 transition(rows,p,s,to,variation)
 return rows
}

// Phrase-wide variation keeps the kick anchors and the intended energy curve.
// Bar eight remains a handoff, even after repeated rerolls.
function varyPart(rows,p,s){
 const result=structuredClone(rows),{style}=scoreFor(p)
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 const sparse=[0,8,9,14,15].includes(s)
 const motif=pick(sparse?['3','a','6','b']:['37b','69e','27a','36b','79b','3ad'])
 const lane=pick([3,4,5,style.voice])
 const parity=pick([0,1])
 for(let b=0;b<8;b++){
  const start=b*16
  if(s===15&&b>=5)continue
  if(b%2===parity){
   for(const c of motif){
    const j=start+parseInt(c,16)
    result[lane][j]=result[lane][j]?0:pick([1,2])
   }
  }else if(!sparse){
   const answer=lane===5?4:5
   result[answer][start+11]=result[answer][start+11]?0:2
   if(b>=4&&result[0][start+8])result[0][start+7]=result[0][start+7]?0:1
  }
 }

 return result
}
