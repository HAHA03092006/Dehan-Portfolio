// A scale model built in metres in an orthographic scene. The camera moves,
// so stationary lights and shadows do not have to be baked again during a drag.
(() => {
  const host = document.getElementById('fleet')
  const stage = host.querySelector('.model-stage')
  const poster = stage.querySelector('img')
  const controls = host.querySelector('.model-controls')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let started = false

  function boot() {
    if (started) return
    started = true
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2', {alpha:true, antialias:true, powerPreference:'low-power'})
    if (!gl) return
    const script = document.createElement('script')
    script.src = 'assets/three.min.js'
    script.onload = () => {
      try { setup(window.Fleet3D, canvas, gl) }
      catch (err) { console.warn('Using the still model', err.message) }
    }
    document.head.appendChild(script)
  }

  function setup(T, canvas, gl) {
    const renderer = new T.WebGLRenderer({canvas, context:gl, alpha:true, antialias:true})
    renderer.setClearColor(0x000000, 0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
    const scene = new T.Scene()
    const camera = new T.OrthographicCamera(-6.7,6.7,4.355,-4.355,.1,80)
    const pi = Math.PI
    const sky = new T.HemisphereLight(0xfafcff,0xc5d2f0,1.58)
    const sun = new T.DirectionalLight(0xfff3df,2.08)
    sun.position.set(-5.5,10,5)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024,1024)
    Object.assign(sun.shadow.camera, {left:-7,right:7,top:7,bottom:-7,near:.2,far:28})
    sun.shadow.normalBias = .018
    sun.shadow.bias = -.00028
    sun.shadow.intensity = .67
    const rim = new T.DirectionalLight(0xd6e6ff,2.15)
    rim.position.set(5,5,-6)
    scene.add(sky,sun,rim)
    const frame = new T.Group()
    const palette = new Map()
    function material(key) {
      if (typeof key !== 'string') return key
      if (!palette.has(key)) palette.set(key,new T.MeshStandardMaterial({color:key,roughness:.65}))
      return palette.get(key)
    }
    const steel = new T.MeshStandardMaterial({color:0xc1cbdf,roughness:.31,metalness:.38})
    const glass = new T.MeshStandardMaterial({color:0x18324c,roughness:.16,metalness:.38})
    const white = '#f2f6ff', ice = '#dbe7f8', blue = '#1847db', cobalt = '#123bb5'
    const dark = '#16233a', rubber = '#162032', hub = '#677990', orange = '#ff6821'
    function add(shape,color,x,y,z,rx=0,ry=0,rz=0) {
      const mesh = new T.Mesh(shape,material(color))
      mesh.position.set(x,y,z)
      mesh.rotation.set(rx,ry,rz)
      frame.add(mesh)
      return mesh
    }
    function box(color,x,y,z,w,h,d,r=0) {
      return add(r ? new T.RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d),color,x,y,z)
    }
    function disc(color,x,y,z,rad,len,axis='z',segments=32) {
      return add(new T.CylinderGeometry(rad,rad,len,segments),color,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?pi/2:0)
    }
    function solid(color,x,y,z,points,depth,bevel=.015) {
      const contour = new T.Shape()
      points.forEach(([u,v],i) => i ? contour.lineTo(u,v) : contour.moveTo(u,v))
      contour.closePath()
      return add(new T.ExtrudeGeometry(contour,{depth,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2}),color,x,y,z-depth/2)
    }
    function stripe(x,y,z,s,c=white) {
      for(const i of [-1,0,1]) solid(c,x+i*.47*s,y,z,[[-.36*s,-.45*s],[-.03*s,-.45*s],[.36*s,.45*s],[.03*s,.45*s]],.026,.004)
    }
    // Rounded concrete island, staggered paving joints, road paint and safety markings.
    box('#8aa5d9',0,-.395,0,10.93,.22,5.06,.1)
    box('#e2ebfa',0,-.22,0,11.08,.32,5.22,.12)
    box('#8a9db9',0,-.061,0,11.02,.12,4.09,.05)
    box('#56647e',0,-.038,0,11,.072,3.89,.03)
    for (const s of [-1,1]) {
      for(let j=0;j<11;j++) box('#e3ecfa',(j-5)*1.003,.021,s*2.26,.992,.18,.68,.028)
      box('#f9fbff',0,.001,s*1.75,10.95,.014,.055)
      for(let j=-5;j<=5;j++) box('#e0e9f9',j,.003,s*1.41,.50,.012,.045)
      for(const end of [-1,1]) for(let a=-1;a<2;a++) box(a===0?'#203969':'#ffb33a',end*(4.9+a*.23),-.205,s*2.614,.16,.112,.016).rotation.z=-.32
    }
    // Chassis, running boards and the under-ride guard.
    box(dark,.36,.66,0,8.34,.32,1.49,.06)
    box('#455574',1.17,.86,0,6.41,.095,1.95,.026)
    box('#1d345e',1.18,.95,0,6.49,.12,2.02,.022)
    box(hub,-2.66,.55,0,2.54,.35,1.68,.06)
    for(const s of [-1,1]) {
      box(steel,.52,.54,s*.85,2.95,.32,.27,.05)
      for (const x of [-.68,1.57]) box('#566686',x,.54,s*.994,.072,.34,.036,.01)
      for(const y of [.33,.55]) box('#d4dfed',.51,y,s*1,3.02,.078,.075,.015)
      for(let i=0;i<9;i++) box(i%3===0?orange:'#eaf0fc',-1.8+i*.75,.914,s*1.020,.27,.037,.024)
    }
    function wheels(x) {
      for (const s of [-1,1]) {
        const z = s*.89
        disc(rubber,x,.461,z,.462,.33)
        disc('#202d42',x,.461,z+s*.139,.394,.091)
        disc('#0c1724',x,.461,z+s*.183,.314,.02)
        disc(steel,x,.461,z+s*.2,.266,.026)
        disc('#51627c',x,.461,z+s*.217,.192,.023)
        disc('#bccbdd',x,.461,z+s*.24,.105,.043)
        for(let j=0;j<8;j++) {
          const a=j*pi/4
          disc('#1c3045',x+.151*Math.cos(a),.461+.151*Math.sin(a),z+s*.232,.025,.022,'z',8)
        }
      }
    }
    for(const x of [-3.23,-1.57,2.72,3.78]) wheels(x)
    // Corrugated container with corner castings, access doors and locking hardware.
    box(cobalt,1.15,2.044,0,6.37,2.078,1.99,.048)
    for(let j=0;j<28;j++){
      const x=-1.88+.224*j
      for (const s of [-1,1]) box(blue,x,2.04,s*1,.142,1.88,.096,.022)
      box('#2354ea',x,3.085,0,.145,.047,1.91,.019)
    }
    for(const s of [-1,1]){
      for(const y of [1.046,3.056]) box('#1748d1',1.15,y,s*1.016,6.5,.112,.112,.018)
      for(const x of [-2.023,4.326]){
        box('#143cab',x,2.04,s*1.013,.115,2.12,.122,.012)
        for(const y of [1.049,3.046]) {
          box('#0b2e8a',x,y,s*1.022,.151,.149,.148,.015)
          box('#5072b9',x,y,s*1.099,.069,.052,.007,.003)
        }
      }
      stripe(1.12,2.09,s*1.066,1.19)
      for(const x of [-1.6,3.86]) for(let j=0;j<3;j++) box('#b7d3ff',x,2.795-j*.084,s*1.051,j===0?.36:.24,.041,.013)
      for (const x of [-1.79,4.05]) box('#ffab1c',x,1.42,s*1.055,.144,.144,.012).rotation.z=pi/4
      box('#174ad2',4.371,2.04,s*.484,.078,1.88,.88,.024)
      for(const z of [.18,.754]) {
        disc(steel,4.425,2.04,s*z,.026,1.83,'y',10)
        for(const y of [1.21,1.62,2.42,2.88]) box('#c8d6ed',4.439,y,s*z,.054,.059,.092)
      }
      for (const z of [.26,.67]) box(steel,4.481,1.71,s*z,.042,.05,.24)
      box('#e7442a',4.44,.715,s*.803,.07,.18,.31,.025)
    }
    box('#223963',4.42,2.04,0,.044,1.91,.052)
    box(steel,4.516,.418,0,.11,.117,2.04,.022)
    // Cab with a raked screen, aerodynamic fairing, mirrors, steps and headlight lenses.
    box(white,-3.239,1.155,0,1.978,1.025,1.98,.122)
    box(white,-3.19,1.952,0,1.837,1.472,1.957,.131)
    box(white,-3.186,2.59,0,1.91,.323,2.022,.115)
    solid('#edf4ff',0,0,0,[[-4.015,2.705],[-3.764,2.905],[-3.382,3.01],[-2.403,3.01],[-2.325,2.707]],1.82,.042)
    box('#d4deef',-3.121,3.035,0,.77,.056,.97,.024)
    box('#f8fbff',-3.121,3.071,0,.68,.047,.91,.021)
    box(dark,-4.116,2.076,0,.152,.886,1.954,.062).rotation.z=-.084
    box(glass,-4.163,2.102,0,.106,.722,1.836,.044).rotation.z=-.084
    box('#435e78',-4.19,2.374,0,.039,.065,1.78,.016).rotation.z=-.084
    box(white,-4.119,2.579,0,.195,.109,2.014,.043)
    for(const s of [-1,1]){
      box('#dbe5f8',-3.40,1.415,s*.983,1.32,.522,.053,.019)
      solid(dark,0,0,s*.98,[[-4.12,1.717],[-4.049,2.473],[-2.793,2.473],[-2.793,1.802],[-3.039,1.802],[-3.539,1.717]],.058,.023)
      solid(glass,0,0,s*1.017,[[-4.044,1.776],[-3.985,2.414],[-2.867,2.414],[-2.867,1.862],[-3.104,1.862],[-3.544,1.776]],.024,.008)
      box('#314056',-3.058,2.131,s*1.043,.041,.628,.022)
      box('#334760',-2.921,1.595,s*1.03,.195,.052,.04,.012)
      box('#c6d5ec',-2.676,1.939,s*.988,.027,1.146,.032,.006)
      box(blue,-3.322,1.165,s*1.022,1.52,.071,.028,.01)
      stripe(-3.55,1.456,s*1.029,.295,blue)
      box(dark,-3.98,2.329,s*1.102,.055,.055,.331,.014)
      box(dark,-4.019,2.083,s*1.227,.173,.454,.145,.05)
      box(steel,-3.93,2.109,s*1.227,.019,.314,.098,.009)
      box('#111d30',-3.999,1.124,s*.996,.238,.101,.089,.019)
      box(orange,-4.03,1.134,s*1.044,.103,.051,.015)
      box(dark,-3.23,.759,s*.985,1.087,.435,.077,.15)
      box('#e8effa',-3.23,.994,s*1.022,1.11,.098,.121,.035)
      box(dark,-2.401,.936,s*.92,.22,1.22,.127,.047)
      for(const y of [.398,.547]) box(steel,-2.489,y,s*.925,.357,.068,.195,.014)
      box('#142337',-4.205,1.644,s*.418,.063,.045,.697).rotation.x=s*.064
      box('#1a2940',-4.26,.851,s*.792,.071,.248,.327,.02)
      box('#d9f6ff',-4.303,.891,s*.792,.02,.106,.286,.007)
      box('#ff8727',-4.306,.779,s*.792,.022,.062,.282,.006)
    }
    box('#eff5ff',-4.25,1.401,0,.074,.341,1.788,.033)
    box('#243247',-4.269,.952,0,.12,.545,1.133,.055)
    for(let i=0;i<4;i++) box('#60738b',-4.332,.781+.117*i,0,.032,.038,1.02,.009)
    box('#d4dfee',-4.227,.55,0,.202,.239,1.99,.041)
    box('#203049',-4.334,.512,0,.055,.147,1.226,.02)
    box('#ffbd37',-4.371,.522,0,.018,.104,.373,.008)
    // Safety cones, cartons, pallets and the loading strip.
    function cone(x,z) {
      box('#26354c',x,.148,z,.365,.069,.36,.025)
      add(new T.CylinderGeometry(.042,.15,.441,14),orange,x,.404,z)
      add(new T.CylinderGeometry(.078,.101,.089,14),white,x,.437,z)
    }
    for(const x of [-4.3,-3.34,1.42]) cone(x,2.24)
    for(const x of [-4.6,4.58]) cone(x,-2.2)
    function crate(x,y,z,w,h,d) {
      box('#d39857',x,y+h*.5,z,w,h,d,.022)
      box('#f4c88b',x,y+h+.004,z,w*.19,.013,d+.005)
      for(const s of [-1,1]) {
        box('#edc38b',x,y+h*.8,z+s*(d/2+.002),w*.19,h*.404,.01)
        box('#faf4e6',x-w*.24,y+h*.36,z+s*(d/2+.005),w*.282,h*.292,.012)
        for(let i=0;i<3;i++) box('#4e5f71',x-w*.29+i*w*.057,y+h*.36,z+s*(d/2+.013),.014,h*.209,.005)
      }
    }
    for(const x of [2.53,3.48,4.43]) box('#ad7642',x,.182,2.105,.165,.108,.866)
    for(const z of [1.827,2.112,2.4])box('#d3a164',3.48,.258,z,2.17,.072,.229)
    crate(2.902,.295,2.1,.896,.681,.78)
    crate(3.981,.295,2.106,1.14,.681,.805)
    crate(3.904,.979,2.126,.832,.532,.686)
    // Combine meshes with the same material. This keeps each view inexpensive.
    const buckets = new Map()
    frame.updateMatrixWorld(true)
    for (const mesh of frame.children) {
      const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
      geo.applyMatrix4(mesh.matrixWorld)
      if(!buckets.has(mesh.material)) buckets.set(mesh.material,[])
      buckets.get(mesh.material).push(geo)
    }
    for(const [paint, geometries] of buckets) {
      const obj = new T.Mesh(T.mergeGeometries(geometries),paint)
      obj.castShadow = true
      obj.receiveShadow = true
      scene.add(obj)
      for(const item of geometries) item.dispose()
    }
    frame.clear()
    buckets.clear()
    // Soft shadows at the points of contact supplement the directional light.
    function shadowTexture() {
      const image = document.createElement('canvas')
      image.width = image.height = 256
      const g = image.getContext('2d')
      const brush = g.createRadialGradient(128,128,0,128,128,128)
      brush.addColorStop(0,'rgba(7,20,50,1)')
      brush.addColorStop(.51,'rgba(7,20,50,.76)')
      brush.addColorStop(.83,'rgba(7,20,50,.16)')
      brush.addColorStop(1,'rgba(7,20,50,0)')
      g.fillStyle = brush
      g.fillRect(0,0,256,256)
      return new T.CanvasTexture(image)
    }
    const ao = shadowTexture()
    function contact(x,y,z,w,d,opacity) {
      const mat = new T.MeshBasicMaterial({map:ao,opacity,transparent:true,depthWrite:false})
      const plane = new T.Mesh(new T.PlaneGeometry(w,d),mat)
      plane.rotation.x = -pi/2
      plane.position.set(x,y,z)
      scene.add(plane)
    }
    contact(.03,.004,0,10.55,3.26,.64)
    for(const x of [-3.23,-1.57,2.72,3.78])for(const s of [-1,1])contact(x,.009,s*.932,1.45,.71,.76)
    for(const x of [-4.3,-3.34,1.42])contact(x,.118,2.24,.72,.58,.43)
    contact(3.47,.119,2.105,2.78,1.09,.48)
    const shadow = new T.Mesh(new T.PlaneGeometry(22,18),new T.ShadowMaterial({opacity:.135,color:0x223c69}))
    shadow.position.y = -.617
    shadow.rotation.x = -pi/2
    shadow.receiveShadow = true
    scene.add(shadow)
    const home = -.668
    const climb = .421
    let azimuth = home, elevation = climb, target = home, rise = climb, raf = 0
    let drag = null, selected = home
    function draw() {
      const flat = 24*Math.cos(elevation)
      const reach = 5.55*Math.abs(Math.sin(azimuth))+2.62*Math.abs(Math.cos(azimuth))
      camera.zoom = Math.min(1,4.21 / (reach*Math.sin(elevation)+1.59*Math.cos(elevation)))
      camera.updateProjectionMatrix()
      camera.position.set(Math.sin(azimuth)*flat,1.08+24*Math.sin(elevation),Math.cos(azimuth)*flat)
      camera.lookAt(0,1.08,0)
      renderer.render(scene,camera)
      renderer.shadowMap.autoUpdate = false
    }
    function size() {
      const ratio = Math.min(2,Math.max(1.5,window.devicePixelRatio||1))
      const w = Math.min(1440,Math.ceil(stage.clientWidth*ratio))
      renderer.setSize(Math.max(w,16), Math.max(Math.round(w*.65),10), false)
      draw()
    }
    function step() {
      raf=0
      const ease = reduced.matches ? 1 : drag ? .52 : .18
      azimuth += (target-azimuth)*ease
      elevation += (rise-elevation)*ease
      if(Math.abs(target-azimuth)+Math.abs(rise-elevation)>.001) raf=requestAnimationFrame(step)
      else { azimuth=target; elevation=rise }
      draw()
    }
    function schedule() { if(!raf) raf=requestAnimationFrame(step) }
    function turn(delta) {
      selected = delta ? selected + delta : home + Math.round((azimuth-home)/(2*pi))*2*pi
      target = selected
      rise = climb
      schedule()
    }
    canvas.setAttribute('aria-hidden','true')
    size()
    stage.appendChild(canvas)
    stage.tabIndex = 0
    stage.setAttribute('role','img')
    host.classList.add('rendered')
    poster.hidden = true
    controls.hidden = false
    const observer = new ResizeObserver(size)
    observer.observe(stage)
    stage.addEventListener('pointerdown',e=>{
      if(e.button!==0 || drag) return
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:azimuth,tilt:elevation}
      stage.setPointerCapture(e.pointerId)
      stage.classList.add('dragging')
    })
    stage.addEventListener('pointermove',e=>{
      if (drag && e.pointerId===drag.id) {
        target = selected = drag.start - (e.clientX-drag.x)/stage.clientWidth * pi * 1.75
        rise = Math.min(.55,Math.max(.21,drag.tilt+(e.clientY-drag.y)*.0028))
      } else if (!drag && e.pointerType==='mouse' && !reduced.matches) {
        const bounds=stage.getBoundingClientRect()
        target=selected+(.5-(e.clientX-bounds.left)/bounds.width)*.31
        rise=climb+((e.clientY-bounds.top)/bounds.height-.5)*.107
      } else return
      schedule()
    })
    stage.addEventListener('lostpointercapture',()=>{
      drag = null
      stage.classList.remove('dragging')
    })
    stage.addEventListener('pointerleave',()=>{
      if(!drag){target=selected;rise=climb;schedule()}
    })
    stage.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','Enter'].includes(e.key))return
      e.preventDefault()
      turn(e.key==='ArrowLeft' ? pi/6 : e.key==='ArrowRight' ? -pi/6 : 0)
    })
    controls.querySelector('.spin-left').onclick=()=>turn(pi/6)
    controls.querySelector('.spin-right').onclick=()=>turn(-pi/6)
    controls.querySelector('.spin-home').onclick=()=>turn(0)
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault()
      cancelAnimationFrame(raf)
      observer.disconnect()
      canvas.hidden=true
      poster.hidden=false
      controls.hidden=true
      stage.removeAttribute('tabindex')
      host.classList.remove('rendered')
    })
  }
  if('IntersectionObserver' in window) {
    const watch=new IntersectionObserver(entries=>{
      if (entries.some(entry=>entry.isIntersecting)) { watch.disconnect();boot() }
    },{rootMargin:'100px'})
    watch.observe(host)
  } else boot()
})()
