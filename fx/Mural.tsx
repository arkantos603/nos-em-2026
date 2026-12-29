import {useState, type CSSProperties} from 'react'
import './mural.css'

type Mensagem = {nome:string; texto:string; direita:boolean}

// Duração de uma volta em segundos. O atraso negativo desloca o início das colunas.
export function Mural({colunas, duracoes=[186,158,207]}:{
  colunas:Mensagem[][]; duracoes?:number[]
}) {
  const [pausa,setPausa]=useState(false)
  const alternar=()=>setPausa(p=>!p)
  return <section className="mural" aria-label="Mensagens" data-pausa={pausa}
    onPointerUp={e=>{if(e.pointerType!=='mouse') alternar()}}>
    <button aria-label="Pausar movimento" aria-pressed={pausa}
      onClick={e=>{if(e.detail===0) alternar()}}/>
    {colunas.map((lista,c)=>
      <div className="trilha" key={c} style={{
        '--tempo':duracoes[c%duracoes.length]+'s','--inicio':-([0.8,2.6,0.5][c]??0)+'s'
      } as CSSProperties}>
        {[0,1].map(copia=><div className="grupo" key={copia} aria-hidden={!!copia}>
          {lista.map((m,i)=><article key={i} className={m.direita?"direita":"esquerda"}>
            <b>{m.nome}</b>
            <div className="linha"><span>{m.texto}</span>
              <svg viewBox="0 0 20 12" role="img" aria-label="Lida">
                <path d="M1 6l4 4 8-9M8 8l2 2 9-9"/>
              </svg></div>
          </article>)}
        </div>)}
      </div>)}
  </section>
}
