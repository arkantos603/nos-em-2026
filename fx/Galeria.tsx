import {useEffect,useState, type CSSProperties} from 'react'

type Item = {titulo:string, fotos:string[], frases:string[]}
// Posições finais em em e ângulo dos seis bilhetes, na ordem de queda.
const destinos = [[-1.14,-.73,-11],[1.08,-.66,9],[-.14,-.37,5],
  [1.3,-.02,-8],[-1.28,.06,8],[.12,.33,-5]]

export function Galeria({itens,passo}:{itens:Item[],passo:number}) {
  const [ativo,abrir]=useState(-1)
  useEffect(()=>abrir(passo),[passo])
  useEffect(()=>{
    const fechar=(e:KeyboardEvent)=>{if(e.key==="Escape") abrir(-1)}
    document.addEventListener("keydown",fechar)
    return ()=>document.removeEventListener("keydown",fechar)
  },[])
  return <div className="galeria" onPointerLeave={e=>{
    if(e.pointerType==='mouse') abrir(-1)
  }} onClick={e=>{if(e.target===e.currentTarget) abrir(-1)}}
  onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) abrir(-1)}}>
    {itens.map(({titulo,fotos,frases},i)=>
      <button key={titulo} aria-expanded={ativo===i}
        onPointerMove={e=>{if(e.pointerType==='mouse') abrir(i)}}
        onClick={e=>abrir(ativo===i && e.nativeEvent instanceof PointerEvent && e.nativeEvent.pointerType==='mouse'?i:ativo===i?-1:i)}>
        <span className="espaco">
          <span className="pilha">{fotos.map((src,j)=>
            <img key={src} src={src} alt="" style={{'--j':j} as CSSProperties}/>)}</span>
        </span>
        <span className="titulo">{titulo}
          {ativo===i && frases.slice(0,6).map((texto,j)=>{
            const [x,y,r]=destinos[j]
            return <span className="queda" key={j} style={{
              '--x':x+'em','--y':y+'em','--r':r+'deg','--j':j
            } as CSSProperties}><span>{texto}</span></span>
          })}
        </span>
      </button>)}
  </div>
}
