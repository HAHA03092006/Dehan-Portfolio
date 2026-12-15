// Original inflated lettering. A variable-radius spline is meshed as one
// continuous surface so that joints, counters and terminals catch the light.
(() => {
 const strokes = {
  P:[95,[[23,128,16],[22,110,12],[23,66,11],[23,25,14],[28,17,13],[57,12,12],[78,23,11],[82,45,12],[70,65,13],[47,75,12],[23,71,10]]],
  o:[78,[[40,126,13],[19,116,12],[14,92,10],[21,66,10],[39,56,11],[61,66,11],[65,91,12],[58,117,12],[40,126,13]]],
  r:[59,[[18,127,14],[16,99,11],[14,68,11]],[[17,87,9],[27,70,10],[42,62,11],[52,70,10]]],
  t:[66,[[34,26,13],[29,59,10],[25,97,11],[31,119,13],[47,124,12],[59,114,10]],[[8,67,10],[35,64,9],[57,62,10]]],
  f:[65,[[29,132,14],[23,106,11],[24,66,10],[22,28,11],[33,11,13],[51,9,12],[59,15,10]],[[7,65,10],[31,63,9],[55,60,10]]],
  l:[40,[[15,13,12],[18,39,11],[15,94,10],[17,116,13],[28,126,12]]],
  i:[34,[[17,68,11],[14,95,10],[19,124,13]],[[17,27,13],[16,30,12]]],
  a:[82,[[63,85,10],[56,64,11],[37,57,11],[18,68,11],[13,96,12],[23,119,12],[41,124,11],[61,108,10]],[[65,65,10],[62,96,10],[64,117,11],[74,126,11]]],
  b:[80,[[14,13,13],[17,48,10],[13,97,12],[22,119,12],[47,125,12],[64,111,11],[67,84,11],[56,65,10],[36,64,10],[17,76,11]]],
  u:[79,[[12,65,12],[12,93,11],[16,116,11],[33,126,13],[54,117,11],[65,90,9]],[[67,61,12],[64,96,10],[67,124,13]]],
  m:[117,[[15,124,13],[15,95,10],[12,63,11]],[[15,85,10],[31,61,11],[48,62,10],[57,81,10],[57,122,12]],[[57,86,9],[69,63,11],[88,59,10],[101,74,11],[103,123,13]]],
  e:[75,[[16,93,8],[43,92,9],[62,82,9],[56,64,11],[35,57,11],[16,72,11],[12,97,12],[21,119,12],[43,127,12],[64,116,10]]],
  s:[64,[[54,67,11],[39,59,11],[19,64,10],[13,79,11],[26,89,11],[47,95,10],[53,111,11],[40,125,12],[24,126,11],[11,119,10]]],
  k:[76,[[16,13,13],[15,55,10],[13,95,11],[15,126,14]],[[61,58,12],[42,79,10],[19,96,9]],[[34,87,9],[48,108,11],[64,125,13]]],
  j:[43,[[27,63,12],[28,104,11],[27,139,11],[17,154,12],[5,150,10]],[[26,25,12],[27,28,12]]],
  c:[70,[[59,65,12],[40,58,11],[20,68,11],[13,92,12],[21,117,12],[42,126,12],[60,116,11]]],
  p:[81,[[15,66,12],[16,112,10],[14,155,13]],[[17,78,10],[34,61,11],[56,64,11],[67,83,11],[63,108,11],[45,123,12],[18,116,10]]],
  h:[76,[[15,11,13],[13,53,10],[11,94,11],[14,126,13]],[[14,86,9],[29,63,10],[49,61,11],[62,78,11],[63,124,13]]],
  n:[77,[[15,125,13],[15,91,10],[11,65,12]],[[15,89,9],[29,66,10],[50,60,12],[63,78,11],[66,124,13]]],
  y:[77,[[10,61,12],[14,85,11],[26,106,10],[46,111,11],[62,95,9]],[[66,59,13],[61,107,10],[47,143,11],[27,156,12],[12,150,11]]],
  0:[100,[[50,128,14],[22,113,13],[13,72,12],[22,31,13],[51,16,13],[78,31,12],[86,73,12],[76,113,13],[50,128,14]]],
  1:[76,[[12,41,12],[31,21,12],[44,17,11],[44,67,12],[42,124,13]],[[13,128,12],[42,126,11],[68,125,13]]],
  2:[98,[[14,46,13],[27,22,12],[53,16,13],[76,27,12],[78,52,12],[51,79,12],[26,101,12],[15,123,13],[48,126,11],[82,124,14]]],
  3:[93,[[14,28,12],[41,15,13],[68,23,12],[73,44,12],[56,64,10],[33,69,10]],[[43,68,9],[72,76,13],[78,100,12],[65,122,13],[37,127,12],[11,114,12]]],
  '*':[120,[[57,13,17],[59,61,11],[64,112,17]],[[11,37,17],[58,62,11],[107,89,17]],[[13,90,17],[58,63,11],[104,35,17]]]
 }
 const words = {cover:'Portfolio',bio:'about me',ability:'skills',work:'projects',end:'thank you',one:'01',two:'02',three:'03',star:'*'}
 const step=2.32
 function surface(ch){
   const [width,...paths]=strokes[ch]
   const nx=Math.ceil((width+48)/step), ny=93, nz=24, layer=nx*ny, total=layer*nz
   const grid=new Float32Array(total).fill(9)
   const phi=ch.charCodeAt(0)*1.12
   for(const line of paths){
     const loop=line[0][0]===line.at(-1)[0]&&line[0][1]===line.at(-1)[1]
     const get=i=>line[i] || (loop?line[i<0?line.length-2:1]:i<0?line[0]:line.at(-1))
     for(let i=0;i<line.length-1;i++){
       const a=get(i-1),b=get(i),c=get(i+1),d=get(i+2)
       const samples=Math.ceil(Math.hypot(b[0]-c[0],b[1]-c[1])*.95)+3
       for(let s=0;s<=samples;s++){
         const t=s/samples
         const h=b.map((q,k)=>q+.5*t*(c[k]-a[k]+t*(2*a[k]-5*q+4*c[k]-d[k]+t*(3*(q-c[k])+d[k]-a[k]))))
         const X=(h[0]+24)/step,Y=(h[1]+24)/step,Z=12+1.5*Math.sin(h[1]*.039+phi)+.71*Math.sin(.067*h[0]+phi)
         const R=(h[2]+.43*Math.cos(h[0]*.19+h[1]*.082))/step,B=R+2
         for(let z=Math.floor(Z-B);z<=Z+B;z++)for(let y=Math.floor(Y-B);y<=Y+B;y++) {
           const base=y*nx+z*layer, dist=(y-Y)**2+((z-Z)*1.05)**2
           for(let x=Math.floor(X-B);x<=X+B;x++){
             const v=Math.sqrt((x-X)**2+dist)-R,idx=base+x
             if(v<grid[idx])grid[idx]=v
           }
         }
       }
     }
   }
   const tmp=new Float32Array(total)
   for(let i=0;i<4;i++) {
     for(let j=layer;j<total-layer;j++)tmp[j]=(grid[j]*2+grid[j-1]+grid[j+1]+grid[j-nx]+grid[j+nx]+grid[j-layer]+grid[j+layer])/8
     grid.set(tmp.subarray(layer,total-layer),layer)
   }
   const vertices=[], faces=[], ids=new Int32Array(total)
   const strides=[1,nx,layer],corners=[0,1,nx,nx+1,layer,layer+1,layer+nx,layer+nx+1]
   for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
     const id=x+y*nx+z*layer
     if(Math.abs(grid[id])>2)continue
     let tx=0,ty=0,tz=0,count=0
     for(let k=0;k<8;k++){
       const u=grid[id+corners[k]]
       for(let j=0;j<3;j++){
         const bit=1<<j
         if(k&bit)continue
         const v=grid[id+corners[k+bit]]
         if((u<0)===(v<0)) continue
         const t=u/(u-v)
         tx+=j===0?t:k&1;ty+=j===1?t:(k>>1)&1;tz+=j===2?t:(k>>2)&1;count++
       }
     }
     if(!count) continue
     let index=ids[id]=vertices.length/3
     vertices.push((x+tx/count)*step-24-width/2,72-((y+ty/count)*step-24),(z+tz/count-12)*step)
     for(let j=0;j<3;j++) {
       if((grid[id]<0)===(grid[id+strides[j]]<0))continue
       const m=strides[(j+1)%3],n=strides[(j+2)%3]
       const a=index,b=ids[id-m],c=ids[id-m-n],d=ids[id-n]
       if(grid[id]<0)faces.push(a,c,b,a,d,c)
       else faces.push(a,b,c,a,c,d)
     }
   }
   const norm=new Float32Array(vertices.length)
   for(let t=0;t<faces.length;t+=3){
     const a=faces[t]*3,b=faces[t+1]*3,c=faces[t+2]*3
     const x=vertices[b]-vertices[a],y=vertices[b+1]-vertices[a+1],z=vertices[b+2]-vertices[a+2]
     const u=vertices[c]-vertices[a],v=vertices[c+1]-vertices[a+1],w=vertices[c+2]-vertices[a+2]
     const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
     for(const j of [a,b,c]){ norm[j]+=nx; norm[j+1]+=ny; norm[j+2]+=nz }
   }
   for(let i=0;i<norm.length;i+=3){
     const d=Math.hypot(norm[i],norm[i+1],norm[i+2])||1
     norm[i]/=d;norm[i+1]/=d;norm[i+2]/=d
   }
   return {position:new Float32Array(vertices),normal:norm,indices:new Uint16Array(faces)}
 }
 // Physically rounded lettering with a soft-box reflection and a cool sky line.
 const vs = `#version 300 es
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 uniform vec3 angles;
 uniform vec2 offset;
 uniform vec2 scale;
 out vec3 N; out vec3 local;
 void main(){
  vec3 s=sin(angles), c=cos(angles);
  mat3 rot=mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*
           mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*
           mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);
  vec3 pos=rot*position;
  gl_Position=vec4(offset+pos.xy*scale*(1.+pos.z*.0011),-pos.z*.006,1.);
  N=rot*normal; local=position;
 }`
 const fs = `#version 300 es
 precision highp float;
 in vec3 N; in vec3 local; out vec4 fragColor;
 float band(float v,float a,float b,float softness){
  return smoothstep(a-softness,a+softness,v)*(1.-smoothstep(b-softness,b+softness,v));
 }
 void main(){
  vec3 n=normalize(N);
  if(n.z<0.)n=-n;
  n=normalize(n+vec3(sin(local.y*.18+local.x*.04),cos(local.x*.14-local.y*.091),sin(local.z*.3))*.021);
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  float t=r.y+.125*r.x+.095*sin(4.*r.x+1.3*r.z)+.06*sin(local.y*.052);
  vec3 col=mix(vec3(.64,.70,.81),vec3(.96,.96,.98),smoothstep(-1.,.35,t));
  col+=vec3(.14,.13,.095)*band(t,-.89,-.46,.2);
  col-=vec3(.29,.31,.33)*band(t,-.34,-.14,.075);
  col+=vec3(.085,.072,.04)*band(t,-.145,.075,.035);
  col-=vec3(.08,.073,.06)*band(t,.14,.59,.24);
  col-=vec3(.18,.12,.065)*smoothstep(.55,1.,t);
  col-=vec3(.31,.29,.22)*band(r.x+.1*r.y,.50,.79,.08)*smoothstep(-.5,.45,r.z);
  col+=vec3(.28,.26,.23)*band(r.x-.23*r.y,-.81,-.54,.07)*smoothstep(-.1,.5,r.z);
  col+=vec3(.25,.22,.19)*band(t,.4,.73,.052)*band(r.x,-.5,.26,.09);
  col+=vec3(.24,.24,.23)*band(t,.82,.93,.038);
  col-=vec3(.17,.17,.16)*smoothstep(.2,1.,-r.z);
  col+=.24*pow(1.-clamp(n.z,0.,1.),4.);
  col+=.37*pow(max(0.,dot(normalize(vec3(-.43,.39,.83)),n)),75.);
  col+=vec3(.06,.026,.015)*smoothstep(-.8,.27,-r.x-.16);
  fragColor=vec4(col,1.);
 }`
 const canvas=document.createElement('canvas')
 const models=new Map()
 let gl, program, uniforms
 function init(){
   gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
   if(!gl) return false
   function compile(type,src){
     const s=gl.createShader(type)
     gl.shaderSource(s,src);gl.compileShader(s)
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
     return s
   }
   program=gl.createProgram()
   gl.attachShader(program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fs))
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
   gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
   uniforms=['angles','offset','scale'].map(k=>gl.getUniformLocation(program,k))
   canvas.addEventListener('webglcontextlost',()=>{canvas.remove();gl=null;program=null;models.clear()})
   return true
 }
 function upload(ch){
   const data=surface(ch)
   const vao=gl.createVertexArray();gl.bindVertexArray(vao)
   for(const [i,arr] of [data.position,data.normal].entries()){
     gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW)
     gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)
   }
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.indices,gl.STATIC_DRAW)
   return {vao,count:data.indices.length}
 }
 function render(name,w,h,rise=0,tx=0,ty=0,time=0){
   if(!program&&!init())return null
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   const word=words[name], chars=[...word],num=chars.length<=2
   const gap=num?12:13
   const dims=chars.map(c=>c===' '?36:strokes[c][0]+gap)
   const span=dims.reduce((a,b)=>a+b,0)+8
   let start=-span/2+4
   const scale=Math.min(w/span,h/(num?166:191))
   for(let i=0;i<chars.length;i++){
     const ch=chars[i],x=start+dims[i]/2
     start+=dims[i]
     if(ch===' ') continue
     if(!models.has(ch))models.set(ch,upload(ch))
     const {vao,count}=models.get(ch)
     gl.bindVertexArray(vao)
     const k = i*1.692+1.17, wave=Math.sin(i*1.66-1.24)
     const a=Math.min(1,Math.max(0,rise*1.32-i*.32/chars.length))
     const wobble=num?0:Math.sin(time*.0013+k)*1.45
     const up = num?0:(name==='cover'?[0,-4,-12,7,-2,-9,6,-5,0][i]||0:wave*6)
     const sy= num?1:1+.04*Math.cos(k)
     gl.uniform3f(uniforms[0],ty*.2+.045*Math.sin(k)-.88*a,
       tx*.34+Math.sin(k)*.14+a*(i%2?1.95:-1.8),
       (num?.032:.087)*Math.cos(k)+Math.sin(k)*a*.82)
     gl.uniform2f(uniforms[1],(x+tx*2.8*Math.sin(k))*scale*2/w,(up+wobble+(num?0:5)-a*190.)*scale*2/h)
     gl.uniform2f(uniforms[2],scale*2/w,sy*scale*2/h)
     gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
   }
   return canvas
 }
 window.Silver={render,words}
})()
