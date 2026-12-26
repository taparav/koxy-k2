const $=s=>document.querySelector(s),T=THREE,V=T.Vector3,canvas=$('#view'),scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,1,2000)
const inventory=[],meshes=[],parts=[],base=[.88,.24,1,0,0,0],coord=([x,y,z])=>new V(x,z-391,135-y),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let renderer,aim=base.slice(),cam=base.slice(),mode=0,spread=0,flying=0,focusIDs=null,selected=null,accentColor='#46637c',needs=true,comPoint=null,solo=false
const vert=`attribute float ao;
varying vec3 n,eye,p;
varying float shade;
void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;n=normalMatrix*normal;eye=-v.xyz;p=position;shade=ao;}`
const frag=`varying vec3 n,eye,p;varying float shade;
uniform vec3 albedo;
uniform float metal,grain,ghost,highlight,opened;
float hash(vec3 a){a=fract(a*.1031);a+=dot(a,a.zyx+31.32);return fract((a.x+a.y)*a.z);}
float box(vec3 r,vec3 dir,vec3 power){vec3 d=(r-normalize(dir))*power;return exp(-dot(d,d));}
void main(){
vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.),E=normalize(eye),R=reflect(-E,N);
float f=pow(1.-abs(dot(N,E)),3.);
float ao=mix(.13+.87*pow(clamp(shade,.0,1.),1.35),.85,opened*.62);
float noise=hash(floor(p*26.))-.5;
float lam=max(dot(N,normalize(vec3(-.5,.85,.6))),0.);
float edge=max(dot(N,normalize(vec3(.8,.65,-.48))),0.);
float side=max(dot(N,normalize(vec3(.8,.2,.7))),0.);
vec3 light=vec3(.21)+lam*1.09+vec3(.92,.96,1.)*edge*.92+side*.31;
vec3 spec=vec3(1.,.99,.96)*box(R,vec3(-.65,.9,.2),vec3(1.65,2.3,1.45))+
vec3(.73,.89,1.)*box(R,vec3(.94,.22,.1),vec3(3.,1.1,3.))*.69+
vec3(.89,.95,1.)*box(R,vec3(.32,1.,-.86),vec3(1.15,3.1,2.8))*1.4+
vec3(.68,.84,1.)*box(R,vec3(-.92,.1,-.4),vec3(3.,1.,2.7));
vec3 col=albedo*light*(1.-metal*.35)+spec*mix(vec3(.077),albedo*1.9+.1,metal)+f*(.04+.24*edge+.18*lam);
col*=ao*(1.+grain*(noise*.39+.042*sin(p.y*34.)));
col=mix(col,vec3(.2,.58,.92)*(ao*.77+.22)+col*.4,highlight);
col=pow(max(col,vec3(.0001)),vec3(.4545));
if(ghost>.5){gl_FragColor=vec4(.52,.75,.94,.045+.22*f);}else gl_FragColor=vec4(col,1.);
}`
function paint(m){
const i=m.ref.id,printed=[0,1,21,22,23,41,72,74,75,140,141,142,143,144,145,146,149].includes(i)
let col=i>=150?(i<=159?'#285f57':i>=201&&i<=215?'#c1954e':'#888e95'):i===148?'#a4a8ab':i===147?'#292d32':printed?([22,23,72,74,75,141,143,145,146,149].includes(i)?accentColor:'#282a2c'):
i>=77&&i<=97||[29,38,39,43].includes(i)?'#d19750':
i>=99&&i<=128||[33,35,36].includes(i)?'#8b9395':
[18,19,71].includes(i)?'#272b30':i>=131?'#24272a':
[13,50].includes(i)?'#27292f':i===30?'#1c4e40':[4,5].includes(i)?'#ca884d':i===11?'#b6bfc4':'#879094'
const metal=printed||[13,18,19,50,71,30].includes(i)||(i>=131&&i<148||i===149||i>=155&&i<=159)?0:.83
const u=m.material.uniforms;u.albedo.value.set(col);u.metal.value=metal;u.grain.value=printed?1:.26
}
function delta(i,c){
const s=Math.sign(c[0]),x=s*52
if(i>=150)return i<=159?[0,-37,0]:i<=192?[0,47,21]:i===224||i===225?[0,-57,0]:i>=250?[72,0,36]:i===235||i===241||i===209||i===210?[0,30,-65]:[0,0,137]
  if(i>=140)return [[0,0,0],[0,38,-32],[0,-30,-56],[0,56,-65],[-6,16,58],[0,-12,80],[0,-55,0],[0,0,112],[0,-34,51],[52,0,21]][i-140]
if(i===0)return [0,0,0]
if(i===1)return [-6,16,58]
if(i<17)return [0,-34,51]
if(i===18)return [0,24,-78]
if(i===19||i>=126&&i<=128)return [i===19?60:77,-20,49]
if(i===21)return [0,-30,-56]
if(i===22||i>=94&&i<=97)return [0,38,-32]
if(i===23)return [0,-55,0]
if(i<=41)return [0,-82,-23]
if(i<=69||i===72)return [3,37,18]
if(i===71)return [0,57,-2]
if(i<=75)return [x,0,21]
if(i<=80)return [0,-55,0]
if(i<=93)return i===89?[0,-14,0]:[0,0,-10]
if(i<=100)return [0,-44,-34]
if(i<=102)return [0,-94,-23]
if(i<=106||i===122||i===123)return [x,0,47]
if(i===108)return [0,-28,0]
if(i===109||i===110||i===117||i===118)return [0,-23,76]
if(i===113||i===114)return [0,24,-96]
if(i>=131)return [s*32,0,-13]
return [s*10,24,80]
}
async function load(){
const blob=window.assemblyData?new Blob([Uint8Array.from(atob(window.assemblyData),s=>s.charCodeAt(0))]):await(await fetch('assembly.bin?v=kits2')).blob()
const buf=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
let offset=new Uint8Array(buf).indexOf(10)+1
const meta=JSON.parse(new TextDecoder().decode(buf.slice(0,offset)))
function take(type,n){let a=new type(buf.slice(offset,offset+=n*type.BYTES_PER_ELEMENT));return a}
for(const [id,name,n,f,mass,c,vol] of meta){
 const pos=Float32Array.from(take(Int16Array,3*n),v=>v/400),norm=take(Int8Array,n*4),idx=take(Uint16Array,f)
 const ref={id,name,c,vol,mass};
 const g=new T.BufferGeometry(),no=new Float32Array(n*3),ao=new Float32Array(n)
 for(let j=0;j<n;j++){for(let k=0;k<3;k++)no[j*3+k]=norm[j*4+k]/126;ao[j]=norm[j*4+3]/126}
 for(const [key,a,l] of [['position',pos,3],['normal',no,3],['ao',ao,1]])g.setAttribute(key,new T.BufferAttribute(a,l))
 g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingBox()
 const uniforms={albedo:{value:new T.Color()}}
 for(const k of ['metal','grain','ghost','highlight','opened'])uniforms[k]={value:0}
 const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms,side:T.DoubleSide}))
 m.ref=ref;m.delta=new V(...delta(id,c));paint(m);scene.add(m);inventory.push(m)
}
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(2,devicePixelRatio*1.25));$('#notice').textContent='';resize();requestAnimationFrame(tick)}
catch(e){$('#notice').textContent=tr('Enable WebGL 2 to view the model','Для просмотра включите WebGL 2');console.error(e)}
}
function resize(){
 if(!renderer)return
 let w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();needs=true
}
new ResizeObserver(resize).observe(canvas)
function clearPick(){selected=null;solo=false;$('#pick').hidden=true;needs=true}
function fit(ids,a=.8,b=.22,margin=1){
 const box=new T.Box3()
 for(const m of meshes)if(ids.includes(m.ref.id))box.union(m.geometry.boundingBox)
 if(box.isEmpty())return base.slice()
 let center=box.getCenter(new V()),size=box.getSize(new V())
 return [a,b,Math.min(7,137/(Math.max(size.y,size.x*.98,size.z*.91,12)*margin+10)),...center.toArray()]
}
function pose(v=base){aim=v.slice();needs=true}
function inspect(ids,a,b,margin=1){stop();clearPick();focusIDs=ids;setMode(0);pose(ids?fit(ids,a,b,margin):base)}
function separation(m){
 const id=m.ref.id
 if(!focusIDs)return m.delta
 if(page===1&&step===0)return [0,140].includes(id)?new V():id===89?new V(0,-12,0):new V(0,0,-15)
 if(page===1&&step===1){
   if([22,23,141,144,145,146].includes(id))return new V()
   if(id<79)return new V(0,8,-14)
   if(id<=80)return new V(0,-14,0)
   return new V(0,0,id<=95?-15:15)
 }
 // Keep the assembled drive together when separating it from the motor and plate.
 if(page===1&&step===6&&(extruderAssembly.includes(id)||id===144))return new V(...delta(1,m.ref.c))
 if(page===1&&step===11){
  if(id===146)return new V();if(id===224||id===225)return new V(0,-30,0);if(id===41)return new V()
  return new V(0,[29,38,39].includes(id)?-6:[33,35,36].includes(id)?-26:[31,32,34].includes(id)?-18:-12,0)
 }
 if((page===1&&step===5)||(page===5&&topic===0&&id>=43)){
  if(id===1||id===144)return new V()
  if(id===72)return new V(17,0,9)
  if(id<46)return new V(28,0,9)
  if([50,51,52,69].includes(id))return new V(-17,0,0)
  return new V(8,0,9)
 }
 if(page===2&&focusIDs.length>1)return new V(...coord(m.ref.c).toArray()).sub(new V(...home.slice(3))).multiplyScalar(.6)
 return m.delta
}
let spreadShift=new V(),spreadFactor=2.12
function setMode(i){
 if(i===1){
  const box=new T.Box3()
  for(const m of meshes){
   m.shift=separation(m)
   if(!focusIDs||focusIDs.includes(m.ref.id))box.union(m.geometry.boundingBox.clone().translate(m.shift))
  }
  const v=box.getSize(new V())
  spreadShift=box.getCenter(new V()).sub(new V(...aim.slice(3)))
  spreadFactor=Math.max(1.05,(Math.max(v.x*.91,v.y,v.z*.93)+8)*aim[2]/136)
  if(!focusIDs)spreadFactor=Math.max(2.05,spreadFactor)
 }
 mode=i;updateMarker();needs=true;document.querySelectorAll('[data-mode]').forEach((b,k)=>{b.classList.toggle('on',i===k);b.setAttribute('aria-pressed',k===i)})}
function zoom(k){if(flying)stop();aim[2]=Math.max(.32,Math.min(11,aim[2]*k));needs=true}
function tick(now){
 requestAnimationFrame(tick)
 if(document.hidden)return
 airFrame(now)
 if(flying){
  const keys=[base,[2.9,.4,1.14,0,5,-5],[4.1,-.38,1.32,0,-6,-5],[5.95,-.32,2.05,0,-39,22],[7.53,.16,2.05,5,-8,17],[7.8,.45,1.49,0,21,-8],[Math.PI*2+base[0],...base.slice(1)]]
  const t=(now-flying)/3100,j=Math.floor(t),v=t-j
  if(j<0)return
  if(j>=keys.length-1){stop();pose();cam=aim.slice()}else{aim=keys[j].map((x,k)=>x+(keys[j+1][k]-x)*v*v*(3-2*v));needs=true}
 }
 let move=needs;needs=false
 const smooth=(a,b)=>{if(Math.abs(a-b)<.0003||reduce)return b;needs=true;return a+(b-a)*.15}
 cam=cam.map((v,i)=>smooth(v,aim[i]));spread=smooth(spread,mode===1?1:0)
 if(!move&&!needs)return
 const [a,b,z,x,y,d]=cam,target=new V(x,y,d).addScaledVector(spreadShift,spread),w=canvas.clientWidth,h=canvas.clientHeight
 const radius= (w<560?384:378)*Math.max(1,1.04/camera.aspect)/z*(1+spread*(spreadFactor-1))
 camera.position.copy(target).add(new V(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(radius))
 camera.up.set(0,Math.cos(b)<0?-1:1,0);camera.lookAt(target)
 camera.setViewOffset(w,h, w*(document.body.classList.contains('full')||w<560?0:.02),h*(w<560?.083:.05),w,h)
 for(const m of meshes){
  let id=m.ref.id,chosen=id===selected,ghost=mode===2&&(selected!==null?!chosen:[0,1,13,18,19,21,22,23,41,72,74,75,140,141,142,143,144,145,146,147,149].includes(id))
  m.visible=(!focusIDs||focusIDs.includes(id))&&(!solo||chosen)
  m.position.copy(m.shift||m.delta).multiplyScalar(spread)
  const mat=m.material
  if(mat.transparent!==ghost){mat.transparent=ghost;mat.depthWrite=!ghost;mat.needsUpdate=true}
  mat.uniforms.ghost.value=+ghost;mat.uniforms.highlight.value=chosen?.67:0;mat.uniforms.opened.value=focusIDs||mode===2||solo?1:spread
 }
 renderer.render(scene,camera)
 const marker=$('#marker')
 const show=comPoint&&mode!==1&&!solo&&spread<.04
 marker.style.display=show?'block':'none'
 if(show){
  const pt=coord(comPoint).project(camera),px=(pt.x+1)*w/2,py=(1-pt.y)*h/2
  marker.style.left=px+'px';marker.style.top=py+'px'
  const dir=px>180?-1:1
  marker.style.setProperty('--dx',dir*Math.min(124,Math.max(46,w*.2))+'px')
  marker.style.setProperty('--dy',py>100?'-62px':'62px')
 }

}
const pointers=new Map()
let down,dist,dragged=false
const pinch=()=>{let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{stop();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);down=e;dragged=pointers.size>1;if(dragged)dist=pinch()}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 let old=pointers.get(e.pointerId);pointers.set(e.pointerId,e)
 if(pointers.size>1){let n=pinch();zoom(n/(dist||1));dist=n;return}
 let dx=e.x-old.x,dy=e.y-old.y
 if(Math.hypot(e.x-down.x,e.y-down.y)>4)dragged=true
 if(e.buttons===2||e.shiftKey){let dv=new V(-dx,dy,0).applyQuaternion(camera.quaternion).multiplyScalar(.31/aim[2]);dv.toArray().forEach((x,i)=>aim[i+3]+=x)}
 else{aim[0]-=dx*.009;aim[1]+=dy*.009}
 needs=true
}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerup=e=>{
 pointers.delete(e.pointerId);if(dragged||!renderer)return
 let r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera({x:(e.x-r.left)/r.width*2-1,y:1-(e.y-r.top)/r.height*2},camera)
 let hit=ray.intersectObjects(meshes.filter(m=>m.visible&&!m.material.transparent),false)[0]
 if(hit){selected=hit.object.ref.id;showPick()}else {if(solo)pose(home);clearPick()}
}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-Math.sign(e.deltaY)*.12))};canvas.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();stop();aim[+['ArrowUp','ArrowDown'].includes(e.key)]+=['ArrowRight','ArrowUp'].includes(e.key)?.22:-.22;needs=true}else if('+-'.includes(e.key))zoom(e.key==='+'?1.2:.8)}


