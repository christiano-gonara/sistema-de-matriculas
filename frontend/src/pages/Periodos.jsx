import { CalendarBlank, CreditCard } from '@phosphor-icons/react'
import { useState } from 'react'
import { api } from '../api.js'
import { confirmar } from '../confirmar.js'
import { errosDo } from '../validar.js'
import Paginado from '../componentes/Paginado.jsx'
import { Aviso, Cabecalho, dataHora, EstadoVazio, iniciais, Siglas, useDados } from '../comum.jsx'

export default function Periodos() {
  const { dados, erro, recarregar } = useDados(
    '/secretaria/periodos',
    '/secretaria/cobrancas',
    '/secretaria/alunos',
    '/secretaria/disciplinas',
  )
  const [falha, setFalha] = useState(null)
  const [sucesso, setSucesso] = useState(null)
  const [erros, setErros] = useState({})

  if (!dados) return erro ? <Aviso>{erro}</Aviso> : <p className="carregando">Carregando…</p>
  const [periodos, cobrancas, alunos, disciplinas] = dados
  const nomeDe = (lista, id) => lista.find((item) => item.id === id)?.nome ?? '—'
  const emAndamento = periodos.find((p) => !p.encerrado)
  // Cada mudança gera um aviso com a lista completa; só o mais recente de cada aluno no semestre vale.
  const valendo = [...cobrancas]
    .sort((a, b) => b.enviadaEm.localeCompare(a.enviadaEm))
    .filter((c, i, todos) => todos.findIndex((x) => x.alunoId === c.alunoId && x.semestre === c.semestre) === i)

  async function executar(caminho, corpo, mensagem) {
    setFalha(null)
    setSucesso(null)
    try {
      await api(caminho, { metodo: 'POST', corpo })
      setSucesso(mensagem)
      await recarregar()
    } catch (e) {
      setFalha(e.message)
    }
  }

  function abrir(evento) {
    evento.preventDefault()
    const problemas = errosDo(evento.currentTarget)
    setErros(problemas)
    if (Object.keys(problemas).length > 0) return
    const form = new FormData(evento.currentTarget)
    executar(
      '/secretaria/periodos',
      {
        semestre: form.get('semestre'),
        inicio: new Date(form.get('inicio')).toISOString(),
        fim: new Date(form.get('fim')).toISOString(),
      },
      'Período criado.',
    )
  }

  async function encerrar(periodo) {
    const certeza = await confirmar({
      titulo: `Encerrar as matrículas de ${periodo.semestre}?`,
      texto: 'Turmas com menos de 3 alunos são canceladas. Não dá para desfazer.',
      acao: 'Encerrar matrículas',
    })
    if (certeza) {
      executar(`/secretaria/periodos/${periodo.id}/encerramento`, undefined, 'Matrículas encerradas.')
    }
  }

  return (
    <>
      <Cabecalho Icone={CalendarBlank} secao="Períodos" titulo="Quando dá para se matricular." />
      <Aviso>{falha}</Aviso>
      <Aviso tipo="sucesso">{sucesso}</Aviso>

      {!emAndamento && (
        <form
          className="cartao formulario formulario-largo"
          onSubmit={abrir}
          onInput={(e) => erros[e.target.name] && setErros({ ...erros, [e.target.name]: undefined })}
          noValidate
        >
          <div className="formulario-topo">
            <span className="faixa-icone" aria-hidden="true">
              <CalendarBlank size={22} weight="bold" />
            </span>
            <h2>Novo período</h2>
          </div>
          <div className="campos">
            <div className="campo col-4">
              <label htmlFor="campo-semestre">Semestre</label>
              <input
                id="campo-semestre"
                name="semestre"
                placeholder="Ex.: 2027/2"
                pattern="\d{4}/[12]"
                title="Use o formato 2027/1."
                required
                aria-invalid={erros.semestre ? true : undefined}
              />
              {erros.semestre && <small className="erro-campo">{erros.semestre}</small>}
            </div>
            <div className="campo col-4">
              <label htmlFor="campo-inicio">Primeiro dia</label>
              <input
                id="campo-inicio"
                name="inicio"
                type="datetime-local"
                required
                aria-invalid={erros.inicio ? true : undefined}
              />
              {erros.inicio && <small className="erro-campo">{erros.inicio}</small>}
            </div>
            <div className="campo col-4">
              <label htmlFor="campo-fim">Último dia</label>
              <input
                id="campo-fim"
                name="fim"
                type="datetime-local"
                required
                aria-invalid={erros.fim ? true : undefined}
              />
              {erros.fim && <small className="erro-campo">{erros.fim}</small>}
            </div>
          </div>
          <div className="acoes-formulario">
            <button className="botao">Criar período</button>
          </div>
        </form>
      )}

      <section className="cartao cartao-liso" aria-labelledby="titulo-periodos">
        <div className="titulo-lista">
          <h2 id="titulo-periodos">Períodos</h2>
          <p>{emAndamento ? `Para criar outro, encerre ${emAndamento.semestre}.` : `${periodos.length} no total`}</p>
        </div>
        {periodos.length === 0 ? (
          <EstadoVazio previa Icone={CalendarBlank} titulo="Nenhum período criado ainda">
            Crie o primeiro no formulário acima.
          </EstadoVazio>
        ) : (
          <Paginado itens={periodos} porPagina={5}>
            {(pagina) => (
              <div className="tabela">
                <table>
                  <thead>
                    <tr>
                      <th>Semestre</th>
                      <th>Quando</th>
                      <th className="direita">Situação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagina.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="celula">
                            <span className="tile" aria-hidden="true">
                              <CalendarBlank size={22} />
                            </span>
                            <b>{p.semestre}</b>
                          </div>
                        </td>
                        <td>
                          {dataHora(p.inicio)}
                          <br />
                          até {dataHora(p.fim)}
                        </td>
                        <td className="acoes-tabela">
                          {p.encerrado ? (
                            <span className="selo selo-cinza">Encerrado</span>
                          ) : (
                            <button className="botao botao-escuro" onClick={() => encerrar(p)}>
                              Encerrar matrículas
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Paginado>
        )}
      </section>

      <section className="cartao cartao-liso" aria-labelledby="titulo-cobranca">
        <div className="titulo-lista">
          <h2 id="titulo-cobranca">Cobrança do semestre</h2>
          <p>O que cada aluno deve pagar agora. A cobrança é um sistema externo, simulado aqui.</p>
        </div>
        {valendo.length === 0 ? (
          <EstadoVazio previa Icone={CreditCard} titulo="Nada para cobrar ainda">
            Quando um aluno escolher uma disciplina, ele aparece aqui.
          </EstadoVazio>
        ) : (
          <Paginado itens={valendo} porPagina={8}>
            {(pagina) => (
              <div className="tabela">
                <table>
                  <thead>
                    <tr>
                      <th>Aluno</th>
                      <th>Semestre</th>
                      <th>Disciplinas cobradas</th>
                      <th>Atualizado em</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagina.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div className="celula">
                            <span className="avatar" aria-hidden="true">
                              {iniciais(nomeDe(alunos, c.alunoId))}
                            </span>
                            <b>{nomeDe(alunos, c.alunoId)}</b>
                          </div>
                        </td>
                        <td>{c.semestre}</td>
                        <td>
                          <Siglas disciplinas={disciplinas.filter((d) => c.disciplinaIds.includes(d.id))} />
                        </td>
                        <td>{dataHora(c.enviadaEm)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Paginado>
        )}
      </section>
    </>
  )
}
