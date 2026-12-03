import { BookOpen, ChalkboardTeacher, UserPlus } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { api } from '../api.js'
import Paginado from '../componentes/Paginado.jsx'
import BarraDeLista from '../componentes/BarraDeLista.jsx'
import { Aviso, Cabecalho, EstadoVazio, iniciais, normalizar, Situacao, useDados } from '../comum.jsx'

const ORDENS = [
  ['nome', 'Nome'],
  ['registro', 'Registro'],
]

/** Os alunos de uma turma. Recarrega quando a turma muda. */
function ListaDeAlunos({ oferta }) {
  const [alunos, setAlunos] = useState(null)
  const [erro, setErro] = useState(null)
  const [busca, setBusca] = useState('')
  const [ordem, setOrdem] = useState('nome')

  useEffect(() => {
    let valido = true
    setAlunos(null)
    api(`/professor/ofertas/${oferta.id}/alunos`).then(
      (lista) => valido && (setAlunos(lista), setErro(null)),
      (e) => valido && setErro(e.message),
    )
    return () => {
      valido = false
    }
  }, [oferta.id])

  if (erro) return <Aviso>{erro}</Aviso>
  if (!alunos) return <p className="carregando">Carregando alunos…</p>

  if (alunos.length === 0) {
    return (
      <div className="cartao cartao-liso">
        <EstadoVazio previa Icone={UserPlus} titulo="Ninguém se matriculou ainda">
          Assim que um aluno escolher {oferta.disciplina}, ele aparece aqui. A turma precisa de pelo menos{' '}
          {oferta.minimo} alunos para acontecer.
        </EstadoVazio>
      </div>
    )
  }

  const termo = normalizar(busca.trim())
  const lista = alunos
    .filter((a) => !termo || normalizar(`${a.nome} ${a.registro}`).includes(termo))
    .sort((a, b) => (ordem === 'registro' ? a.registro.localeCompare(b.registro) : a.nome.localeCompare(b.nome)))

  return (
    <section className="secao-lista" aria-labelledby="titulo-alunos">
      <BarraDeLista
        busca={busca}
        aoBuscar={setBusca}
        dica="Buscar aluno ou registro"
        rotuloBusca="Buscar aluno"
        ordem={{ valor: ordem, aoMudar: setOrdem, opcoes: ORDENS }}
      />
      <div className="cartao cartao-liso">
        <div className="titulo-lista">
          <h2 id="titulo-alunos">Lista de alunos</h2>
          <p>
            {lista.length} de {alunos.length} alunos
          </p>
        </div>
        {lista.length === 0 ? (
          <EstadoVazio titulo="Ninguém com esse nome">Tente buscar por outro nome ou registro.</EstadoVazio>
        ) : (
          <Paginado key={`${busca}|${ordem}`} itens={lista} porPagina={10}>
            {(pagina) => (
              <div className="tabela">
                <table>
                  <thead>
                    <tr>
                      <th>Aluno</th>
                      <th>Registro</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagina.map((aluno) => (
                      <tr key={aluno.registro}>
                        <td>
                          <div className="celula">
                            <span className="avatar" aria-hidden="true">
                              {iniciais(aluno.nome)}
                            </span>
                            <b>{aluno.nome}</b>
                          </div>
                        </td>
                        <td>{aluno.registro}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Paginado>
        )}
        <p className="rodape-lista">A lista se atualiza enquanto as matrículas estão abertas.</p>
      </div>
    </section>
  )
}

export default function Professor() {
  const { dados, erro } = useDados('/professor/ofertas')
  const [selecionada, setSelecionada] = useState(null)

  if (!dados) return erro ? <Aviso>{erro}</Aviso> : <p className="carregando">Carregando…</p>
  const [ofertas] = dados
  const atual = ofertas.find((o) => o.id === selecionada) ?? ofertas[0]

  return (
    <>
      <Cabecalho Icone={ChalkboardTeacher} secao="Minhas turmas" titulo="Quem está nas suas turmas.">
        Escolha uma disciplina para ver quem se matriculou.
      </Cabecalho>

      {ofertas.length === 0 ? (
        <div className="cartao cartao-liso">
          <EstadoVazio Icone={BookOpen} titulo="Você ainda não tem disciplinas">
            Quando a secretaria montar o currículo com você, suas turmas aparecem aqui.
          </EstadoVazio>
        </div>
      ) : (
        <div className="turmas">
          <nav className="cartao turmas-menu" aria-label="Suas disciplinas">
            <p className="rotulo">Suas disciplinas</p>
            {ofertas.map((oferta) => (
              <button
                key={oferta.id}
                type="button"
                aria-pressed={oferta.id === atual.id}
                onClick={() => setSelecionada(oferta.id)}
              >
                <span className="tile" aria-hidden="true">
                  {oferta.codigo}
                </span>
                <span className="turmas-nome">
                  <b>{oferta.disciplina}</b>
                  <small>
                    {oferta.inscritos} de {oferta.maximo} · {oferta.semestre}
                  </small>
                </span>
              </button>
            ))}
          </nav>

          <div className="turmas-detalhe">
            <div className="cartao turma-resumo">
              <div className="turma-numero">
                <p>
                  <b>{atual.inscritos}</b> de {atual.maximo} vagas
                </p>
                <p className="miudo">
                  alunos em <strong>{atual.disciplina}</strong>
                </p>
                <Situacao oferta={atual} />
              </div>
              <dl className="turma-partes">
                <div>
                  <dt>Vagas livres</dt>
                  <dd>{Math.max(atual.maximo - atual.inscritos, 0)}</dd>
                </div>
                <div>
                  <dt>Mínimo de {atual.minimo} alunos</dt>
                  <dd>{atual.inscritos >= atual.minimo ? 'Atingido' : `Faltam ${atual.minimo - atual.inscritos}`}</dd>
                </div>
                <div>
                  <dt>Semestre</dt>
                  <dd>{atual.semestre}</dd>
                </div>
              </dl>
            </div>
            <ListaDeAlunos key={atual.id} oferta={atual} />
          </div>
        </div>
      )}
    </>
  )
}
