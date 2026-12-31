import {demoDone,canFinish,timer,settle} from './session.mjs'
let first=Infinity,offset=0,ending='',rounds=0
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {openAudio,playHit,tick,clock,resetAudio,setMuted,hold,ready,metronome} from './music.js';
import {Groove} from './rhythm.mjs';
import {beatPosition,switchBeat} from './meter.mjs'
const $=s=>document.getElementById(s),pi=Math.PI, tau=pi*2,{sin,cos,abs,min,max}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x)),V=(...a)=>new T.Vector3(...a)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.025,60);
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});
renderer.outputColorSpace=T.SRGBColorSpace;scene.background=new T.Color(0x25131e);scene.fog=new T.FogExp2(0x26141d,.062)
function add(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
function G(p,x,y,z){return add(p,new T.Group(),x,y,z)}
const materials=new Map(),geoms=new Map()
function mat(c){if(c.isMaterial)return c;if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.83}));return materials.get(c)}
function shape(p,g,c,x,y,z,w=1,h=1,d=1){let m=add(p,new T.Mesh(g,mat(c)),x,y,z);m.scale.set(w,h,d);return m}
function geo(k,fn){if(!geoms.has(k))geoms.set(k,fn());return geoms.get(k)}
function box(p,c,x,y,z,w,h,d){return shape(p,geo('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,d)}
function ball(p,c,x,y,z,w,h=w,d=w,n=12){return shape(p,geo('o'+n,()=>new T.SphereGeometry(1,n,n<=8?5:9)),c,x,y,z,w,h,d)}
function cyl(p,c,x,y,z,r,h,b=r,n=24){let k=b/r;return shape(p,geo('c'+k+'-'+n,()=>new T.CylinderGeometry(1,k,1,n)),c,x,y,z,r,h,r)}
function ring(p,c,x,y,z,r,t){let a=shape(p,geo('r'+r+','+t,()=>new T.TorusGeometry(r,t,6,40)),c,x,y,z);a.rotation.x=pi/2;return a}
const Y=V(0,1,0)
function span(m,a,b){let v=b.clone().sub(a);m.position.copy(a).lerp(b,.5);m.scale.y=v.length();m.quaternion.setFromUnitVectors(Y,v.normalize());return m}
function bar(p,c,a,b,r,s=r){return span(cyl(p,c,0,0,0,s,1,r,10),V(...a),V(...b))}
function bake(p){let parts=new Map();p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert()
 p.traverse(m=>{if(!m.isMesh)return;let a=parts.get(m.material)||[];a.push(m.geometry.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)));parts.set(m.material,a)})
 p.clear();for(let [c,gs] of parts)shape(p,mergeGeometries(gs),c,0,0,0)}
const ink=0x231a20,black=0x161419,cream=0xffedcf,steel=new T.MeshStandardMaterial({color:0x9d9593,metalness:.46,roughness:.31}),brass=new T.MeshStandardMaterial({color:0xe4a755,metalness:.52,roughness:.43}),lamp=new T.MeshBasicMaterial({color:0xffe3a2}),mahog=0x73342a
scene.add(new T.HemisphereLight(0xffece2,0xbe8d7a,1.15))
let key=add(scene,new T.DirectionalLight(0xffe0bc,2.05),-3,6,4)
add(scene,new T.DirectionalLight(0xffbc89,1.65),3,4,-5)
let seed=469;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const room=G(scene)
for(let j=0;j<31;j++){box(room,[0x855039,0x925c42,0x92593d,0x885139][j%4],0,-.045,1-j*.21,14,.08,.208)}
box(room,0x561e22,0,.001,-.48,3.15,.014,1.78)
for(let i of [-1,1]){
 for(let j=0;j<12;j++)cyl(room,j%2?0x5b1020:0x831829,i*(4.5+.17*j),4.6,-4.4+.19*j,.25,9.4,.28,12)
 for(let j=0;j<16;j++){
  let x=i*(3.55+j*.114)
  cyl(room,j%2?0x65122a:0x781329,x,4.6,-5.21+.04*cos(j*2),.125,9.3,.154,14)
 }
 for(let j=0;j<2;j++)cyl(room,brass,i*(3.43+.05*j),4.6,-5.12,.026,9.3)
}
// A single draped valance closes the proscenium, with nested scallops and piping.
function drape(layer){
 const width=11.6, nx=192,ny=14
 const g=new T.PlaneGeometry(width,1,nx,ny),p=g.attributes.position
 function hem(u){
  let x=(u-.5)*width,fold=sin(38*pi*u),arc=sin(pi*(u*3%1))
  return [x,4.41-.73*arc-.54*layer+.042*fold,-4.88+.195*layer+.138*arc+.041*fold]
 }
 for(let i=0;i<=nx;i++){
  const [x,y,z]=hem(i/nx)
  for(let j=0;j<=ny;j++){let v=j/ny;p.setXYZ(j*(nx+1)+i,x,y+(9.5-y)*(1-v),z+.12*sin(5*v*pi)*v)}
 }
 g.computeVertexNormals();shape(scene,g,layer?0x92162e:0x5d0b20,0,0,0)
 const line=new T.CatmullRomCurve3(Array.from({length:nx+1},(_,i)=>V(...hem(i/nx))))
 shape(scene,new T.TubeGeometry(line,nx,.023,6,false),brass,0,0,.012)
}
drape(0);drape(1)
box(room,0x391e25,0,2.8,-15,35,10,.5)
for(let k=0;k<8;k++){
 let z=-5.9-k*.88,y=-.62+k*.275
 box(room,0x361922,0,y-.14,z,26,.27,.9)
 for(let j=-13;j<14;j++){
 if(j===-5||j===5)continue
 let x=j*.68+.23*(k%2),h=rand()*.09
 box(room,0x691f2c,x,y+.45,z-.16,.61,.88,.13)
 if(rand()<.09)continue
 ball(room,[0x191820,0x392632,0x423533][j*j%3],x,y+.57,z,.222,.31,.13,8)
 ball(room,[0x906050,0x795145,0xb88972][(j+14+k)%3],x,y+.935+h,z,.121,.158,.12,8)
 ball(room,ink,x,y+1.02+h,z-.02,.14,.105,.142,8)
 }}
for(let i=0;i<2;i++){let y=2.88+i*2
 box(room,0x521420,0,y,-10,33,.96,.42)
 for(let d of [-.44,-.33,.44])box(room,brass,0,y+d,-9.76,33,.042,.06)
 for(let j=-22;j<=22;j++){let x=j*.72
 box(room,mahog,x,y,-9.76,.048,.73,.04)
 ball(room,lamp,x,y-.23,-9.70,.041,.041,.041,6)
 if(j%3===0){bar(room,brass,[x,y+.45,-9.75],[x,y+1,-9.75],.028);ball(room,lamp,x,y+1,-9.75,.055)}}
 box(room,brass,0,y+.86,-9.75,33,.027,.03)
}
for(let i=-4;i<=4;i++){let fixture=G(room,i*.86,.095,-4.77);box(fixture,black,0,0,0,.28,.19,.2);ball(fixture,lamp,0,.04,.095,.075,.072,.03)}
function monitor(x,z){let p=G(room,x,.16,z);p.rotation.y=-x*.2;box(p,black,0,0,0,.65,.32,.4);box(p,0x393135,0,0,.202,.6,.25,.01);for(let j=0;j<7;j++)box(p,black,0,-.09+j*.03,.21,.6,.009,.01)}
monitor(-1.77,-4.2);monitor(1.75,-4.2)
bake(room)
function shadow(x,z,r,d){let foot=G(scene);for(let i=0;i<3;i++)ball(foot,new T.MeshBasicMaterial({color:0x240e13,transparent:true,opacity:.17,depthWrite:false}),x,.013,z,r*(1-i*.16),.004,d*(1-i*.2));return foot}

const skins=[0xe5aa83,0xd09a72,0xdf9c75,0xf4b387],coats=[0xf2ece2,0x676035,0xaaa8aa,0xff7214]
function person(id,x,z,size){
 const guitar=id<2,b=id===1,v=id===2,k=id===3,c=coats[id],skin=skins[id],hair=b?0x231b1b:0x19151b,p=G(scene,x,.016,z),body=G(p,0,.91,0),torso=G(body),head=G(body,0,.748,0),face=G(head),eyes=[],arms=[]
 p.scale.setScalar(size);let foot=shadow(0,0,.43,.25)
 const pants=[0xe2dbd0,0x2c2930,0x534e51,ink][id]
 for(let a of [-1,1]){
 let u=a*(b?.117:.097)
 bar(p,v?skin:pants,[u*1.46,.08,a*.065],[u,.92,0],v?.057:.072,b?.117:.098)
 ball(p,id===0?cream:ink,u*1.46,.06,a*.065+.045,.087,.068,.168)
 }
 if(v)cyl(p,pants,0,.705,0,.174,.58,.222)
 cyl(torso,c,0,.26,0,b?.234:.197,k?.74:.608,b?.247:.214,14).scale.z*=.64
 ball(torso,c,0,.525,0,b?.272:.232,.1,.144)
 cyl(torso,skin,0,.635,0,.077,.21)
 if(!b&&!k)box(torso,v?pants:0x869ead,0,.277,.127,.156,.529,.014)
 if(b||k){for(let i=0;i<5;i++)ball(torso,0x372527,0,.49-i*.107,.158,.011)}
 if(guitar){
 let strap=box(torso,0x30242a,0,.244,-.153,.067,.77,.017);strap.rotation.z=-.55
 box(torso,0x30242a,-.17,.579,0,.059,.025,.25)
 box(torso,brass,-.074,.116,-.162,.076,.055,.015).rotation.z=-.55
 const inst=G(torso,.11,.04,.257);inst.rotation.z=-.26
 let wood=b?0xc47a2e:0x9b2330
 ball(inst,wood,.075,0,0,.205,.189,.05)
 ball(inst,wood,-.114,.028,0,.16,.148,.05)
 ball(inst,cream,-.052,.012,.043,.148,.111,.014)
 const length=b?.95:.78
 box(inst,0x4c2d22,-length/2-.065,0,0,length,.073,.051)
 box(inst,0xd4a164,-length-.095,0,0,.212,.088,.055)
 for(let i=0;i<4;i++){let tx=-length-.025-i*.046;bar(inst,steel,[tx,.04,0],[tx,.073,0],.008);ball(inst,steel,tx,.076,0,.017)}
 for(let i=0;i<14;i++)box(inst,steel,-.235-i*.042,0,.027,.003,.074,.003)
 for(let i=0;i<(b?4:6);i++)box(inst,steel,-length*.48,.024-i*(b?.016:.01),.058,length+.20,.003,.003)
 box(inst,ink,.109,0,.053,.046,.095,.014)
 }
 if(v){bar(torso,ink,[.25,.565,.36],[.042,.663,.193],.022);ball(torso,steel,.042,.663,.193,.039)}
 for(let a of [-1,1]){
 let sleeve=cyl(body,c,0,0,0,.064,1,b?.096:.081,12),lower=cyl(body,b?skin:c,0,0,0,.044,1,.063,12),hand=ball(body,skin,0,0,0,.051,.05,.065)
 ball(torso,c,a*(b?.22:.184),.501,0,b?.099:.085)
 arms.push({a,sleeve,lower,hand})}
 // A compact jaw and flat cheeks leave the pupils visible in profile.
 const skull=new T.SphereGeometry(1,28,22),verts=skull.attributes.position
 for(let i=0;i<verts.count;i++){
  const y=verts.getY(i),jaw=clamp(-y*1.5)
  verts.setXYZ(i,verts.getX(i)*.151*(1-jaw*(b?.06:.125)),y*.193+.009,verts.getZ(i)*.153+jaw*.022)
 }
 skull.computeVertexNormals();shape(face,skull,skin,0,0,0)
 for(let a of [-1,1]){
 ball(face,skin,.145*a,-.014,.005,.027,.045,.028)
 let socket=G(head,.059*a,.002,.145);socket.rotation.y=a*.305
 ball(socket,0xfff4df,0,0,0,.035,.0125,.008)
 let iris=ball(socket,0x231a18,0,0,.006,.011,.012,.005)
 let brow=box(head,0x30201c,.059*a,.034,.15,.069,.009,.008);brow.rotation.y=a*.30
 eyes.push({socket,iris,brow,a})
 if(b){
 const g=G(face,a*.061,.004,.16);g.rotation.y=a*.2
 for(let l of [-1,1]){box(g,ink,0,l*.031,0,.111,.006,.007);box(g,ink,l*.053,0,0,.006,.066,.006)}
 bar(face,ink,[a*.114,.02,.15],[a*.15,.013,.008],.004)
 }}
 if(b)box(face,ink,0,.014,.17,.02,.005,.006)
 ball(face,skin,0,-.028,.148,.019,.031,.023,7)
 const mouth=ball(head,0x742f2c,0,-.085,.146,.04,.005,.004)
 ball(face,hair,0,.109,-.026,.164,.116,.171)
 ball(face,hair,0,.013,-.076,.158,.178,.117)
 if(b){
 for(let j=0;j<3;j++)for(let i=0;i<12;i++){let a=tau*i/12+.24*j,r=.154-.034*j
 ball(face,hair,r*cos(a),.093+.055*j+rand()*.026,r*sin(a)-.016,.057+rand()*.017,.062,.063,8)}
 ball(face,hair,0,.21,0,.127,.063,.12)
 }else{
 for(let a of [-1,1]){
 let m=ball(face,hair,.079*a,.12,.081,.099,.057,.072);m.rotation.z=-a*.55
 ball(face,hair,.137*a,.074,.033,.028,.063,.043)
 }
 if(k){ball(face,hair,0,-.02,-.204,.066,.068,.07);ball(face,hair,0,-.168,-.225,.068,.174,.057).rotation.x=.15}
 else{let l=v?.21:.325
 ball(face,hair,0,-l+.073,-.137,.18,l+.083,.085)
 for(let a of [-1,1])ball(face,hair,a*.136,-l+.065,-.085,.044,l+.034,.073)}
 }
 bake(face);bake(torso)
 return {id,p,body,head,eyes,mouth,arms,foot}
}
let band=[person(0,-1.17,-1.86,.974),person(1,-.363,-1.985,1.067),person(2,.45,-3.09,.99),person(3,1.31,-2.07,.94)]
let kb=G(scene,1.31,.948,-2.44);kb.rotation.y=-.226
box(kb,black,0,0,0,1.26,.119,.365)
for(let i=0;i<36;i++){let x=-.573+i*.0325;box(kb,cream,x,.066,.059,.031,.032,.209);if(![2,6].includes(i%7))box(kb,black,x+.015,.091,.009,.017,.03,.117)}
for(let a of [-1,1])bar(kb,ink,[.35*a,-.92,0],[-.37*a,-.05,0],.033)
bake(kb)
let ease=(x,s,d)=>{let n=clamp((x-s)/d);return n*n*(3-2*n)}
function act(m,t,time,phase,rejoin,peek){
 let {id,p,body,head,eyes,mouth,arms}=m,b=id===1,v=id===2,k=id===3
 let watch=ease(t,[9.52,8.86,12.5,12.16][id],.68)*(1-rejoin),doubt=ease(t,b?5.87:4.14,.54)*(1-watch)*(1-rejoin),check=b?ease(t,7.5,.5)*(1-ease(t,8.53,.38)):0
 let playing=1-ease(t,[9.2,8.6,11.74,11.25][id],.3)*(1-rejoin)
 let turn=id===0?-1:b?1:-1
 let initial=[2.94,-2.94,-pi,-pi+.31][id]
 let target=Math.atan2(-p.position.x,-p.position.z+cam.position.z)
 let angle=initial+(id<2?turn*(b?1.59:1.68)*ease(t,b?5.87:4.14,.54)*(1-rejoin):0)
 let glance=max(watch,peek*.935)
 angle=angle*(1-glance)+target*glance
 let delta=angle-initial
 let neck=clamp(delta*.79,-1.43,1.43)
 let trunk=delta-neck
 p.rotation.y=initial+trunk*.47;body.rotation.y=trunk*.53
 const pulse=phase-[.09,.24,0,.32][id]
 body.position.y=.91+(.013-.024*cos(pulse))*playing
 body.position.x=.038*sin(pulse*.5)*playing
 body.rotation.x=.04+check*.19+cos(pulse)*.043*playing
 body.rotation.z=sin(pulse*.5)*.068*playing
 head.rotation.order='YXZ';head.rotation.y=neck
 head.rotation.x=(.072+.089*cos(pulse-.14))*playing*(1-doubt)*(1-glance)+check*.6+glance*Math.atan2(1.66*p.scale.y-1.42,Math.hypot(p.position.x,p.position.z-cam.position.z))-.035-(id===0?.17:0)*doubt+(b?.138:0)*doubt
 head.rotation.z=(b?.073:-.038)*doubt+watch*(b?.046:-.017)
 let eyeLead=ease(t,b?5.45:3.77,.09)*(1-ease(t,b?6.24:4.7,.34))
 let blink=(time+id*.85)%4.4
 for(let {socket,iris,brow,a} of eyes){
 socket.scale.y=blink<.15?max(.07,abs(blink-.075)/.075):1
 iris.position.x=.017*turn*eyeLead+.005*turn*doubt+.012*turn*peek
 iris.position.y=-check*.004
 brow.rotation.z=a*(.06+.13*doubt+.065*watch);brow.position.y=.034+(b&&a===-1?.015*doubt:0)-.006*watch
 }
 mouth.scale.y=.004+(b?.007*doubt:v?.012*playing*abs(sin(phase)):0)
 for(let {a,sleeve,lower,hand} of arms){
 let s=V(a*(b?.22:.19),.51,0),el=V(a*.31,.18,.034),w=V(a<0?-.415:.108,a<0?.18:.049+.063*sin(phase*2)*playing,.319)
 if(k){el.set(a*.254,.213,.133);w.set(a*.21+cos(phase*.5)*.07,.18+.027*sin(phase*2+a)*playing,.375)}
 if(v){el.set(a*.24,.217,.083);w.set(a*.21,-.057,.086);if(a===1){el.set(.314,.321,.264);w.set(.205,.589,.316)}}
 span(sleeve,s,el);span(lower,el,w);hand.position.copy(w)
 }
}

const group=G(scene),kit=G(group)
function drum(x,y,z,r,h,rot){
 let g=G(kit,x,y,z);g.rotation.x=rot
 cyl(g,0x873b28,0,-h/2,0,r,h,r,40)
 cyl(g,0xe9ded3,0,0,0,r,.007,r,48)
 ring(g,steel,0,.013,0,r,.01);ring(g,steel,0,-h,0,r,.01)
 ring(g,0xaca59d,0,.005,0,r*.953,.002)
 for(let i=0;i<8;i++){let u=cos(i*pi/4)*r,v=sin(i*pi/4)*r
 cyl(g,steel,u,-h*.46,v,.008,h+.047);cyl(g,steel,u,-h*.49,v,.017,h*.42);cyl(g,steel,u,.023,v,.012,.013)}
 box(g,ink,0,.006,-r*.74,.042,.001,.012)
}
drum(-.123,.886,-.575,.214,.16,.084);drum(-.251,1.015,-.978,.197,.21,.27);drum(.199,1.003,-.98,.222,.25,.26);drum(.431,.873,-.56,.227,.29,.09)
const cymbals=[]
for(let a of [-1,1]){
 let x=.609*a,z=-.893,y=a<0?1.087:1.174
 cyl(kit,steel,x,y*.5,z,.009,y+.19)
 let g=G(group,x,y,z);cymbals.push(g)
 let r=a<0?.215:.269
 cyl(g,brass,0,0,0,.063,.041,r,64)
 ball(g,brass,0,.017,0,.069,.034,.069)
 for(let j=1;j<6;j++)ring(g,brass,0,.022-j*.0081,0,.063+j*(r-.063)/5,.0014)
 cyl(g,ink,0,.059,0,.019,.021)
 if(a<0)cyl(g,brass,0,-.032,0,.066,.032,r,64)
}
bake(kit)
const limbs=[-1,1].map(a=>{
 let forearm=cyl(group,0xd5926a,0,0,0,.045,1,.076,14),palm=G(group)
 ball(palm,0xe4a379,0,0,0,.064,.056,.089)
 for(let j=0;j<4;j++)ball(palm,0xd79772,-a*.034,-.016,-.049+j*.032,.038,.038,.019)
 ball(palm,0xf1b287,-a*.037,.03,-.022,.031,.028,.066).rotation.y=a*.47
 let stick=G(palm,-a*.028,.006,0)
 bar(stick,0xf1c48a,[0,0,.117],[0,0,-.285],.013,.011)
 bar(stick,0xf0c385,[0,0,-.285],[0,0,-.39],.011,.006);ball(stick,cream,0,0,-.39,.01,.01,.018)
 return {a,palm,forearm,stick,at:-10,power:1}
})
let started=0,mode='idle',paused='',hitCount=0,pace=90,nextDemo=0,joined=false,muted=false,base=-Infinity,groove=new Groove(),bandBpm=90,joinAt=Infinity,liveSince=0
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
let pitch,restZ,narrow
function resize(){
 const ar=innerWidth/innerHeight
 // Constrain the band by the horizontal aperture. Set depth separately for each musician.
 const v=ar<1?clamp(.65/ar**.22,.634,.785):clamp(.69/ar**.52,.435,.66)
 const width=ar*v, factor=clamp((width-.31)/.47)
 narrow=1-factor
 pitch=.082+.064*factor
 cam.aspect=ar;cam.fov=2*Math.atan(v)*180/pi
 cam.updateProjectionMatrix()
 renderer.setPixelRatio(min(devicePixelRatio,1.5,1600/innerWidth));renderer.setSize(innerWidth,innerHeight,false)
 const spread=min(width,.96)
 for(let m of band){
  const i=m.id
  const z=([2.01,2.56,3.14,2.08][i]*factor+[3.24,3.85,4.27,3.31][i]*narrow)*max(1,.331/width)
  const x=[-.736,-.244,.229,.707][i]*spread*z
  m.p.position.set(x,.016,-z)
  m.foot.position.set(x,0,-z)
  if(i===3){kb.rotation.y=.31;kb.position.set(x-.116,.948,-z-.356)}
 }
 const sx=clamp(width/.849,.28,1.13)
 group.scale.x=sx
 group.scale.z=.688/v
 restZ=-.408+.013*narrow
}
resize();window.addEventListener('resize',resize)
const small=()=>matchMedia('(pointer:coarse)').matches
const intro=()=>small()?'左右交替点屏打拍 · 跟着乐队试试':'空格打拍　·　F / J 左右手交替'
$('hint').textContent=intro()
function overlay(on,heading,primary){
 $('pulse').hidden=on; $('finish').hidden=true; $('duration').hidden=on||mode!=='play'
 $('menu').hidden=!on;$('pause').hidden=on;$('note').hidden=true
 if(on){$('title').innerHTML=heading;$('primary').textContent=primary;$('hint').textContent=intro()}
}

function start(demo){
 first=Infinity;offset=0;ending="";rounds=0
 openAudio();resetAudio();started=clock();mode=demo?'demo':'play';pace=bandBpm=90;joined=false;groove=new Groove();joinAt=Infinity;nextDemo=0;hitCount=0
 for(let arm of limbs)arm.at=-10
 liveSince=performance.now();overlay(false)
}
$('finish').onclick=()=>{
 if(!canFinish(mode,clock()-started,first))return
 const total=timer(clock()-started-first)
 base=-Infinity;mode='end';resetAudio()
 overlay(true,ending||'排练结束','再来一遍')
 $('hint').textContent=total+'　·　'+hitCount+' 次击鼓　·　'+rounds+' 次全员回头'
}
function home(){
 mode='idle';resetAudio();groove=new Groove();pace=bandBpm=90;joined=false;overlay(true,'谁抢拍了<span>？</span>','开始打鼓')
}
function pause(){
 if(mode==='pause'){mode=paused;openAudio();liveSince=performance.now();overlay(false);return}
 if(!['play','demo'].includes(mode))return
 paused=mode;mode='pause';hold(true);overlay(true,'暂停','继续')
}
$('primary').onclick=()=>mode==='pause'?pause():start(false);$('demo').onclick=()=>start(true);$('pause').onclick=pause;$('restart').onclick=home
function sound(){setMuted(muted);$('mute').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z"/><path d="'+(muted?'M17 10l5 5m0-5-5 5':'M16 8q3 4 0 8M19 5q5 7 0 14')+'"/></svg>'}
sound();$('mute').onclick=()=>{if(!ready()&&['play','demo'].includes(mode)){openAudio();muted=false}else{muted=!muted;if(!muted)openAudio()}sound()}

function strike(index,elapsed,auto=false){
 let arm=limbs[index??hitCount%2];arm.at=clock();hitCount++
 playHit(index??(hitCount-1)%2,hitCount)
 if(!auto&&first===Infinity)first=elapsed
 if(!auto&&!joined){groove.hit(elapsed);pace=groove.bp}
}
function beat(index){
 if(mode==='idle'||mode==='end')start(false)
 if(!ready()&&mode!=='pause')openAudio()
 if(mode==='play')strike(index,clock()-started)
}
$('view').onpointerdown=e=>{e.preventDefault();beat(e.clientX<innerWidth/2?0:1)}
window.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(e.code==='Space'&&e.target===$('finish'))return
 if(['Space','KeyF','KeyJ'].includes(e.code)){e.preventDefault();beat(e.code==='Space'?undefined:e.code==='KeyF'?0:1)}
 if(e.code==='Escape'||e.code==='KeyP')pause()
 if(e.code==='KeyR')home()
})
document.onvisibilitychange=()=>{if(document.hidden&&['demo','play'].includes(mode))pause()}

function schedule(){
 if(!['play','demo'].includes(mode)||!ready())return
 const elapsed=clock()-started,auto=mode==='demo'
 if(auto){while(nextDemo<=elapsed&&nextDemo<9.86){
  pace=nextDemo<3?90:180;strike(undefined,elapsed,true);nextDemo+=60/pace}}
 tick(elapsed-offset,started+offset,(auto?0:groove.trigger)-offset,joinAt,bandBpm)
}
const marks=[...$('pulse').querySelectorAll('b')]
let shown=-1
function cue(pos){
 const active=Math.floor(pos)%4
 if(shown!==active){
  if(shown>=0){marks[shown].classList.remove('on');marks[shown].removeAttribute('aria-current')}
  marks[active].classList.add('on');marks[active].setAttribute('aria-current','step')
  shown=active
 }
 if(motion)marks[shown].style.setProperty('--beatScale',1+.16*Math.exp(-10*(pos%1)))
}
$('metro').onclick=()=>{
 const on=$('metro').getAttribute('aria-pressed')!=='true'
 $('metro').setAttribute('aria-pressed',String(on));metronome(on)
}
setInterval(schedule,25)
let idleAt=0
function render(ms){
 requestAnimationFrame(render)
 const live=mode==='play'||mode==='demo',auto=mode==='demo',now=clock(),elapsed=live?now-started:0
 $('unlock').hidden=!(live&&!ready()&&ms-liveSince>650)
 if(mode==='pause'||(!live&&ms-idleAt<70))return
 idleAt=ms
 if(mode==='play'){
  $('duration').textContent=timer(elapsed-first)
  $('finish').hidden=!canFinish(mode,elapsed,first)
  if(joined){
   const transition=settle(elapsed-offset,joinAt,bandBpm)
   if(transition.due){
    offset+=transition.offset;joinAt=Infinity;joined=false;pace=bandBpm=90;groove=new Groove()
   }
  }
  if(!joined)groove.poll(elapsed)
 }
 let t=mode==='end'?base:auto?elapsed:elapsed-groove.trigger
 if(mode==='play'&&t>=13.2&&!groove.counted){rounds++;groove.counted=true}
 if(mode==='play'&&!joined&&t>=15.65&&groove.reply.length<4){
  ending=groove.reply.length?'就再敲一下':'说好了九十'
  const oldStart=groove.trigger
  groove=new Groove();groove.restored=elapsed;groove.oldStart=oldStart;pace=90
 }
 const recovering=mode==='play'&&elapsed-groove.restored<.59
 if(recovering)t=groove.restored-groove.oldStart
 if(live&&!auto&&!recovering&&t>=14.8&&groove.reply.length>=4&&!joined){
  joined=true;joinAt=switchBeat(elapsed-offset)
  bandBpm=groove.kind==='slow'?clamp(pace,45,76):groove.kind==='fast'?clamp(pace,110,195):90
  pace=bandBpm;ending=bandBpm>90?"全员加速":bandBpm<90?"全员放慢":"找回节拍"
 }
 let rejoin=recovering?ease(elapsed-groove.restored,0,.58):joined?ease(t,14.8,.95):0
 let pos=beatPosition(elapsed-offset,joinAt,bandBpm),phase=live?pos*tau:ms*.0017
 if(live)cue(pos)
 let playing=live?1-ease(t,10,1.9)*(1-rejoin):.09
 if(live){
  schedule()
  let msg=!auto&&elapsed<4&&t===-Infinity?'跟着下方亮起的数字，一拍一下':''
  $('note').textContent=msg;$('note').hidden=!msg
  if(demoDone(mode,elapsed)){
   mode='end';base=t;resetAudio()
   overlay(true,'轮到你了','开始打鼓')
  }
 }
 $('tempo').textContent=(auto?'DEMO · ':'')+pace+' BPM'
 $('light').style.transform='scale('+(1+max(0,cos(phase))*.48*playing)+')'
 let g=elapsed-groove.glance
 for(let m of band){
  let peek=mode==='play'&&m.id===groove.who&&!groove.kind?ease(g,0,.34)*(1-ease(g,.69,.39)):0
  act(m,t,ms*.001,phase,rejoin,peek)
 }
 const energy=playing*motion
 for(let [j,{a,palm,at,forearm}] of limbs.entries()){
  let age=now-at,impact=live&&age>=0?Math.exp(-max(0,age-.05)*13):0
  let pos=V(a*(.247+.022*narrow),1.138+.009*sin(phase+a)*energy-impact*.053,restZ-.076*impact)
  palm.position.copy(pos);palm.rotation.order='YXZ';palm.rotation.y=a*(.335-impact*.217);palm.rotation.x=.45+.038*sin(phase+a)*energy-impact*.695;palm.rotation.z=a*.17
  span(forearm,V(a*.38,.749,-.15),pos)
  cymbals[j].rotation.x=.075+sin(age*42)*impact*.103
 }
 // A fixed head position with slow breathing and a small sympathetic nod.
 let breath=ms*.00143,sway=motion?sin(breath)+.16*sin(breath*1.87):0
 cam.position.set(.004*sway,1.433+.007*sway+.004*cos(phase)*energy,0)
 cam.rotation.order='YXZ';cam.rotation.set(-pitch+.003*sway+.0045*sin(phase)*energy,.003*sway,.002*sway)
 renderer.render(scene,cam)
}
$('unlock').onclick=()=>{openAudio();muted=false;sound()}
requestAnimationFrame(render)
