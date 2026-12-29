import {Assinatura} from "./fx/Assinatura"
import React,{useRef,useState,useLayoutEffect,useEffect,type ReactNode} from 'react'
import {bounceCards,mountGrid,mountSwap,mountWave,paths,criarTunel} from './fx/originals'
import {Galeria} from './fx/Galeria'
import {Carousel} from './fx/Carousel'
import {Mural} from './fx/Mural'
import {MaskedLines} from './fx/MaskedLines'
import {Maquina} from './fx/Maquina'
import {april,chat,films,img,july,eye,may,slides,tunnel,wall,wave,ending} from './story'
import './fx/gallery.css'
import './fx/tunnel.css'
import './fx/wave.css'
import './fx/cards.css'
import './fx/swap.css'

const clamp=(x:number)=>Math.min(1,Math.max(0,x))

const phase=(p:number,n:number)=>Math.min(n-1,Math.floor(p*n))
const hold=(v:number)=>Math.floor(v)+smooth((v%1-.24)/.52)
const smooth=(p:number)=>clamp(p)**2*(3-2*clamp(p))
// Cada cena mede o próprio percurso. A mesma função desenha a ida e a volta.
export function Reel({length,theme='',children}:{length:number,theme?:string,children:(p:number)=>ReactNode}){
 const ref=useRef<HTMLElement>(null)
 const [p,update]=useState(0)
 useLayoutEffect(()=>{
  const el=ref.current!
  let frame=0,old=-1
  function draw(){
   frame=0
   const box=el.getBoundingClientRect()
   const v=clamp(-box.top/Math.max(1,box.height-el.firstElementChild!.clientHeight))
   if(old!==v){old=v;update(v)}
  }
  function request(){if(!frame)frame=requestAnimationFrame(draw)}
  const ro=new ResizeObserver(request);ro.observe(el)
  addEventListener('scroll',request,{passive:true})
  draw()
  return ()=>{cancelAnimationFrame(frame);ro.disconnect();removeEventListener('scroll',request)}
 },[])
 return <section ref={ref} className={'reel '+theme} style={{height:(100+length)+'svh'}}><div className="screen">{children(p)}</div></section>
}
import {Card} from './paper'
import {EyeScroll} from './EyeScroll'
const months=['Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
const first=[0,3,5,8,10,11,12,15,16,17,21,22]
function Cinema({m}:{m:number}){
 const group=films.slice(first[m],first[m+1])
 return <section className="cinema" aria-label={'Cinema de '+months[m]}>
 <div><small>{months[m]} · Cinema</small><em>Dois lugares</em><small>Fileira J　♡　M</small></div>
 <div className="tickets">{group.map(f=><figure key={f.id}><img style={{aspectRatio:f.id===40?"2 / 3":"16 / 9"}} loading="lazy" src={f.image} alt={f.title}/><figcaption>{f.title}</figcaption></figure>)}</div>
 <p>{['Uma mordida no dedo no primeiro. Nosso primeiro beijo no segundo, sexta-feira 13. No terceiro filme, vi você chorando pela primeira vez.','Uma foto que você me roubou e me colocou na sua geladeira.','Nossa primeira voltinha depois do Mario. O melhor filme do ano. E Michael Jackson bem trajados "p AU".','Vigiaram a gente durante o filme. O terror mais divertido que já assisti.','Você dormiu. E eu ainda tinha a melhor companhia do mundo.','Amigo estou aqui...','Um filme bom como o esperado. O pior filme do ano. Um filme inesperadamente bom.','Um dia depois do Zoobotânico.','O dia em que saímos do shopping e vivemos um filme de terror.','O mês em que mais vimos filmes(aproveitar quando é de graça).','A última sessão do ano.'][m]}</p>
 </section>
}
function Games(){
 const stack=useRef<HTMLDivElement>(null)
 useEffect(()=>mountSwap(stack.current!),[])
 return <section className="games"><div><small>Março　/　Player 01 + 02</small><h2>A melhor<br/>dupla<span>.</span></h2><p>Zeramos Goof Troop e Overcooked! 2. Já o quebra-cabeça… eu tentei, cof cof...</p></div>
 <div className="swap" ref={stack} data-width="420" data-height="300" data-delay="1950" data-duration="860" data-distance="36" data-offset="27"><div className="deck">{[100,96,101].map((n,i)=><article key={n}><img src={img(n)} alt=""/>{['Overcooked! 2','Goof Troop','Quebra-cabeça'][i]}</article>)}</div></div></section>
}
function Ribbon({ids,month,lines}:{ids:number[],month:string,lines:string[]}){
 return <Reel length={210} theme="ribbon">{p=><>
 <small>{month} · Chocolate e doritos, remédio e denguinho</small>
 <div>{ids.map((n,i)=>{const d=i-p*(ids.length-1);return <img loading="lazy" key={n} alt="" src={img(n)} style={{transform:'translate('+d*114+'%,'+Math.sin(d*1.3)*20+'%) rotate('+(Math.cos(d)*7)+'deg)'}}/>})}</div>
 <h2 key={phase(p,3)}>{lines[phase(p,3)]}</h2></>}</Reel>
}
export function Night(){
 return <Reel length={215} theme="night">{p=>{
 const count=phase(p,6)
 return <>{count===5&&<img className="full sunrise" alt="" src={img(50)}/>}
 <div className="thread"><small>5 de fevereiro · A primeira conversa</small>
 {count===0?<h2>Eu só ia dar<br/><em>boa noite.</em></h2>:count===5?<div className="reveal"><h2>No dia seguinte,</h2><p>eu já queria te chamar pra comer um calzone. Nem sabia aonde vendia.</p></div>:<div className="messages">
 {chat.slice(0,count).map((line,i)=><div className={i>1?'her':'me'} key={i}>{line}</div>)}</div>}
 </div></>
 }}</Reel>
}
export function March(){
 return <><Reel length={160} theme="love">{p=><>
 <div className="orbit">{[44,47,42,43,46,45].map((n,i)=>{
 const a=(i/3+p*.38)*Math.PI
 return <img key={n} src={img(n)} alt="" style={{left:50+46*Math.cos(a)+'%',top:50+45*Math.sin(a)+'%',rotate:Math.cos(a)*14+'deg'}}/>
 })}</div>
 <small>19 de fevereiro</small><h2>O primeiro<br/><em style={{opacity:smooth(p*3+.1)}}>eu te amo.</em></h2>
 <p>O meu veio quando vi que você guardou todos os ingressos, o seu depois do baile de máscaras.</p></>}</Reel>
 <Cinema m={0}/><Games/>
 <Ribbon ids={[94,95,97,93,90,86,89,82,84]} month="Março" lines={['Feliz dia da minha mulher.','Conheci Codó e Vegeta. A gente virou artista por uma noite.','Parque, cinema e a caminhada em que conheci a sua família.']}/>
 </>
}
export function April(){
 return <><Cinema m={1}/><Reel length={300} theme="april">{p=><><small>Abril · Mais uma voltinha?</small>
 <Galeria itens={april} passo={phase(p,april.length)}/><p>{['Um mês completo de experiências.','Em março, zeramos o Overcooked! 2. Em abril, foi a vez do primeiro Overcooked! e várias outras DLCs, e você viciou em The Sims 3.','Do casamento direto pro nosso primeiro show.','No domingo, Michael. E depois, a saudade à distância.'][phase(p,april.length)]}</p></>}</Reel></>
}
export function Movies(){
 return <><Cinema m={2}/><section className="maystrip"><small>Maio · Depois da sessão</small><h2>Hockéi de mesa e depois pizza.</h2>
 <div>{[76,70,71,79,74,72,76,70,71,79,74,72].map((n,i)=><img key={i} alt="" src={img(n)}/>)}</div></section><Reel length={165} theme="cinematic">{p=><>{may.map(([id,date,title,txt],i)=>{
 const progress=2*p-.4-i
 const reveal=i===0?1:smooth((progress+.8)/.6)
 return <div className="film" key={id} style={{clipPath:'inset('+(1-reveal)*100+'% 0 0)'}}>
 <div className="wash" style={{backgroundImage:'url('+img(id)+')'}}/><img src={img(id)} className="full sharp" alt=""/>
 <div className="caption" style={{transform:'translateY('+(1-reveal)*100+'%)'}}><small>{date}</small><h2>{title}</h2><p>{txt}</p></div></div>
 })}</>}</Reel></>
}
export function Proposal(){
 return <><Reel length={180} theme="ask paper">{p=><><small>22 de maio · O pedido</small><Card open={smooth((p-.12)/.58)}/><h2 style={{opacity:smooth((p-.72)*5)}}>Você disse sim.</h2></>}</Reel>
 <Cinema m={3}/>
 <Reel length={230} theme="route">{p=><>
 <small>Junho · Nosso primeiro Dia dos Namorados</small>
 <div className="passport">{[64,66,63,67,60,65,61,62].map((n,i)=><img key={n} src={img(n)} alt="" style={{transform:'translateY('+(1-smooth((p*8-i+1.7)/1.7))*120+'svh) rotate('+(i%2?6:-7)+'deg)'}}/>)}</div>
 <div className="journey"><h2>{p<.42?'Dia 12, nós dois.':p<.72?'Comemoramos em Codó':'Comemoramos em Teresina'}</h2>
 <svg viewBox="0 0 400 75"><path d="M5 46Q70 -15 151 39T258 29C265 -4 225 4 241 32S332 80 395 21" fill="none" stroke="currentColor" pathLength="1" strokeDasharray="1" strokeDashoffset={1-p} strokeWidth="2"/></svg>
 <p>{p<.42?'Depois vieram Brasil e Marrocos e o nosso segundo show.':p<.72?'Dia 24. Aniverssário do meu amor e mais uma vitória do Brasil.':'Dia 27. Eu comemoraria o seu dia com você em qualquer lugar do mundo.'}</p></div></>}</Reel>
 <Cinema m={4}/></>
}
export function July(){
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{
 const host=ref.current!;let dispose:(()=>void)|undefined
 const observer=new IntersectionObserver(entries=>{
 if(entries[0].isIntersecting&&!dispose)dispose=bounceCards(host,[53,54,52,58,57].map((id,i)=>({src:img(id),alt:'Foto '+(i+1),x:[-83,-41,0,41,83][i],y:[-6,3,4,3,-6][i],angle:[-12,-5,2,7,13][i],crop:'32%'})),{stagger:.12})
 })
 observer.observe(host);return ()=>{observer.disconnect();dispose?.()}
 },[])
 return <><section className="fan paper"><small>Julho · TCC aprovado</small><h2>Meu orgulho!</h2><div ref={ref} className="bounce"/><p>Primeiro comemoramos sua aprovação. Uma semana depois, foi a vez de cantar parabéns pra Olívia.</p></section>
 <Reel length={185} theme="roll">{p=><div className="strip" style={{transform:'translateX('+(-hold(p*(july.length-1))*100)+'%)'}}>{july.map(([id,t,b],i)=><figure key={id} style={{opacity:1-.64*clamp(Math.abs(hold(p*(july.length-1))-i))}}><img src={img(id)} alt=""/><figcaption>{t}</figcaption><p>{b}</p></figure>)}</div>}</Reel></>
}
export function August(){
 return <><Cinema m={5}/><Reel length={115} theme="gift">{p=><>
 {[19,33,31].map((n,i)=><img key={n} alt="" src={img(n)} style={{clipPath:'inset(0 '+(100-100*smooth(p*3-i+1))+'% 0 0)'}}/>)}
 <div><small>Agosto · Dia dos Pais</small><h2>Um presente que você escondeu bem.</h2><p>Entre Homem-Aranha e Insaciável, um presente seu e uma saída só nossa.</p></div></>}</Reel>
 <section className="typing"><small>Nosso dicionário</small><h2>Quantas formas de dizer que <em>eu te amo?</em></h2><Maquina prefixo="Eu" frases={['te amo.','te amo muito.','… tinhamu.']} leitura={1800}/></section>
 <Reel length={125} theme="voices">{p=><><div className="letters" style={{transform:'rotate(-7deg) translateY('+(10-p*20)+'%)'}}><Mural colunas={wall} duracoes={[50,39,53]}/></div><h2>tinhamu.</h2></>}</Reel></>
}
export function September(){
 const ref=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>mountWave(ref.current!,wave.map((n,i)=>({src:img(n),alt:'Memória '+(i+1),ratio:1.35,zoom:1,x:50,y:32})),{paths,heights:[148,148,148,148,148,148,148,148,148,126,101,76],duration:.27}),[])
 return <div className="paper"><section className="award"><small>28 de agosto · Minha formatura</small><MaskedLines lines={['O diploma era meu.','A comemoração, nossa.']}/><p>Do antes ao depois, eu quero lembrar dessa noite com você.</p></section>
 <div className="wave" ref={ref}/>
 <Cinema m={6}/>
 <Reel length={195} theme="thread2">{p=><>
 <svg viewBox="0 0 1000 600" preserveAspectRatio="none">{Array.from({length:100},(_,i)=>{
 const path='M-5 40C300 630 820 -90 624 102S120 94 270 391S788 180 1005 550'
 return <path key={i} d={path} stroke={'hsl('+(360-i*1.4)+' 82% 52%)'} strokeWidth="5" strokeLinecap="round" fill="none" pathLength="100" strokeDasharray="1.05 101" strokeDashoffset={-i} opacity={clamp(100*p-i)}/>
 })}</svg>
 {[131,132,134,128,129,130].map((n,i)=><img key={n} alt="" src={img(n)} style={{left:[16,48,84,15,53,85][i]+'%',top:[16,13,19,78,84,76][i]+'%',transform:'translate(-50%,-50%) rotate('+(i%2?8:-7)+'deg) scale('+(.35+.65*smooth(p*5-i*.69+.55))+')'}}/>)}
 <small>Setembro · Unravel Two</small><h2>Dois fios, um só nó.</h2><p>Uma arte no banheiro em Codó, do churrasco ao Zoobotânico. E no meio disso tudo, zeramos mais um jogo juntos.</p>
 </>}</Reel><Cinema m={7}/></div>
}
export function October(){
 return <><Reel length={280}>{p=><><Carousel slides={slides} step={phase(p,slides.length)}/><small className="oct">Outubro</small></>}</Reel>
 <Reel length={120} theme="medal">{p=><>
 <div className="medalart">{[122,126,117].map((n,i)=><img src={img(n)} alt="" key={n} style={{transform:'translateX('+((i-1)*86*smooth(p*1.6))+'%) rotate('+((i-1)*13*p)+'deg)'}}/>)}</div>
 <h2>O pódio da Olívia.</h2><p>Do treino até a medalha do Caça Kids. E a gente na torcida.</p></>}</Reel>
 <Cinema m={8}/>
 <Reel length={115} theme="birthday">{p=><>
 <small>Novembro · 06 a 09</small><h2>Meu aniversário.</h2>
 <div>{[103,116,104].map((n,i)=><figure key={n} style={{transform:'translateY('+(1-smooth(p*3-i+.95))*105+'svh) rotate('+(i-1)*7+'deg)'}}><img src={img(n)} alt=""/><figcaption>{['Obrigado pela surpresa','Rodízio de sushi','Mais comilança'][i]}</figcaption></figure>)}</div></>}</Reel>
 <Reel length={175} theme="party">{p=><>
 {[107,108,109,110,111,112,113].map((n,i)=>{const t=p*6-i;return <img key={n} alt="" src={img(n)} style={{transform:'translate('+(-t*99)+'%,'+(t*t*9)+'%) rotate('+(-t*12)+'deg)',zIndex:10-Math.round(Math.abs(t)*2),filter:'brightness('+(1-.43*clamp(Math.abs(t)))+')'}}/>})}
 <small>19 de novembro · Pré-internato</small></>}</Reel><Cinema m={9}/>
 <Reel length={180} theme="tree">{p=><>
 {Array.from({length:62},(_,i)=><i key={i} style={{left:i*37%100+'%',top:(i*23+p*80)%100+'%',animationDelay:-i*.31+'s'}}/>)}
 <small>Dezembro · A formatura da Olívia e o nosso Natal</small>
 <div>{[35,36,37,38,39].map((n,i)=><img alt="" key={n} src={img(n)} style={{transform:'translate('+((i-2)*clamp(p*1.45)*78)+'%,'+(Math.abs(i-2)*p*14)+'%) rotate('+((i-2)*11*p)+'deg)',zIndex:5-Math.abs(i-2)}}/>)}</div>
 <h2>O nosso dezembro.</h2><p>Dessa vez foi a Olívia quem se formou. Comemoramos nosso natal juntos antes de ficarmos separados.</p></>}</Reel>
 <Cinema m={10}/></>
}
function Globe({step}:{step:number}){
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>mountGrid(ref.current!),[])
 // Passos intermediários para giros rápidos, sem bloquear a rolagem da página.
 const current=useRef(0),last=useRef(0)
 useEffect(()=>{
  let timer=0
  function move(){
   const delay=380-(performance.now()-last.current)
   if(current.current===step)return
   if(delay>0){timer=window.setTimeout(move,delay);return}
   current.current+=Math.sign(step-current.current)
   last.current=performance.now()
   const el=ref.current!
   if(el.getBoundingClientRect().bottom<0||el.getBoundingClientRect().top>=innerHeight)current.current=step
   el.dispatchEvent(new CustomEvent('choose',{detail:current.current}))
   if(current.current!==step) timer=window.setTimeout(move,380)
  }
  move()
  return ()=>clearTimeout(timer)
 },[step])
 return <div className="grid" data-scale=".81" ref={ref} tabIndex={0} data-items={JSON.stringify(films)}><canvas aria-label="Arraste para girar os filmes"/><h2/><p/></div>
}
export function November(){
 const ref=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>criarTunel(ref.current!,tunnel.map(n=>({src:img(n),alt:'Nós dois'})),{camadas:tunnel.length/4,passo:50,suavidade:.45,intervalo:1.4,tamanho:.25}),[])
 return <><section className="inter"><small>Nossa sessão · 2026</small><h2>22 filmes juntos.</h2><p>Eu lembro de uma mordida, de um beijo, das vezes em que chorou e daquela que dormiu. Quando eu reparei, ir pro cinema se tornou uma das minhas coisas preferidas.</p></section>
 <Reel length={1510}>{p=><Globe step={phase(p,22)}/>}</Reel>
 <section className="inter"><h2>O meu filme favorito?</h2></section>
 <EyeScroll {...eye}/>
 <section className="inter promise"><small>De fevereiro a dezembro</small><h2>Nem uma semana sem você.</h2><p>Eu prometi que iamos nos ver pelo menos uma vez por semana. E consegui cumprir a minha promessa o ano inteiro.</p></section>
 <div className="tunel" ref={ref}/></>
}
export function Final(){
 return <Reel length={300} theme="end paper">{p=><><img className="full last" src={img(34)} alt="" style={{opacity:.25*smooth((p-.68)*3)}}/><small>Dezembro · Para Mayara</small>
 <div className="letter">{ending.map((t,i)=><p key={i} style={{opacity:.1+.9*smooth((p-i*.215+.06)*6),transform:'translateY('+(1-smooth((p-i*.215+.06)*6))*18+'px)'}}>{t}</p>)}</div>
 <div style={{opacity:smooth((p-.8)*6)}}><div className="signSlot">{p>=.87&&<Assinatura/>}</div><a href="#capa">Voltar ao começo</a></div></>}</Reel>
}
