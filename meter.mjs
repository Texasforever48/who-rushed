// All cue times in seconds on the same AudioContext timeline.
export const baseBpm=90
export const switchBeat=time=>Math.ceil((time+.2)*baseBpm/60)
export function beatTime(index,change=Infinity,bpm=baseBpm){
 return index<change?index*60/baseBpm:change*60/baseBpm+(index-change)*60/bpm
}
export function beatPosition(seconds,change=Infinity,bpm=baseBpm){
 const start=change*60/baseBpm
 return seconds<start?seconds*baseBpm/60:change+(seconds-start)*bpm/60
}
export const clickHz=i=>i%4===0?1480:985
