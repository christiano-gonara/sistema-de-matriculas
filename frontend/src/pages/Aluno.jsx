import {
  ArrowsLeftRight,
  BookOpen,
  CalendarX,
  CheckCircle,
  CreditCard,
  Lock,
  Plus,
  Star,
  Student,
  X,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { api } from '../api.js'
import Paginado from '../componentes/Paginado.jsx'
import BarraDeLista from '../componentes/BarraDeLista.jsx'
import {
  Aviso,
  Cabecalho,
  dataHora,
  EstadoVazio,
  Faixa,
  grupoDaOferta,
  iniciais,
  normalizar,
  Situacao,
  useDados,
  Vagas,
} from '../comum.jsx'

const TIPOS = [
  { tipo: 'OBRIGATORIA', titulo: '1ª opção', curto: '1ª opção', limite: 'maximoObrigatorias', Icone: Star },
  { tipo: 'OPTATIVA', titulo: 'Alternativas', curto: 'alternativa', limite: 'maximoOptativas', Icone: ArrowsLeftRight },
]

const FILTROS = [
  ['todas', 'Todas'],
  ['vagas', 'Com vagas'],
  ['risco', 'Podem ser canceladas'],
  ['cheia', 'Cheias'],
  ['minhas', 'Na minha grade'],
]

const ORDENS = [
  ['nome', 'Nome'],
  ['livres', 'Mais vagas livres'],
  ['cheias', 'Mais cheias'],
]

function subtitulo({ periodo, aberto }) {
  if (!periodo) return 'A secretaria ainda não abriu as matrículas. Assim que abrir, as disciplinas aparecem aqui.'
  if (aberto)
    return 'Escolha na lista abaixo. Dá para trocar enquanto as matrículas estiverem abertas.'
  if (!periodo.encerrado && new Date(periodo.inicio) > new Date()) {
    return `As matrículas de ${periodo.semestre} abrem em ${dataHora(periodo.inicio)}.`
  }
  return 'Confira quais disciplinas foram confirmadas. Se precisar mudar algo, fale com a secretaria.'
}

/** As duas colunas da grade: 1ª opção e alternativas, com espaços livres. */
function Grade({ painel, escolhas, ocupado, aoCancelar }) {
  return (
    <section className="cartao grade" aria-label="Sua grade">
      {TIPOS.map(({ tipo, titulo, limite, Icone }) => {
        const minhas = painel.ofertas.filter((oferta) => escolhas.get(oferta.id) === tipo)
        const livres = Math.max(painel[limite] - minhas.length, 0)
        return (
          <div key={tipo} className="grade-coluna">
            <div className="grade-titulo">
              <h2>
                <span className="tile" aria-hidden="true">
                  <Icone size={18} />
                </span>
                {titulo}
              </h2>
              <span className="grade-conta">
                {minhas.length} de {painel[limite]}
              </span>
            </div>
            <ol>
              {minhas.map((oferta) => {
                const fora = oferta.situacao === 'CANCELADA'
                return (
                  <li key={oferta.id} className={fora ? 'grade-item grade-item-fora' : 'grade-item'}>
                    <span className="tile" aria-hidden="true">
                      {oferta.codigo}
                    </span>
                    <div className="celula">
                      <div>
                        <b>{oferta.disciplina}</b>
                        <small>
                          {oferta.creditos} créditos · {oferta.professor}
                        </small>
                      </div>
                    </div>
                    {oferta.situacao !== 'ABERTA' && <Situacao oferta={oferta} />}
                    {painel.aberto && (
                      <button
                        type="button"
                        className="botao-icone"
                        disabled={ocupado}
                        onClick={() => aoCancelar(oferta.id)}
                        aria-label={`Tirar ${oferta.disciplina} da grade`}
                      >
                        <X size={18} weight="bold" />
                      </button>
                    )}
                  </li>
                )
              })}
              {Array.from({ length: livres }, (_, i) => (
                <li key={i} className="grade-livre">
                  <Plus size={18} aria-hidden="true" />
                  Espaço livre{painel.aberto && ' · escolha na lista abaixo'}
                </li>
              ))}
            </ol>
          </div>
        )
      })}
      <p className="grade-nota">
        <CreditCard size={18} aria-hidden="true" />A cobrança recebe a sua grade atualizada a cada mudança.
      </p>
    </section>
  )
}

export default function Aluno() {
  const { dados, erro, definir, recarregar } = useDados('/aluno/painel')
  const [falha, setFalha] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState('todas')
  const [ordem, setOrdem] = useState('nome')

  if (!dados) return erro ? <Aviso>{erro}</Aviso> : <p className="carregando">Carregando…</p>
  const [painel] = dados
  const escolhas = new Map(painel.escolhas.map((item) => [item.ofertaId, item.tipo]))
  const usados = (tipo) => painel.escolhas.filter((item) => item.tipo === tipo).length
  const cheiaObrig = usados('OBRIGATORIA') >= painel.maximoObrigatorias
  const cheiaOpt = usados('OPTATIVA') >= painel.maximoOptativas
  const encerrado = Boolean(painel.periodo?.encerrado)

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
  const matricular = (ofertaId, tipo) => enviar('/aluno/matriculas', { metodo: 'POST', corpo: { ofertaId, tipo } })

  const termo = normalizar(busca.trim())
  const passa = (oferta) => {
    const grupo = grupoDaOferta(oferta)
    if (filtro === 'vagas' && oferta.inscritos >= oferta.maximo) return false
    if (filtro === 'risco' && grupo !== 'risco') return false
    if (filtro === 'cheia' && grupo !== 'cheia') return false
    if (filtro === 'minhas' && !escolhas.has(oferta.id)) return false
    return !termo || normalizar(`${oferta.disciplina} ${oferta.codigo} ${oferta.professor}`).includes(termo)
  }
  const ordenar = (a, b) => {
    if (ordem === 'livres') return a.inscritos - b.inscritos
    if (ordem === 'cheias') return b.inscritos - a.inscritos
    return a.disciplina.localeCompare(b.disciplina)
  }
  const lista = painel.ofertas.filter(passa).sort(ordenar)

  const canceladas = painel.ofertas.filter((o) => escolhas.has(o.id) && o.situacao === 'CANCELADA')
  let faixa = null
  if (!painel.periodo) {
    faixa = (
      <Faixa Icone={CalendarX} titulo="Ainda não há matrículas abertas">
        Volte quando a secretaria abrir o período.
      </Faixa>
    )
  } else if (encerrado) {
    faixa = (
      <Faixa Icone={Lock} tom="escura" titulo={`As matrículas de ${painel.periodo.semestre} fecharam`}>
        {canceladas.length > 0
          ? `${canceladas.map((o) => o.disciplina).join(', ')} teve menos de 3 alunos e foi cancelada. Suas alternativas entram no lugar.`
          : 'Todas as suas disciplinas foram confirmadas.'}
      </Faixa>
    )
  } else if (painel.aberto && painel.escolhas.length === 0) {
    faixa = (
      <Faixa Icone={Plus} titulo="Sua grade ainda está vazia">
        Escolha até {painel.maximoObrigatorias} disciplinas de 1ª opção e {painel.maximoOptativas} alternativas na lista
        abaixo.
      </Faixa>
    )
  } else if (painel.aberto && cheiaObrig && cheiaOpt) {
    faixa = (
      <Faixa Icone={CheckCircle} tom="boa" titulo="Grade completa">
        Para trocar alguma disciplina, tire ela da grade primeiro.
      </Faixa>
    )
  }

  return (
    <>
      <Cabecalho
        Icone={Student}
        secao="Minha matrícula"
        titulo={encerrado ? 'Seu semestre está definido.' : 'Monte sua grade do semestre.'}
        lado={
          painel.periodo && (
            <span className={painel.aberto ? 'selo selo-boa' : 'selo selo-cinza'}>
              {painel.aberto
                ? `Matrículas abertas até ${dataHora(painel.periodo.fim)}`
                : `Matrículas de ${painel.periodo.semestre} fechadas`}
            </span>
          )
        }
      >
        {subtitulo(painel)}
      </Cabecalho>
      <Aviso>{falha}</Aviso>
      {faixa}

      {painel.periodo && <Grade painel={painel} escolhas={escolhas} ocupado={ocupado} aoCancelar={cancelar} />}

      {painel.ofertas.length > 0 && (
        <section className="secao-lista" aria-labelledby="titulo-disciplinas">
          <BarraDeLista
            busca={busca}
            aoBuscar={setBusca}
            dica="Buscar por nome, sigla ou professor"
            rotuloBusca="Buscar disciplina"
            filtro={{ valor: filtro, aoMudar: setFiltro, opcoes: FILTROS }}
            ordem={{ valor: ordem, aoMudar: setOrdem, opcoes: ORDENS }}
          />
          <div className="cartao cartao-liso">
            <div className="titulo-lista">
              <h2 id="titulo-disciplinas">Disciplinas do semestre</h2>
              <p>
                {lista.length} de {painel.ofertas.length} · {painel.periodo.semestre}
              </p>
            </div>
            {lista.length === 0 ? (
              <EstadoVazio titulo="Nenhuma disciplina com esse filtro">
                Tente buscar por outro nome ou escolha outro filtro.
              </EstadoVazio>
            ) : (
              <Paginado key={`${busca}|${filtro}|${ordem}`} itens={lista} porPagina={10}>
                {(pagina) => (
                  <div className="tabela">
                    <table>
                      <thead>
                        <tr>
                          <th>Disciplina</th>
                          <th>Professor</th>
                          <th>Vagas</th>
                          <th>Situação</th>
                          {painel.aberto && <th className="direita">Adicionar como</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {pagina.map((oferta) => {
                          const tipo = escolhas.get(oferta.id)
                          const podeEntrar =
                            painel.aberto && !tipo && oferta.situacao === 'ABERTA' && oferta.inscritos < oferta.maximo
                          return (
                            <tr key={oferta.id}>
                              <td>
                                <div className="celula">
                                  <span className="tile" aria-hidden="true">
                                    {oferta.codigo}
                                  </span>
                                  <div>
                                    <b>{oferta.disciplina}</b>
                                    <small>{oferta.creditos} créditos</small>
                                  </div>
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
                              {painel.aberto && (
                                <td className="acoes-tabela">
                                  {tipo && (
                                    <span className="selo selo-neutra">
                                      <BookOpen size={15} aria-hidden="true" />
                                      Na sua grade · {TIPOS.find((t) => t.tipo === tipo).curto}
                                    </span>
                                  )}
                                  {podeEntrar && (
                                    <span className="botao-duplo">
                                      <button
                                        type="button"
                                        disabled={ocupado || cheiaObrig}
                                        onClick={() => matricular(oferta.id, 'OBRIGATORIA')}
                                        aria-label={`Matricular em ${oferta.disciplina} como 1ª opção`}
                                      >
                                        <Star size={15} aria-hidden="true" />
                                        1ª opção
                                      </button>
                                      <button
                                        type="button"
                                        disabled={ocupado || cheiaOpt}
                                        onClick={() => matricular(oferta.id, 'OPTATIVA')}
                                        aria-label={`Matricular em ${oferta.disciplina} como alternativa`}
                                      >
                                        <ArrowsLeftRight size={15} aria-hidden="true" />
                                        Alternativa
                                      </button>
                                    </span>
                                  )}
                                </td>
                              )}
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </Paginado>
            )}
          </div>
        </section>
      )}
      {painel.periodo && painel.ofertas.length === 0 && (
        <div className="cartao cartao-liso">
          <EstadoVazio Icone={BookOpen} titulo="Nenhuma disciplina para o seu curso">
            A secretaria ainda não montou o currículo de {painel.periodo.semestre}.
          </EstadoVazio>
        </div>
      )}
    </>
  )
}
