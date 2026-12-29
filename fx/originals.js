import {gsap} from "gsap"
// Amostras [topo, esquerda, direita] no espaço de referência de 496 × 282.
// Coordenadas horizontais incluem 24 unidades de margem do vídeo.
// Cada linha vai da saída pelo topo à entrada pela base.
const paths = [
  [[-148,160,290],[-114,212,376],[-60,209,401],[-35,198,402],[27,157,379],[88,112,334],[115,96,316],[167,84,289],[219,103,282],[282,145,290]],
  [[-148,165,290],[-84,210,372],[-36,215,397],[36,191,388],[90,157,355],[177,110,289],[238,116,265],[282,146,265]],
  [[-148,140,264],[-110,180,314],[-85,192,340],[-20,219,392],[66,207,392],[116,180,362],[185,139,302],[238,128,268],[282,152,262]],
  [[-148,145,265],[-117,134,281],[-92,149,312],[-20,194,389],[40,213,420],[63,213,422],[128,193,394],[214,148,318],[282,122,254]],
  [[-148,132,270],[-125,104,257],[-88,118,296],[-25,161,368],[32,197,417],[58,208,431],[129,212,428],[189,190,386],[282,145,302]],
  [[-148,122,248],[-122,104,241],[-79,114,276],[-12,158,345],[48,204,401],[124,240,432],[168,240,421],[205,230,396],[282,180,315]],
  [[-148,156,263],[-109,110,248],[-87,109,258],[-38,124,292],[0,146,324],[71,208,395],[137,253,432],[195,265,426],[250,253,386],[282,235,350]],
  [[-148,143,268],[-109,119,272],[-65,102,280],[-23,108,302],[18,130,334],[62,168,376],[111,214,420],[146,242,440],[219,277,446],[282,260,392]],
  [[-148,208,334],[-91,128,302],[-70,112,300],[-11,99,312],[39,120,342],[85,157,380],[128,200,417],[211,274,460],[260,296,450],[282,287,425]],
  [[-123,303,393],[-97,210,326],[-62,174,308],[-17,142,293],[24,132,293],[57,138,304],[79,152,318],[140,206,368],[187,262,410],[233,304,434],[282,324,432]],
  [[-98,302,376],[-60,245,339],[-11,196,308],[27,170,290],[62,160,284],[106,170,294],[148,202,324],[179,236,352],[203,266,374],[263,332,420],[282,342,420]],
  [[-74,310,371],[-48,293,369],[5,246,338],[41,210,310],[90,181,286],[125,178,283],[161,197,298],[184,217,316],[205,241,335],[246,295,376],[282,332,402]]
];
// Interpolação cúbica com tangente nula nas inversões de sentido.
function sample(points, y, axis) {
  const slope = i => (points[i+1][axis] - points[i][axis]) / (points[i+1][0] - points[i][0]);
  function tangent(i) {
    if (!i || i === points.length - 1) return 0;
    const a = slope(i-1), b = slope(i);
    return a*b <= 0 ? 0 : 2*a*b/(a+b);
  }
  const end = points.findIndex(p => p[0] >= y);
  if (end < 0) return points.at(-1)[axis];
  if (!end) return points[0][axis];
  const i = end-1, span = points[end][0]-points[i][0];
  const t = (y-points[i][0])/span;
  return points[i][axis] + (points[end][axis]-points[i][axis])*t*t*(3-2*t)
    + span*t*(1-t)*((1-t)*tangent(i)-t*tangent(end));
}

function mountWave(root, items, {paths, heights = [148], amplitude = 1, duration = .32}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const frames = items.map(({src, alt = '', ratio = 1.5, zoom = 1, x = 50, y = 50}, i) => {
    const frame = document.createElement('figure');
    frame.className = 'wave-frame';
    frame.style.setProperty('--factor', (heights[i] || 148)/148);
    frame.style.setProperty('--focus', x + '% ' + y + '%');
    frame.style.setProperty('--zoom', zoom);
    const image = new Image();
    image.alt = alt;
    image.src = src;
    frame.append(image);
    root.insertBefore(frame, root.querySelector('[data-end]'));
    return { frame, ratio, path: paths[i % paths.length] };
  });

  const state = { position: 0 };
  let width, unit, center, layout;
  function draw() {
    frames.forEach(({frame, path}, i) => {
      const {top, height, full} = layout[i];
      if (reduced.matches) {
        frame.style.transform = frame.style.clipPath = '';
        return;
      }
      // Leva a passagem pelo centro da tela à mesma fase em qualquer orientação.
      const y = (top - state.position - center)/unit + 141;
      const left = sample(path,y,1), right = sample(path,y,2);
      const visible = full;
      const limit = (width-visible)/2;
      const offset = gsap.utils.clamp(-limit, limit, ((left+right)/2-272)*width/496*amplitude);
      // A janela recorta a foto sem esticar os rostos.
      const inset = (full-visible)/2;
      frame.style.clipPath = 'inset(0 '+inset+'px)';
      frame.style.transform = 'translate3d('+offset+'px,0,0)';
    });
    root.style.transform = reduced.matches ? '' : 'translateY('+gsap.utils.clamp(-80,80,scrollY-state.position)+'px)';
  }
  const follow = gsap.quickTo(state, 'position', {
    duration, ease: 'power2.out', onUpdate: draw
  });
  function measure() {
    follow.tween.pause();
    root.style.transform = '';
    width = root.clientWidth;
    center = innerHeight/2;
    unit = (frames[0]?.frame.getBoundingClientRect().height || 148)/(heights[0] || 148);
    layout = frames.map(({frame,ratio,path}) => {
      const {top,height} = frame.getBoundingClientRect();
      const full = Math.min(width*.75,height*.84);
      return {top:top+scrollY,height,full};
    });
    frames.forEach(({frame},i) => frame.style.width = layout[i].full+'px');
    state.position = scrollY;
    draw();
  }
  function scroll() {
    if (reduced.matches) return;
    follow(scrollY, state.position);
    draw();
  }
  const observer = new ResizeObserver(measure);
  observer.observe(root);
  reduced.addEventListener('change', measure);
  window.addEventListener('resize',measure);
  window.addEventListener('scroll', scroll, { passive: true });
  measure();
  return () => {
    observer.disconnect();
    reduced.removeEventListener('change', measure);
    window.removeEventListener('resize',measure);
    window.removeEventListener('scroll', scroll);
    follow.tween.kill();
    root.style.transform = '';
    frames.forEach(({frame}) => frame.remove());
  };
}
function criarTunel(root, fotos, config) {
  const {camadas, passo, suavidade, intervalo, tamanho} = config
  const palco = document.createElement('div')
  palco.className = 'palco'
  root.append(palco)
  root.style.setProperty('--curso', (camadas-1)*passo+'svh')
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)')
  const grupos = Array.from({length: Math.ceil(fotos.length/4)}, (_,i)=>
    Array.from({length:Math.min(4,fotos.length-i*4)},(_,j)=>{
      const n = i*4+j
      const foto = fotos[n]
      const img = new Image()
      img.src = foto.src
      img.alt = foto.alt
      
      palco.append(img)
      return img
    })
  )
  const estado = {p:0}
  let largura, raioX, raioY, percurso
  function pintar(){
    grupos.forEach((grupo,i)=>{
      // A perspectiva projeta cada foto com escala 1/d.
      const d = 1+(i-estado.p)*intervalo
      const alpha = gsap.utils.clamp(0,1,(6.8-d)/4.6) * gsap.utils.clamp(0,1,(d-.13)/.24)
      grupo.forEach((img,j)=>{
        img.style.opacity = alpha
        if(!alpha) return
        const x = [0,raioX,0,-raioX][j]
        const y = [-raioY,0,raioY,0][j]
        img.style.transform = 'translate3d('+ (x-largura/2)+'px,'+(y-largura*11/18)+'px,'+900*(1-d)+'px)'
      })
    })
  }
  function atualizar(imediato=false){
    if(reduzido.matches) return
    const p = gsap.utils.clamp(0,1,-root.getBoundingClientRect().top/percurso)*(camadas-1)
    gsap.killTweensOf(estado)
    if(imediato===true){estado.p=p; pintar()}
    else gsap.to(estado,{p,duration:suavidade,ease:'power3.out',onUpdate:pintar})
  }
  function medir(){
    gsap.killTweensOf(estado)
    if(reduzido.matches) return
    const w = palco.clientWidth, h = palco.clientHeight
    largura = Math.min(h*tamanho,w*.164)
    raioX = Math.min(w*.346,largura*2.22)
    raioY = Math.min(h*.25,largura*1.56)
    percurso = Math.max(1,root.offsetHeight-h)
    grupos.flat().forEach(img=>img.style.width=largura+'px')
    atualizar(true)
  }
  const observer = new ResizeObserver(medir)
  observer.observe(palco)
  reduzido.addEventListener('change',medir)
  window.addEventListener('scroll',atualizar,{passive:true})
  medir()
  return ()=>{
    observer.disconnect()
    window.removeEventListener('scroll',atualizar)
    reduzido.removeEventListener('change',medir)
    gsap.killTweensOf(estado)
    palco.remove()
    root.style.removeProperty('--curso')
  }
}
function mountSwap(root) {
  const deck = root.querySelector('.deck')
  const button = document.createElement("button")
  const cards = [...deck.children]
  if (cards.length < 2) { button.hidden = true; return }
  const d = root.dataset
  const width = +d.width || 520, height = +d.height || 440
  const dx = +(d.distance ?? 64), dy = +(d.offset ?? 40)
  const duration = (+d.duration || 1150) / 1000
  // Intervalo entre inícios. Evita que duas trocas se sobreponham.
  const period = Math.max(duration, (+d.delay || 1500) / 1000)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const on = (target, type, fn) => target.addEventListener(type, fn, {signal:events.signal})
  let stopped = false, hover = false, timeline
  Object.assign(deck.style,{width:width+'px',height:height+'px'})
  const resize = new ResizeObserver(() => {
    const n = cards.length - 1
    deck.style.setProperty('--scale',Math.min(1,root.clientWidth / (width * (root.clientWidth > root.clientHeight * .75 ? 1.95 : 1.4)),
      root.clientWidth * .92 / (width + 2*n*Math.abs(dx)),
      root.clientHeight * .76 / (height + 2*n*Math.abs(dy) + 55)))
  })
  resize.observe(root)
  const slot = i => ({x:i*dx,y:-i*dy,z:-i*+(d.depth ?? 85),
    skewY:+(d.skew ?? 6),zIndex:cards.length-i})
  function arrange() {
    cards.forEach((card,i) => {
      gsap.set(card,slot(i))
      card.inert = i !== 0
    })
  }
  function cycle() {
    const [front,...rest] = cards
    const ease = d.easing || 'elastic.out(1,0.65)'
    timeline = gsap.timeline({onComplete(){
      cards.push(cards.shift())
      arrange()
      cycle()
    }})
    // A queda começa após o repouso. Os outros avançam em cascata.
    const start = period-duration
    timeline.to(front,{y:+d.drop || height*1.16,duration:duration*.39,ease:'power2.inOut'},start)
    rest.forEach((card,i) => {
      const {zIndex,...position} = slot(i)
      timeline.to(card,{...position,duration:duration*.55,ease},
        start+duration*(.18+.12*i/rest.length))
    })
    // Só inverter as camadas quando a frente já passou pela base.
    const back = slot(rest.length)
    timeline.set(front,{zIndex:0},start+duration*.39)
      .to(front,{x:back.x,y:back.y,z:back.z,ease,duration:duration*.57},start+duration*.43)
    sync()
  }
  function sync() {
    timeline?.paused(stopped || hover || document.hidden)
    button.dataset.stopped = stopped || reduced.matches
    button.setAttribute('aria-label',reduced.matches ? 'Próximo card' :
      stopped ? 'Retomar animação' : 'Pausar animação')
  }
  function reset() {
    timeline?.kill()
    timeline = null
    arrange()
    if (!reduced.matches) cycle()
    sync()
  }
  on(button,'click',()=>{
    if (reduced.matches) { cards.push(cards.shift()); arrange() }
    else stopped = !stopped
    sync()
  })
  if (d.pauseOnHover === 'true') {
    on(deck,'pointerenter',e=>{ if(e.pointerType==='mouse'){ hover=true; sync() } })
    on(deck,'pointerleave',()=>{ hover=false; sync() })
  }
  on(document,'visibilitychange',sync)
  on(reduced,'change',reset)
  reset()
  return () => { events.abort(); resize.disconnect(); timeline?.kill()
    cards.forEach(card=>{card.inert=false; gsap.set(card,{clearProps:'transform,zIndex'})})
  }
}
function bounceCards(root, items, options = {}) {
  const cfg = { interactive:true, delay:0, stagger:.08, duration:1,
    ease:'elastic.out(1,.5)', spread:80, wave:.055, ...options }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const narrow = matchMedia('(max-width:600px) and (orientation:portrait)')
  const controller = new AbortController()
  const on = (target, event, fn) => target.addEventListener(event, fn, {signal:controller.signal})
  let active = -1
  const cards = items.map(item => {
    const card = document.createElement('button')
    card.className = 'bounce-card'
    card.type = 'button'
    card.disabled = !cfg.interactive
    const img = new Image()
    img.src = item.src
    img.alt = item.alt
    img.style.objectPosition = '50% ' + (item.crop || '50%')
    card.append(img)
    root.append(card)
    return card
  })
  const images = cards.map(card => card.firstChild)

  function select(index, instant = false) {
    if (index === active && !instant) return
    active = index
    // O espaço extra é menor em retrato para manter as pontas visíveis.
    const spread = narrow.matches ? Math.min(37, cfg.spread) : cfg.spread
    cards.forEach((card,i) => {
      const item = items[i]
      const shift = index < 0 ? 0 : Math.sign(i-index)*spread
      card.style.zIndex = i === index ? cards.length : i
      card.setAttribute('aria-pressed', String(i === index))
      gsap.killTweensOf(card)
      const pose = {xPercent:item.x + shift, yPercent:i === index ? 0 : item.y,
        rotation:i === index ? 0 : item.angle}
      if (instant || motion.matches) gsap.set(card, pose)
      else gsap.to(card, {...pose, duration:.42, ease:'back.out(1.25)',
        delay:index < 0 ? 0 : Math.max(0,Math.abs(i-index)-1)*cfg.wave})
    })
  }
  select(-1,true)
  // Escala na imagem e deslocamento no botão permitem interação durante a entrada.
  if (!motion.matches) gsap.from(images, {scale:0, delay:cfg.delay,
    duration:cfg.duration, stagger:cfg.stagger, ease:cfg.ease})
  on(motion,'change',()=>{
    gsap.killTweensOf(images)
    gsap.set(images,{scale:1})
    select(active,true)
  })
  on(narrow,'change',()=>select(active,true))
  if (cfg.interactive) {
    cards.forEach((card,i)=>{
      on(card,'pointerenter',e=>{if(e.pointerType==='mouse') select(i)})
      on(card,'focus',()=>{if(card.matches(':focus-visible')) select(i)})
      on(card,'click',e=>{
        if(e.pointerType==='mouse' || e.detail===0) select(i)
        else select(active===i ? -1 : i)
      })
    })
    on(root,'pointerleave',e=>{if(e.pointerType==='mouse') select(-1)})
    on(root,'focusout',e=>{if(!root.contains(e.relatedTarget)) select(-1)})
    on(document,'pointerdown',e=>{if(!cards.includes(e.target)) select(-1)})
    on(root,'keydown',e=>{if(e.key==='Escape') select(-1)})
  }
  return () => {
    controller.abort()
    gsap.killTweensOf([...cards,...images])
    cards.forEach(card=>card.remove())
  }
}
function mountGrid(root){
 const items=JSON.parse(root.dataset.items), canvas=root.querySelector('canvas')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const controller=new AbortController()
 const listen=(target,event,fn)=>target.addEventListener(event,fn,{signal:controller.signal})
 // Ganho do gesto, amortecimento por segundo, rapidez do encaixe e zoom durante o giro.
 const gain=2.65, friction=4.7, snap=19, zoom=.36, radius=.195
 // Alongamento máximo e tempo de resposta do arraste em segundos.
 const stretch=.36, follow=.052
 let pendingX=0,pendingY=0,flowX=0,flowY=0,travelX=0,travelY=0,warp
 const unit=v=>v.map(n=>n/Math.hypot(...v))
 const dot=(v,w)=>v.reduce((s,x,i)=>s+x*w[i],0)
 // Icosaedro com um vértice adicional no meio de cada aresta.
 const phi=(1+Math.sqrt(5))/2, points=[]
 for(const a of [-1,1]) for(const b of [-phi,phi])
   points.push(unit([0,a,b]),unit([a,b,0]),unit([b,0,a]))
 for(let i=0;i<12;i++)for(let j=0;j<i;j++)
   if(dot(points[i],points[j])>.44) points.push(unit(points[i].map((x,k)=>x+points[j][k])))
 points.sort((a,b)=>b[2]-a[2])
 const ids=points.map((_,i)=>i%items.length)
 // Distribui títulos diferentes ao redor do primeiro disco.
 points.forEach((v,i)=>{if(v[2]>.8&&i&&items.length>1) ids[i]=1+(i-1)%(items.length-1)})
 const gl=canvas.getContext('webgl2',{alpha:false})
 const ctx=gl?null:canvas.getContext('2d')
 let program,center,fade,frame,scale=1,W,H,base,active=-1,drag,goal=null,vx=0,vy=0,last=0,depth=1
 const textures=[]
 if(gl){
  program=gl.createProgram()
  function attach(type,source){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,'#version 300 es\n'+source)
   gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader)
   gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER,`
   uniform vec3 c;
   uniform vec2 size;
   out vec2 xy;
   void main(){
    vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
    xy=c.xy+corner*.28;
    gl_Position=vec4(xy*size,0.,1.);
   }`)
  // Projeta cada pixel na superfície da esfera e mede sua posição no disco tangente.
  attach(gl.FRAGMENT_SHADER,`
   precision highp float;
   in vec2 xy;
   uniform vec3 c;
   uniform sampler2D photo;
   uniform float shade;
   uniform mat2 inverseWarp;
   out vec4 color;
   void main(){
    float z=1.-dot(xy,xy);
    if(z<0.)discard;
    vec3 p=vec3(xy,sqrt(z));
    if(dot(c,p)<.95)discard;
    vec3 right=normalize(vec3(1.-c.x*c.x/(1.+c.z),-c.x*c.y/(1.+c.z),-c.x));
    vec2 uv=vec2(dot(p,right),-dot(p,cross(c,right)))/${radius};
    uv=inverseWarp*uv;
    float r=length(uv);
    float aa=max(.001,fwidth(r));
    vec3 rgb=texture(photo,uv*.5+.5).rgb;
    color=vec4(rgb*(.55+.45*c.z)*shade,1.-smoothstep(1.-aa,1.,r));
   }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  center=gl.getUniformLocation(program,'c')
  warp=gl.getUniformLocation(program,"inverseWarp")
  fade=gl.getUniformLocation(program,"shade")
  frame=gl.getUniformLocation(program,'size')
 }
 const images=items.map((item,i)=>{
  const img=new Image()
  img.onload=()=>{
   const side=Math.round(Math.min(img.width,img.height)*(item.crop??1))
   const tile=document.createElement('canvas')
   tile.width=tile.height=Math.min(side,640)
   tile.getContext('2d').drawImage(img,(img.width-side)*(item.focus??.5),(img.height-side)*(item.vertical??0),side,side,0,0,tile.width,tile.height)
   // Títulos nas cópias exibidas nos discos. As fotos originais ficam intactas.
   const design={
    49:['PRIMATA','#ff3931','900 118px Arial'],
    48:['O MORRO DOS|VENTOS UIVANTES','#ffd978','bold 67px Georgia'],
    102:['PÂNICO 7','#fff','900 116px Arial'],
    91:['CASAMENTO|SANGRENTO 2','#ed2835','bold 79px Georgia'],
    5:['DEVORADORES|DE ESTRELAS','#fff','bold 65px monospace'],
    78:['OBSESSÃO','#fff','900 105px Arial'],
    29:['HOMEM-ARANHA|UM NOVO DIA','#ff4132','italic 900 74px Arial'],
    127:['V E R I T Y','#ff4933','bold 82px Georgia'],
    40:['VINGADORES|DOUTOR DESTINO','#d6e4db','italic 900 76px Arial']
   }[item.id]
   if(design){
    const c=tile.getContext('2d'),[label,color,font]=design, lines=label.split('|')
    c.scale(tile.width/640,tile.width/640)
    const shade=c.createLinearGradient(0,325,0,590)
    shade.addColorStop(0,'transparent');shade.addColorStop(1,'#000e')
    c.fillStyle=shade;c.fillRect(0,325,640,320)
    c.font=font;c.textAlign='center';c.fillStyle=color
    c.shadowBlur=item.id===78?21:8;c.shadowColor=item.id===78?'#ff841d':'#000'
    lines.forEach((line,k)=>{
     const y=lines.length===1?490:429+k*68
     if(item.id===29){c.strokeStyle='#103776';c.lineWidth=9;c.strokeText(line,320,y,420);if(k)c.fillStyle='#ffd349'}
     if(k&&[29,40].includes(item.id))c.font='italic 900 45px Arial'
     c.fillText(line,320,y,k?390:460)
    })
   }
   if(gl){
    textures[i]=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,textures[i])
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tile)
    gl.generateMipmap(gl.TEXTURE_2D)
   }else textures[i]=tile
   draw()
  }
  img.src=window.gridAssets?.[item.image]||item.image
  return img
 })
 function draw(){
  scale=base*depth/radius
  if(gl){
   gl.clear(gl.COLOR_BUFFER_BIT)
   gl.uniform2f(frame,2*scale/W,2*scale/H)
  }else ctx.clearRect(0,0,W,H)
  points.forEach(([x,y,z],i)=>{
   const tex=textures[ids[i]]
   if(z<-.2||!tex)return
   const light=1-.87*Math.max(0,(depth-.65)/.35)*Math.min(1,(1-Math.min(1,z))*10)
   // Velocidade angular no plano tangente local de cada imagem.
   const radial=(x*flowX+y*flowY)/(1+z)
   const dx=z*flowX+x*radial,dy=-(z*flowY+y*radial)
   const speed=Math.hypot(dx,dy)
   const u=dx/(speed||1),v=dy/(speed||1)
   const amount=stretch*Math.tanh(speed/3.3)
   const a=1+amount,b=1-.28*amount
   if(gl){
    const k=1/a-1/b
    gl.uniformMatrix2fv(warp,false,[1/b+k*u*u,k*u*v,k*u*v,1/b+k*v*v])
    gl.uniform1f(fade,light)
    gl.uniform3f(center,x,y,z)
    gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
   }else if(z>0){
    const r=base*depth
    ctx.save()
    ctx.globalAlpha=light
    ctx.translate(W/2+x*scale,H/2-y*scale)
    ctx.transform(1-x*x/(1+z),x*y/(1+z),x*y/(1+z),1-y*y/(1+z),0,0)
    ctx.transform(b+(a-b)*u*u,(a-b)*u*v,(a-b)*u*v,b+(a-b)*v*v,0,0)
    ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.clip()
    ctx.drawImage(tex,-r,-r,2*r,2*r);ctx.restore()
   }
  })
 }
 function resize(){
  const d=Math.min(devicePixelRatio,2)
  W=canvas.width=Math.round(canvas.clientWidth*d)
  H=canvas.height=Math.round(canvas.clientHeight*d)
  base=Math.min(W/H>1.4?Math.min(H*.335,W*.189):Math.min(W*.41,H*.215),H*.4)*Number(root.dataset.scale||1)
  gl?.viewport(0,0,W,H)
  draw()
 }
 function rotate(dx,dy){
  const angle=Math.hypot(dx,dy)
  if(!angle)return
  travelX+=dx;travelY+=dy
  const a=dx/angle,b=dy/angle,s=Math.sin(angle),c=Math.cos(angle)
  for(const v of points){
   const t=v[0]*a+v[1]*b,delta=t*(c-1)+v[2]*s
   v[0]+=a*delta;v[1]+=b*delta;v[2]=v[2]*c-t*s
  }
 }
 function nearest(id){
  return points.reduce((best,p,i)=>(id==null||ids[i]===id)&&(best<0||p[2]>points[best][2])?i:best,-1)
 }
 function show(i){
  active=ids[i]
  const item=items[active]
  root.querySelector('h2').textContent=item.title
  root.dataset.poster=item.id;root.querySelector("h2").animate([{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}],{duration:320})
  root.querySelector('p').textContent=item.description
  root.classList.remove('busy')
 }
 let raf=0
 function start(){
  root.classList.add('busy')
  if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}
 }
 function tick(now){
  const dt=Math.min(.06,Math.max(.001,(now-last)/1000))
  last=now
  const reduced=motion.matches
  travelX=travelY=0
  const response=reduced?1:1-Math.exp(-dt/follow)
  rotate(pendingX*response,pendingY*response)
  pendingX*=1-response;pendingY*=1-response
  if(!drag&&goal==null){
   const f=Math.exp(-friction*dt)
   if(!reduced)rotate(vx*(1-f)/friction,vy*(1-f)/friction)
   vx*=f;vy*=f
   if(reduced||(Math.hypot(vx,vy)<.55&&Math.hypot(pendingX,pendingY)<.008)){
    rotate(pendingX,pendingY)
    pendingX=pendingY=0
    goal=nearest()
   }
  }
  let done=false
  if(goal!=null){
   const [x,y,z]=points[goal],angle=Math.atan2(Math.hypot(x,y),z)
   done=reduced||angle<.001
   const step=angle*(done?1:1-Math.exp(-snap*dt))
   const dir=Math.atan2(y,x)
   rotate(-Math.cos(dir)*step,-Math.sin(dir)*step)
  }
  // Filtra o deslocamento real por quadro, incluindo a inércia após soltar.
  const smoothing=1-Math.exp(-dt/.065)
  flowX=reduced?0:flowX+(travelX/dt-flowX)*smoothing
  flowY=reduced?0:flowY+(travelY/dt-flowY)*smoothing
  const target=reduced||goal!=null?1:zoom
  depth+=(target-depth)*(reduced?1:1-Math.exp(-(target===1?8:13)*dt))
  if(done&&depth>.998){
   flowX=flowY=0;depth=1;if(active!==ids[goal])show(goal);root.classList.remove("busy");raf=0
  }else raf=requestAnimationFrame(tick)
  draw()
 }
 listen(canvas,'pointerdown',e=>{
  if(drag||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
  pendingX=pendingY=0;goal=null;vx=vy=0;start()
 })
 listen(canvas,'pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  const k=gain/Math.min(canvas.clientWidth,canvas.clientHeight)
  const x=(e.clientX-drag.x)*k,y=(drag.y-e.clientY)*k
  const dt=Math.max(.016,(e.timeStamp-drag.time)/1000)
  pendingX+=x;pendingY+=y
  vx=.55*vx+.45*x/dt;vy=.55*vy+.45*y/dt
  Object.assign(drag,{x:e.clientX,y:e.clientY,time:e.timeStamp})
 })
 function release(e){
  if(drag?.id!==e.pointerId)return
  const f=e.type==='pointerup'?Math.min(1,4/Math.hypot(vx,vy))*Math.exp((drag.time-e.timeStamp)/65):0
  vx*=f;vy*=f;drag=null
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,type,release)
 listen(root,'keydown',e=>{
  if(drag||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  pendingX=pendingY=0
  const delta=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1
  goal=nearest(((ids[goal]??active)+delta+items.length)%items.length)
  start()
 })
 listen(root,'choose',e=>{if(!drag){pendingX=pendingY=vx=vy=0;goal=nearest(e.detail);show(goal);start()}})
 const observer=new ResizeObserver(resize)
 observer.observe(root);resize();show(nearest())
 return ()=>{
  controller.abort();observer.disconnect();cancelAnimationFrame(raf)
  images.forEach(img=>img.onload=null)
  if(gl){textures.forEach(tex=>gl.deleteTexture(tex));gl.deleteProgram(program)}
 }
}
export {mountGrid, bounceCards, mountSwap, criarTunel, mountWave, paths}
