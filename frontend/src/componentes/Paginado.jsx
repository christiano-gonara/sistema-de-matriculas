import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import { useState } from 'react'

/** 1 … 4 5 6 … 14: sempre a primeira, a última e as vizinhas da atual. */
function numeros(atual, total) {
  const perto = [...new Set([1, atual - 1, atual, atual + 1, total])].filter((n) => n >= 1 && n <= total)
  return perto.sort((a, b) => a - b).flatMap((n, i) => (i > 0 && n - perto[i - 1] > 1 ? [`…${n}`, n] : [n]))
}

/**
 * Mostra uma lista longa em páginas. Os filhos recebem só os itens da página.
 * Para voltar à página 1 quando a busca ou o filtro mudam, use `key` com esses valores.
 */
export default function Paginado({ itens, porPagina = 10, children }) {
  const [escolhida, setPagina] = useState(1)
  const total = Math.max(Math.ceil(itens.length / porPagina), 1)
  const atual = Math.min(escolhida, total)
  const inicio = (atual - 1) * porPagina

  return (
    <>
      {children(itens.slice(inicio, inicio + porPagina))}
      {total > 1 && (
        <nav className="paginas" aria-label="Páginas da lista">
          <span>
            {inicio + 1}–{Math.min(inicio + porPagina, itens.length)} de {itens.length}
          </span>
          <div>
            <button type="button" aria-label="Página anterior" disabled={atual === 1} onClick={() => setPagina(atual - 1)}>
              <CaretLeft size={16} weight="bold" />
            </button>
            {numeros(atual, total).map((n) =>
              typeof n === 'string' ? (
                <span key={n} aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  aria-label={`Página ${n}`}
                  aria-current={n === atual ? 'page' : undefined}
                  onClick={() => setPagina(n)}
                >
                  {n}
                </button>
              ),
            )}
            <button type="button" aria-label="Próxima página" disabled={atual === total} onClick={() => setPagina(atual + 1)}>
              <CaretRight size={16} weight="bold" />
            </button>
          </div>
        </nav>
      )}
    </>
  )
}
