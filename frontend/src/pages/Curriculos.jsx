import { useState } from 'react'
import { api } from '../api.js'
import { Aviso, Cabecalho, Situacao, useDados, Vagas } from '../comum.jsx'

export default function Curriculos() {
  const { dados, erro, recarregar } = useDados(
    '/secretaria/cursos',
    '/secretaria/disciplinas',
    '/secretaria/professores',
    '/secretaria/curriculos',
  )
  const [cursoId, setCursoId] = useState('')
  const [semestre, setSemestre] = useState('2027/1')
  const [ofertas, setOfertas] = useState(null)
  const [falha, setFalha] = useState(null)
  const [sucesso, setSucesso] = useState(null)

  if (!dados) return erro ? <Aviso>{erro}</Aviso> : <p className="carregando">Carregando…</p>
  const [cursos, disciplinas, professores, curriculos] = dados
  const curso = cursos.find((c) => c.id === cursoId)

  async function gerar(evento) {
    evento.preventDefault()
    const form = evento.currentTarget
    const professorPorDisciplina = Object.fromEntries(
      [...new FormData(form)].filter(([, professorId]) => professorId),
    )
    setFalha(null)
    setSucesso(null)
    if (Object.keys(professorPorDisciplina).length === 0) {
      setFalha('Escolha o professor de pelo menos uma disciplina.')
      return
    }
    try {
      await api('/secretaria/curriculos', {
        metodo: 'POST',
        corpo: { semestre, cursoId, professorPorDisciplina },
      })
      form.reset()
      setSucesso('Currículo salvo.')
      setOfertas({ semestre, lista: await api(`/secretaria/ofertas?semestre=${encodeURIComponent(semestre)}`) })
      await recarregar()
    } catch (e) {
      setFalha(e.message)
    }
  }

  async function verOfertas(alvo) {
    try {
      setOfertas({ semestre: alvo, lista: await api(`/secretaria/ofertas?semestre=${encodeURIComponent(alvo)}`) })
    } catch (e) {
      setFalha(e.message)
    }
  }

  const semestres = [...new Set(curriculos.map((c) => c.semestre))]

  return (
    <>
      <Cabecalho numero="2" secao="Currículos" titulo="O que vai ter no semestre.">
        Escolha o curso e quem vai lecionar cada disciplina.
      </Cabecalho>
      <Aviso>{falha}</Aviso>
      <Aviso tipo="sucesso">{sucesso}</Aviso>

      <form className="formulario" onSubmit={gerar}>
        <div className="campos-lado-a-lado">
          <label>
            Semestre
            <input
              value={semestre}
              onChange={(e) => setSemestre(e.target.value)}
              pattern="\d{4}/[12]"
              title="Use o formato 2027/1"
              required
            />
          </label>
          <label>
            Curso
            <select value={cursoId} onChange={(e) => setCursoId(e.target.value)} required>
              <option value="" disabled>
                Escolha…
              </option>
              {cursos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </label>
        </div>
        {curso && (
          <>
            <div className="grade-linhas">
            {disciplinas
              .filter((d) => curso.disciplinaIds.includes(d.id))
              .map((d) => (
                <label key={`${curso.id}-${d.id}`} className="grade-linha">
                  {d.nome}
                  <select name={d.id} defaultValue="">
                    <option value="">Não incluir</option>
                    {professores.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <p className="miudo">Disciplinas já incluídas continuam no currículo.</p>
            <button className="botao botao-inicio">Salvar currículo</button>
          </>
        )}
      </form>

      {semestres.length > 0 && (
        <div className="filtros">
          {semestres.map((s) => (
            <button key={s} className="botao botao-leve" onClick={() => verOfertas(s)}>
              Ver ofertas de {s}
            </button>
          ))}
        </div>
      )}
      {ofertas && (
        <section className="secao-pagina">
          <h2>Ofertas de {ofertas.semestre}</h2>
          <ul className="lista">
            {ofertas.lista.map((oferta) => (
              <li key={oferta.id} className="linha">
                <div className="linha-texto">
                  <h3>{oferta.disciplina}</h3>
                  <p className="miudo">{oferta.professor}</p>
                  <Vagas oferta={oferta} />
                </div>
                <Situacao oferta={oferta} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
