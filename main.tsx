import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/oooh-baby/latin-400.css'
import '@fontsource/dm-sans/latin-400.css'
import {HeartReveal} from './HeartReveal'
import {EyeScroll} from './EyeScroll'
import {cover,eye,img} from './story'
import {Night,March,April,Movies,Proposal,July,August,September,October,November,Final} from './scenes'
import './eye.css'
import './style.css'
import './journey.css'

function App(){
 const audio=useRef<HTMLAudioElement>(null),used=useRef(false)
 function play(){
  const a=audio.current!
  if(used.current)return
  used.current=true
  a.volume=.6
  a.play().catch(()=>{used.current=false})
 }
 useEffect(()=>{
  const cover=document.querySelector<HTMLElement>('#capa')!
  function scroll(){
   const p=scrollY/innerHeight
   cover.style.setProperty('--fly',String(Math.min(1,p*1.25)))
  }
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('visible',e.isIntersecting)),{threshold:.15})
  document.querySelectorAll('.award,.inter,.fan,.typing,.spread').forEach(el=>observer.observe(el))
  addEventListener('scroll',scroll,{passive:true});scroll()
  return ()=>{removeEventListener('scroll',scroll);observer.disconnect()}
 },[])
 return <>
 <audio ref={audio} preload="auto" src="./1.mp3" onEnded={e=>{const a=e.currentTarget;a.src=a.src.endsWith('/1.mp3')?'./2.mp3':'./1.mp3';used.current=false;play()}}/>
 <main><div id="capa"><HeartReveal blur={.009} distance={.95}>
 <div className="album paper">
 <svg className="threadline" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
 <path d="M-10 520C170 401 223 610 341 434 S366 221 468 158 C515 132 536 203 493 190 S439 86 564 -15M894 923C898 803 1090 775 1002 656 S924 740 1080 617 S1190 431 1450 425"/>
 </svg>
 {cover.map((n,i)=><figure key={i} className={'print print'+i}><img src={img(n)} alt="João e Mayara"/></figure>)}
 <div className="title"><h1>Nós<span>em 2026</span></h1>
 <svg className="ink" viewBox="0 0 270 57" aria-hidden="true"><path d="M3 43Q90 8 212 20Q93 14 24 49M239 43C235 27 207 15 216 9Q225 2 236 22C258 -17 276 6 240 44"/></svg></div>
 <button type="button" className="start" onClick={()=>{
  play()
  const target=document.getElementById('noite')!.getBoundingClientRect().top
  const y=scrollY,begin=performance.now()
  function run(time:number){
   const p=Math.min(1,Math.max(0,(time-begin)/2400))
   window.scrollTo({top:y+target*p*p*(3-2*p),behavior:'instant'})
   if(p<1) requestAnimationFrame(run)
  }
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)window.scrollTo({top:y+target,behavior:'instant'})
  else requestAnimationFrame(run)
 }}><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="none" stroke="currentColor"/><path fill="currentColor" d="M13 10L23 16 13 22Z"/></svg>Iniciar jornada</button>
 </div>
 </HeartReveal></div>
 <div id="noite"><Night/></div><March/><April/><Movies/><Proposal/><July/><August/><September/><October/><November/><Final/>
 </main></>
}
createRoot(document.getElementById('root')!).render(<App/>)
