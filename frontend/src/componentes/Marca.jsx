import { GraduationCap } from '@phosphor-icons/react'
import { Link } from 'react-router'

/** Logo + nome do sistema. Leva para o início. */
export default function Marca({ para = '/' }) {
  return (
    <Link to={para} className="marca">
      <span className="marca-icone" aria-hidden="true">
        <GraduationCap size={20} weight="bold" />
      </span>
      Matrículas
    </Link>
  )
}
