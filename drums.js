const tracks=['Kick','Rumble','Snare','Hat','Clang','Tom']
const tones=['#ff794e','#fcad55','#f0cd76','#a2d4b0','#86bddb','#bd9ee4']
const macros=['Tune','Punch','Decay','Body','Texture','Rumble']
// Parameters, pitch fall time, modulation ratio, snare pitch, hat length.
const kits=[
 ['Basalt','Deep · saturated',[50,74,63,59,18,53],.047,2.03,179,.068],
 ['Cinder','Short · gritty',[58,86,32,72,61,24],.032,3.54,207,.041],
 ['Furnace','Hot · overdriven',[45,62,69,92,44,55],.044,1.52,162,.09],
 ['Iron','Hollow · metallic',[53,80,40,52,32,30],.038,4.22,230,.055],
 ['Quarry','Low · booming',[41,56,83,48,13,82],.055,1.01,147,.115],
 ['Fracture','Raw · digital',[49,93,47,83,84,38],.041,2.74,195,.034],
 ['Pulse','Tight · 53 Hz',[80,82,61,83,9,24],.019,2.01,185,.083]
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
function sequence(index){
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
  last+=(x-last)*(track===0?.19+.4*punch:track===1?.06:.93)
  dc+=.002*(last-dc)
  data[i]=(last-dc)*Math.min(1,t*3200,(duration-t)*130)
 }
 return data
}
const velocity=[0,.39,.78,1]
const spread=[0,0,-.08,.29,-.32,.14]
