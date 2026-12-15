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
 ['Clicks',2,434,.93,6,35,.77,'Digital mouth clicks that slow down and fade'],

 ['Abyss',0,48,8,33,46,0.86,'Deep beating drone with a slow downward drift'],
 ['Furnace',0,62,6,40,58,0.81,'Low growl rising through a wash of air'],
 ['Tunnel',0,86,5,45,41,0.79,'Hollow rotating rumble with uneven pulses'],
 ['Grind',1,102,2.4,22,32,0.65,'Coarse sliding rasp with a moving resonance'],
 ['Skid',1,963,0.75,24,63,0.38,'Steel squeal bending up then catching'],
 ['Rail',1,247,1.8,29,53,0.64,'Rough metal drag with intermittent chatter'],
 ['Plate',2,194,2.2,5,49,0.74,'Heavy steel plate struck off centre'],
 ['Buckle',2,377,0.85,6,44,0.74,'Two hollow knocks with a loose metallic rebound'],
 ['Chain',2,885,1.05,4,49,0.66,'Loose links tumbling into a tight clatter'],
 ['Ratchet',2,812,0.57,4,55,0.59,'Dry mechanical ticks with a short spring ring'],
 ['Sparks',3,1260,1.52,5,50,0.44,'Bright steel ping with a thin beating tail'],
 ['Press',3,115,2.65,7,37,0.79,'Piston slam followed by a hissing pressure release'],

 ['Hull',0,82,6,32,41,0.78,'A steel hull flexing in slow, uneven creaks'],
 ['Dredge',1,137,2.7,23,39,0.63,'Heavy metal dragging over coarse concrete'],
 ['Vault',3,75,3.8,4,50,0.87,'A deep steel door slam with a delayed latch'],
 ['Tension',1,309,1.87,18,68,0.56,'A taut cable rising in pitch and snapping loose'],
 ['Vent',1,680,2.15,7,37,0.58,'Steam escaping through a narrow valve'],
 ['Crusher',3,66,3.3,25,36,0.81,'Hydraulic compression ending in a heavy crunch'],
 ['Shaft',0,58,7.2,32,24,0.82,'A descending lift with a distant motor whine'],
 ['Weld',2,1340,0.86,4,53,0.54,'Irregular arcs and sharp bursts of sparks'],
 ['Screech',3,930,1.56,27,59,0.38,'Steel rubbing against steel with unstable feedback'],
 ['Reactor',0,46,8.2,25,51,0.77,'Pulsing sub-bass with drifting harmonics'],
 ['Debris',2,475,1.64,4,47,0.69,'Fragments scattering and bouncing on a steel floor'],
 ['Howl',3,285,4.6,38,43,0.49,'A distant alarm dissolving into feedback'],

 ['Sump',0,52,6,40,45,0.8,'Submerged bass with a slow vowel sweep'],
 ['Corrode',0,73,4,43,33,0.72,'Rasping filter closing over two offset saws'],
 ['Reflux',1,125,0.86,12,35,0.6,'Round resonant gulp with a sliding tail'],
 ['Spit',2,195,0.37,4,49,0.55,'Short acid squelch with a snapped cutoff'],
 ['Gurgle',1,112,1.58,17,45,0.67,'Uneven hollow bubbling in a deep tube'],
 ['Etch',2,340,0.74,8,66,0.5,'Three quick upward filter flicks'],
 ['Slither',1,114,1.8,25,57,0.58,'Legato bass sliding into a high whistle'],
 ['Spiral',3,139,2.1,14,66,0.52,'Accelerating resonant spiral'],
 ['Drain',3,83,1.5,10,25,0.75,'A plunging distorted bass stab'],
 ['Fumes',0,204,5.6,42,60,0.68,'Airy fizz rising behind a moving drone'],
 ['Pitting',2,210,0.92,9,47,0.57,'Broken sequence of dry resonant ticks'],
 ['Venom',3,92,1.86,23,52,0.57,'Choked double growl with a sharp upper edge'],
 ['Cistern',0,54,7,43,42,0.78,'A deep chamber pulsing under slow machinery'],
 ['Gantry',0,96,5,39,62,0.77,'Sweeping steel over a distant grinding motor'],
 ['Downpour',0,191,5.2,47,38,0.68,'Descending filtered static and a thin metallic note'],
 ['Lurch',1,109,1.42,19,37,0.62,'Strained mechanical groan catching twice'],
 ['Swipe',1,296,0.77,17,75,0.58,'Backwards scrape ending in a hard cutoff'],
 ['Signal',1,625,1.05,15,61,0.38,'A sliding whistle with a bent release'],
 ['Knuckle',2,197,0.45,4,44,0.78,'Hollow knock with a dark rim'],
 ['Shards',2,807,0.87,6,54,0.43,'Three fragments of glass falling in sequence'],
 ['Spoke',2,603,0.64,5,39,0.63,'Metallic flutter with a dry stop'],
 ['Breach',3,65,2.25,4,30,0.8,'Cavernous thud with an expanding noise tail'],
 ['Dynamo',3,95,2.67,27,65,0.66,'Motor revving through ragged bands of noise'],
 ['Klaxon',3,393,2.05,26,34,0.5,'Distant falling siren answered by a faint overtone'],
 ['Undertow',0,62,6,36,39,0.8,'Pulsing undertone with a receding comb resonance'],
 ['Smog',0,128,5,39,58,0.68,'Air moving through a rough brass chord'],
 ['Wraith',0,186,4.7,47,45,0.64,'Distant voices split into detuned bands'],
 ['Glint',1,710,0.85,16,63,0.47,'Curved whistle ending in a brief trill'],
 ['Skitter',1,565,1.52,12,65,0.53,'Accelerating chirps climbing a resonant sweep'],
 ['Throat',1,116,1.48,14,39,0.6,'A broken vowel closing down into a growl'],
 ['Marbles',2,283,1.08,4,36,0.61,'Hollow bouncing hits with shrinking gaps'],
 ['Shear',2,544,0.53,5,32,0.6,'Sharp metal chatter gated in three bursts'],
 ['Crackle',2,1020,0.96,6,55,0.54,'Irregular short circuits over a dull ring'],
 ['Brass',3,147,1.54,16,49,0.55,'Clipped horn answered by two distant stabs'],
 ['Slingshot',3,226,0.94,9,47,0.56,'Spring-like descent snapping back to pitch'],
 ['Exit',3,88,2.1,8,33,0.71,'Heavy resonant fall that breaks into short repeats'],
 ['Vigil',0,107,7.8,31,46,0.71,'A low vowel choir drifting out of tune'],
 ['Murmur',0,78,6.6,35,49,0.73,'Low muttering under a moving band of noise'],
 ['Bleed',0,158,5.5,35,64,0.55,'A pitched breath dissolving into static'],
 ['Omen',1,132,2.1,14,41,0.59,'Sliding open vowel that closes into a hum'],
 ['Mouth',1,87,1.1,21,60,0.58,'Guttural pair of syllables with a rising inflection'],
 ['Wisp',1,298,1.58,29,53,0.54,'Whisper answering a soft whistle'],
 ['Hush',2,134,0.42,5,39,0.63,'Chopped consonant with a faint low note'],
 ['Skip',2,124,0.95,6,47,0.57,'A clipped vowel skipping like a stuck record'],
 ['Cluck',2,186,0.57,6,31,0.65,'A dry popping sound with a second hollow attack'],
 ['Toll',3,113,2.85,9,47,0.64,'Low bell singing through an open vowel'],
 ['Shrill',3,364,1.43,18,55,0.41,'Thin high cry with trembling pitch'],
 ['Collapse',3,144,3.8,28,21,0.65,'A descending group of voices breaking into static'],
 ['Roost',0,59,5.1,46,43,0.71,'A low flutter behind two beating reeds'],
 ['Cloudbank',0,168,4.7,55,61,0.64,'A slow swarm of glassy rising whistles'],
 ['Windpipe',0,96,4.2,46,35,0.67,'Hollow air opening into a distant howl'],
 ['Peewit',1,972,0.76,9,65,0.51,'High two-note call with an upward hook'],
 ['Croak',1,118,0.68,8,31,0.64,'A guttural falling answer with a vibrating throat'],
 ['Warbler',1,610,1.3,17,51,0.5,'Bubbling whistles accelerating into a trill'],
 ['Beak',2,446,0.21,4,43,0.53,'One hard clack with a hollow after-ring'],
 ['Flit',2,1240,0.62,6,56,0.45,'A rapid cascade of thin squeaks'],
 ['Wingbeat',2,217,0.88,6,37,0.58,'A flutter of short filtered air bursts'],
 ['Swoop',3,328,1.47,11,45,0.59,'A diving cry that springs back above the root'],
 ['Reed stab',3,154,0.54,4,39,0.63,'Clipped double reed with a sharp pitch scoop'],
 ['Flock',3,476,2.1,21,65,0.51,'Overlapping calls drifting apart in pitch'],
 ['Fog bank',0,73,5.7,30,45,0.7,'Two detuned horns beating over a sub tone'],
 ['Parade',0,138,4.6,32,55,0.61,'A brass fifth rising through a narrow filter'],
 ['Chimney',0,92,4.2,38,38,0.68,'A slowly buckling column of air'],
 ['Mute',1,302,0.58,9,47,0.56,'A short pinched horn answered by breath'],
 ['Lip bend',1,169,0.92,14,55,0.58,'An unsteady slur across a fifth'],
 ['Whinny',1,347,1.26,16,43,0.51,'A rising squeal breaking into a descending shake'],
 ['Key click',2,658,0.26,4,36,0.52,'Valve clack with a short tuned ring'],
 ['Spittle',2,241,0.78,9,45,0.53,'Air sputtering through a muted tube'],
 ['Tongue',2,314,0.65,6,56,0.52,'A hard triple attack with a clipped tail'],
 ['Bellow',3,110,1.94,15,37,0.62,'An overblown low horn bending down'],
 ['Signal',3,369,0.91,9,52,0.52,'Two sharply accented alarm notes'],
 ['Tearout',3,132,1.44,12,43,0.57,'Brass splitting into a saturated octave'],
 ['Gantry',0,62,6.1,45,47,0.68,'A suspended steel beam humming in uneven modes'],
 ['Halo',0,366,5.6,49,54,0.52,'Thin bowed glass with drifting upper partials'],
 ['Cable',0,143,4.7,40,41,0.63,'Two tense strands bending slowly apart'],
 ['Bow',1,315,2.1,30,61,0.56,'An uneven bow stroke rising into a whine'],
 ['Rub',1,198,1.3,17,38,0.56,'A damped scrape with a falling pitch'],
 ['Rim',1,481,1.67,30,55,0.52,'A singing rim interrupted by finger pressure'],
 ['Pip',2,745,0.37,4,50,0.46,'A tiny glass bead strike'],
 ['Tube',2,217,0.73,3,44,0.58,'A hollow pipe returning a second knock'],
 ['Links',2,429,1.32,5,54,0.48,'Loose metal contacts in a shrinking arc'],
 ['Stress',3,153,2.48,18,64,0.55,'Increasing bow pressure breaking into a high ring'],
 ['Fracture',3,297,1.85,4,42,0.53,'A brittle hit that splits into drifting tones'],
 ['Bell drop',3,106,3.8,5,33,0.63,'A deep bell sinking through a long metallic tail']
]
const sections=['Core','Echoes','Ritual','Transmission','Cuts','Industrial','Industrial II','Caustic','Undercroft','Ricochet','Formants','Aviary','Foundry','Suspension']
const scenes=[
 ['Opening',[[12,15,16],[14,1],[13,0],[17]],36,64],
 ['Fracture',[[16],[18,22],[19,20,21,24],[23]],54,43],
 ['Temple',[[15,4],[25,28],[26,13],[27]],39,58],
 ['Foundry',[[12],[29,31],[30,32,24],[33]],55,47],
 ['Water',[[35,38],[36,37,6],[34,26],[39]],48,38],
 ['Elastic',[[38],[42,29],[41,8],[40,33]],52,48],
 ['Signals',[[43,44],[37],[45],[46]],42,56],
 ['Shortwave',[[43],[28,42],[41,21,13],[47]],54,39],
 ['Aftershock',[[56,58],[55,49],[51,53,59,50],[48,52,54,57]],46,52],
 ['Steelworks',[[60,62],[63,65],[69,67],[70]],44,46,9352],
 ['Deep Shaft',[[60,61],[65],[66,68],[71]],31,69,6154],
 ['Abandoned Factory',[[72,78],[76],[82],[74,83]],23,57,7627],
 ['Under Pressure',[[81,78],[75,76],[79],[77]],36,64,8368],
 ['Scrapyard',[[72],[73,75],[79,82],[74,80]],56,39,7724],
 ['Black Acid',[[84,85],[86,88],[87,94],[92]],42,49,1319,130],
 ['Solvent',[[93],[90],[89,94],[91,95]],34,58,3631,130],
 ['Cold Chamber',[[96,98],[99,100],[102,103],[105]],31,62,8476,148],
 ['Alarm Shift',[[97],[101],[102,104],[106,107]],39,43,3171,148],
 ['Scatter',[[108],[112,113],[114,115],[117,118]],39,39,2416,148],
 ['Night Shift',[[109,110],[111],[116],[119]],33,60,5716,148],
 ['Lost Transmission',[[120,121],[123,125],[126,127],[129]],32,48,7291,148],
 ['Last Voice',[[122],[124],[128],[130,131]],29,53,6732,148],
 ['Choir Collapse',[[122],[125],[114],[130]],29,53,4056,155,{'122':'Tunnel bend','114':'Hollow wire','130':'Mental cut'}],
 ['Bird Circuit',[[110],[111,112],[115],[117]],42,38,3420,155,{'112':'Broken relay','115':'Tape dive','117':'Bare steel'}],
 ['Call and Response',[[132],[135,136],[138],[142]],41,38,4794,155,{'132':'Bare steel','142':'Tape dive'}],
 ['Empty Roost',[[134],[137],[140],[141,143]],24,57,3282,155,{'134':'Tunnel bend','140':'Broken relay'}],
 ['Brass Fragments',[[109],[136],[139],[117,142]],31,44,4422,155,{'109':'Backspin','117':'Brass steps','142':'Hollow wire'}],
 ['Valve Room',[[144],[147,148],[152],[154]],33,44,7284,163],
 ['Bent Parade',[[145],[149],[150,151],[153,155]],37,43,3042,163,{'145':'Tunnel bend','151':'Backspin','153':'Bare steel'}],
 ['Glass Stair',[[145],[147,135],[152],[154]],33,40,3159,163,{'145':'Hollow wire','147':'Glass climb','154':'Glass climb'}],
 ['Freight Yard',[[72],[65,75],[69,82],[80]],23,55,3435,163,{'65':'Backspin','69':'Hollow wire','80':'Tape dive'}],
 ['Electric Choir',[[122,146],[148],[150],[154]],36,39,4032,165,{'122':'Arc light','148':'Hollow wire','154':'Backspin'}],
 ['Rubber Language',[[108],[136,137],[139],[141]],45,36,4338,165,{'108':'Rubber jaw','136':'Rubber jaw','141':'Arc light'}],
 ['Slow Signal',[[146],[125],[150],[154]],24,51,3177,150,{'146':'Bare steel','154':'Tape dive'}],
 ['Hanging Glass',[[157],[159,161],[162],[166]],26,39,8976,170],
 ['Cable Tension',[[156,158],[160],[163,164],[165,167]],31,56,3717,170,{'158':'Arc light','163':'Hollow wire','165':'Backspin'}],
 ['Cut Broadcast',[[120],[124,125],[127],[130]],28,43,3741,170,{'124':'Cut speech','127':'Backspin','130':'Cut speech'}],
 ['Fog Warning',[[144],[75],[150,162],[153]],18,59,3126,170,{'144':'Long hull','153':'Long hull','162':'Hollow wire'}],
 ['Signal Rush',[[158],[137],[164],[154]],39,41,3168,170,{'137':'Rubber jaw','164':'Gear shift','154':'Glass climb'}],
 ['Last Resonance',[[157],[147,148],[162],[154]],28,37,4086,170,{'147':'Glass climb','148':'Brass steps','154':'Long hull','157':'Hollow wire'}]
]
function expandedVoice(i){
 const [,l,,,shape,bend]=expansion[i-12]
 if(i>=84)return [50,50,shape,bend,[48,56,71,55][l],47,53,55,[73,62,57,56][l],50,[16,44,37,48][l],[44,54,38,64][l]]
 if(i>=72)return [50,50,shape,bend,[52,57,75,60][l],56,48,53,[73,62,69,54,49,65,75,53,38,72,65,49][i-72],50,[14,35,25,39][l],[43,54,39,60][l]]
 if(i>=60)return [50,50,shape,bend,l===2?81:54,49,49,54,[78,72,72,61,40,62,70,69,69,64,44,68][i-60],50,[12,56,30,42][l],[36,57,44,62][l]]
 return [50,50,shape,bend,58,43,51,54,72,50,[28,48,31,36][l],[67,52,36,43][l]]
}
// Each voice owns its phases, resonators and seeded random stream.
function expandedSound(i,values,seed,sr){
 if(i>=156)return suspendedShot(i,values,seed,sr)
 if(i>=144)return hornShot(i,values,seed,sr)
 if(i>=132)return aviaryShot(i,values,seed,sr)
 if(i>=120)return formantShot(i,values,seed,sr)
 if(i>=84)return undergroundSound(i,values,seed,sr)
 if(i>=72)return industrialSound(i,values,seed,sr)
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
   // The sub voices share a slow beating fundamental, with separate upper textures.
   case 60:{
    const bed=sin(p)+.69*sin(q)+.37*sin(2*p+grain*w)+.24*sin(3*q)
    x=Math.tanh(bed*(.8+grain*1.6)+r(n,f*2,3)*5)*(.78+.18*w);break}
   case 61:{
    const growl=sin(p+(.4+grain*3)*sin(q*2.013)*a)+.6*sin(q)
    x=Math.tanh(growl*1.6+s(saw,f*(2+char*10*u),5)*4)+grain*5*r(n,f*4,2);break}
   case 62:{
    const flutter=.66+.34*sin(t*(7+motion*21)+1.2*w)
    x=(sin(p)+.4*sin(q*1.51)+r(n,f*(1.9+char),7)*12+grain*s(n,7*f,3)*9)*flutter;break}
   case 63:{
    const sweep=2+char*5+4*a+1.6*w
    const rasp=saw+grain*(.37*n+.73*sin(p*2.43))
    x=Math.tanh(5*r(rasp,f*sweep,6)+4*s(rasp,f*(14-7*u),9)+.23*sin(p))*(.6+.4*w)*(1-u)**.56;break}
   case 64:{
    z+=step*f*(.83+.46*a+.035*sin(71*t)*motion+.006*grain*n)
    x=(sin(z+grain*sin(z*2.7))+.58*sin(z*(1.012+.03*char))+.65*r(n,f*2,35))*a**2;break}
   case 65:{
    const friction=(.52+.48*sin(33*t+motion*7*w))**3
    x=(r(n,f*1.4,11)+s(n,f*(3+char*4),30)+h(n,f*(8+2*w),18)+.05*grain*n)*(.26+friction)*a;break}
   case 66:{
    const ring=Math.exp(-u*(4-shape*2))
    x=ring*(sin(p)+.62*sin(p*1.014)+tail*(.84*sin(p*(2.25+char))+.55*sin(p*4.137)+.41*sin(q*6.31)))+grain*n*Math.exp(-t*95);break}
   case 67:case 68:case 69:{
    // Each contact excites a new set of detuned modes. Shorter gaps accelerate the chain.
    if(t>=until){
     age=0;z=0;hold=.58+.42*rand();ratio=1+(rand()-.5)*(i===69?.016:.21)*char
     until=t+dur*(i===67?(t===0?.14+.08*motion:1):i===68?(.04+.14*(1-u))*(.55+rand())/(.6+motion):.09/(.6+motion))
    }
    z+=step*f*ratio
    const decay=Math.exp(-age*(i===67?17:i===68?38:154)/(.6+shape))
    const strike=grain*n*Math.exp(-age*295)*4
    const ring=.38*sin(z)+sin(2.73*z)+.61*sin(z*4.12)+.4*sin(z*5.61)
    x=hold*(strike+decay*ring+grain*3*s(n*decay,f*3,12))*(1-u)**.65
    age+=1/sr;break}
   case 70:
    x=(sin(p)+.62*sin(q)+.44*sin(p*(1.9+char))*tail+.25*sin(p*3.47)*tail)*tail+grain*n*Math.exp(-160*t);break
   case 71:{
    const hiss=Math.max(0,u-.047)*14
    z+=step*f*(.65+2.6*Math.exp(-t*32))
    x=Math.tanh(2*sin(z)+sin(2.61*z)*tail)*Math.exp(-u*12)
      +grain*(n*.32+4*r(n,f*(5+char*17)*(1-.68*u),4))*hiss*Math.exp(1-hiss*.78);break}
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

// Independently damped modes keep ringing between contacts.
function steelModes(sr,hz,character,damping=1){
 const modes=[1,1.43+character*.41,2.73,4.17+character,6.31,9.82].map((ratio,j)=>{
  const w=tau*Math.min(.44,hz*ratio/sr),r=Math.exp(-damping*(2+j*1.9)/sr)
  return {a:0,b:0,c:2*r*Math.cos(w),d:r*r,g:sin(w)/(1+j*.35)}
 })
 return impulse=>{
  let sum=0
  for(const m of modes){
   const y=m.c*m.a-m.d*m.b+impulse*m.g
   m.b=m.a;m.a=y;sum+=y
  }
  return sum
 }
}

// Interpolate the moving delay tap so changes in tension glide smoothly.
function steelFeedback(sr){
 const line=new Float32Array(Math.ceil(sr/20)+2)
 let pos=0,prev=0
 return (drive,hz,amount)=>{
  const tap=pos+line.length-sr/Math.max(20,Math.min(sr*.38,hz))
  const j=Math.floor(tap),part=tap-j
  const y=line[j%line.length]*(1-part)+line[(j+1)%line.length]*part
  line[pos]=Math.tanh(drive+amount*(.8*y+.2*prev))
  prev=y;pos=(pos+1)%line.length
  return y
 }
}
function industrialSound(i,values,seed,sr){
 const [pitch,len,shape,bend,color,grain,motion,char]=values.map(v=>v/100)
 const [,layer,hz,seconds]=expansion[i-12]
 const dur=seconds*2**((len-.5)*3),out=new Float32Array(Math.ceil(sr*dur))
 const root=hz*2**((pitch-.5)*4),step=tau/sr,rand=rng(seed)
 const modes=steelModes(sr,root,char,i===82?12:i===73?4:1),feedback=steelFeedback(sr),r=resonator(sr),s=resonator(sr)
 const cut=1-Math.exp(-step*260*2**(color*5.7)),phase=rand()*tau
 let p=0,q=0,lp=0,peak=.00001,next=0,age=0,span=1,strength=0,ratio=1
 for(let k=0;k<out.length;k++){
  const t=k/sr,u=t/dur,a=sin(Math.PI*u),n=2*rand()-1
  const w=sin(phase+t*(1+motion*6)),f=root*2**((bend-.5)*3*(u-.5)+.013*motion*w)
  p+=step*f;q+=step*f*(1.005+char*.018)
  let x=0
  switch(i){
   case 72:{
    const load=(.5+.5*sin(t*(3+motion*5)+1.4*w))**5
    x=.34*sin(p+.7*w)+load*(.4*sin(q*1.47)+.32*sin(p*2.35))+modes(n*load*grain*.028)
    break}
   case 73:case 79:case 82:{
    // Each contact has its own pitch, amplitude and short grain envelope.
    if(t>=next){
     age=0;span=(.002+rand()*.011)/(1+motion)
     strength=.3+.7*rand();ratio=.65+rand()*(1+char*2)
     next=t+span*(i===73?.55+rand():i===79?.6+rand()**3*16:2+rand()*22*(1-u))/(.55+motion)
    }
    const contact=age<span?sin(Math.PI*age/span)**2*strength:0
    const grit=contact*(grain*n+sin(tau*f*ratio*age))
    if(i===73)x=(grit*1.3+modes(grit*.07)+r(n,f*(2+char*3),9)*4)*a*(.65+.35*w)
    if(i===79){
     const arc=contact*(n+.34*sin(p*2.7))+.04*n
     x=Math.tanh(arc*(1+grain*6)+r(arc,f*(1+char),4)*2)*(.64+.36*w)*(1-u)
    }
    if(i===82){
     const hit=Math.exp(-age*195)*strength
     x=(modes(age===0?strength*.32:0)+hit*(n*(1+grain*3)+sin(tau*f*ratio*age*3.1)))*Math.exp(-u*2.7)
    }
    age+=1/sr;break}
   case 74:{
    const latch=u-.062-.046*motion
    const strike=Math.exp(-t*48)+(latch>=0?.57*Math.exp(-latch*dur*98):0)
    x=modes(strike*n*.28)+grain*n*strike+.85*sin(p+3*sin(p*.51)*strike)*Math.exp(-u*10)
    break}
   case 75:{
    const snap=u-.68
    const excite=snap<0?.035*a:.73*Math.exp(-snap*240)
    x=feedback(n*excite*(.25+grain),f*(snap<0?1+.26*u:.74),.94+.078*char)+excite*n*.27
    break}
   case 76:{
    const pressure=Math.exp(-u*2.5)*(.9+.1*w)
    x=pressure*(r(n,f*(1+2*char),4)*3+s(n,f*4.6,7)*1.3+grain*n*.46)
    break}
   case 77:{
    const crush=u-.72,load=crush<0?u/.72:Math.exp(-crush*14)
    x=Math.tanh((sin(p+.75*sin(q*2.1))+r(n,f*(6+char*5),5)*grain*6)*load*2)
      +modes(crush>=0?n*Math.exp(-crush*68)*.18:0)+.28*w*load*sin(q)
    break}
   case 78:
    x=sin(p)+.36*sin(q)+.23*sin(5*p+char*3*w)+grain*6*r(n,f*3,4)*(.6+.4*w);break
   case 80:case 83:{
    const alarm=i===83
    const pitchHz=f*(alarm?1+.17*sin(t*(3+motion*4)):.94+.19*a+.024*sin(t*47)*motion)
    const drive=alarm?.21*sin(p)*a**3:(.025+grain*.16)*n+.1*sin(p*1.003)
    x=feedback(drive+.014*grain*n,pitchHz,.97+.17*char)*a+(alarm?.22*sin(q)*a**2:.08*grain*n*a)
    break}
   case 81:{
    const pulse=.68+.32*sin(t*(4+motion*13)+.6*w)
    x=pulse*Math.tanh(1.3*sin(p)+.65*sin(q)+grain*sin(p*3+char*4*w)+.12*sin(q*5))
    break}
  }
  lp+=cut*(x-lp)
  const env=layer===0?a**(.44+shape*1.5):Math.min(1,t/(.0006+shape**3*.4),(dur-t)/.034)
  out[k]=lp*env;peak=Math.max(peak,Math.abs(out[k]))
 }
 for(let k=0;k<out.length;k++)out[k]*=.54/peak
 return out
}

// A moving state-variable filter sweeps the harmonics of the bass oscillator.
// The two integrator states persist across retriggers within a shot.
function acidFilter(sr){
 let a=0,b=0
 return (x,hz,res)=>{
  const g=Math.tan(Math.PI*Math.min(.4,hz/sr))
  const band=(a+g*(x-b))/(1+g*(g+res)),low=b+g*band
  a=2*band-a;b=2*low-b
  return low+.33*band
 }
}
function undergroundSound(i,values,seed,sr){
 const [pitch,len,shape,bend,color,grain,motion,char]=values.map(v=>v/100)
 const [,layer,hz,seconds]=expansion[i-12]
 const dur=seconds*2**((len-.5)*3),out=new Float32Array(Math.ceil(sr*dur))
 const root=hz*2**((pitch-.5)*4),step=tau/sr,rand=rng(seed)
 const filter=acidFilter(sr),r=resonator(sr),s=resonator(sr)
 const cut=1-Math.exp(-step*340*2**(color*5.5)),phase=rand()*tau
 let p=0,q=0,lp=0,peak=.00001,z=0
 for(let k=0;k<out.length;k++){
  const t=k/sr,u=t/dur,a=sin(Math.PI*u),n=2*rand()-1
  const w=sin(phase+t*(1+motion*6)),f=root*2**((bend-.5)*3*(u-.5)+.013*motion*w)
  p+=step*f;q+=step*f*(1.006+char*.022)
  let x=0
  if(i<96){
   let sweep=0,gain=1,slide=1
   const pulse=u*(4+Math.round(5*motion)),v=pulse%1
   switch(i){
    case 84:sweep=.18+.13*w+.1*a;break
    case 85:sweep=(1-u)**2*(.64+.23*w);break
    case 86:sweep=Math.exp(-u*(5+motion*9))+.34*a**5;gain=(1-u)**2;break
    case 87:sweep=Math.exp(-u*(6+motion*14));gain=Math.exp(-u*5);break
    case 88:sweep=.65*Math.exp(-v*5);slide=1+.34*sin(Math.floor(pulse)*3.9);gain=(1-u)*(.4+sweep);break
    case 89:sweep=(u*3%1)**(1+motion*4);gain=sin(Math.PI*(u*3%1));break
    case 90:sweep=.14+.74*a**2;slide=1+u*u*(2+3*motion);gain=a;break
    case 91:sweep=(pulse*(1+u)%1)**2;slide=.8+1.6*u;gain=a;break
    case 92:sweep=.8*Math.exp(-u*7);slide=.48+1.5*Math.exp(-u*4);gain=(1-u)**2;break
    case 93:sweep=.3+.45*u+.16*w;break
    case 94:sweep=Math.exp(-v*10);gain=sweep*(.53+.47*sin(Math.floor(pulse)*2.1));break
    case 95:sweep=.18+.65*(1-u*2%1)**3;gain=sin(Math.PI*(u*2%1))**.45;break
   }
   z+=step*f*slide
   const src=2*(z/tau%1)-1+.27*sin(q)+grain*(i===93?n*2:.12*n)
   x=Math.tanh(filter(src,f*(1.5+24*sweep),.56-.5*char)*(.75+grain*2.7))*gain
   if(i===84||i===92)x+=.58*sin(z)*gain
  }
  else switch(i){
   case 108:
    x=(sin(p)+.42*sin(q*2.013)+grain*6*r(n,f*(2+char*3),17))*(.67+.33*w);break
   case 109:
    x=Math.tanh(2*filter(2*(p/tau%1)-1+.45*sin(q*1.49)+grain*n*.65,f*(2.5+char*4+w),.33));break
   case 110:
    x=r(n,f*(2+.24*w),48)+s(n,f*(3+char*.44-.15*w),66)+grain*.025*sin(q*1.5+w);break
   case 111:
    z+=step*f*(.67+.94*a+.064*sin(t*100)*u*motion*3)
    x=sin(z+grain*sin(z*2.2))*a**2*(1-.38*char+.38*char*sin(72*t));break
   case 112:case 114:{
    const count=4+Math.floor(motion*10),v=(count*(.38*u+.62*u*u))%1
    z+=step*f*(i===112?.75+1.6*v*v:1+.93*Math.exp(-v*15))
    x=(sin(z+grain*sin(z*(1.9+char)))+.32*sin(z*2.73))*(i===112?sin(Math.PI*v)**2*a:Math.exp(-v*6)*(1-u));break}
   case 113:{
    const source=2*(p/tau%1)-1+grain*n*.22
    x=Math.tanh(5*r(source,f*(2+6*a),10)+5*s(source,f*(12+char*5*w),8))*(.52+.48*w)*a;break}
   case 115:case 116:{
    const v=(u*(i===115?3:12+Math.floor(motion*13)))%1
    const env=i===115?sin(Math.PI*v)**3:Math.exp(-v*11)*(.55+.45*w)
    x=(grain*n+.5*sin(p+3*sin(q*(1.32+char)))+r(n,3*f,19))*env*(1-u)**.4;break}
   case 117:{
    const v=u*3%1
    x=Math.tanh(3*filter(2*(p/tau%1)-1+.4*sin(q*2)+grain*.12*n,f*(2+7*sin(Math.PI*v)),.46-char*.31))*sin(Math.PI*v)**.58*(1-u);break}
   case 118:
    z+=step*f*(.55+2.6*(1-a)**2+.09*w)
    x=sin(z+grain*3*sin(z*(1.51+char)))*Math.exp(-u*2);break
   case 119:
    x=Math.tanh(2*sin(p+grain*2*sin(q*1.53))+r(n,f*(4+char*4),5)*2)*(.54+.46*sin(u*(16+motion*38)))*(1-u)**1.5;break
   case 96:
    x=(sin(p)+.68*sin(q)+grain*7*r(n,f*2,4))*(.71+.29*sin(t*(7+motion*9)+char*w));break
   case 97:
    x=Math.tanh(2*sin(p+grain*3*sin(q*1.52))+.38*sin(3*q))+.32*s(n,f*(6+char*13*u),10)*6;break
   case 98:
    x=r(n,f*(2+10*(1-u)),4)+s(n,f*(2+char*4),22)*.63+grain*.027*sin(q*2.7);break
   case 99:
    x=Math.tanh(sin(p+3*grain*sin(q*(1.4+char)))*3+grain*n*.33)*sin(tau*u)**2;break
   case 100:
    x=(r(n,f*(1+7*u),5+char*12)+grain*n*.09)*u**3*Math.min(1,(1-u)*30);break
   case 101:
    z+=step*f*(.67+1.6*a**3+.048*sin(t*(28+motion*24)))
    x=(sin(z+grain*.47*sin(z*(2+char)))+.2*r(n,f*2,18))*a*a;break
   case 102:
    z+=step*f*(1+.87*Math.exp(-t*(30+motion*65)))
    x=(sin(z)+.7*sin(z*(1.6+char))+.36*sin(3.77*z)+grain*n*Math.exp(-t*63))*Math.exp(-u*9);break
   case 103:{
    const v=u*3%1
    z+=step*f*[1.8,1.31,1][Math.floor(u*3)]
    x=(sin(z)+.55*sin(z*(2.3+char))+.26*sin(z*4.3)+grain*n*Math.exp(-v*60))*Math.exp(-v*6)*(1-u);break}
   case 104:{
    const v=(u*(4+Math.floor(motion*7)))%1
    x=(sin(p+2*sin(q*(1.4+char)))+grain*n*3)*Math.exp(-v*9)*(1-u)**.44;break}
   case 105:
    z+=step*f*(1+3*Math.exp(-t*47))
    x=sin(z+grain*sin(z*2.03))*Math.exp(-u*12)+r(n,f*(4+char*10*u),3)*6*a**.6;break
   case 106:
    x=Math.tanh(sin(p+grain*4*sin(q*1.5))*2+r(n,f*9,6)*4)*(1-char*.48+char*.48*w)*a;break
   case 107:
    x=(sin(p+sin(q*1.02)*grain*2)+.48*sin(q*(1.26+char)))*a**2*(.68+.32*w);break
  }
  lp+=cut*(x-lp)
  const env=layer===0?a**(.46+shape*1.64):Math.min(1,t/(.0007+shape**3*.38),(dur-t)/.03)
  out[k]=lp*env;peak=Math.max(peak,Math.abs(out[k]))
 }
 for(let k=0;k<out.length;k++)out[k]*=.54/peak
 return out
}

// Three independently moving formants driven by a glottal pulse and breath.
function formantShot(i,values,seed,sr){
 const [pitch,len,shape,bend,color,grain,motion,char]=values.map(v=>v/100)
 const [,layer,hz,seconds]=expansion[i-12]
 const dur=seconds*2**((len-.5)*3),out=new Float32Array(Math.ceil(sr*dur))
 const root=hz*2**((pitch-.5)*4),step=tau/sr,rand=rng(seed)
 const r=resonator(sr),s=resonator(sr),h=resonator(sr),phase=rand()*tau
 const cut=1-Math.exp(-step*280*2**(color*6)),throat=2**((char-.5)*1.6)
 let p=0,q=0,lp=0,peak=.00001
 for(let k=0;k<out.length;k++){
  const t=k/sr,u=t/dur,a=sin(Math.PI*u),n=2*rand()-1
  const w=sin(phase+t*(1+motion*6)),f=root*2**((bend-.5)*3*(u-.5)+.015*motion*w)
  let open=.5+.4*w,env=a,breath=grain*.24,slide=1,extra=0
  switch(i){
   case 120:open=.31+.28*w;slide=1+.016*sin(t*4.5);break
   case 121:env*=.48+.52*sin(t*(11+motion*14))**2;open*=.55;breath+=.25;break
   case 122:breath+=u*2;open=u;break
   case 123:open=(1-u)**2;slide=1+.31*a;break
   case 124:open=u*2%1;env=sin(Math.PI*open)**.65;slide=.8+.42*u;break
   case 125:breath+=1.8*u;extra=.15*sin(p)*a**4;open=a;break
   case 126:breath+=3;env=Math.exp(-u*5);open=.3+u*.48;break
   case 127:open=(u*(3+Math.floor(motion*5)))%1;env=sin(Math.PI*open)**.32*(1-u*.77);break
   case 128:open=u*2%1;env=Math.exp(-open*11)*(1-u);slide=1+2*env;break
   case 129:extra=(.22*sin(p)+.12*sin(2.713*q))*Math.exp(-u*6);env=Math.exp(-u*3);break
   case 130:slide=1+.41*a+.07*sin(49*t)*motion;open=.84-.53*u;break
   case 131:breath+=u*u*1.6;open=1-u;slide=1-u*.41;env*=.7+.3*sin(t*t*4);break
  }
  p+=step*f*slide;q+=step*f*slide*1.014
  const pulse=Math.max(0,sin(p))**4+.72*Math.max(0,sin(q))**3-.34
  const src=pulse+breath*n
  const x=(r(src,(300+540*open)*throat,7)+.77*s(src,(1760-810*open)*throat,10)+.47*h(src,(2500+310*w)*throat,14))*env+extra
  lp+=cut*(x-lp)
  out[k]=lp*Math.min(1,t/(.0007+shape**3*.4),(dur-t)/.03)
  peak=Math.max(peak,Math.abs(out[k]))
 }
 for(let k=0;k<out.length;k++)out[k]*=.54/peak
 return out
}

// Independently phased reeds share a pitch contour and a breath resonator.
function aviaryShot(i,values,seed,sr){
 const [pitch,len,shape,bend,color,grain,motion,char]=values.map(v=>v/100)
 const [,,hz,seconds]=expansion[i-12],dur=seconds*2**((len-.5)*3)
 const out=new Float32Array(Math.ceil(dur*sr)),rand=rng(seed),step=tau/sr
 const root=hz*2**((pitch-.5)*4),air=resonator(sr),phase=rand()*tau
 const cut=1-Math.exp(-step*440*2**(5*color))
 let p=0,q=0,lp=0,peak=.001
 for(let k=0;k<out.length;k++){
  const t=k/sr,u=t/dur,a=sin(Math.PI*u),w=sin(phase+t*(8+motion*28))
  const v=u*(3+Math.floor(motion*9)),trill=sin(Math.PI*(v%1))
  let slide=1,env=a,depth=grain,second=1.006,blend=.26,noise=.14
  switch(i){
   case 132:env*=.66+.34*w;second+=.018*char;depth*=3;break
   case 133:slide=.84+.37*u;second=1.48+.03*w;blend=.7;break
   case 134:slide=1+.8*a;noise=3;second=2.01;break
   case 135:slide=.79+.61*(u*2%1);env=sin(Math.PI*(u*2%1))**2;depth*=.34;break
   case 136:slide=1.66-.94*u;depth*=5;env*=.72+.28*w;break
   case 137:slide=1+.28*sin(v*u*tau);env*=.68+.32*w;break
   case 138:slide=1+2*Math.exp(-42*u);env=Math.exp(-10*u);second=2.76;noise=2;break
   case 139:slide=1.45-.67*u+.2*trill;env=trill**4*(1-u);break
   case 140:noise=12;env=trill**3*(1-u);break
   case 141:slide=1.86-1.42*a;depth*=2;break
   case 142:slide=.99+.82*Math.exp(-u*21);env=Math.exp(-4*u);second=2.02;depth*=4;break
   case 143:slide=1+.21*w;second=1+.6*u;blend=.86;env*=.5+.5*trill;break
  }
  const f=root*slide*2**((bend-.5)*3*(u-.5)+motion*.031*w)
  p+=step*f;q+=step*f*second
  const reed=sin(p+depth*sin(q*(1+char*2)))+blend*sin(q)
  const breath=air(rand()*2-1,f*(2+4*char),6)
  const rough=i===136||i===142?1:.24
  const x=Math.tanh((reed+noise*grain*breath*3+rough*grain*sin(.52*p+3*w))*(1+rough*grain*4))
  lp+=cut*(x-lp)
  out[k]=lp*env*Math.min(1,t/(.0006+.46*shape**3),(dur-t)/.018)
  peak=Math.max(peak,Math.abs(out[k]))
 }
 for(let k=0;k<out.length;k++)out[k]*=.54/peak
 return out
}

// A nonlinear lip oscillator feeds a pair of resonant bore modes.
function hornShot(i,values,seed,sr){
 const [pitch,len,shape,bend,color,grain,motion,char]=values.map(v=>v/100)
 const [,,hz,seconds]=expansion[i-12],dur=seconds*2**((len-.5)*3)
 const out=new Float32Array(Math.ceil(dur*sr)),rand=rng(seed),step=tau/sr
 const root=hz*2**((pitch-.5)*4),bell=resonator(sr),tube=resonator(sr),phase=rand()*tau
 let p=0,q=0,peak=.001,lp=0
 for(let k=0;k<out.length;k++){
  const t=k/sr,u=t/dur,a=sin(Math.PI*u),w=sin(phase+t*(9+motion*33))
  const n=rand()*2-1,hit=Math.exp(-22*u)
  let env=a**.65,ratio=1.008,slide=1,open=a,air=.12
  switch(i){
   case 144:ratio=1+.016*char;open=.2;break
   case 145:ratio=1.498;open=u;break
   case 146:slide=1-.29*a;air=.55;open=.4+.2*w;break
   case 147:env=Math.exp(-u*4);open=hit;air+=u*2;break
   case 148:slide=1+.49*a*a+.033*w;break
   case 149:slide=.75+1.23*a+.13*w*u;env*=.81+.19*w;break
   case 150:env=Math.exp(-14*u);air=4;ratio=2.57;break
   case 151:env*=Math.max(0,w);air=2.2;break
   case 152:env=Math.exp(-5*(u*3%1));open=env;break
   case 153:slide=1.42-.61*u;open=1-u;ratio=1.51;break
   case 154:env=sin(Math.PI*(u*2%1))**.45;slide=u<.5?1:1.26;break
   case 155:ratio=2.01;open=u;slide=1+.03*w;break
  }
  const f=root*slide*2**((bend-.5)*2*(u-.5)+.013*w*motion-.12*hit)
  p+=step*f;q+=step*f*ratio
  const lip=Math.tanh((sin(p+.42*grain*sin(2*q))+.46*sin(q)+air*grain*n)*(1+grain*6))
  const buzz=lip+.56*grain*Math.tanh(5*sin(3*p+sin(q)))
  const x=buzz*.52+bell(buzz,f*(2+open*4+char),4)+tube(lip,f*2,7)*.43
  lp+=(1-Math.exp(-step*(260+color*3700+open*1800)))*(x-lp)
  out[k]=lp*env*Math.min(1,t/(.001+shape**3*.44),(dur-t)/.021)
  peak=Math.max(peak,Math.abs(out[k]))
 }
 for(let k=0;k<out.length;k++)out[k]*=.54/peak
 return out
}

// Four inharmonic modes with separate decay times, excited by a bow or short impacts.
function suspendedShot(i,values,seed,sr){
 const [pitch,len,shape,bend,color,grain,motion,char]=values.map(v=>v/100)
 const [,,hz,seconds]=expansion[i-12],dur=seconds*2**((len-.5)*3)
 const out=new Float32Array(Math.ceil(dur*sr)),rand=rng(seed),step=tau/sr
 const root=hz*2**((pitch-.5)*4),air=resonator(sr),phase=rand()*tau
 const modes=[1,1.005+char*.022,1.45+char*.78,2.52+color*2.35]
 const levels=[1,.52,.7*color,.49*color],phases=[0,phase,0,0]
 let peak=.001
 for(let k=0;k<out.length;k++){
  const t=k/sr,u=t/dur,a=sin(Math.PI*u),w=sin(phase+t*(4+motion*13))
  let slide=1,env=a,age=0,split=.005,bow=.33
  switch(i){
   case 156:env*=.75+.25*w;break
   case 157:split=.026*a;bow=.12;break
   case 158:split=.13*u;break
   case 159:slide=.84+.4*u;bow=1.5;break
   case 160:slide=1.5-.79*u;bow=3;env*=1-u;break
   case 161:env*=.16+.84*w*w;break
   case 162:age=u;env=Math.exp(-6*u);break
   case 163:age=u<.37?u:u-.37;env=Math.exp(-10*age)*(1-u);break
   case 164:age=(u+u*u)*(2+Math.floor(motion*4))%1;env=Math.exp(-6*age)*(1-u);break
   case 165:slide=.83+.74*u*u;bow=2*(1-u);split=.2*u;break
   case 166:age=u;env=Math.exp(-3*u);split=.19*u;bow=2;break
   case 167:age=u;env=Math.exp(-2*u);slide=1.26-.57*u;break
  }
  if(i===163||i===164)env*=Math.min(1,age*240)
  const f=root*slide*2**((bend-.5)*2*(u-.5)+.013*motion*w)
  let x=0
  for(let m=0;m<4;m++){
   phases[m]+=step*f*modes[m]*(1+split*m*.33)
   x+=levels[m]*sin(phases[m]+grain*.33*sin(phases[0]*2))*Math.exp(-age*m*1.7)
  }
  x+=bow*grain*air(rand()*2-1,f*3,11)*6
  out[k]=x*env*Math.min(1,t/(.0005+shape**3*.44),(dur-t)/.032)
  peak=Math.max(peak,Math.abs(out[k]))
 }
 for(let k=0;k<out.length;k++)out[k]*=.54/peak
 return out
}
