import { useState } from 'react'
import { api } from '../api.js'
import { Aviso, Cabecalho, dataHora, useDados } from '../comum.jsx'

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
  const nomeDe = (lista, id) => lista.find((item) => item.id === id)?.nome ?? id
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
      <Cabecalho numero="1" secao="Períodos" titulo="Quando dá para se matricular." />
      <Aviso>{falha}</Aviso>
      <Aviso tipo="sucesso">{sucesso}</Aviso>
      <div className="duas-colunas">
        <section>
          {periodos.length === 0 && <p className="vazio">Nenhum período criado ainda.</p>}
          <ul className="lista">
            {periodos.map((p) => (
              <li key={p.id} className="linha">
                <div className="linha-texto">
                  <h2>{p.semestre}</h2>
                  <p className="miudo">
                    {dataHora(p.inicio)} até {dataHora(p.fim)}
                  </p>
                </div>
                {p.encerrado ? (
                  <span className="selo selo-neutra">Encerrado</span>
                ) : (
                  <button className="botao botao-leve" onClick={() => encerrar(p)}>
                    Encerrar matrículas
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        <form className="bloco formulario" onSubmit={abrir}>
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
                Início
                <input name="inicio" type="datetime-local" required />
              </label>
              <label>
                Fim
                <input name="fim" type="datetime-local" required />
              </label>
              <button className="botao">Criar período</button>
            </>
          )}
        </form>
      </div>

      <section className="secao-pagina">
        <h2>Notificações enviadas à cobrança</h2>
        <p className="miudo">Simulação do sistema externo. A mais recente de cada aluno substitui as anteriores.</p>
        {cobrancas.length === 0 ? (
          <p className="vazio">Nenhuma notificação até agora.</p>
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
                  <td>{nomeDe(alunos, c.alunoId)}</td>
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
