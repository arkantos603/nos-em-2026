import { useEffect, useState } from 'react'
import './maquina.css'

type Props = {
  prefixo?: string
  frases: readonly string[]
  digitar?: number
  apagar?: number
  leitura?: number
  intervalo?: number
}

export function Maquina({ prefixo='', frases, digitar=94, apagar=48,
  leitura=1600, intervalo=180 }: Props) {
  const [texto, mostrar] = useState('')
  const lista = JSON.stringify(frases)
  useEffect(() => {
    const segmentador = new Intl.Segmenter('pt', { granularity: 'grapheme' })
    const itens = (JSON.parse(lista) as string[]).filter(Boolean)
      .map(f => Array.from(segmentador.segment(f), s => s.segment))
    mostrar('')
    if (!itens.length) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let timer: number
    function iniciar() {
      clearTimeout(timer)
      if (media.matches) return
      let i = 0, n = 0, removendo = false
      function passo() {
        const letras = itens[i]
        n += removendo ? -1 : 1
        mostrar(letras.slice(0, n).join(''))
        let espera = removendo ? apagar : digitar
        if (n === letras.length) {
          removendo = true
          espera = leitura
        } else if (n === 0) {
          removendo = false
          i = (i + 1) % itens.length
          espera = intervalo
        }
        timer = window.setTimeout(passo, espera)
      }
      passo()
    }
    iniciar()
    media.addEventListener('change', iniciar)
    return () => {
      clearTimeout(timer)
      media.removeEventListener('change', iniciar)
    }
  }, [lista, digitar, apagar, leitura, intervalo])

  return <span className="maquina">
    {prefixo && <span>{prefixo} </span>}
    <span className="mq-ativa" aria-hidden="true">{texto}</span>
    <span className="mq-lista">{frases.join(' ')}</span>
  </span>
}
