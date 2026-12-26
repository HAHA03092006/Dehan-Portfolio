// The document scrolls normally. All scenes share a moving horizon.
(() => {
  const scenes = [...document.querySelectorAll('.scene')]
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const fine = matchMedia('(pointer:fine)')
  const root = document.documentElement
  const port = document.querySelector('.harbor')
  const ship = port.querySelector('.vessel')
  const quay = port.querySelector('.quay')
  const tide = port.querySelector('.tide')
  const directions = [...document.querySelectorAll('nav a')]
  const prev = document.getElementById('previous')
  const next = document.getElementById('next')
  const clamp = v => Math.max(0,Math.min(1,v))
  const smooth = n => (n*n*(3-2*n))
  const horizon = [0,0,.65,.67,.69,.69,.69,.69,.72,.03]
  let current=-1,scheduled=false,mouseX=0,mouseY=0,sx=0,sy=0
  let start=performance.now(), begin=true, active=null, last='', size=0, lastScroll=-1, disabled=false

  function measure(){
    size = scenes[0].getBoundingClientRect().height
    lastScroll=-1;last=''
    request()
  }
  function updateIndex(index){
    if(index===current)return
    current=index
    scenes.forEach((section,i)=>section.classList.toggle('active',i===index))
    const target=index===0?'#home':index<4?'#contents':index<scenes.length-1?'#projects':'#contact'
    for(const a of directions){
      if(a.hash===target)a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    }
    prev.disabled=index===0
    next.disabled=index===scenes.length-1
    document.getElementById('current-page').textContent=String(index+1).padStart(2,'0')
  }
  function request(){
    if(!scheduled){scheduled=true;requestAnimationFrame(draw)}
  }
  function draw(time) {
    scheduled=false
    if(!size)return
    const reduced=motion.matches
    const distance= Math.min(scenes.length-1,Math.max(0,scrollY/size))
    const index=Math.round(distance), frac=distance%1, left=Math.floor(distance)
    const p=distance-index
    const lerp=reduced?horizon[index]:horizon[left]+(horizon[Math.min(left+1,scenes.length-1)]-horizon[left])*smooth(frac)
    updateIndex(index)
    if(lastScroll!==distance) {
      lastScroll=distance
      scenes.forEach((s,i)=>{
        const local=i-distance
        const amount = reduced ? 1 : smooth(clamp((.73-Math.abs(local))/.58))
        s.style.setProperty('--show',amount.toFixed(3))
        s.style.setProperty('--travel',Math.max(-1,Math.min(1,local)).toFixed(4))
        s.style.setProperty('--shift',reduced?'0px':(-local*size*.36).toFixed(2)+'px')
        s.style.setProperty('--pitch',reduced?'0deg':(local*-18).toFixed(2)+'deg')
        s.style.pointerEvents = reduced||Math.abs(local)<.51?'auto':'none'
      })
      root.style.setProperty('--depth',lerp.toFixed(4))
      root.style.setProperty('--contents',clamp(1-Math.abs(distance-1)).toFixed(4))
    }
    sx += (mouseX-sx)*.14; sy += (mouseY-sy)*.14
    if(reduced){sx=0;sy=0}
    const intro = begin && !reduced ? clamp((time-start)/1400) : 1
    const move = 1-Math.pow(1-intro,3)
    if(intro>=1) begin=false
    const lowering = lerp*.49 + (1-move)*.18
    const depth = reduced?0:distance
    const X = sx * 1.1
    root.style.setProperty('--angle',(sx*5).toFixed(2)+'deg')
    quay.style.transform = 'translate3d('+(-X-.95*Math.sin(depth*1.89))+'%,'+(lowering*100+sy*.38)+'%,0)'
    tide.style.transform = 'translate3d('+(-2*X-1.5*Math.sin(depth*1.4))+'%,'+(lowering*100+sy*.38)+'%,0)'
    ship.style.setProperty('--level',String(lowering*100+sy*.38))
    ship.style.transform = 'translate3d('+(-sx*8+9*Math.sin(depth*1.5))+'%,'+(-sy*2)+'%,0)'
    port.querySelector('.sun').style.transform='translate(-50%,'+(-50+lerp*290)+'%)'
    const float= Math.abs(mouseX-sx)+Math.abs(mouseY-sy)>.003&&!reduced
    const wanted=scenes[index].querySelector('.hero-word .metal, .goodbye .metal')
    if(wanted!==active||reduced){
      if(active)active.querySelector('canvas')?.remove()
      active=reduced?null:wanted;last=''
    }
    if(active && !disabled && window.Silver && Math.abs(p)<.68) {
      const w=Math.min(1920,Math.round(active.clientWidth*Math.min(2,Math.max(1.3,devicePixelRatio))))
      const h=Math.round(w*active.clientHeight/active.clientWidth)
      const rise = Math.max(begin && !index ? (1-intro):0,clamp((Math.abs(p)-.04)*1.42))
      const args=[active.dataset.metal,w,h,rise,sx,sy+p*.55,0]
      const stamp=args.join(',')
      if(last!==stamp&&w&&h) {
        last=stamp
        try {
          const canvas=window.Silver.render(...args)
          if(canvas&&canvas.parentElement!==active){canvas.setAttribute('aria-hidden','true');active.append(canvas)}
          if(!canvas)disabled=true
        } catch(e) {
          disabled=true;active.querySelector('canvas')?.remove()
          console.warn('Static title selected', e.message)
        }
      }
    }
    if(begin||float)request()
  }
  function go(index) {
    const scene=scenes[index]
    if(!scene||document.querySelector('dialog[open]'))return
    history.replaceState(null,'','#'+scene.id)
    scene.scrollIntoView({behavior:motion.matches?'instant':'smooth'})
  }
  prev.addEventListener('click',()=>go(current-1))
  next.addEventListener('click',()=>go(current+1))
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open],nav.open'))return
    const cmd={ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}
    if(cmd[e.key]){e.preventDefault();go(current+cmd[e.key])}
  })
  document.addEventListener('pointermove',e=>{
    if(!fine.matches||motion.matches||document.querySelector('dialog[open]'))return
    mouseX=(e.clientX/innerWidth-.5)*1.8;mouseY=(e.clientY/innerHeight-.5)*1.6;request()
  },{passive:true})
  document.documentElement.addEventListener('pointerleave',()=>{mouseX=0;mouseY=0;request()})
  window.addEventListener('scroll',request,{passive:true})
  window.addEventListener('resize',measure)
  document.addEventListener('portfoliochange',measure)
  motion.addEventListener('change',measure)
  document.fonts.ready.then(measure)
  if(location.hash && location.hash!=='#home')begin=false
  measure()
})()
