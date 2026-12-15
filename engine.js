const names='Stone Chirp Bubble Alien Ghost Metal Drop Cricket Machine Breath Zap Mist'.split(' ')
const titles=['Mineral Drift','Alien Rainforest','Subterranean','Biomechanical','Digital Swamp','Dark Ritual','Micro Universe',...scenes.map(scene=>scene[0])]
const keys='ASDFGHJKLZX C'.replace(' ','')
const groups=[[4,9,11],[1,2,6],[0,5,7,8],[3,10]]
const labels=['Atmosphere','Organic','Particles','Events']
const controls=['Pitch','Length','Shape','Bend','Color','Texture','Motion','Character','Level','Pan','Echo','Space']
const macros=['Density','Chaos','Darkness','Width','Humanize','Ducking','Motion','Space']
const base=[165,880,290,105,220,430,580,2400,265,190,850,270]
const length=[.56,.74,.54,1.3,7,1.6,.38,.86,.45,3,.66,9]
expansion.forEach(([name,group,frequency,duration])=>{
 groups[group].push(names.length)
 names.push(name);base.push(frequency);length.push(duration)
})
const tau=Math.PI*2, sin=Math.sin, clamp=x=>Math.min(1,Math.max(0,x))
function rng(seed){let n=seed|0;return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function preset(index=0){
 const banks=[
 [[4,11],[1,2,6],[0,5,7],[3,10]],
 [[9,11],[1,2,6],[7,0],[3]],
 [[4,11],[6],[0,5],[]],
 [[9],[2],[5,8,7],[3,10]],
 [[11],[2,6],[8],[3,10]],
 [[9,4],[1],[0,5],[3]],
 [[11],[6,1],[7,8],[10]]]
 const scene=scenes[index-7]
 if(scene)banks[index]=scene[1].map(ids=>ids.slice())
 return {twists:Object.fromEntries(Object.entries(scene?.[6]??{}).map(([id,name])=>[id,twistPatch(name)])),seed:scene?.[4]??3980+index*139,bpm:scene?.[5]??160,freeze:false,root:0,
 m:scene?[scene[2],43,scene[3],84,45,22,47,70]:[[39,41,57,78,40,22,47,78],[67,52,22,92,68,17,75,50],[30,25,78,65,56,28,24,85],[61,65,47,80,24,47,61,41],[75,78,30,95,21,30,84,53],[34,33,66,74,60,28,30,76],[40,56,38,86,67,13,39,44]][index],
 layers:banks[index].map((ids,i)=>({ids,on:!!ids.length,gain:[58,41,55,36][i]})),
 voices:names.map((_,i)=>i>=12?expandedVoice(i):[50,50,[9,15,12,25,65,28,10,9,6,56,8,65][i],
 [46,65,78,41,52,54,30,50,45,56,18,47][i],55,37,48,53,75,50,46,57])}
}
// A damped resonator driven by noise or an impulse.
function resonator(rate){
 let a=0,b=0
 return (x,hz,q)=>{
 const w=tau*Math.min(rate*.43,hz)/rate,r=Math.exp(-w/(2*q))
 const y=x*(1-r)+2*r*Math.cos(w)*a-r*r*b
 b=a;a=y;return y*sin(w)
 }
}
function synth(i,values,seed,sr){
 if(i>=12)return expandedSound(i,values,seed,sr)
 const [pitch,len,shape,bend,color,grain,motion,char]=values.map(v=>v/100)
 const dur=length[i]*2**((len-.5)*3),out=new Float32Array(Math.ceil(dur*sr))
 const rand=rng(seed), f=base[i]*2**((pitch-.5)*4),step=tau/sr
 const R=[resonator(sr),resonator(sr),resonator(sr)]
 let p=0,m=0,lp=0,prev=0,hold=0,peak=.001,high=0
 const count=2+Math.floor(char*6),drift=rand()*tau
 for(let k=0;k<out.length;k++){
  const t=k/sr,u=t/dur,noise=rand()*2-1,wave=sin(t*(i===11?.34+motion*.75:i===9?.9+motion*2:i===4?.65+motion*2:3+motion*16)+drift)
  const freq=f*2**((bend-.5)*3*(u-.5)+motion*(i===4?.021:.09)*wave)
  p+=freq*step;m+=freq*step*(1.4+char*2.7)
  const v=u*count%1,tail=Math.exp(-u*(8-6*shape)),pulse=sin(Math.PI*v)**2
  let x=0
  switch(i){
   case 0:
    x=tail*(sin(p+sin(m)*grain*3*Math.exp(-t*48))+.49*sin(p*(1.52+char*1.1))*tail+.26*sin(p*3.86)*tail**2+grain*noise*Math.exp(-t*76));break
   case 1:
    high+=step*freq*(.68+motion*v*v+.2*sin(tau*v)+.19*sin(u*8))
    x=sin(high+grain*sin(m)*.82)*pulse*(.6+.4*sin(Math.PI*u));break
   case 2:case 6:{
    const z=i===2?v:u
    high+=step*freq*(i===2?.52+1.5*z*z:.55+1.9*Math.exp(-z*(5+char*26)))
    x=sin(high+grain*.45*sin(2.07*high))*Math.exp(-z*(6-shape*4))*Math.min(1,z*26)*(i===2?1-u*.6:1);break}
   case 3:{
    if(k%Math.max(1,Math.floor(sr/(6+motion*19)))===0)hold=rand()
    const src=2*(p/tau%1)-1+noise*grain*.26
    x=R[0](src,freq*(3+4*hold),7)+R[1](src,freq*(8+char*9+4*wave),10)*1.6+R[2](src,freq*23,15)*grain
    x=Math.tanh(x*5)*(1-.55*motion+.55*motion*wave);break}
   case 4:
    x=(sin(p+.35*wave)+sin(p*1.007+motion*sin(t*2))+sin(p*1.501+sin(m)*grain)*char+grain*.3*sin(p*3.002))*(.8+.2*sin(t*2));break
   case 5:
    x=tail*(sin(p+sin(m)*(2+grain*9)*tail)+.5*sin(p*2.731+sin(m*1.34)*2)+.32*sin(p*4.137)*tail)+grain*R[0](noise,freq*4,24)*6*sin(Math.PI*u)**2;break
   case 7:
    x=sin(p+grain*sin(m))*(.5+.5*sin(tau*(10+char*25)*t))**5*pulse;break
   case 8:
    if(k%Math.floor(sr/(12+motion*32))===0)hold=rand()
    x=(noise*grain+Math.sign(sin(p+hold*9))*.5)*Math.exp(-v*(9+char*25))*hold;break
   case 9:case 11:
    x=R[0](noise,freq*(2+3*char+wave),2+grain*6)+.52*R[1](noise,freq*(6+3*wave),5)+noise*.025*grain
    if(i===11)x+=.42*R[2](noise,freq*1.5,35+char*110)
    break
   case 10:
    high+=step*freq*2**((bend-.5)*6*(u-.5))
    x=sin(high+sin(high*(1.3+char*2))*grain*4*tail)*tail;break
  }
  lp+=(x-lp)*(1-Math.exp(-step*420*2**(color*5)))
  const smooth=[4,9,11].includes(i)
  const env=smooth?sin(Math.PI*u)**(.6+shape*2):Math.min(1,t/(.001+shape**3*.36),(dur-t)/.025)
  out[k]=lp*env;peak=Math.max(peak,Math.abs(out[k]))
 }
 for(let k=0;k<out.length;k++)out[k]*=.54/peak
 return out
}
function events(s,bar){
 const list=[],beat=60/s.bpm, b=s.freeze?bar%8:bar
 const [density,chaos,,width,human,,motion]=s.m.map(x=>x/100)
 s.layers.forEach(({on,ids,gain},l)=>{
  if(!on||!ids.length||!gain||!density)return
  const r=rng((s.seed*314159+b*99991+l*31213)>>>0)
  const slots=[1,2,6,1][l],prob=[.22,.38,.32,.14][l]*density*2*(1+.25*sin(b*.39+l))
  for(let j=0;j<slots;j++){
   if(r()>prob&&!((b%4===0&&l===0&&density>.22)||(b===0&&j===0&&l===2)))continue
   const id=ids[Math.floor(r()*ids.length)],a=s.voices[id].slice()
   for(let h=1;h<8;h++)a[h]=100*clamp((a[h]+(r()-.5)*chaos*48+(h===6?(motion-.5)*56:0))/100)
   const shift=[-12,-5,0,0,7,12][Math.floor(r()*6)]
   a[0]+=100/48*(s.root+(r()<chaos?shift:0))
   a[9]=50+(r()-.5)*width*95+(a[9]-50)*.5
   const at=Math.min(3.92,Math.max(0,Math.round(j*16/slots)/4+r()*human*.22+(l===1?.5:l===3?1:0)))
   const seed=Math.floor(r()*1e8),amp=gain/100*(.55+.45*r())*(id>=12?expansion[id-12][6]:[1,.60,.63,.72,.72,.46,.60,.25,.72,.84,.5,.75][id])
   list.push({id,a,seed,amp,at:at*beat,l})
   if(l===1&&r()<chaos&&at<3)list.push({id,a:a.map((x,h)=>h===9?100-x:h===0?x+100*7/48:x),seed,amp:amp*.62,at:(at+.75)*beat,l})
  }
 })
 return list
}
function rack(c,s,dest=c.destination){
 const sr=c.sampleRate
 function gain(value){let g=c.createGain();g.gain.value=value;return g}
 function filter(type,f){let n=c.createBiquadFilter();n.type=type;n.frequency.value=f;return n}
 const bus=gain(.86),echo=gain(.61),room=gain(s.m[7]/62),verb=c.createConvolver(),delay=c.createDelay(2),fb=gain(.42)
 const hp=filter('highpass',115),tone=filter('lowpass',16500*2**(-s.m[2]/25)),duck=gain(1),meter=c.createAnalyser()
 const ir=c.createBuffer(2,Math.floor(sr*4.5),sr),rand=rng(843)
 for(let ch=0;ch<2;ch++){
  const data=ir.getChannelData(ch)
  let lp=0
  for(let k=0;k<data.length;k++){
   lp+=(rand()*2-1-lp)*.32
   data[k]=lp*(1-k/data.length)**4*Math.min(1,k/(sr*.035))
  }
 }
 verb.buffer=ir
 room.connect(verb).connect(bus)
 echo.connect(delay).connect(filter('lowpass',3350)).connect(fb).connect(delay)
 delay.connect(bus);fb.connect(room)
 bus.connect(hp).connect(tone).connect(duck).connect(meter).connect(dest)
 // Keep sub energy in the dry rumble only. Echo and room still use the 115 Hz cut.
 const lowBus=gain(.86)
 lowBus.connect(filter('highpass',32)).connect(tone)
 function update(state){
  s=state
  tone.frequency.setTargetAtTime(16500*2**(-state.m[2]/25),c.currentTime,.025)
  room.gain.setTargetAtTime(state.m[7]/62,c.currentTime,.03)
  delay.delayTime.setTargetAtTime(45/state.bpm,c.currentTime,.025)
 }
 delay.delayTime.value=45/s.bpm
 update(s)
 function play({id,a,seed,amp=1},t){
  const samples=twistShot(synth(id,a,seed,sr),s.twists[id],s.bpm,sr,seed),buf=c.createBuffer(1,samples.length,sr)
  buf.copyToChannel(samples,0)
  const src=c.createBufferSource(),pan=c.createStereoPanner()
  src.buffer=buf;pan.pan.value=clamp(a[9]/100)*2-1
  src.connect(gain(amp*a[8]/100)).connect(pan)
  pan.connect([60,61,62,72,74,77,78,81,84,85,92,96,97,105,106,108,119,120,121,129,131,132,134,144,146,153,156,167].includes(id)?lowBus:bus);pan.connect(gain(a[10]/100)).connect(echo);pan.connect(gain(a[11]/100)).connect(room)
  src.start(t)
  return src
 }
 function schedule(state,bar,t,only=-1){
  const beat=60/state.bpm
  for(let i=0;i<4;i++){
   const time=t+i*beat
   duck.gain.setValueAtTime(1-state.m[5]*.009,time)
   duck.gain.linearRampToValueAtTime(1,time+.68*beat)
  }
  for(const e of events(state,bar))if(only<0||only===e.l)play(e,t+e.at)
 }
 return {update,play,schedule,meter,stop(){meter.disconnect();fb.disconnect();delay.disconnect();room.disconnect()}}
}
function wav(b,offset=0){
 const size=b.length-offset
 const raw=new ArrayBuffer(44+size*4),v=new DataView(raw)
 function str(k,s){for(let i=0;i<s.length;i++)v.setUint8(k+i,s.charCodeAt(i))}
 str(0,'RIFF');v.setUint32(4,raw.byteLength-8,true);str(8,'WAVEfmt ')
 ;[16,b.sampleRate,b.sampleRate*4,size*4].forEach((x,i)=>v.setUint32([16,24,28,40][i],x,true))
 ;[1,2,4,16].forEach((x,i)=>v.setUint16([20,22,32,34][i],x,true))
 str(36,'data')
 for(let ch=0;ch<2;ch++){
  const data=b.getChannelData(ch).subarray(offset)
  for(let i=0;i<data.length;i++)v.setInt16(44+4*i+2*ch,Math.round(32767*Math.max(-1,Math.min(1,data[i]))),true)
 }
 return new Blob([raw],{type:'audio/wav'})
}
