import {useLayoutEffect, useRef, useState} from 'react'

type Props = {
  paths: readonly string[]
  label: string
  viewBox?: string
  duration?: number
  color?: string
  width?: string
  thickness?: number
  replay?: string
}

function Traco({paths,label,viewBox='0 0 400 110',duration=1550,
  color='currentColor',width='min(48vw, 760px)',thickness=4.6,
  replay='Desenhar novamente'}: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const [run,restart] = useState(0)
  useLayoutEffect(()=>{
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const strokes = Array.from(svg.current!.querySelectorAll('path'))
    const lengths = strokes.map(p=>p.getTotalLength()+thickness)
    const total = lengths.reduce((a,b)=>a+b,0)
    let animations: Animation[] = []
    function play(){
      animations.forEach(a=>a.cancel())
      if(motion.matches || duration<=0 || !total) return
      let delay=0
      animations=strokes.map((p,i)=>{
        const size=lengths[i]
        p.style.strokeDasharray=String(size)
        // Cada traço recebe tempo proporcional ao comprimento.
        const time=duration*size/total
        const animation=p.animate([{strokeDashoffset:String(size),opacity:0},
          {strokeDashoffset:String(size*.99),opacity:1,offset:.01},
          {strokeDashoffset:'0',opacity:1}],
          {duration:time,delay,fill:'backwards'})
        delay+=time
        return animation
      })
    }
    play()
    motion.addEventListener('change',play)
    return ()=>{
      animations.forEach(a=>a.cancel())
      motion.removeEventListener('change',play)
    }
  },[run,paths,duration,thickness,viewBox])
  return <button className="signature" type="button" aria-label={label+'. '+replay} onClick={()=>restart(n=>n+1)}>
    <svg ref={svg} viewBox={viewBox} aria-hidden="true" style={{width,maxWidth:'100%',height:'auto',display:'block'}} fill="none" stroke={color}
      strokeWidth={thickness} strokeLinecap="round" strokeLinejoin="round">
      {paths.map((d,i)=><path key={i} d={d} transform={i<prefix.length?'translate(4 7) scale(.91)':'translate(355 0)'}/>)}
    </svg>
  </button>
}

// Traços da dedicatória, seguidos do nome original do anexo.
const prefix=[
'M57 32 C94 -12 39 10 19 45 C0 78 28 88 64 52',
'M80 47 C78 32 46 67 61 72 C75 78 93 39 78 43 C67 47 80 69 100 45',
'M100 45 L85 73 Q125 17 109 58 L102 73 Q145 15 127 60 Q116 90 151 51',
'M199 49 C199 28 158 70 174 73 Q184 75 202 43 C177 85 204 73 219 45',
'M219 45 L204 73 Q244 17 228 58 L221 73 Q264 15 246 60 Q235 90 269 51',
'M286 47 C284 32 252 67 267 72 C281 78 299 39 284 43 C273 47 286 71 307 42',
'M307 42 C313 30 295 49 323 44 C301 72 312 85 340 52',
'M344 68 Q350 74 335 89'
]
const nome = [
'M61 28C86 -14 6 19 30 38C49 51 72 57 39 75C8 94 -11 66 24 59',
'M55 65C88 54 80 34 63 51C42 80 76 79 93 44Q62 103 112 44Q86 94 130 54',
'M146 28C174 4 186 -3 170 28L145 82M142 55Q170 39 207 44M222 9Q187 68 194 74Q201 78 220 56',
'M247 47C242 27 205 67 221 74Q234 78 250 43Q224 91 263 52',
'M263 52L252 75Q292 17 276 58L269 75Q312 15 294 60Q283 90 317 51',
'M334 47C332 32 300 67 315 72C329 78 347 39 332 43C321 47 334 71 355 42',
'M355 42C361 30 343 49 371 44C349 72 360 85 393 49'
]
const assinatura=[...prefix,...nome]
export function Assinatura(){
 return <Traco paths={assinatura} label="Com amor, Seu Hamor" viewBox="0 0 762 107" color="var(--red)" duration={2850} width="min(79vw, 58svh, 530px)" thickness={4.3}/>
}
