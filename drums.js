const tracks=['Kick','Rumble','Snare','Hat','Clang','Tom']
const tones=['#ff794e','#fcad55','#f0cd76','#a2d4b0','#86bddb','#bd9ee4']
const drumMacros=['Tune','Punch','Decay','Body','Texture','Rumble']
// Parameters, pitch fall time, modulation ratio, snare pitch, hat length.
const kits=[
 ['Basalt','Deep · saturated',[50,74,63,59,18,53],.047,2.03,179,.068],
 ['Cinder','Short · gritty',[58,86,32,72,61,24],.032,3.54,207,.041],
 ['Furnace','Hot · overdriven',[45,62,69,92,44,55],.044,1.52,162,.09],
 ['Iron','Hollow · metallic',[53,80,40,52,32,30],.038,4.22,230,.055],
 ['Quarry','Low · booming',[41,56,83,48,13,82],.055,1.01,147,.115],
 ['Fracture','Raw · digital',[49,93,47,83,84,38],.041,2.74,195,.034],
 ['Pulse','Tight · 53 Hz',[80,82,61,83,9,24],.019,2.01,185,.083],
 ['Bore','Round · tucked',[62,73,46,74,16,42],.027,1.98,172,.05],
 ['Duct','Air · rimshot',[55,63,38,47,37,29],.035,3.39,225,.09],
 ['Oxide','Clack · grit',[64,88,31,67,48,31],.021,4.27,193,.045],
 ['Silo','Sub · rolling',[51,68,79,72,17,75],.041,1.005,155,.076],
 ['Flint','Snap · dry',[75,89,27,42,19,15],.018,2.77,250,.032],
 ['Slag','Roar · crushed',[48,84,66,92,59,65],.033,1.51,155,.048],
 ['Hinge','Rebound · steel',[59,77,44,55,33,45],.023,3.14,203,.065],
 ['Corecut','Punch · gated',[63,87,55,85,18,42],.022,1.99,186,.062],
 ['Latch','Clipped · spring',[67,87,32,63,37,29],.018,3.28,217,.043],
 ['Cavity','Deep · knock',[54,64,61,73,25,58],.037,1.42,161,.061],
 ['Quill','Hollow · snap',[59,83,42,63,29,44],.019,2.63,226,.048],
 ['Bellows','Growl · valve',[52,79,51,86,52,55],.029,2.06,180,.052],
 ['Ratchet','Dry · rattle',[61,89,36,64,28,47],.016,3.41,204,.039],
 ['Rectifier','Buzz · hard',[57,90,54,88,56,62],.017,2.01,214,.046],
 ['Dome','Round · hollow',[51,70,43,78,18,41],.023,1.52,178,.044],
 ['Beacon','Sub · knock',[49,85,40,81,39,48],.026,2.52,196,.047]
]
// Hex digits mark sixteenth notes within one bar. Each phrase spans eight bars.
const phrases=[
 ['First impact','048c 048c 0248c 048c 048c 048c 0248c 04'],
 ['Double hit','0248c 048 0248c 048 048c 048c 02348c -'],
 ['Ritual','0248c 048c 0248c 048c 0248c 048c 02348c 048'],
 ['Foundry','048c 048c 048c 048c 048c 048c 048c 04'],
 ['Pressure','048c 048c 048c 048c 048c 048c 048c 048ce'],
 ['Elastic','048c 048ac 048c 048ce 048c 048ac 048c -'],
 ['Overload','0248ce 0248ce 0248ce 0248ac 02468c 02468c 0248c -'],
 ['Last cut','0248ac - 048c 048c 0248ac 048ac 048c 048c'],
 ['Pulse 165','048c 048c 048c 0248c 048c 048c 048c 04'],
 ['Pulse 01 · Filter','048c 0478ac 048c 048c - 478ac 048c 048c'],
 ['Pulse 02 · Drive','048c 048c 048c 0478ac 048c 048c 048c 0478ac'],
 ['Pulse 03 · Lift','048c 048c 048c 0478ac 048c 048c 048c 0478ac'],
 ['Pulse 04 · Dropout','048c 048c 048c 0478ac 048c 048c 04 8ac'],
 ['Pulse 05 · Echo','048c 048c 048c 0478ac 048c 048c 04 78ac'],
 ['Pulse 06 · Rush','048c 048c 048c 0478ac 048c 048c 048c 8ac']
]
// Each new groove has six lanes. Short lane cycles repeat across the eight bars.
// Within each bar, slashes separate normal, ghost and accented steps.
const liveGrooves=[
 ['Undertow',130,7,
  '048c//0 048c 048c//8 048c 048c//0 048c 048c//8 048',
  '26ae 26ae 26ae 26a 26ae 26ae 26ae 26',
  'c 4c c 4c c 4c c 4',
  '26ae/19 26ae/5d 26ae/19 26ae/5df 26ae/19 26ae/5d 26ae/19 26a',
  '- /b - /7 - /b - 9',
  '3b/7 3b 3b/7 367b 3b/7 3b 3b/7 67a'],
 ['Airlock', 130, 8, '048c 048c 048c 048 048c 048c 048c 04', '26ae 26ae 26ae 26 26ae 26ae 26ae 2', '4c 4c 4c 4 4c 4c 4c 4', '26ae 26ae/b 26ae 26 26ae 26ae/b 26ae 26', '- /a - 8', '- 7b - 6ab'],
 ['Glass teeth', 130, 9, '048c//0 048c 048c 048c/7 048c 048c 048c 04/67', '2a 26ae', '4c 4c/b', '26ae/139b 26ae/5df', '3b /7 3b 37', '- /6 - 79b'],
 ['Floodgate', 130, 10, '0 - - 8ac 048c 048c 048c 048c//0', '2 - - a 26ae 26ae 26ae 26ae', '- - 8 8ac 4c 4c 4c 4c', '- - /ae 26ae 26ae 26ae 26ae 26ae', '0 - 8 -', '- 3a - 67'],
 ['Cutback', 130, 11, '048c 048c 048c 04 8c 048c 048c 0', '26ae 26ae 26ae 2 ae 26ae 26ae -', '4c 4c 4c 4 c 4c 4c -', '26ae 26ae 26ae 26 ae 26ae 26ae -', '- 9 - /a', '3 3b 3 6'],
 ['First breach', 148, 10, '- - 8 - 048c//0 048c 048c 048c', '- - - - 26ae 26ae 26ae 26ae', '- 8 - 468a - - - -', '- - - /f - - - /ae', '0 - - /f', '- 8 - 468a - - - 6/7'],
 ['Stagger', 148, 13, '048c//0 048c 048c 048c/67 048c 048c 048c 04/6', '26ae 26ae 26ae 2ae 26ae 26ae 26ae 2', '- - - /b', '- /ae - /2a', '- /6 - -', '- - 6 /7'],
 ['Drop hammer', 148, 12, '048c/12 048c 048c 048c/67 048c 048c 048c 0', '26ae 26ae 26ae 2ae 26ae 26ae 26ae -', '- - - /e - - - 8', '/ae 26ae /ae 26ae /ae 26ae 26ae -', '0 - - -', '- 6 - 7'],
 ['Relay', 148, 14, '048c//0 048c 048c 048c/67 048c 048c 048c 048/ac', '26ae 26ae 26ae 2ae', '- /c - 4', '26ae/37bf 26ae/159d', '/6 3a - 3', '- /7 - 67'],
 ['Serration', 148, 9, '048c 048c/67 048c 048c 048c 048c/67 048c 04', '26ae 2ae 26ae 26ae 26ae 2ae 26ae 26', '8 8 8 8 8 8 8 -', '26ae/137b 26ae/1579 26ae/13bf 26ae/579b', '0 /6b - /7', '- 7 3b 6'],
 ['Strobe', 148, 11, '048c 048c 048c 048c 048c 048c 048c 048', '26ae 26ae 26ae 26a', '8 8 8 8 8 8 8 8/ab', '26ae/37bf 26ae/37bf 26ae/1379bd 26ae/37bf', '/3b 6 /7 -', '- 67 - /a'],
 ['Undertone', 148, 8, '048c 048c 048c 048 048c 048c 04 -', '26ae 26ae 26ae 26 26ae 26ae 2 -', '8 8 8 8 8 8 8 8', '26ae/37bf 26ae/37bf 26ae/37bf 26a 26ae/37bf 26ae/37bf 26ae 9abce', '3 6 - 7', '/7 - - /6'],
 ['Re-entry', 148, 7, '- - - 0 048c//0 048c 048c 048c/67', '- - - - 26ae 26ae 26ae 26ae', '8 - 8 - 8 8 8 8', '9abce 267 9abc 9abce 26ae 26ae/7bf 26ae 26ae/7bf', '0 - 8 - 0 - 3 -', '- 4 - 8 - b - 67'],
 ['Latchstep', 148, 15, '048c 048c/ab 048c 048c/67 048c 048c/ab 048c 048', '26ae 26e 26ae 2ae', '8 8/c 8 8', '26ae/7b 26ae 26ae 26ae/37b', '/7 - 3b -', '67 - /79 6a'],
 ['Scatter roll', 148, 16, '048c 048c 048c 048c/12 048c 048c 04 -', '26ae 26ae 26ae 6ae 26ae 26ae 2 -', '4c 4c 4c 4c 4c 4c 4 0123/4567', '26ae 26ae/379b 26ae 26ae/179b 26ae 26ae/379b 26ae 01234567', '- /a - 3 - /a - /26', '- /7 - 67 - /7 8ac 0246'],
 ['Vox return', 148, 15, '048c 048c 048c 048c 048c 048c 048c/ab 0', '26ae 26ae 26ae 26ae 26ae 26ae 26e -', '8 8 8 8 8 8 8 -', '26ae/1579 26ae/37bf 26ae/1579 26ae/37bf 26ae/1579 26ae/37bf 26ae/1579 2', '2a 2a 2a 2a 2a 2a 2a -', '- 7b - 3b'],
 ['Sidewinder', 148, 16, '048c 048c 048c/67 048ac 048c 048c 048c/67 048/ab', '26ae 26ae 2ae 26e', '8 8 8 8/d', '26ae 26ae/7b 26ae 26ae/37bf', '/3b 6 - /7', '3b 67 3b 6b'],
 ['Hollow climb', 155, 16, '- - - - 0 08 048c 048c/ab', '- - - - - 2a 26ae 26ae', '0 - 8 - 0 - 8 8/cd', '- - - /ae 26ae 26ae 26ae/7b 26ae/37bf', '0 - - 8', '- /ae 369c 369c/ef 0369c 0369c/f 0369c 01234567/9b'],
 ['Rivet run', 155, 15, '048c 048c/67 048c 048bc 048c 048c/ab 048c 0468', '26ae 2ae 26ae 26e', '8 8 /8 8/f', '26ae/37bf 26ae/37 26ae/137bf 26ae/7b', '0 - 3b -', '/3b 6 /3b 67b'],
 ['Call break', 155, 17, '048c 048c/ab 048c 04 048c 048c/67 048c 08', '26ae 26ae 26ae 2', '8 8 8 -', '26ae/7b 26ae/37b 26ae 26/37', '- 6b - 3', '3b - 67 - 3b - 67 9ad'],
 ['Sinkhole', 155, 16, '0 - 0/123 - 08 048c 048c 048c/def', '2 - 2 - 2a 26ae 26ae 26a', '- 8 - - - 8 - 8', '- a - 7 2a 26ae 26ae/7b 26ae', '0 - - - 0 - 3 -', '- - 7b - 3 6b 3b 67'],
 ['Brass void', 155, 17, '048c 048c/67 048c 048 - 0 - 0/def', '26ae 26ae 26ae 26 - - - -', '8 8 8 8c - - - -', '26ae/37b 26ae 26ae/37b 26 - - - /ef', '2a 2a 2a 2 - - - -', '/3b 6b /3b 6 - - - 9b'],
 ['Valve march', 163, 18, '048 048c/ef 048 048c/def 048 048c/ef 048c 04/6789', '2a 26ae', '- 8 - 8', '- ac/def - 8a/cdef', '26a - 26a 2', '- /37 - 67'],
 ['Pressure roll', 163, 18, '048c 048c/ab 048c 048c/def 048c 048c/67 048c 048bce', '26ae 26ae 26ae 26a', '8 8 8 8/b', '26ae/37b 26ae/7b 26ae/37bf 26ae', '2 - a -', '3b 6b 3b 67/ef'],
 ['Stair return', 163, 18, '- - - 0 048c 048c 048c/ab 048c', '- - - - 26ae 26ae 26e 26ae', '- - - - 8 8 8 8', '- - - /ef 26ae 26ae/7b 26ae 26ae/37bf', '- - - - 2a 2a 2a 2a', '- - - 67 - /3b - 6b'],
 ['Chain drive', 163, 19, '048c 048c 048c 048c/ab 048c 048c/67 048c 048', '26ae 26ae 26ae 26e', '8 8 8 8/d', '26ae/137bf 26ae/37bf 26ae/137bf 26ae/37b', '3b 3b 3b 36', '/7 6 /7 67'],
 ['Coast down', 163, 19, '048c 048c 048c 048 08 0 - -', '26ae 26ae 26ae 26a 2a - - -', '8 8 8 8 - - - -', '26ae/37bf 26ae/37b 26ae 26a 2a 2 /7b /3', '3b 3b 3b 3 6b 6 9 2', '6 67 6 7 - - - -'],
 ['Arc drive', 165, 20, '048c 048c 048c/ab 048c/ef 048c 048c 048c/67 048/ab', '26ae 26ae 26e 26ae', '4c 4c 4c 4c/e', '26ae 26ae/7b 26ae 26ae/37bf', '0 - 6 -', '- 7b - 3b'],
 ['Crosscurrent', 150, 20, '048c 048c/67 048c 048c/ef 048c 048c 048c 04', '26ae 26ae 26ae 26', '4c 4c/ab 4c 4c/ef', '26ae 26ae/37b 26ae 26ae/7bf', '0 - 8 -', '/3b 6 - 67'],
 ['Jaw snap', 165, 19, '048c 048c/ab 048c 048ac 048c 048c 048c/67 0', '26ae 26ae 26ae 26e 26ae 26ae 2ae -', '8 8 8 8 8 8 8 -', '26ae 26ae/7b 26ae 26ae/37b 26ae 26ae/7b 26ae -', '/3 6 /3 6b /3 6 /3 -', '3b 6 3b 6 3b 6 3b -'],
 ['Dome pulse', 170, 21, '048c 048c 048c 048c/ab 048c 048c 048c 048', '26ae 26ae 26ae 26a', '- 8 - 8/c', '2a 26ae 2a 26ae/7b', '0 - - -', '- 6 - 6b'],
 ['Dead air', 170, 21, '048c 048c/67 048c 048c 048c 048 0 -', '26ae 26ae 26ae 26ae 26ae 26 - -', '4c 4c 4c 4c 4c 4 - -', '26ae 26ae/37b 26ae 26ae/7bf 26ae 26a - -', '2a 2a 2a 2a 2a 2 - -', '3b 6 3b 67 3b 6 - -'],
 ['Beacon fall', 170, 22, '048c 048c/ab 048c 048c/67 048c 048c 048c 04', '26ae 26ae 26ae 2ae 26ae 26ae 26ae 2', '8 8 8 8/d 8 8 8 -', '26ae 26ae/7b 26ae 26ae/37b 26ae 26ae/7b 26ae 26', '0 - 8 - 0 - a -', '6 3b 6 3b 6 3b 6 -'],
 ['Gear train', 170, 22, '048c 048c/ab 048c 048c/67 048c 048c/ab 048c 048bce', '26ae 26ae 26ae 2ae', '4c 4c 4c 4c/ef', '2a 26ae 26ae/7b 26ae/37bf', '0 - 8 -', '/3b 6b 3b 67/ef'],
 ['Final release', 170, 20, '048c 048c/ab 048c 048c/ef 048c 048 0 -', '26ae 26ae 26ae 26ae 26ae 26a - -', '4c 4c 4c 4c/f 4c 4 0 -', '26ae/7b 26ae/37b 26ae/7b 26ae/37bf 26ae 26a 0 -', '0 - 8 - 0 - 0 -', '6b 3b 6b 67 6 67 - -']
]
for(const [title,tempo,kit,kicks] of liveGrooves)phrases.push([title,kicks,tempo,kit])
const liveStart=phrases.length-liveGrooves.length
function liveSequence([,,, ...lanes]){
 return lanes.map(lane=>{
  const cycle=lane.split(' '),row=Array(128).fill(0)
  for(let b=0;b<8;b++){
   const [normal,ghost='',accent='']=cycle[b%cycle.length].split('/')
   for(const [steps,level] of [[normal,2],[ghost,1],[accent,3]]){
    for(const ch of steps)if(ch!=='-')row[b*16+parseInt(ch,16)]=level
   }
  }
  return row
 })
}
function sequence(index){
 if(index>=liveStart)return liveSequence(liveGrooves[index-liveStart])
 const rows=tracks.map(()=>Array(128).fill(0))
 const put=(r,b,word,v=2)=>{for(const ch of word)if(ch!=='-')rows[r][16*b+parseInt(ch,16)]=v}
 const kick=phrases[index][1].split(' ')
 for(let b=0;b<8;b++){
  if(index>=9){
   put(0,b,kick[b])
   if(kick[b].includes('0'))put(0,b,'0',3)
   if(kick[b].includes('7')){put(0,b,'7',1);put(0,b,'a',3)}
   if(index===9){
    if(b===0)put(0,b,'04',1)
    if(b===3)put(0,b,'c',1)
    if(b===4)put(0,b,'02468ace',1)
    if(b===5)put(0,b,'02',1)
   }
   if(index===11&&b===7){put(3,b,'8ae');put(2,b,'c')}
   if(index>=12){
    put(2,b,'4c')
    put(3,b,'048c',1);put(3,b,'26ae')
   }
   if(index===13){
    if(b===6)put(0,b,'8c',1)
    if(b===7){put(0,b,'04',1);put(3,b,'b',1)}
   }
   if(index===14){
    put(3,b,'139b',1)
    put(3,b,'2a',3)
    put(2,b,'4c',3)
    if(b%2&&b!==7){put(3,b,'0',2);put(4,b,'2',1)}
    if(b===2||b===4)put(4,b,'a',1)
   }
   continue
  }
  const fill=b===3||b===7
  if(kick[b]==='-'){
   put(4,b,'028',1);put(2,b,'abce',1);put(5,b,'06c');continue
  }
  put(0,b,kick[b]);put(0,b,'0',3)
  if(kick[b].includes('8')&&b%2===0)put(0,b,'8',3)
  if(index===8){
   put(2,b,b===7?'4':'4c')
   put(3,b,'26ae');put(3,b,'137bf',1)
   if(b===3||b===7)put(0,b,'1',1)
   continue
  }
  for(const d of [2,6,10,14])if(!rows[0][b*16+d]&&rows[0][b*16+d-2])rows[1][b*16+d]=index===3?1:2
  put(2,b,['c','4c','4c','4c','8','4c','c','4c'][index])
  put(3,b,['26ae','267ae','26ae','26ae','36be','26ae','26ae','1369be'][index])
  put(3,b,b%2?'59d':'1b',1)
  put(4,b,['a','3a','29','37bf','69','2b','79','36b'][index],b%2?1:2)
  put(5,b,['67','9b','67a','b','37b','3a','9b','67'][index],1)
  if(fill){
   put(5,b,b===7?'89abc':'abc',2)
   put(2,b,b===7?'cde':'de',1)
   put(3,b,'df',1)
  }
  if(b===7&&kick[b].length<=3)for(let r=1;r<6;r++)rows[r].fill(0,125)
 }
 return rows
}
const rate=44100
function drum(kit,params,track){
 const [tune,punch,decay,bodyLevel,grain,rumble]=params.map(x=>x/100)
 const [,,,fall,ratio,snare,hat]=kits[kit]
 const pitch=2**((tune-.5)*1.5),base=38.5*pitch
 const duration=[.17+decay*.34,.22+decay*.24,.25+decay*.17,hat*2,.18+decay*.25,.23+decay*.14][track]
 const data=new Float32Array(Math.ceil(duration*rate))

 let seed=435+kit,p=0,q=0,low=0,mid=0,last=0,dc=0
 const {exp,sin,PI}=Math,step=2*PI/rate

 for(let i=0;i<data.length;i++){
  const t=i/rate,u=t/duration
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const n=seed/2147483648-1
  low+=.032*(n-low);mid+=.37*(n-mid)
  let x=0
  switch(track){
   case 0:{
    // Drop from the transient through ~58 Hz to a 38 Hz tail.
    const freq=base+pitch*((76+56*punch)*exp(-t/fall)+punch*330*exp(-t/.006))
    p+=step*freq
    q+=step*freq*ratio
    const body=sin(p+grain*sin(q)*(.33+1.8*exp(-t*27)))
    const click=(mid*2+sin(7*p)*.5)*punch*exp(-t*195)
    const dirt=(mid-low)*(.1+grain)*exp(-t*20)
    const harmonic=kit===2?.23*sin(3*p):kit===3?.24*sin(5.41*p)*exp(-t*20):kit===5?.18*sin(q*.5):0
    if(kit>=7){
     const hit=exp(-t*100),ring=sin(q)*exp(-t*25)
     let voice=body,air=click*.38+dirt*.35
     switch(kit){
      case 7:voice=.85*body+.21*sin(q+.7*sin(p))*exp(-t*13);break
      case 8:air+=.6*(n-mid)*hit+.23*ring;voice*=1-.28*exp(-t*43);break
      case 9:air+=.42*ring+.38*sin(11*p)*hit;voice=Math.tanh(1.7*body);break
      case 10:voice=.64*sin(p)+.42*sin(q+sin(p*.5)*.23)+.14*sin(2*p);break
      case 11:air+=.28*(n-low)*exp(-t*210);voice+=.3*sin(2*p)*exp(-t*22);break
      case 12:voice=Math.tanh((1.7+grain*3)*(body+.32*sin(q)+.3*low));break
      case 13:voice+=.3*sin(q+1.6*sin(p))*exp(-t*14);air+=.28*sin(7*p)*exp(-Math.abs(t-.034)*118);break
      case 15:voice=Math.tanh((body+.33*ring)*1.8);air+=.36*sin(9*p)*exp(-t*142);break
      case 16:voice=.78*body+.32*sin(p*2.013+sin(q)*grain)+.25*sin(3*p)*exp(-t*27);break
      case 17:voice=body*.87+.28*sin(q+sin(p)*2)*exp(-t*32);air+=.47*sin(12*p)*hit;break
      case 18:voice=Math.tanh(1.7*body+.54*sin(p*3+grain*sin(q)*3));air+=.31*ring;break
      case 19:voice=body+.34*sin(4*p)*exp(-t*48);air+=.31*(n-low)*exp(-t*185);break
      case 20:voice=Math.tanh(3.2*(body+.45*sin(3*p+grain*sin(q))+.17*sin(5*p)));air+=.38*hit*(n-low);break
      case 21:voice=.85*sin(p)+.21*sin(p*2.02)*exp(-t*17);air*=.53;break
      case 22:voice=body*.87+.28*sin(2*p)*exp(-t*14);air+=.36*sin(6.6*p)*exp(-t*82);break
      case 14:voice=Math.tanh(1.46*(body+.21*sin(p*2)))*(1-u**6);break
     }
     x=(voice*.86*exp(-u*(2.9-2.45*bodyLevel))+air)*(1-u**(kit===14?12:4))
     break
    }
    const env=kit===6?(1-.23*u)*(1-u**9):exp(-u*(3.25-2.8*bodyLevel))*(1-u**3)
    x=(body+.11*bodyLevel*sin(p*2)+harmonic)*env*.88+click*.45+dirt*.45
    break}
   case 1:
    p+=step*(base*.98+6*exp(-t*29))
    const roll=sin(p*2+sin(p*ratio)*(.45+grain*2))
    const bass=sin(p)+low*.83+.36*sin(p*2.04)
    const pulse=.74+.26*sin(t*67)
    x=(bass*.74+roll*bodyLevel*.45)*rumble*(1-exp(-t*121))*exp(-u*2.32)*pulse
    break
   case 2:
    p+=step*snare*pitch*(1+.9*exp(-t*102))
    x=(((sin(p)+.31*sin(1.63*p))*exp(-t*33)+(n-low)*(.73+.4*grain)*exp(-u*5)*(1+.4*sin(t*540)*exp(-t*46))))*.36*exp(-u*2)
    break
   case 3:
    p+=step*4320*pitch
    x=((n-mid)*.81+.22*Math.sign(sin(p)*sin(1.47*p)*sin(2.07*p)))*exp(-u*5)*.24
    break
   case 4:
    p+=step*(snare*2.4)*pitch
    x=((sin(p+sin(p*ratio)*2)+.55*sin(2.73*p)+.33*sin(4.14*p)+grain*n)*exp(-u*8))*.19*exp(-u*2)
    break
   case 5:
    p+=step*base*(2.85+3*exp(-t*36))
    x=((sin(p+grain*sin(2.51*p))+.4*mid)*exp(-u*6))*.47
  }
  if(kit>=7){
   if(track===2&&kit===8)x+=.23*sin(2.92*p)*exp(-t*56)
   if(track===2&&kit===11)x+=.22*(n-mid)*(exp(-Math.abs(t-.012)*220)+exp(-Math.abs(t-.024)*190))
   if(track===1&&kit===10)x*=1.24*(1-exp(-t*36))
   if(track===3&&kit===9)x+=.09*sin(1.38*p+sin(p)*2)*exp(-u*6)
   if(track===4&&kit===13)x+=.2*sin(1.52*p)*exp(-Math.abs(t-.047)*49)
   if(track===5&&kit===7)x+=.13*sin(1.5*p+sin(p*3)*exp(-u*9))*exp(-u*7)
   if(kit===12&&track>0)x=.76*Math.tanh(x*1.95)
   if(kit===15&&track===4)x+=.17*sin(1.71*p)*exp(-Math.abs(t-.016)*108)
   if(kit===16&&track===5)x+=.26*sin(.68*p+sin(p)*.71)*exp(-u*4)
   if(kit===17&&track===4)x+=.29*sin(1.6*p+2*sin(p))*exp(-t*47)
   if(kit===18&&track===1)x+=.24*sin(2*p+sin(p)*3)*exp(-u*3)
   if(kit===19&&track===3)x+=.17*(n-mid)*exp(-Math.abs(t-.018)*245)
   if(kit===19&&track===4)x+=.14*sin(3.12*p)*exp(-u*4)
   if(kit===20&&track===1)x=Math.tanh(1.7*x+.24*sin(p*3)*exp(-u*3))
   if(kit===21&&track===5)x+=.21*sin(1.47*p)*exp(-u*3)
   if(kit===22&&track===4)x+=.17*sin(2*p)*exp(-u*3)
   if(kit===14&&track>0)x*=1-u**2
  }
  last+=(x-last)*(track===0?.19+.4*punch:track===1?.06:.93)
  dc+=.002*(last-dc)
  data[i]=(last-dc)*Math.min(1,t*3200,(duration-t)*130)
 }
 return data
}
const velocity=[0,.39,.78,1]
const spread=[0,0,-.08,.29,-.32,.14]
