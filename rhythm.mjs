const beat=60/90
const mid=a=>a.slice().sort((x,y)=>x-y)[a.length>>1]
export class Groove{
 constructor(){
  this.prev=null;this.bp=90;this.clean=0;this.faults=0;this.gaps=[];this.kind='';this.trigger=Infinity
  this.glance=-10;this.who=-1;this.missed=false;this.restored=-10;this.reply=[]
 }
 glanceAt(now){
  if(now-this.glance<2.05||this.kind)return
  let choices=[0,1,2,3].filter(i=>i!==this.who)
  this.who=choices[Math.floor(Math.random()*choices.length)]
  this.glance=now
 }
 poll(now){
  // Count an absence only once until the drummer returns.
  if(this.prev!==null&&!this.missed&&now-this.prev>beat+.158){
   this.missed=true;this.clean=0;this.faults++;this.glanceAt(now)
  }
 }
 hit(now){
  if(this.prev===null){this.prev=now;return}
  const gap=now-this.prev
  if(gap<.062)return
  this.poll(now);this.prev=now
  const late=this.missed;this.missed=false
  this.gaps.push(gap);this.gaps=this.gaps.slice(-5)
  const last=this.gaps.slice(-4),m=mid(last)
  const regular=last.length===4&&last.every(g=>Math.abs(g-m)<Math.min(.137,m*.25))
  const skipped=gap>1.55*beat&&Math.abs(gap/beat-Math.round(gap/beat))<.23
  this.bp=Math.round(Math.max(36,Math.min(300,60/(skipped&&!regular?beat:m))))
  if(Math.abs(gap-beat)<.106){
   this.clean++
   if(this.clean>=4){
    this.faults=0;this.bp=90
    if(this.kind){this.restored=now;this.oldStart=this.trigger;this.kind='';this.trigger=Infinity;this.reply=[]}
   }
   if(this.clean%16===12)this.glanceAt(now)
  }else{
   this.clean=0
   if(!late)this.faults++
   if(this.faults===1||skipped)this.glanceAt(now)
  }
  if(!this.kind&&this.faults>=4&&this.clean===0){
   if(regular&&m<beat-.104)this.kind='fast'
   else if(regular&&m>beat+.104&&m<1.55)this.kind='slow'
   else if(this.faults>=5&&last.filter(g=>Math.abs(g-beat)>.106).length>=3&&!skipped)this.kind='loose'
   if(this.kind){this.trigger=now-3.25;this.glance=-10;this.restored=-10;this.reply=[]}
  }
  if(now-this.trigger>=12)this.reply.push(now)
 }
}
