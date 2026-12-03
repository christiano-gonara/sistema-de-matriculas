import { CalendarBlank, GraduationCap, ListChecks } from '@phosphor-icons/react'
import { useState } from 'react'
import { api } from '../api.js'
import Paginado from '../componentes/Paginado.jsx'
import { Aviso, Cabecalho, EstadoVazio, Situacao, Vagas, iniciais, useDados } from '../comum.jsx'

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
    const professorPorDisciplina = Object.fromEntries([...new FormData(form)].filter(([, professorId]) => professorId))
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
      <Cabecalho Icone={ListChecks} secao="Currículos" titulo="O que vai ter no semestre.">
        Escolha o curso e quem vai lecionar cada disciplina.
      </Cabecalho>
      <Aviso>{falha}</Aviso>
      <Aviso tipo="sucesso">{sucesso}</Aviso>

      <form className="cartao formulario" onSubmit={gerar}>
        <div className="formulario-topo">
          <span className="faixa-icone" aria-hidden="true">
            <ListChecks size={22} weight="bold" />
          </span>
          <h2>Montar currículo</h2>
        </div>
        <div className="campos-lado-a-lado">
          <label>
            Semestre
            <span className="campo-icone">
              <CalendarBlank size={18} aria-hidden="true" />
              <input
                value={semestre}
                onChange={(e) => setSemestre(e.target.value)}
                pattern="\d{4}/[12]"
                title="Use o formato 2027/1"
                required
              />
            </span>
          </label>
          <label>
            Curso
            <span className="campo-icone">
              <GraduationCap size={18} aria-hidden="true" />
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
            </span>
          </label>
        </div>
        {curso && (
          <>
            <div className="grade-linhas">
              {disciplinas
                .filter((d) => curso.disciplinaIds.includes(d.id))
                .map((d) => (
                  <label key={`${curso.id}-${d.id}`} className="grade-linha">
                    <span className="celula">
                      <span className="tile" aria-hidden="true">
                        {d.codigo}
                      </span>
                      {d.nome}
                    </span>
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
            <button className="botao botao-grande botao-inicio">Salvar currículo</button>
          </>
        )}
      </form>

      {!curso && !ofertas && (
        <div className="cartao cartao-liso">
          <EstadoVazio previa Icone={ListChecks} titulo="Escolha um curso para começar">
            As disciplinas dele aparecem aqui, para você dizer quem vai lecionar cada uma.
          </EstadoVazio>
        </div>
      )}

      {semestres.length > 0 && (
        <div className="filtros">
          {semestres.map((s) => (
            <button key={s} className="botao botao-suave" onClick={() => verOfertas(s)}>
              Ver ofertas de {s}
            </button>
          ))}
        </div>
      )}
      {ofertas && (
        <section className="cartao cartao-liso" aria-labelledby="titulo-ofertas">
          <div className="titulo-lista">
            <h2 id="titulo-ofertas">Disciplinas de {ofertas.semestre}</h2>
            <p>{ofertas.lista.length} no total</p>
          </div>
          <Paginado key={ofertas.semestre} itens={ofertas.lista} porPagina={10}>
            {(pagina) => (
              <div className="tabela">
                <table>
                  <thead>
                    <tr>
                      <th>Disciplina</th>
                      <th>Professor</th>
                      <th>Alunos</th>
                      <th>Situação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagina.map((oferta) => (
                      <tr key={oferta.id}>
                        <td>
                          <div className="celula">
                            <span className="tile" aria-hidden="true">
                              {oferta.codigo}
                            </span>
                            <b>{oferta.disciplina}</b>
                          </div>
                        </td>
                        <td>
                          <div className="celula">
                            <span className="avatar" aria-hidden="true">
                              {iniciais(oferta.professor)}
                            </span>
                            <span>{oferta.professor}</span>
                          </div>
                        </td>
                        <td>
                          <Vagas oferta={oferta} />
                        </td>
                        <td>
                          <Situacao oferta={oferta} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Paginado>
        </section>
      )}
    </>
  )
}
