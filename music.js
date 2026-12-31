import {returnBeat} from './session.mjs'
// Interactive instrumental sketch, scheduled from the same clock as drum input.
import {beatTime,clickHz} from './meter.mjs'
let ac,master,bus,noise,step=0,quiet=false,analyser,clickBus,clickOn=true
export function metronome(on){
 clickOn=on
 if(clickBus)clickBus.gain.setTargetAtTime(on?1:0,clock(),.004)
}
export function ready(){return ac?.state==='running'}
export function level(){if(!analyser)return 0;let a=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(a);return Math.sqrt(a.reduce((n,x)=>n+x*x,0)/a.length)}
export const clock=()=>ac?.currentTime||0
export function openAudio(){
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 if(!ac){
 const Ctx=window.AudioContext||window.webkitAudioContext
 ac=new Ctx({latencyHint:'interactive'});master=ac.createGain()
 const comp=ac.createDynamicsCompressor()
 comp.threshold.value=-15;comp.knee.value=10;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.16
 analyser=ac.createAnalyser();analyser.fftSize=1024
 master.connect(comp);comp.connect(analyser);analyser.connect(ac.destination)
 noise=ac.createBuffer(1,ac.sampleRate*.35|0,ac.sampleRate)
 let data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 setMuted(quiet)}
 if(ac.state!=='running')ac.resume().catch(()=>{})
 const primer=ac.createBufferSource();primer.buffer=ac.createBuffer(1,1,ac.sampleRate);primer.connect(master);primer.start()
}
export function hold(b){if(ac)b?ac.suspend():ac.resume()}
export function resetAudio(){
 step=0;if(!ac)return
 if(bus){let old=bus;old.gain.setTargetAtTime(.0001,clock(),.013);setTimeout(()=>old.disconnect(),140)}
 bus=ac.createGain();bus.connect(master);clickBus=ac.createGain();clickBus.gain.value=clickOn?1:0;clickBus.connect(bus)
}
export function setMuted(v){quiet=v;if(master)master.gain.setTargetAtTime(v?0:1.18,clock(),.011)}
function tone(at,hz,dur,amp,wave='triangle',slide=0,dest=bus){
 let osc=ac.createOscillator(),gain=ac.createGain();osc.type=wave;osc.frequency.setValueAtTime(hz,at)
 if(slide)osc.frequency.exponentialRampToValueAtTime(slide,at+.075)
 gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(amp,at+.004);gain.gain.exponentialRampToValueAtTime(.0001,at+dur)
 osc.connect(gain);gain.connect(dest);osc.start(at);osc.stop(at+dur+.015)
}
function hiss(at,hz,dur,vol){
 let src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
 filter.type='highpass';filter.frequency.value=hz;src.buffer=noise;gain.gain.setValueAtTime(vol,at);gain.gain.exponentialRampToValueAtTime(.0001,at+dur)
 src.connect(filter);filter.connect(gain);gain.connect(bus);src.start(at);src.stop(at+dur)
}
export function playHit(idx,count){
 let t=clock()
 if(!idx){tone(t,163,.35,.83,'sine',53);hiss(t,3200,.044,.23)}
 else{tone(t,240,.16,.32,'triangle',166);hiss(t,1100,.24,.56)}
 hiss(t,7200,count%4===0?.29:.095,.26)
}
// One pulse per quarter. The accompaniment leaves beats two and four for the backbeat.
const harmony=[
 [110,261.626,329.628,440],
 [87.307,261.626,349.228,440],
 [130.813,261.626,329.628,392],
 [97.999,246.942,293.665,392]
]
export function tick(elapsed,start,trig,change=Infinity,bpm=90){
 if(!ready())return
 while(true){
  const end=returnBeat(change,bpm)
  const next=step<end?beatTime(step,change,bpm):beatTime(end,change,bpm)+(step-end)*60/90
  if(next>elapsed+.16)break
  const n=step++,i=n%4
  if(next<elapsed-.11)continue
  const at=Math.max(start+next,clock()),t=next-trig,joined=n>=change
  const [bass,...chord]=harmony[Math.floor(n/4)%4]
  const length=60/(joined&&n<end?bpm:90)
  const hz=clickHz(n)
  tone(at,hz,.083,i===0?.265:.176,'sine',0,clickBus)
  tone(at,hz*1.51,.042,.055,'sine',0,clickBus)
  if(t<8.7||joined){
   const f=i===2?bass*1.498:bass
   tone(at,f,length*.94,i%2?.135:.213)
   tone(at,f*.5,length*.96,.146,'sine')
   tone(at,f*2,length*.54,.068,'sine')
  }
  if((t<9.25||joined)&&i%2){
   chord.forEach((f,j)=>tone(at+j*.006,f,.32*length,.065,'triangle'))
   hiss(at,3800,.065,.056)
  }
  if((t<11.35||joined)&&!(i%2)){
   chord.forEach((f,j)=>tone(at+j*.004,f,1.92*length,.085,'sine'))
  }
  if((t<11.78||joined)&&i===0)tone(at,chord[2],1.12*length,.055,'triangle')
 }
}
