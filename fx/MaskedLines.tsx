import { useState, type CSSProperties } from 'react'
import './masked.css'

type Props = { lines: readonly string[], className?: string }

export function MaskedLines({ lines, className = '' }: Props) {
  const [cycle, restart] = useState(0)
  return (
    <h2 className={`masked-lines ${className}`} aria-label={lines.join(' ')}>
      <button type="button" aria-label={`Reiniciar animação de “${lines.join(' ')}”`}
        onClick={() => restart(n => n + 1)}>
        {lines.map((line, index) => (
          <span className="ml-window" key={index} aria-hidden="true"
            style={{ '--index': index } as CSSProperties}>
            {/* Reinicia só a camada animada, preservando foco e hover. */}
            <span className="ml-motion" key={cycle}>
              <span className="ml-roll">
                <span>{line}</span>
                <i>{line}</i>
              </span>
            </span>
          </span>
        ))}
      </button>
    </h2>
  )
}
