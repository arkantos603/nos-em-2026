import React,{useEffect,useRef} from 'react'

type Focus={x:number,y:number,r:number}
type Props={detail:string,focus:Focus,softness:number,portrait:string, photo:string, eye:{x:number,y:number,r:number},
  travel:number,glare:number,description:string}

function ease(a:number,b:number,t:number){
  const x=Math.max(0,Math.min(1,(t-a)/(b-a)))
  return x*x*(3-2*x)
}

export function EyeScroll({detail,focus,softness,portrait,photo,eye,travel,glare,description}:Props){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current!, section=canvas.parentElement!
    const surface=document.createElement('canvas')
    const patch=document.createElement('canvas')
    const screen=canvas.getContext('2d')!
    const ctx=surface.getContext('2d')!
    const [face,pair,macro]=[portrait,photo,detail].map(src=>{const img=new Image();img.src=src;return img})
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const style=getComputedStyle(section)
    const shade=style.getPropertyValue('--shade'), light=style.getPropertyValue('--light')
    let w=0,h=0,ready=false,disposed=false,frame=0,p=-1,last=0
    // A borda suave mantém a pele e a máscara originais fora do close.
    function prepareDetail(){
      patch.width=macro.width;patch.height=macro.height
      const c=patch.getContext('2d')!
      c.drawImage(macro,0,0)
      c.globalCompositeOperation='destination-in'
      c.translate(focus.x,focus.y)
      c.scale(focus.r*1.95,focus.r*1.38)
      const feather=c.createRadialGradient(0,0,.52,0,0,1)
      feather.addColorStop(0,'black');feather.addColorStop(1,'transparent')
      c.fillStyle=feather;c.fillRect(-8,-8,16,16)
    }
    // Pré-compõe a foto quando a tela muda. No scroll, só a máscara se abre.
    const finalPhoto=document.createElement('canvas')
    function preparePhoto(d:number){
      const landscape=true
      const W=landscape?pair.height:pair.width, H=landscape?pair.width:pair.height
      finalPhoto.width=canvas.width;finalPhoto.height=canvas.height
      const c=finalPhoto.getContext('2d')!
      c.scale(d,d)
      c.imageSmoothingQuality='high'
      function draw(target:CanvasRenderingContext2D,k:number,left:number,top:number){
        target.save()
        target.translate(left,top)
        if(landscape){target.translate(0,H*k);target.rotate(-Math.PI/2)}
        target.drawImage(pair,0,0,pair.width*k,pair.height*k)
        target.restore()
      }
      // Uma cópia pequena permite desfocar sem afetar o primeiro plano.
      const bg=document.createElement('canvas')
      bg.width=Math.ceil(w/6);bg.height=Math.ceil(h/6)
      const b=bg.getContext('2d')!
      const cover=Math.max((bg.width+36)/W,(bg.height+36)/H)
      b.filter='blur(10px)'
      draw(b,cover,(bg.width-W*cover)/2,(bg.height-H*cover)/2)
      c.drawImage(bg,0,0,w,h)
      const wash=c.createLinearGradient(0,0,0,h)
      wash.addColorStop(0,'#21112699');wash.addColorStop(.55,'#190e1b99');wash.addColorStop(1,'#08030afc')
      c.fillStyle=wash
      c.fillRect(0,0,w,h)
      // Limites em pixels CSS, sem ampliar além da resolução de origem.
      const cap=landscape?Math.min(1100/W,619/H):Math.min(619/W,1100/H)
      const k=Math.min(.92*w/W,.67*h/H,cap)
      c.shadowColor='#0009';c.shadowBlur=35*d
      draw(c,k,(w-W*k)/2,(h*.86-H*k)/2)
    }
    function resize(){
      if(!ready)return
      w=canvas.clientWidth;h=canvas.clientHeight
      const d=Math.min(devicePixelRatio,2)
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
      surface.width=canvas.width;surface.height=canvas.height
      ctx.scale(d,d)
      ctx.imageSmoothingQuality='high'
      preparePhoto(d)
      p=-1;request()
    }
    function paint(t:number){
      ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
      const center=ease(0,.38,t)
      const initial=Math.max(h/face.height,Math.min(w/face.width*1.16,h/face.height*1.38))
      const diagonal=Math.hypot(w,h)/2
      // A primeira aproximação centraliza o olhar. A segunda atravessa a íris.
      const mid=Math.max(initial,Math.min(w,h)*.19/eye.r)
      const s=initial*(mid/initial)**ease(0,.48,t)*(diagonal*1.34/(mid*eye.r))**ease(.38,.97,t)
      const x=w/2+(eye.x-face.width/2)*initial*(1-center)
      const y=h/2+(eye.y*initial-h*.5)*(1-center)
      const r=eye.r*s
      if(t<.96){
        const left=x-eye.x*s, width=face.width*s
        ctx.drawImage(face,left,y-eye.y*s,width,face.height*s)
        const edges=ctx.createLinearGradient(left,0,left+width,0)
        edges.addColorStop(0,shade);edges.addColorStop(.1,'transparent')
        edges.addColorStop(.89,'transparent');edges.addColorStop(1,shade)
        ctx.fillStyle=edges;ctx.fillRect(0,0,w,h)
      }
      // As duas imagens usam o mesmo centro e raio projetados.
      if(t>.21 && t<.96){
        const zoom=r/focus.r
        ctx.globalAlpha=ease(.21,.44,t)
        ctx.drawImage(patch,x-focus.x*zoom,y-focus.y*zoom,patch.width*zoom,patch.height*zoom)
        ctx.globalAlpha=1
      }
      const reveal=reduced.matches?t:ease(.49,.79,t)
      if(reveal>0){
        ctx.save()
        if(!reduced.matches){
          ctx.beginPath();ctx.arc(x,y,r*.94,0,Math.PI*2);ctx.clip()
        }
        ctx.globalAlpha=reveal
        ctx.drawImage(finalPhoto,0,0,w,h)
        const rim=ctx.createRadialGradient(x,y,r*.45,x,y,r*.95)
        rim.addColorStop(0,'transparent');rim.addColorStop(1,'rgba(0,20,10,.94)')
        ctx.globalAlpha=reveal*(1-ease(.68,.91,t))
        ctx.fillStyle=rim;ctx.fillRect(0,0,w,h);ctx.restore()
      }
      // Reflexo único durante a revelação.
      const phase=(t-.45)/.28
      if(phase>0 && phase<1){
        ctx.save();ctx.translate(x,y);ctx.scale(r,r)
        ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.clip()
        ctx.rotate(.32)
        const u=phase*3-1.5
        const beam=ctx.createLinearGradient(u-.47,0,u+.47,0)
        for(const [offset,a] of [[0,0],[.37,.22],[.41,.95],[.58,.7],[.62,.16],[1,0]]){
          beam.addColorStop(offset,'rgba('+light+','+a+')')
        }
        ctx.globalAlpha=glare*Math.sin(Math.PI*phase)
        ctx.fillStyle=beam;ctx.fillRect(-1,-1,2,2);ctx.restore()
      }
      // Perda de foco curta na travessia. A chegada volta à resolução nativa.
      const blur=softness*ease(.52,.67,t)*(1-ease(.67,.81,t))
      screen.filter=blur>.08?'blur('+blur*canvas.width/w+'px)':'none'
      screen.fillStyle=shade;screen.fillRect(0,0,canvas.width,canvas.height)
      screen.drawImage(surface,0,0)
      screen.filter='none'
    }
    function tick(now:number){
      frame=0
      const goal=Math.min(1,Math.max(0,-section.getBoundingClientRect().top/Math.max(1,section.offsetHeight-h)))
      if(p===goal)return
      const weight=1-Math.exp(-Math.min(40,now-last)/75)
      last=now
      p=reduced.matches?Number(goal>=.5):p<0?goal:p+(goal-p)*weight
      if(Math.abs(goal-p)<.0002)p=goal
      const progress=Math.min(1,p/.8)
      section.style.setProperty('--write',100*(1-ease(.77,.97,p))+'%')
      paint(progress)
      if(!reduced.matches&&p!==goal)request()
    }
    function request(){if(ready&&!frame)frame=requestAnimationFrame(tick)}
    const observer=new ResizeObserver(resize)
    observer.observe(canvas)
    Promise.all([face.decode(),pair.decode(),macro.decode()]).then(()=>{
      if(!disposed){prepareDetail();ready=true;resize()}
    }).catch(()=>{canvas.replaceWith('Não foi possível carregar as imagens.')})
    window.addEventListener('scroll',request,{passive:true})
    reduced.addEventListener('change',resize)
    return ()=>{disposed=true;ready=false;observer.disconnect();cancelAnimationFrame(frame)
      window.removeEventListener('scroll',request);reduced.removeEventListener('change',resize)}
  },[detail,focus,softness,portrait,photo,eye,travel,glare])
  return <section className="eye" style={{height:(travel+1)*100+'dvh'}}>
    <canvas ref={ref} role="img" aria-label={description}/>
    <div className="answer"><span>Todos os que vimos juntos</span></div>
  </section>
}
