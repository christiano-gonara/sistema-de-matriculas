import { ArrowCounterClockwise, CalendarCheck, Lock, Plant } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { confirmar } from '../confirmar.js'
import { Aviso, iniciais } from '../comum.jsx'

const PAPEIS = { ALUNO: 'aluno', PROFESSOR: 'professor', SECRETARIA: 'secretaria' }

// Os cenários da secretaria são momentos do semestre, não contas diferentes.
const ESTADOS = [
  ['DO_ZERO', 'Começo do zero', Plant],
  ['ABERTAS', 'Matrículas abertas', CalendarCheck],
  ['ENCERRADAS', 'Matrículas encerradas', Lock],
]

/**
 * Área "Para testar": cada cartão entra numa conta de exemplo que mostra uma situação diferente.
 * Só aparece com APP_LOGIN_RAPIDO=true, e a API só responde a pedidos do próprio computador.
 */
export default function CenariosDeTeste({ sessao, aoEntrar }) {
  const [painel, setPainel] = useState(null)
  const [ocupado, setOcupado] = useState(null)
  const [erro, setErro] = useState(null)
  const [estadoAtual, setEstadoAtual] = useState(null)
  const secretaria = sessao.perfil === 'SECRETARIA'

  useEffect(() => {
    api('/auth/login-rapido').then(setPainel, () => setPainel(null))
  }, [])

  useEffect(() => {
    if (!secretaria) return
    const conferir = () =>
      api('/secretaria/periodos').then(
        (periodos) =>
          setEstadoAtual(
            periodos.length === 0 ? 'DO_ZERO' : periodos.some((p) => !p.encerrado) ? 'ABERTAS' : 'ENCERRADAS',
          ),
        () => setEstadoAtual(null),
      )
    conferir()
    window.addEventListener('dados-mudaram', conferir)
    return () => window.removeEventListener('dados-mudaram', conferir)
  }, [secretaria])

  if (!painel || painel.contas.length === 0 || (secretaria && !painel.podeRestaurar)) return null

  // Aluno e professor trocam entre contas do mesmo perfil.
  const contas = secretaria ? [] : painel.contas.filter((c) => c.perfil === sessao.perfil)

  async function entrar(login) {
    setOcupado(login)
    setErro(null)
    try {
      aoEntrar(await api(`/auth/login-rapido/${login}`, { metodo: 'POST' }))
    } catch (e) {
      setErro(e.message)
    } finally {
      setOcupado(null)
    }
  }

  async function restaurar(estado) {
    // No banco de testes do computador não há o que perder. Fora dele (Atlas), pergunta antes.
    if (!painel.bancoLocal) {
      const certeza = await confirmar({
        titulo: 'Este não é o banco de testes',
        texto: 'Montar o cenário apaga os dados do banco ligado ao sistema, menos a conta da secretaria.',
        acao: 'Apagar e montar',
      })
      if (!certeza) return
    }
    setOcupado(estado)
    setErro(null)
    try {
      await api(`/auth/login-rapido/restaurar?estado=${estado}`, { metodo: 'POST' })
      window.location.assign(secretaria ? '/painel' : window.location.pathname)
    } catch (e) {
      setErro(e.message)
      setOcupado(null)
    }
  }

  return (
    <section className="cenarios" aria-labelledby="titulo-cenarios">
      <h2 id="titulo-cenarios">{secretaria ? 'Cenários da secretaria' : 'Testar como'}</h2>
      <Aviso>{erro}</Aviso>
      {secretaria &&
        ESTADOS.map(([estado, texto, Icone]) => (
          <button
            key={estado}
            type="button"
            className={estadoAtual === estado ? 'cenario cenario-atual' : 'cenario'}
            aria-current={estadoAtual === estado ? 'true' : undefined}
            disabled={estadoAtual === estado || ocupado !== null}
            onClick={() => restaurar(estado)}
          >
            <span className="avatar" aria-hidden="true">
              <Icone size={16} weight="bold" />
            </span>
            {ocupado === estado ? 'Montando…' : texto}
          </button>
        ))}
      {contas.map((conta) => {
        const aqui = sessao.login === conta.login
        return (
          <button
            key={conta.login}
            type="button"
            className={aqui ? 'cenario cenario-atual' : 'cenario'}
            aria-current={aqui ? 'true' : undefined}
            title={conta.detalhes.join(' · ')}
            disabled={aqui || ocupado !== null}
            onClick={() => entrar(conta.login)}
          >
            <span className="avatar" aria-hidden="true">
              {iniciais(conta.nome)}
            </span>
            {ocupado === conta.login ? 'Entrando…' : `${conta.nome.split(' ')[0]} · ${conta.titulo.toLowerCase()}`}
          </button>
        )
      })}
      {painel.podeRestaurar && (
        <button type="button" className="cenario-restaurar" disabled={ocupado !== null} onClick={() => restaurar(secretaria ? (estadoAtual ?? 'ABERTAS') : 'ABERTAS')}>
          <ArrowCounterClockwise size={16} weight="bold" aria-hidden="true" />
          Restaurar dados
        </button>
      )}
    </section>
  )
}
