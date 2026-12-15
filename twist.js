// Per-pad insert, before the level, pan, echo and room sends.
// Amounts are percentages. Rates index musical divisions of a quarter-note beat.
const twistRates=['1/8','1/8T','1/16','1/16T','1/32','1/32T','1/64']
const twistBeats=[1/2,1/3,1/4,1/6,1/8,1/12,1/16]
const twistControls=['Drive','Stutter','Cutoff','Sweep','Feedback','Warp']
const twistPatches={
 'Bare steel':[42,0,71,47,9,10],
 'Mental cut':[53,94,58,27,22,37],
 'Tape dive':[31,45,68,11,45,76],
 'Hollow wire':[29,12,39,68,83,32],
 'Broken relay':[68,86,62,81,62,70],
 'Tunnel bend':[47,0,39,32,74,89],
 'Backspin':[48,89,60,25,48,33],
 'Brass steps':[57,92,55,67,41,70],
 'Glass climb':[34,97,62,69,57,38],
 'Arc light':[62,18,42,59,61,50],
 'Rubber jaw':[65,28,44,66,34,72],
 'Cut speech':[44,98,57,51,28,24],
 'Long hull':[36,0,38,44,91,19],
 'Gear shift':[52,96,59,68,31,42]
}
function twistPatch(name='Bare steel'){
 const [rate,type,mix,mode='Scatter']={
  'Bare steel':[2,'Low-pass',65],'Mental cut':[3,'Band-pass',88],
  'Tape dive':[1,'Low-pass',78],'Hollow wire':[4,'High-pass',69],
  'Broken relay':[5,'Band-pass',79],'Tunnel bend':[2,'Low-pass',75],
  'Backspin':[2,'Low-pass',84,'Reverse'],'Brass steps':[1,'Band-pass',85,'Steps'],
  'Glass climb':[3,'Low-pass',89,'Climb'],
  'Arc light':[4,'Ring + LP',75],
  'Rubber jaw':[0,'Wah',84],
  'Cut speech':[2,'Band-pass',95,'Skip'],
  'Long hull':[0,'Low-pass',82],
  'Gear shift':[2,'High-pass',82,'Double']
 }[name]
 return {name,rate,type,mix,mode,enabled:true,values:twistPatches[name].slice()}
}
function twistTail(patch,bpm){
 if(!patch?.enabled||!patch.mix)return 0
 return (patch.values[1]?4*twistBeats[patch.rate]*60/bpm:0)+(patch.values[4]?Math.max(2.5,16*twistBeats[patch.rate]*60/bpm):0)
}
function twistShot(input,patch,bpm,sr,seed){
 if(!patch?.enabled||!patch.mix)return input
 const [drive,stutter,cutoff,sweep,feedback,warp]=patch.values.map(x=>x/100)
 const wet=patch.mix/100,period=60/bpm*twistBeats[patch.rate]
 const size=Math.round(sr*period),tail=Math.ceil(twistTail(patch,bpm)*sr)
 const out=new Float32Array(input.length+tail)
 const random=rng(seed^0x73caa),phase=random()*tau
 const grit=1+drive*drive*22,filterType=patch.type
 const pitch=2**((sweep-.5)*4),freq=45*2**(cutoff*8)
 const wah=filterType==='Wah',damping=wah?.22:.66
 const fade=Math.min(.003*sr,size*.1)
 // Windowed retriggers capture a slice every four subdivisions. Keep the attack intact.
 let carrier=0,increment=0,read=0,ratio=1,slice=0,ic1=0,ic2=0,dc=0
 const short=new Float32Array(Math.ceil(.055*sr)),long=new Float32Array(Math.ceil(.7*sr))
 let dampA=0,dampB=0,g=0
 const tap=(line,k,delay)=>{
  const at=(k%line.length+line.length-delay*sr),j=Math.floor(at),f=at-j
  return line[j%line.length]*(1-f)+line[(j+1)%line.length]*f
 }
 for(let k=0;k<out.length;k++){
  const dry=input[k]||0,t=k/sr
  let x=dry
  if(stutter){
   const sub=Math.floor(k/size)
   const double=patch.mode==='Double'&&sub%4>=2
   const position=k%size,half=Math.floor(size/2)
   const second=double&&position>=half
   const span=double?(second?size-half:half):size
   const offset=second?position-half:position
   if(!offset){
    const climb=patch.mode==='Climb'
    if(sub%(climb?8:4)===0)slice=Math.min(k,Math.max(0,input.length-size*2))
    const reverse=patch.mode==='Reverse'&&sub%2===1
    if(patch.mode==='Skip'){
     const beat=sub%8
     slice=Math.min(Math.max(0,input.length-size),size*(sub-beat+[0,1,1,0,4,4,6,6][beat]))
     ratio=1
    }else if(climb)ratio=2**([0,3,7,10,12,15,12,7][sub%8]/12)
    else if(patch.mode==='Steps')ratio=2**([0,7,-5,12][sub%4]/12)
    else ratio=sub%4===0?1:2**(warp*(random()-.5)*1.6)
    read=reverse?Math.min(input.length-1,slice+(size-1)*ratio):slice
    if(reverse)ratio=-ratio
   }
   const j=Math.floor(read),samp=(input[j]||0)*(1-read+j)+(input[j+1]||0)*(read-j)
   const env=Math.min(1,offset/fade,(span-offset)/fade)*Math.max(0,1-Math.max(0,k-input.length)/(4*size))
   const rest=patch.mode==='Skip'&&(sub%8===3||sub%8===7)
   x=dry*(1-stutter)+(rest?0:stutter*samp*env)
   read+=ratio
  }
  x=Math.tanh(x*grit)/(1+drive*1.6)
  // Topology-preserving state-variable filter. Sweep pivots around the cutoff.
  if(!(k%8)){
   const u=Math.min(1,k/input.length)
   const wobble=wah?warp*2.6*(2*Math.exp(-4*(t/period%1))-.5):.4*warp*sin(phase+t*6)
   const hz=freq*pitch**(2*u-1)*2**wobble
   if(filterType==='Ring + LP'){
    increment=tau*Math.min(.31,hz/sr)
    g=Math.tan(Math.PI*Math.min(.42,(1700+hz*2)/sr))
   }else g=Math.tan(Math.PI*Math.min(.42,hz/sr))
  }
  if(increment){carrier+=increment;x*=sin(carrier)}
  const band=(ic1+g*(x-ic2))/(1+g*(g+damping)),low=ic2+g*band
  ic1=2*band-ic1;ic2=2*low-ic2
  x=wah?.46*band:filterType==='High-pass'?x-low-.66*band:filterType==='Band-pass'?band:low
  if(feedback){
   // A pitch-modulated comb feeds a second, tempo-related echo. Saturate inside each loop.
   const wobble=sin(t*4.6+phase)
   const a=tap(short,k,.009+warp*(.009+.007*wobble))
   const b=tap(long,k,Math.min(.62,period*1.5)+warp*.006*sin(t*3.1))
   dampA+=.56*(a-dampA);dampB+=.34*(b-dampB)
   short[k%short.length]=Math.tanh(x+feedback*.86*dampA)
   long[k%long.length]=Math.tanh(.58*dampA+feedback*.82*dampB)
   x+=feedback*(dampA*.72+dampB*.82)
  }
  dc+=(x-dc)*(1-Math.exp(-tau*22/sr))
  out[k]=dry*(1-wet)+wet*.64*Math.tanh((x-dc)*1.44)*Math.min(1,(out.length-k)/(.018*sr))
 }
 return out
}
