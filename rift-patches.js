// Matrix depths use octaves, dB or percentage points in the destination's units.
export const routes=[
 ['freq1','F1 Cutoff',5,'oct','lfo1','hitOne'],
 ['res1','F1 Res',100,'%'],['shape1','F1 Shape',200,'%'],['notch1','F1 Notch',100,'%'],
 ['freq2','F2 Cutoff',5,'oct','lfo2','hitTwo'],
 ['res2','F2 Res',100,'%'],['shape2','F2 Shape',200,'%'],['notch2','F2 Notch',100,'%'],
 ['drive','Drive',44,'dB'],['feedback','Feedback',100,'%'],['amplifier','Amplifier',100,'%']
].map(([key,title,limit,unit,a='a_'+key,b='b_'+key])=>({key,title,limit,unit,a,b}))
export const clockDefaults={bpm:168,division:0,hitDivision:0}
const depths=Object.fromEntries(routes.flatMap(({a,b})=>[[a,0],[b,0]]))
export const inputLfo={hitPhase:0,hitAbs:0,hitOn:0,hitLoop:0,hitWave:0,hitRate:4,hitThreshold:-30,hitGap:90,hitOne:2,hitTwo:-1}
export const generator={pitch:164,timbre:43,density:4,tail:55}
export const base={
 ...generator,
 ...depths,...clockDefaults,...inputLfo,
 lfoPhase:0,lfoAbs:0,amplifier:100,mode:1,drive:6,noise:42,feedback:44,clock:2,hold:0,fm:0,am:0,
 freq1:180,res1:78,shape1:-80,notch1:0,lfo1:1,env1:2,
 freq2:620,res2:76,shape2:-24,notch2:0,lfo2:-.5,env2:0,
 rate:1,wave:0,series:56,balance:66,link:0,sync:0,
 attack:3,decay:65,sustain:45,release:160,repeat:2,sense:56,
 width:28,rise:2,fall:190,gate:70,dry:0,send:100,returnLevel:100,level:-12
}
export const patches={
 'Siren':{freq1:220,res1:94,noise:20,feedback:49,rate:1.75,lfo1:2,lfo2:1,env1:.5,repeat:0,gate:0,link:2,shape2:-65,res2:93},
 'Dry ice':{mode:0,noise:84,clock:1,drive:14,freq1:760,shape1:37,res1:83,freq2:3240,shape2:44,res2:56,lfo1:1.5,lfo2:-1.6,rate:.21,env1:0,repeat:0,gate:0},
 'Sputter':{hold:61,freq1:74,freq2:127,noise:71,drive:17,feedback:78,clock:0,rate:9,wave:2,repeat:6,env1:1.5,env2:-1.1,fm:1.2,gate:95,fall:31,shape2:-90},
 'Relay':{mode:3,freq1:2200,link:3,res1:96,res2:99,drive:4,series:0,feedback:46,shape2:0,lfo1:0,lfo2:0,env1:0,rate:25,width:12,sync:1,rise:11,fall:4,gate:100},
 'Tectonic':{freq1:48,res1:91,shape1:-95,freq2:85,res2:88,shape2:-78,rate:.13,repeat:0,gate:0,env1:0,drive:14,noise:70,feedback:61,clock:3,fm:.6},
 'Piston':{mode:2,feedback:57,drive:13,series:31,shape2:-55,freq1:93,freq2:59,res1:90,res2:94,lfo1:0,lfo2:0,env1:3.5,env2:3.2,gate:100,attack:1,release:19,repeat:2.8,fall:55},
 'Rust rain':{mode:0,rate:12,wave:2,sync:1,shape1:7,shape2:17,clock:3,noise:77,drive:14,res1:95,res2:95,freq1:500,freq2:1460,lfo1:2.4,lfo2:-2,env2:-1,gate:100,fall:14,am:29},
 'Shortwave':{mode:1,rate:4.7,wave:2,noise:22,feedback:73,drive:9,link:4,freq1:1530,res1:95,res2:92,shape1:6,shape2:-31,env1:0,lfo1:1.4,lfo2:0,repeat:0,gate:0,fm:.28,am:34},
 'Black arc':{mode:3,hold:38,rate:.32,drive:14,feedback:93,freq1:93,freq2:152,res1:98,res2:89,shape1:-66,shape2:21,notch2:25,series:85,env2:2,env1:-1,repeat:.73,fm:2.5,am:62,gate:45,fall:370},
 'Shards':{mode:0,rate:8,wave:2,repeat:1.2,noise:90,clock:1,drive:18,shape1:9,shape2:12,freq1:340,freq2:520,res1:96,res2:89,env1:4,env2:3,lfo1:1,attack:15,release:87,gate:100,fall:130,fm:1.3},
 'Ricochet':{mode:2,feedback:45,series:0,drive:16,res2:99,shape2:0,balance:92,freq2:202,env2:4.7,env1:-1,attack:1,release:46,gate:100,fall:78,repeat:3.2,rate:2.5,lfo2:1.9,wave:2},
 'Impact':{mode:1,drive:19,feedback:32,noise:91,repeat:0,gate:100,fall:89,attack:1,release:34,rise:1,env1:5,env2:4,lfo1:0,lfo2:0,freq1:57,freq2:84,shape2:-91,clock:3}
}
