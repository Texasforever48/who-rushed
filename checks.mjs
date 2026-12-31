import assert from 'node:assert/strict'
import {Groove} from './rhythm.mjs'
const build=(gaps)=>{let g=new Groove(),now=0;g.hit(0);for(let d of gaps){now+=d;g.hit(now)}return g}
let ok=2/3,run=(n,d=ok)=>Array(n).fill(d)
let normal=build(run(12));assert.equal(normal.kind,'');assert.equal(normal.faults,0);assert.ok(normal.who>=0)
let miss=build([ok,2*ok]);assert.equal(miss.faults,1);assert.equal(miss.bp,90);assert.equal(miss.kind,'')
let paused=build([ok]);paused.poll(2);paused.poll(4);assert.equal(paused.faults,1)
let clean=build([ok,ok*2,...run(4)]);assert.equal(clean.faults,0)
for(let [kind,gaps] of [['slow',run(4,1)],['fast',run(4,1/3)],['loose',[.18,.9,.16,.42,.27]]]){
 let g=build(gaps);assert.equal(g.kind,kind);assert.ok(Number.isFinite(g.trigger))
 let reset=build([...gaps,...run(4)]);assert.equal(reset.kind,'');assert.equal(reset.faults,0)
}
let one=build([.12,ok,ok,.18,ok,ok]);assert.equal(one.kind,'')
console.log('steady, missed, idle, three escalation paths, four-beat clear and occasional early notes passed')


import {beatTime,beatPosition,switchBeat,clickHz} from './meter.mjs'
for(let bpm of [45,60,90,120,180,195]){
 const at=switchBeat(12.07)
 for(let n=0;n<128;n++){
  let t=beatTime(n,at,bpm)
  assert.equal(Math.floor(beatPosition(t+.000001,at,bpm)),n)
  assert.equal(Math.floor(beatPosition(t-.000001,at,bpm)),n-1)
  assert.equal(clickHz(n),n%4?985:1480)
  assert.ok(Math.abs((beatTime(n+1,at,bpm)-t)-60/(n>=at?bpm:90))<1e-8)
 }
}
assert.equal(beatTime(3),2);assert.equal(beatPosition(0),0)
console.log('768 synchronized beat boundaries and accents passed')

import {settle,returnBeat,canFinish,demoDone,timer} from './session.mjs'
for(const t of [0,11.999,12,15.65,21,59.999,60,61,120,3600]){
 assert.equal(demoDone('play',t),false)
 assert.equal(demoDone('demo',t),t>=12)
 assert.equal(canFinish('play',t,0),t>=60)
 assert.equal(canFinish('play',t,Infinity),false)
 assert.equal(canFinish('pause',t,0),false)
}
assert.equal(canFinish('play',70,11),false);assert.equal(canFinish('play',71,11),true)
assert.equal(timer(-Infinity),'00:00');assert.equal(timer(60),'01:00')
let offset=0
for(const bpm of [180,60,90,45,195,112]){
 const change=switchBeat(15.1+offset), index=returnBeat(change,bpm),time=beatTime(index,change,bpm)
 assert.equal(index%4,0)
 assert.equal(settle(time-.001,change,bpm).due,false)
 const round=settle(time,change,bpm);assert.ok(round.due)
 assert.ok(Math.abs(beatPosition(time-round.offset)-index)<1e-6)
 offset+=round.offset
}
console.log('No manual timeout, opt-in finish, first-hit timer, demo, repeated downbeat recovery passed')
