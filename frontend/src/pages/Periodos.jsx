import { CalendarBlank, CreditCard } from '@phosphor-icons/react'
import { useState } from 'react'
import { api } from '../api.js'
import { Aviso, Cabecalho, dataHora, EstadoVazio, iniciais, useDados } from '../comum.jsx'

export default function Periodos() {
  const { dados, erro, recarregar } = useDados(
    '/secretaria/periodos',
    '/secretaria/cobrancas',
    '/secretaria/alunos',
    '/secretaria/disciplinas',
  )
  const [falha, setFalha] = useState(null)
  const [sucesso, setSucesso] = useState(null)

  if (!dados) return erro ? <Aviso>{erro}</Aviso> : <p className="carregando">Carregando…</p>
  const [periodos, cobrancas, alunos, disciplinas] = dados
  const nomeDe = (lista, id) => lista.find((item) => item.id === id)?.nome ?? '—'
  const emAndamento = periodos.find((p) => !p.encerrado)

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

  function encerrar(periodo) {
    const pergunta = `Encerrar as matrículas de ${periodo.semestre}? Disciplinas com menos de 3 alunos serão canceladas. Não dá para desfazer.`
    if (window.confirm(pergunta)) {
      executar(`/secretaria/periodos/${periodo.id}/encerramento`, undefined, 'Matrículas encerradas.')
    }
  }

  return (
    <>
      <Cabecalho numero="2" secao="Períodos" titulo="Quando dá para se matricular." />
      <Aviso>{falha}</Aviso>
      <Aviso tipo="sucesso">{sucesso}</Aviso>

      <div className="duas-colunas">
        <section className="cartao cartao-liso" aria-labelledby="titulo-periodos">
          <div className="titulo-lista">
            <h2 id="titulo-periodos">Períodos</h2>
            <p>{periodos.length} no total</p>
          </div>
          {periodos.length === 0 ? (
            <EstadoVazio Icone={CalendarBlank} titulo="Nenhum período criado ainda">
              Crie o primeiro no formulário ao lado.
            </EstadoVazio>
          ) : (
            <div className="tabela">
              <table>
                <thead>
                  <tr>
                    <th>Semestre</th>
                    <th>De</th>
                    <th>Até</th>
                    <th className="direita">Situação</th>
                  </tr>
                </thead>
                <tbody>
                  {periodos.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <b>{p.semestre}</b>
                      </td>
                      <td>{dataHora(p.inicio)}</td>
                      <td>{dataHora(p.fim)}</td>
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
        </section>

        <form className="cartao formulario" onSubmit={abrir}>
          <h2>Novo período</h2>
          {emAndamento ? (
            <p className="miudo">Encerre o período de {emAndamento.semestre} para criar outro.</p>
          ) : (
            <>
              <label>
                Semestre
                <input name="semestre" placeholder="2027/1" pattern="\d{4}/[12]" required />
              </label>
              <label>
                Primeiro dia
                <input name="inicio" type="datetime-local" required />
              </label>
              <label>
                Último dia
                <input name="fim" type="datetime-local" required />
              </label>
              <button className="botao botao-grande">Criar período</button>
            </>
          )}
        </form>
      </div>

      <section className="cartao cartao-liso" aria-labelledby="titulo-cobranca">
        <div className="titulo-lista">
          <h2 id="titulo-cobranca">Avisos enviados à cobrança</h2>
          <p>Simulação do sistema externo. O aviso mais recente de cada aluno substitui os anteriores.</p>
        </div>
        {cobrancas.length === 0 ? (
          <EstadoVazio Icone={CreditCard} titulo="Nenhum aviso até agora">
            Quando um aluno mexer na grade, o aviso aparece aqui.
          </EstadoVazio>
        ) : (
          <div className="tabela">
            <table>
              <thead>
                <tr>
                  <th>Quando</th>
                  <th>Aluno</th>
                  <th>Semestre</th>
                  <th>Disciplinas cobradas</th>
                </tr>
              </thead>
              <tbody>
                {cobrancas.map((c) => (
                  <tr key={c.id}>
                    <td>{dataHora(c.enviadaEm)}</td>
                    <td>
                      <div className="celula">
                        <span className="avatar" aria-hidden="true">
                          {iniciais(nomeDe(alunos, c.alunoId))}
                        </span>
                        <b>{nomeDe(alunos, c.alunoId)}</b>
                      </div>
                    </td>
                    <td>{c.semestre}</td>
                    <td>{c.disciplinaIds.map((id) => nomeDe(disciplinas, id)).join(', ') || 'Nenhuma'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
