import { useState } from 'react'
import { api } from '../api.js'
import { Aviso, Cabecalho, dataHora, Situacao, useDados, Vagas } from '../comum.jsx'

const TIPOS = [
  { tipo: 'OBRIGATORIA', titulo: '1ª opção', acao: '1ª opção', limite: 'maximoObrigatorias' },
  { tipo: 'OPTATIVA', titulo: 'Alternativas', acao: 'Alternativa', limite: 'maximoOptativas' },
]

function textoDoPeriodo({ periodo, aberto }) {
  if (!periodo) return 'Ainda não há período de matrículas.'
  if (aberto) return `Matrículas de ${periodo.semestre} abertas até ${dataHora(periodo.fim)}.`
  if (!periodo.encerrado && new Date(periodo.inicio) > new Date()) {
    return `As matrículas de ${periodo.semestre} abrem em ${dataHora(periodo.inicio)}.`
  }
  return `As matrículas de ${periodo.semestre} já fecharam.`
}

export default function Aluno() {
  const { dados, erro, definir, recarregar } = useDados('/aluno/painel')
  const [falha, setFalha] = useState(null)
  const [ocupado, setOcupado] = useState(false)

  if (!dados) return erro ? <Aviso>{erro}</Aviso> : <p className="carregando">Carregando…</p>
  const [painel] = dados
  const escolhas = new Map(painel.escolhas.map((item) => [item.ofertaId, item.tipo]))
  const usados = (tipo) => painel.escolhas.filter((item) => item.tipo === tipo).length

  async function enviar(caminho, opcoes) {
    setOcupado(true)
    setFalha(null)
    try {
      definir([await api(caminho, opcoes)])
    } catch (e) {
      setFalha(e.message)
      await recarregar()
    } finally {
      setOcupado(false)
    }
  }

  const cancelar = (id) => enviar(`/aluno/matriculas/${id}`, { metodo: 'DELETE' })
  const matricular = (ofertaId, tipo) =>
    enviar('/aluno/matriculas', { metodo: 'POST', corpo: { ofertaId, tipo } })

  return (
    <>
      <Cabecalho numero="1" secao="Matrículas" titulo="Monte o seu semestre.">
        {textoDoPeriodo(painel)}
      </Cabecalho>
      <Aviso>{falha}</Aviso>

      <div className="duas-colunas">
        <section aria-label="Disciplinas ofertadas">
          {painel.ofertas.length === 0 && <p className="vazio">Nenhuma disciplina ofertada para o seu curso.</p>}
          <ul className="lista">
            {painel.ofertas.map((oferta) => (
              <li key={oferta.id} className="linha">
                <div className="linha-texto">
                  <h2>{oferta.disciplina}</h2>
                  <p className="miudo">
                    {oferta.codigo} · {oferta.creditos} créditos · {oferta.professor}
                  </p>
                  <Vagas oferta={oferta} />
                </div>
                <div className="linha-acoes">
                  <Situacao oferta={oferta} />
                  {painel.aberto && escolhas.has(oferta.id) && (
                    <button className="botao botao-leve" disabled={ocupado} onClick={() => cancelar(oferta.id)}>
                      Cancelar matrícula
                    </button>
                  )}
                  {painel.aberto &&
                    !escolhas.has(oferta.id) &&
                    oferta.situacao === 'ABERTA' &&
                    oferta.inscritos < oferta.maximo &&
                    TIPOS.map(({ tipo, acao, limite }) => (
                      <button
                        key={tipo}
                        className={tipo === 'OBRIGATORIA' ? 'botao' : 'botao botao-leve'}
                        disabled={ocupado || usados(tipo) >= painel[limite]}
                        onClick={() => matricular(oferta.id, tipo)}
                        aria-label={`Matricular em ${oferta.disciplina} como ${acao}`}
                      >
                        {acao}
                      </button>
                    ))}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <aside className="bloco resumo" aria-label="Suas escolhas">
          {TIPOS.map(({ tipo, titulo, limite }) => {
            const minhas = painel.ofertas.filter((oferta) => escolhas.get(oferta.id) === tipo)
            const livres = Math.max(painel[limite] - minhas.length, 0)
            return (
              <div key={tipo}>
                <h2>
                  {titulo}
                  <span className="contador">
                    {minhas.length}/{painel[limite]}
                  </span>
                </h2>
                <ol className="numerada">
                  {minhas.map((oferta, i) => (
                    <li key={oferta.id} className={oferta.situacao === 'CANCELADA' ? 'riscado' : undefined}>
                      <span aria-hidden="true">{i + 1}</span>
                      {oferta.disciplina}
                    </li>
                  ))}
                  {Array.from({ length: livres }, (_, i) => (
                    <li key={i} className="espaco-livre">
                      <span aria-hidden="true">{minhas.length + i + 1}</span>
                      Espaço livre
                    </li>
                  ))}
                </ol>
              </div>
            )
          })}
        </aside>
      </div>
    </>
  )
}
