import { useState } from 'react'
import { api } from '../api.js'
import { Aviso, Cabecalho, Situacao, useDados, Vagas } from '../comum.jsx'

function Turma({ oferta }) {
  const [alunos, setAlunos] = useState(null)
  const [erro, setErro] = useState(null)

  // Recarrega a cada abertura, porque as matrículas mudam durante o período.
  async function aoAlternar(evento) {
    if (!evento.currentTarget.open) return
    try {
      setAlunos(await api(`/professor/ofertas/${oferta.id}/alunos`))
      setErro(null)
    } catch (e) {
      setErro(e.message)
    }
  }

  return (
    <li>
      <div className="linha">
        <div className="linha-texto">
          <h2>{oferta.disciplina}</h2>
          <p className="miudo">
            {oferta.codigo} · {oferta.semestre}
          </p>
          <Vagas oferta={oferta} />
        </div>
        <Situacao oferta={oferta} />
      </div>
      <details onToggle={aoAlternar}>
        <summary>Ver alunos matriculados</summary>
        <Aviso>{erro}</Aviso>
        {alunos?.length === 0 && <p className="vazio">Ninguém se matriculou ainda.</p>}
        {alunos?.length > 0 && (
          <div className="tabela">
          <table>
            <thead>
              <tr>
                <th>Registro</th>
                <th>Nome</th>
              </tr>
            </thead>
            <tbody>
              {alunos.map((aluno) => (
                <tr key={aluno.registro}>
                  <td>{aluno.registro}</td>
                  <td>{aluno.nome}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </details>
    </li>
  )
}

export default function Professor() {
  const { dados, erro } = useDados('/professor/ofertas')
  if (!dados) return erro ? <Aviso>{erro}</Aviso> : <p className="carregando">Carregando…</p>
  const [ofertas] = dados

  return (
    <>
      <Cabecalho numero="1" secao="Minhas disciplinas" titulo="Quem está nas suas turmas." />
      {ofertas.length === 0 && <p className="vazio">Você ainda não tem disciplinas ofertadas.</p>}
      <ul className="lista">
        {ofertas.map((oferta) => (
          <Turma key={oferta.id} oferta={oferta} />
        ))}
      </ul>
    </>
  )
}
