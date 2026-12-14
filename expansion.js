// Name, layer, Hz, duration, attack, bend, mix trim, description.
const expansion=[
 ['Scrape',0,290,5,55,68,.79,'Metal scraping in a swell with an irregular pulse'],
 ['Hollow',2,152,.89,7,48,.94,'Hollow knock with fading rebounds'],
 ['Whale',1,540,1.8,31,34,.55,'Distant call that bends down and springs back'],
 ['Choir',0,148,7,64,53,.64,'Floating voices with slowly shifting vowels'],
 ['Rotor',0,126,4,43,38,.68,'Dark pulses that pick up speed'],
 ['Squawk',3,193,.63,9,65,.53,'Two rough cries in quick succession'],
 ['Laser',1,1020,.36,5,29,.55,'Fast downward sweep with a watery tail'],
 ['Static',2,560,.52,6,42,.61,'Intermittent electrical interference'],
 ['Slash',2,920,.42,8,36,.72,'Sharp rip with a short noise tail'],
 ['Crush',2,235,.96,8,57,.67,'Dry burst of grainy crackles'],
 ['Beacon',1,720,1.52,25,48,.47,'Broken whistle answered by two tones'],
 ['Siren',3,460,2.7,40,68,.48,'High sliding wail with vibrato'],

 ['Latch',2,395,.44,6,46,.78,'Mechanical click followed by a metallic strike'],
 ['Gasp',1,324,1.3,36,67,.85,'Raspy intake of breath with a throaty undertone'],
 ['Chime',2,670,1.9,6,50,.6,'Glassy strike with inharmonic overtones'],
 ['Horn',3,225,.46,13,51,.42,'Short, nasal brass stab'],
 ['Croak',1,94,.46,8,42,.77,'Low rasp with a fluttering throat sound'],
 ['Gulp',1,147,.42,15,37,.68,'Short gulp with an abrupt cutoff'],
 ['Roll',2,315,.94,7,56,.74,'Bouncing taps that get faster'],
 ['Flute',1,845,1.08,19,44,.53,'Breathy flute sliding between three notes'],
 ['Anvil',2,330,.68,5,49,.62,'Metal strike with a short, dull ring'],
 ['Piston',3,112,.54,9,40,.75,'Compressed air and a descending thump'],
 ['Rattle',2,890,1.45,7,59,.55,'Rapid rattle with rising resonance'],
 ['Brook',0,470,6.6,49,49,.86,'Running water with scattered droplets'],

 ['Warble',1,1740,1.17,8,57,.46,'High bird trill in two phrases'],
 ['Sonar',1,1190,1.48,12,26,.48,'Bright ping that sinks into a low tone'],
 ['Motor',0,79,5.6,45,71,.75,'Low engine swell with beating overtones'],
 ['Fry',3,69,1.3,15,39,.63,'Creaking voice with irregular low pulses'],
 ['Suck',3,195,.88,12,71,.79,'Reverse suction just before the drop'],
 ['Code',2,995,.82,6,50,.47,'Intermittent digital beeps'],
 ['Woo',1,350,.63,14,57,.62,'Two rounded tones with a springy pitch jump'],
 ['Radar',0,630,4.7,44,55,.56,'Distant pulsing signals over a soft hum'],
 ['Howl',0,202,4.1,43,64,.58,'Sliding howl with a ragged edge'],
 ['Stutter',2,174,1.5,9,62,.68,'Chopped resonance with a filter that opens over time'],
 ['Brass',3,124,.94,16,58,.51,'Distorted brass rising in pitch'],
 ['Radio',3,142,2.7,8,46,.67,'Shifting speech sounds and digital noise that slow to a stop'],
 ['Shout',3,185,.88,7,43,.52,'Chopped shout with three short vowels'],
 ['Squeak',1,1620,.32,9,65,.4,'Brief squeal of metal rubbing against metal'],
 ['Gong',2,143,2.4,6,49,.78,'Deep strike with shimmering overtones'],
 ['Snap',2,620,.21,4,43,.72,'Dry whip crack with a sharp click'],
 ['Buzzer',3,154,.38,6,50,.52,'Short buzzing alarm'],
 ['Scratch',2,217,.68,9,51,.7,'Digital scratch moving back and forth'],
 ['Impact',3,106,1.8,5,39,.84,'Low impact with a dark noise tail'],
 ['Whisp',1,380,.78,15,49,.77,'Rhythmic whisper with a hissing attack'],
 ['Vocoder',0,133,4.2,38,53,.71,'Floating robotic voice with abrupt vowel changes'],
 ['Brake',3,128,1.46,9,40,.75,'Slowing growl with a grainy tail'],
 ['Wash',0,450,2.42,19,34,.81,'Wide wash of noise with a descending resonance'],
 ['Clicks',2,434,.93,6,35,.77,'Digital mouth clicks that slow down and fade']
]
const sections=['Core','Echoes','Ritual','Transmission','Cuts']
const scenes=[
 ['Opening',[[12,15,16],[14,1],[13,0],[17]],36,64],
 ['Fracture',[[16],[18,22],[19,20,21,24],[23]],54,43],
 ['Temple',[[15,4],[25,28],[26,13],[27]],39,58],
 ['Foundry',[[12],[29,31],[30,32,24],[33]],55,47],
 ['Water',[[35,38],[36,37,6],[34,26],[39]],48,38],
 ['Elastic',[[38],[42,29],[41,8],[40,33]],52,48],
 ['Signals',[[43,44],[37],[45],[46]],42,56],
 ['Shortwave',[[43],[28,42],[41,21,13],[47]],54,39],
 ['Aftershock',[[56,58],[55,49],[51,53,59,50],[48,52,54,57]],46,52]
]
function expandedVoice(i){
 const [,l,,,shape,bend]=expansion[i-12]
 return [50,50,shape,bend,58,43,51,54,72,50,[28,48,31,36][l],[67,52,36,43][l]]
}
// Each voice owns its phases, resonators and seeded random stream.
function expandedSound(i,values,seed,sr){
 const [pitch,len,shape,bend,color,grain,motion,char]=values.map(x=>x/100)
 const [,layer,hz,seconds]=expansion[i-12]
 const dur=seconds*2**((len-.5)*3),out=new Float32Array(Math.ceil(sr*dur))
 const rand=rng(seed),step=tau/sr,root=hz*2**((pitch-.5)*4)
 const r=resonator(sr),s=resonator(sr),h=resonator(sr)
 let p=0,q=0,z=0,lp=0,peak=.00001,hold=0,gate=0,until=0,age=0,ratio=1,sample=0
 const drift=rand()*tau,cut=1-Math.exp(-step*390*2**(color*5))
 const cycle=x=>x-Math.floor(x)
 for(let k=0;k<out.length;k++){
  const t=k/sr,u=t/dur,n=2*rand()-1,a=sin(Math.PI*u)
  const w=sin(drift+t*(2+motion*9)),f=root*2**((bend-.5)*3*(u-.5)+.016*motion*w)
  p+=step*f;q+=step*f*(1.003+char*.014)
  const saw=2*cycle(p/tau)-1,tail=Math.exp(-u*(8-5*shape))
  let x=0
  switch(i){
   case 12:{
    const scrape=.2+.8*Math.abs(sin(t*(8+motion*14)+sin(t*3)))**4
    x=(r(n,f*(2+char*3),18)+s(n,f*(5+u),32)+grain*n*.08)*scrape;break}
   case 13:{
    const j=cycle(t*(7+motion*4)),d=Math.exp(-j*(5+char*5))
    x=d*tail*(sin(p)+.52*sin(p*1.63)+.25*sin(p*2.35)+grain*n*d**5);break}
   case 14:
    z+=step*f*(.55+char*.95*(1-a)+.09*w)
    x=a*(sin(z+grain*sin(z*2.01))+.24*sin(z*1.998)+.3*r(n,f,8));break
   case 15:{
    const voice=saw+2*cycle(q/tau)-1+n*grain*.25
    const vowel=.5+.5*sin(u*(3+motion*4))
    x=2*r(voice,f*(2+vowel*3),6)+s(voice,f*(7+char*6-3*vowel),8)+h(voice,2550,13)+.08*sin(p);break}
   case 16:
    x=(.12+.88*(.5+.5*sin(t*(9+u*motion*41)))**2)*(sin(p+grain*sin(q*3))+char*2*r(n,f*4,7)+.4*sin(q));break
   case 17:
    z+=step*f*(.78+.55*Math.abs(sin(tau*u))+motion*.07*w)
    x=Math.tanh((2+grain*5)*sin(z+sin(z*1.51)*(1+char*4)))*sin(tau*u)**2;break
   case 18:
    z+=step*f*(.22+2.7*Math.exp(-u*(4+char*12))+.12*motion*w)
    x=sin(z+grain*sin(z*3)*tail)*Math.sqrt(tail);break
   case 19:
    if(k%Math.max(1,Math.floor(sr/(900+char*5400)))===0)sample=n
    x=(sample+grain*sin(p))*Math.sign(w)*(.5+.5*sin(t*(38+motion*94)))**3*tail**.35;break
   case 20:
    x=(r(n,f*(1+4*(1-u)**3),3+char*6)+grain*n*.22+s(n,f*2,4))*tail*(.45+.55*Math.abs(w));break
   case 21:case 35:case 39:{
    if(t>=until){
     age=0;hold=rand();ratio=.55+rand()*1.7
     until=t+(i===39?1/(f*.52):i===35?.017:.035)*(.4+rand()*1.4)/(motion+.35)
    }
    age+=1/sr
    if(i===35){
     z+=step*f*ratio*(1+age*18)
     x=.22*r(n,f*2,4)+.19*s(n,f*4,7)+.025*n*grain+hold**3*sin(z)*Math.exp(-age*(54+char*95))*Math.min(1,age*900)
    }else if(i===21){
     x=hold*(n*grain+sin(p*ratio))*Math.exp(-age*(90+char*300))*(.5+.5*a)
    }else{
     const src=Math.exp(-age*435)*(1+n*grain)
     x=Math.tanh(10*(r(src,f*(4+char*6),5)+s(src,f*15,9)))*(.4+.6*a)
    }break}
   case 22:case 31:case 41:{
    const pos=u*(i===41?6:3),v=cycle(pos)
    const mult=(i===41?[1,1.5,0,1.25,0,1]:i===31?[1.5,1,.75]:[1,.76,1.2])[Math.floor(pos)]
    ratio+=(mult-ratio)*Math.min(1,(i===31?35:380)/sr)
    z+=step*f*ratio
    const amp=i===41?Math.min(1,v*22,Math.max(0,(.5+char*.45-v)*30)):sin(Math.PI*v)**(.4+char*2)
    x=mult?amp*(sin(z+grain*sin(2*z)*.53)+motion*.12*sin(2.01*z)+(i===31?r(n,f*1.5,3)*.65:0)):0;break}
   case 23:case 44:{
    z+=step*f*(.77+.53*a+.041*sin(t*(19+motion*29)))
    x=a*(sin(z+grain*sin(z*(2+char*.03)))+.4*sin(z*1.006)+(i===44?2*r(n,f*3,11)+.54*sin(z*.49):.12*sin(z*3)));break}
   case 24:{
    const d=Math.exp(-Math.abs(t-dur*(.24+motion*.32))*67)
    x=(tail**4+d)*(n*grain+sin(p*2.68)+char*sin(p*4.3))+.32*tail*sin(p);break}
   case 25:
    x=a*(r(n,f*(1+u*3),4)+s(n,f*(6+char*3+w),7)+.12*grain*n+.14*sin(.48*p+sin(p)*2));break
   case 26:case 32:
    x=tail*(sin(p)+.57*sin(p*(2.14+char*.45))*tail+.31*sin(p*3.93)*tail+grain*n*tail**9+(i===32?sin(p*1.37+3*tail*sin(q*2))+.4*n*tail:0));break
   case 27:case 46:{
    const src=saw+2*cycle(q/tau)-1
    x=Math.tanh((2+grain*7)*(r(src,f*(2+char*3+a*2),4)+.27*src))*a**(i===27?.27:1)
    if(i===46)x+=.42*sin(p*.5+sin(p*2)*a)+.6*s(src,f*(6+w*2),7)
    break}
   case 28:case 29:{
    const src=saw+grain*n*.26
    const v=i===28?(.5+.5*sin(p*(.16+motion*.33)))**2:a
    x=(r(src,f*(2+char*3+v*5),5)+s(src,f*(11-v*5),9))*v
    if(i===29)x+=.28*sin(p+sin(p)*grain)*a**4;break}
   case 30:case 34:case 45:{
    const v=cycle(i===30?u*(3+u*(4+motion*10)):t*(i===34?11+motion*13:8+motion*6))
    const d=Math.exp(-v*(i===45?4:9))
    if(i===45)x=(.23*saw+3*r(saw,f*(2+u*char*10),7))*d+grain*n*.06*d
    else x=d*(sin(p+grain*sin(q*2))+char*sin(p*(i===30?1.67:2.43))+grain*n*d)*(i===30?1-u*.8:a)
    break}
   case 33:
    z+=step*f*(.8+1.6*tail)
    x=tail*(sin(z+grain*sin(z*2))+r(n,f*(3+char*8),4)*3+.29*n*motion);break
   case 36:
    z+=step*f*(.9+.23*sin(t*(32+motion*44))+.23*w)
    x=sin(z+grain*.4*sin(z*2))*Math.abs(sin(tau*u))**(1+char*4);break
   case 37:
    z+=step*f*(.24+1.4*Math.exp(-u*(3+char*6)))
    x=(sin(z)+grain*.19*sin(z*2.03))*tail**.38*(.82+.18*w);break
   case 38:
    x=Math.tanh(1.7*(sin(p+grain*sin(p*3))+.58*sin(q)+char*sin(p*2.01)))+.5*r(n,f*5,7);break
   case 40:
    x=(r(n,f*(2+u*7),4+char*5)+.18*grain*n+sin(p+2*sin(q))*u)*u**3*(.92+.08*w);break
   case 42:
    z+=step*f*(.55+char*1.45*sin(Math.PI*u)**2+.13*w)
    x=sin(z+grain*sin(z*2)*tail)*a**.46;break
   case 43:
    x=sin(p)*(.5+.5*sin(t*(24+motion*34)))**4*(.5+.5*sin(t*(3+char*4)))**3+.12*sin(q*.28)+grain*r(n,f,18);break
   case 48:case 55:case 56:{
    const syll=u*(i===48?3:i===55?2:6),v=cycle(syll),j=Math.floor(syll)
    const source=i===55?n:i===48?saw+grain*n*.42:sin(p)+.68*sin(q*3)+.49*sin(q*6)+grain*saw
    const vowel=[4,2,5,3,6,2][j]
    const breath=n*Math.exp(-v*10)*grain
    x=(r(source,f*(vowel+char),6)+s(source,f*(12-vowel+motion*3),8)+h(source,2600+500*w,10)+breath*.28)*sin(Math.PI*v)**.47
    if(i===48)x=Math.tanh(5*x)
    break}
   case 49:
    z+=step*f*(1+.1*sin(t*106*motion)+char*.12*n)
    x=a*(sin(z+grain*sin(z*1.72))+.22*sin(z*2.08));break
   case 50:
    x=tail**.56*(sin(p)+sin(q)*.65+sin(p*1.41+grain*sin(p*2.7)*tail)*.7+char*sin(p*2.93)*tail+grain*n*tail**10);break
   case 51:
    x=tail*(n*(.22+grain)+2*r(n,f*(1+char*8*tail),3)+sin(p*2)*tail**4);break
   case 52:
    x=Math.tanh((3+grain*8)*(saw+.45*sin(q*3)))*(.6+.4*sin(p*(.1+char*.09)))*a**.17;break
   case 53:{
    const speed=sin(u*(9+motion*10))
    z+=step*f*speed*(1.5+char)
    x=(sin(z+3*sin(z*2.23))+grain*n)*Math.abs(speed)*a;break}
   case 54:
    z+=step*f*(.62+2.6*Math.exp(-u*65))
    x=tail*(sin(z+grain*tail*sin(z*2))+.72*r(n,f*(3+char*6),3)+n*.32*tail);break
   case 57:
    z+=step*f*(1.7-1.6*u)
    x=Math.tanh((2+grain*6)*(sin(z+char*3*sin(z*.51))+.42*sin(z*3)))*(.5+.5*sin(z*.23))*(1-u)**.36;break
   case 58:
    x=(r(n,f*(1+char*6*(1-u)),4)+n*grain*.28+s(n,3*f,6)*(.5+.5*w))*Math.exp(-u*3);break
   case 59:{
    const v=cycle((5+char*7)*(1-(1-u)**1.85))
    x=(sin(p+grain*sin(q*2))+.39*n)*Math.exp(-v*18)*(1-u)**.65;break}
   case 47:{
    if(t>=until){hold=rand();until=t+(.038+.15*rand())/(.6+motion);ratio=.65+1.1*rand()}
    z+=step*f*ratio*(1-.66*u**5)
    if(k%Math.max(1,Math.floor(sr/(2400+char*6200)))===0)sample=2*cycle(z/tau)-1+grain*n*.37
    x=Math.tanh(6*(r(sample,f*(2+hold*5),7)+s(sample,f*(14-7*hold),8)+h(sample,f*17,13)))*(.24+.76*hold);break}
  }
  lp+=cut*(x-lp)
  const env=layer===0?a**(.5+shape*2):Math.min(1,t/(.0007+shape**3*.38),(dur-t)/.019)
  out[k]=lp*env;peak=Math.max(peak,Math.abs(out[k]))
 }
 for(let k=0;k<out.length;k++)out[k]*=.54/peak
 return out
}
