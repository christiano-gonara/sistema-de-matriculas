import { CaretDown, MagnifyingGlass } from '@phosphor-icons/react'

/** Menu em forma de pílula: "Filtrar: Todas", "Organizar: Nome". */
export function Seletor({ rotulo, valor, aoMudar, opcoes }) {
  return (
    <label className="seletor">
      {rotulo}
      <select value={valor} onChange={(e) => aoMudar(e.target.value)}>
        {opcoes.map(([id, texto]) => (
          <option key={id} value={id}>
            {texto}
          </option>
        ))}
      </select>
      <CaretDown size={16} weight="bold" aria-hidden="true" />
    </label>
  )
}

/**
 * Busca, filtro e ordem na mesma linha.
 * `filtro` e `ordem` são opcionais: { valor, aoMudar, opcoes: [[id, texto]] }.
 */
export default function BarraDeLista({ busca, aoBuscar, dica, rotuloBusca, filtro, ordem }) {
  return (
    <div className="barra">
      <label className="barra-busca">
        <MagnifyingGlass size={20} aria-hidden="true" />
        <span className="so-leitor">{rotuloBusca}</span>
        <input type="search" value={busca} onChange={(e) => aoBuscar(e.target.value)} placeholder={dica} />
      </label>
      {filtro && <Seletor rotulo="Filtrar:" {...filtro} />}
      {ordem && <Seletor rotulo="Organizar:" {...ordem} />}
    </div>
  )
}
