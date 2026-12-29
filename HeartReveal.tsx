import {useId, useLayoutEffect, useRef, type ReactNode} from 'react'
import './HeartReveal.css'

type Props = {
  children: ReactNode
  /** Desvio padrão como fração do lado menor. */
  blur?: number
  /** Fração da altura rolada até cobrir os cantos. Aumente para desacelerar. */
  distance?: number
}

export function HeartReveal({children, blur = .012, distance = .66}: Props) {
  const id = useId()
  const host = useRef<HTMLElement>(null)
  const heart = useRef<SVGPathElement>(null)
  const gaussian = useRef<SVGFEGaussianBlurElement>(null)

  useLayoutEffect(() => {
    const el = host.current!
    const stage = el.parentElement!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let last = ''

    function draw() {
      frame = 0
      if (motion.matches) {last="";return}
      const {width, height, top} = el.getBoundingClientRect()
      if (!height || !width) return
      const end = Math.min(1, Math.max(.05, distance))
      const p = Math.min(1, Math.max(0, -stage.getBoundingClientRect().top / ((stage.offsetHeight-height)*end)))
      const sigma = Math.min(width, height) * Math.max(0, blur)
      const key = [width,height,p].join('/')
      if (key === last) return
      last = key
      // A ponta nasce na base. Primeiro desenha a silhueta, depois amplia
      // e desce a ponta para que as laterais e o entalhe saiam da tela.
      const size = Math.min(width * .43, height * .38)
      const finish = Math.max(width * .85, height * .85) + 6 * sigma
      const t = Math.max(0, (p - .43) / .57)
      const zoom = t * t
      const scale = size * p / .43 + (finish - size / .43) * zoom
      const y = height + .76 * finish * zoom - height*.12*Math.sin(p*Math.PI)
      heart.current!.setAttribute('transform', 'translate('+width/2+' '+y+') scale('+scale+')')
      const fadeEnd = .62
      el.style.setProperty('--title-opacity', String(Math.min(1, Math.max(0, (fadeEnd-p)/.15))))
      gaussian.current!.setAttribute('stdDeviation', String(sigma))

      // Evita processar o filtro quando a tela já está coberta.
      const svg = heart.current!.ownerSVGElement!
      svg.style.visibility = p === 0 ? 'hidden' : 'visible'
      svg.querySelector('rect')!.setAttribute('mask', p === 1 ? 'none' : 'url(#mask'+id+')')
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(el);observer.observe(stage)
    window.addEventListener('scroll', schedule, {passive:true})
    motion.addEventListener('change', schedule)
    draw()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      motion.removeEventListener('change', schedule)
      cancelAnimationFrame(frame)
    }
  }, [blur, distance, id])

  return <section className="heart-reveal" ref={host}>
    <svg aria-hidden="true" focusable="false">
      <defs>
        <filter id={'blur'+id} filterUnits="userSpaceOnUse" x="-12%" y="-12%" width="124%" height="124%">
          <feGaussianBlur ref={gaussian}/>
        </filter>
        <mask id={'mask'+id} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
          <g filter={'url(#blur'+id+')'}>
            <path ref={heart} fill="white" d="M0 0 C-.17 -.18 -1 -.68 -1 -1.19 C-1 -1.78 -.33 -1.94 0 -1.47 C.33 -1.94 1 -1.78 1 -1.19 C1 -.68 .17 -.18 0 0Z"/>
          </g>
        </mask>
      </defs>
      <rect width="100%" height="100%" mask={'url(#mask'+id+')'}/>
    </svg>
    <div className="heart-title">{children}</div>
  </section>
}
