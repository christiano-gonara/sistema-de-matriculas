import {
  ArrowRight,
  CalendarBlank,
  CheckCircle,
  CreditCard,
  WarningCircle,
} from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import BarraDeLista from '../componentes/BarraDeLista.jsx'
import {
  Aviso,
  Cabecalho,
  dataHora,
  EstadoVazio,
  grupoDaOferta,
  iniciais,
  normalizar,
  Situacao,
  useDados,
  Vagas,
} from '../comum.jsx'

const FILTROS = [
  ['todas', 'Todas'],
  ['aberta', 'Já podem acontecer'],
  ['risco', 'Podem ser canceladas'],
  ['cheia', 'Cheias'],
  ['confirmada', 'Confirmadas'],
  ['cancelada', 'Canceladas'],
]

const ORDENS = [
  ['nome', 'Nome'],
  ['menos', 'Menos alunos'],
  ['mais', 'Mais alunos'],
]

/** Primeiro acesso: o que falta cadastrar, na ordem em que precisa ser feito. */
function PassoAPasso({ contagens }) {
  const passos = [
    ['Cadastrar as disciplinas', 'Cada uma com código, nome e créditos.', '/disciplinas', contagens.disciplinas],
    ['Cadastrar o curso', 'Nome, créditos e as disciplinas que fazem parte dele.', '/cursos', contagens.cursos],
    ['Cadastrar os professores', 'Cada um recebe usuário e senha para entrar.', '/professores', contagens.professores],
    ['Cadastrar os alunos', 'Cada aluno recebe o seu acesso.', '/alunos', contagens.alunos],
    ['Montar o currículo', 'Escolha as disciplinas do semestre e quem vai dar cada uma.', '/curriculos', contagens.curriculos],
    ['Abrir as matrículas', 'Defina o primeiro e o último dia para os alunos escolherem.', '/periodos', 0],
  ]
  const proximo = passos.findIndex(([, , , feito]) => !feito)
  const feitos = passos.filter(([, , , feito]) => feito).length

  return (
    <section className="cartao passos" aria-labelledby="titulo-passos">
      <div className="titulo-lista">
        <h2 id="titulo-passos">Passo a passo para abrir as matrículas</h2>
        <p>
          {feitos} de {passos.length} feitos
        </p>
      </div>
      <ol>
        {passos.map(([titulo, texto, rota, feito], i) => (
          <li key={rota} className={feito ? 'passo-feito' : i === proximo ? 'passo-proximo' : undefined}>
            <span className="passo-numero" aria-hidden="true">
              {feito ? <CheckCircle size={20} weight="bold" /> : i + 1}
            </span>
            <div>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </div>
            {feito ? (
              <span className="selo selo-boa">Feito</span>
            ) : (
              <Link to={rota} className={i === proximo ? 'botao' : 'botao botao-leve'}>
                {i === proximo ? 'Começar' : 'Abrir'}
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function VisaoGeral() {
  const { dados, erro, recarregar } = useDados(
    '/secretaria/periodos',
    '/secretaria/disciplinas',
    '/secretaria/cursos',
    '/secretaria/professores',
    '/secretaria/alunos',
    '/secretaria/curriculos',
    '/secretaria/cobrancas',
  )
  const [ofertas, setOfertas] = useState(null)
  const [falha, setFalha] = useState(null)
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState('todas')
  const [ordem, setOrdem] = useState('nome')

  const periodos = dados?.[0] ?? []
  const curriculos = dados?.[5] ?? []
  const periodo = periodos.find((p) => !p.encerrado) ?? [...periodos].sort((a, b) => b.semestre.localeCompare(a.semestre))[0]
  const semestre = periodo?.semestre ?? [...curriculos].map((c) => c.semestre).sort().at(-1)

  useEffect(() => {
    if (!semestre) return
    api(`/secretaria/ofertas?semestre=${encodeURIComponent(semestre)}`).then(setOfertas, (e) => setFalha(e.message))
  }, [semestre, dados])

  if (!dados) return erro ? <Aviso>{erro}</Aviso> : <p className="carregando">Carregando…</p>
  const [, disciplinas, cursos, professores, alunos, , cobrancas] = dados
  const nomeDe = (lista, id) => lista.find((item) => item.id === id)?.nome ?? '—'

  if (!periodo) {
    return (
      <>
        <Cabecalho numero="1" secao="Visão geral" titulo="Vamos preparar o primeiro semestre.">
          Ainda não tem matrícula aberta. Siga os passos abaixo, nessa ordem, e as matrículas ficam prontas para abrir.
        </Cabecalho>
        <PassoAPasso
          contagens={{
            disciplinas: disciplinas.length,
            cursos: cursos.length,
            professores: professores.length,
            alunos: alunos.length,
            curriculos: curriculos.length,
          }}
        />
      </>
    )
  }

  async function encerrar() {
    const pergunta = `Encerrar as matrículas de ${periodo.semestre}? Disciplinas com menos de 3 alunos serão canceladas. Não dá para desfazer.`
    if (!window.confirm(pergunta)) return
    setFalha(null)
    try {
      await api(`/secretaria/periodos/${periodo.id}/encerramento`, { metodo: 'POST' })
      await recarregar()
    } catch (e) {
      setFalha(e.message)
    }
  }

  const todas = ofertas ?? []
  const contar = (grupo) => todas.filter((o) => grupoDaOferta(o) === grupo).length
  const atencao = todas.filter((o) => ['risco', 'cheia'].includes(grupoDaOferta(o)))
  const agora = new Date()
  const estado = periodo.encerrado
    ? ['encerradas', 'selo-cinza']
    : new Date(periodo.inicio) > agora
      ? ['agendadas', 'selo-neutra']
      : ['abertas', 'selo-boa']

  const termo = normalizar(busca.trim())
  const lista = todas
    .filter((o) => filtro === 'todas' || grupoDaOferta(o) === filtro)
    .filter((o) => !termo || normalizar(`${o.disciplina} ${o.codigo} ${o.professor}`).includes(termo))
    .sort((a, b) =>
      ordem === 'menos' ? a.inscritos - b.inscritos : ordem === 'mais' ? b.inscritos - a.inscritos : a.disciplina.localeCompare(b.disciplina),
    )

  return (
    <>
      <Cabecalho numero="1" secao="Visão geral" titulo="O semestre em um só lugar." />
      <Aviso>{falha}</Aviso>

      <section className="cartao periodo" aria-label="Período de matrículas">
        <span className="faixa-icone" aria-hidden="true">
          <CalendarBlank size={24} />
        </span>
        <div className="periodo-texto">
          <p className="rotulo">
            Matrículas de {periodo.semestre} · <span className={`selo ${estado[1]}`}>{estado[0]}</span>
          </p>
          <h2>
            {dataHora(periodo.inicio)} até {dataHora(periodo.fim)}
          </h2>
          {ofertas && (
            <p className="periodo-resumo">
              {todas.length} disciplinas · {contar('aberta') + contar('confirmada')} já podem acontecer ·{' '}
              {contar('risco')} podem ser canceladas · {contar('cheia')} cheias
            </p>
          )}
        </div>
        <div className="periodo-acoes">
          <Link to="/periodos" className="botao botao-leve">
            Ver períodos
          </Link>
          {!periodo.encerrado && (
            <button type="button" className="botao botao-escuro" onClick={encerrar}>
              Encerrar matrículas
            </button>
          )}
        </div>
      </section>

      {ofertas && !periodo.encerrado && (
        <section className="cartao cartao-liso atencao" aria-labelledby="titulo-atencao">
          <div className="titulo-lista">
            <h2 id="titulo-atencao">Precisa da sua atenção</h2>
            <p>{atencao.length === 0 ? 'Nada por agora' : `${atencao.length} disciplinas`}</p>
          </div>
          {atencao.length === 0 ? (
            <p className="atencao-ok">
              <CheckCircle size={20} weight="bold" aria-hidden="true" />
              Nenhuma turma corre risco de ser cancelada e nenhuma está cheia.
            </p>
          ) : (
            <ul>
              {atencao.map((oferta) => {
                const risco = grupoDaOferta(oferta) === 'risco'
                return (
                  <li key={oferta.id}>
                    <WarningCircle size={22} weight="bold" className={risco ? 'icone-alerta' : 'icone-neutro'} aria-hidden="true" />
                    <span>
                      <b>{oferta.disciplina}</b>{' '}
                      {risco
                        ? `tem ${oferta.inscritos} ${oferta.inscritos === 1 ? 'aluno' : 'alunos'}. Faltam ${oferta.minimo - oferta.inscritos} para não ser cancelada.`
                        : 'está cheia. Novos alunos não conseguem entrar.'}
                    </span>
                    <span className="miudo">{oferta.professor}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}

      {ofertas && todas.length > 0 && (
        <section className="secao-lista" aria-labelledby="titulo-ofertas">
          <BarraDeLista
            busca={busca}
            aoBuscar={setBusca}
            dica="Buscar disciplina, código ou professor"
            rotuloBusca="Buscar disciplina"
            filtro={{ valor: filtro, aoMudar: setFiltro, opcoes: FILTROS }}
            ordem={{ valor: ordem, aoMudar: setOrdem, opcoes: ORDENS }}
          />
          <div className="cartao cartao-liso">
            <div className="titulo-lista">
              <h2 id="titulo-ofertas">Disciplinas de {semestre}</h2>
              <p>
                {lista.length} de {todas.length}
              </p>
              <Link to="/curriculos" className="botao botao-suave">
                Mexer no currículo
              </Link>
            </div>
            {lista.length === 0 ? (
              <EstadoVazio titulo="Nenhuma disciplina com esse filtro">Tente outra busca ou outro filtro.</EstadoVazio>
            ) : (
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
                    {lista.map((oferta) => (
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
          </div>
        </section>
      )}

      <section className="cartao cartao-liso" aria-labelledby="titulo-cobranca">
        <div className="titulo-lista">
          <h2 id="titulo-cobranca">Últimos avisos à cobrança</h2>
          <p>A cada mudança na grade, a cobrança recebe a lista nova.</p>
          <Link to="/periodos" className="botao botao-suave">
            Ver todos
          </Link>
        </div>
        {cobrancas.length === 0 ? (
          <EstadoVazio Icone={CreditCard} titulo="Nenhum aviso ainda">
            Quando um aluno mexer na grade, o aviso aparece aqui.
          </EstadoVazio>
        ) : (
          <div className="tabela">
            <table>
              <thead>
                <tr>
                  <th>Quando</th>
                  <th>Aluno</th>
                  <th>Disciplinas cobradas</th>
                </tr>
              </thead>
              <tbody>
                {[...cobrancas]
                  .sort((a, b) => b.enviadaEm.localeCompare(a.enviadaEm))
                  .slice(0, 5)
                  .map((c) => (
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
