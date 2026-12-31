import {beatTime} from './meter.mjs'
export const minimum=60
export const demoDone=(mode,elapsed)=>mode==='demo'&&elapsed>=12
export const canFinish=(mode,elapsed,first)=>mode==='play'&&elapsed-first>=minimum
export function timer(seconds){
 const n=Math.max(0,Math.floor(seconds)),fmt=n=>String(n).padStart(2,'0')
 return fmt(Math.floor(n/60))+':'+fmt(n%60)
}
// Let the altered groove run through a phrase, then return on the downbeat.
export function returnBeat(change,bpm){
 const bars=Math.ceil((change+5*bpm/60)/4)
 return bars*4
}
export function settle(elapsed,change,bpm){
 const index=returnBeat(change,bpm)
 return {index,due:elapsed>=beatTime(index,change,bpm),offset:beatTime(index,change,bpm)-index*60/90}
}
