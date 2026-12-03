import { ArrowCounterClockwise, Check } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { Aviso, iniciais } from '../comum.jsx'

const PAPEIS = { ALUNO: 'aluno', PROFESSOR: 'professor', SECRETARIA: 'secretaria' }

/**
 * Área "Para testar": cada cartão entra numa conta de exemplo que mostra uma situação diferente.
 * Só aparece com APP_LOGIN_RAPIDO=true, e a API só responde a pedidos do próprio computador.
 */
export default function CenariosDeTeste({ sessao, aoEntrar }) {
  const [painel, setPainel] = useState(null)
  const [ocupado, setOcupado] = useState(null)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    api('/auth/login-rapido').then(setPainel, () => setPainel(null))
  }, [])

  if (!painel || painel.contas.length === 0) return null

  // Logado: mostra os cenários do mesmo perfil, como trocar de aluno para outro aluno.
  // Se só houver um (secretaria), mostra todos para dar para trocar de perfil.
  const mesmoPerfil = sessao ? painel.contas.filter((c) => c.perfil === sessao.perfil) : []
  const contas = mesmoPerfil.length > 1 ? mesmoPerfil : painel.contas
  const explicacao = sessao && mesmoPerfil.length > 1
    ? `entra com outro ${PAPEIS[sessao.perfil]} de exemplo`
    : 'entra com uma conta de exemplo, sem senha'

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

  async function restaurar() {
    const pergunta =
      'Restaurar os cenários? Tudo o que foi mudado nos dados de exemplo volta ao começo. Pode levar alguns segundos.'
    if (!window.confirm(pergunta)) return
    setOcupado('restaurar')
    setErro(null)
    try {
      await api('/auth/login-rapido/restaurar', { metodo: 'POST' })
      window.location.reload()
    } catch (e) {
      setErro(e.message)
      setOcupado(null)
    }
  }

  return (
    <section className="cenarios" aria-labelledby="titulo-cenarios">
      <div className="cenarios-topo">
        <span className="cenarios-etiqueta">Para testar</span>
        <h2 id="titulo-cenarios">Cenários de uso</h2>
        <p>{explicacao}</p>
      </div>
      <Aviso>{erro}</Aviso>
      <div className="cenarios-cartoes">
        {contas.map((conta) => {
          const aqui = sessao?.login === conta.login
          return (
            <button
              key={conta.login}
              type="button"
              className={aqui ? 'cenario cenario-atual' : 'cenario'}
              aria-current={aqui ? 'true' : undefined}
              disabled={aqui || ocupado !== null}
              onClick={() => entrar(conta.login)}
            >
              <span className="tile" aria-hidden="true">
                {iniciais(conta.nome)}
              </span>
              <b>{conta.titulo}</b>
              <span className="cenario-nome">{conta.nome}</span>
              {conta.detalhes.length > 0 && (
                <span className="cenario-detalhes">
                  {conta.detalhes.map((detalhe) => (
                    <span key={detalhe}>{detalhe}</span>
                  ))}
                </span>
              )}
              {aqui && (
                <span className="cenario-aqui">
                  <Check size={14} weight="bold" aria-hidden="true" />
                  Você está aqui
                </span>
              )}
              {ocupado === conta.login && <span className="cenario-nome">Entrando…</span>}
            </button>
          )
        })}
        {painel.podeRestaurar && (
          <button type="button" className="cenario cenario-restaurar" disabled={ocupado !== null} onClick={restaurar}>
            <span className="tile" aria-hidden="true">
              <ArrowCounterClockwise size={22} weight="bold" />
            </span>
            <b>{ocupado === 'restaurar' ? 'Restaurando…' : 'Restaurar cenários'}</b>
            <span className="cenario-nome">Volta os dados de exemplo como eram no começo</span>
          </button>
        )}
      </div>
    </section>
  )
}
