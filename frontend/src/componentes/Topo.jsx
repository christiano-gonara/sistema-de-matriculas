import { ArrowLeft, CaretDown, Question, SignIn, SignOut } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { iniciais } from '../comum.jsx'
import Marca from './Marca.jsx'

const PAPEIS = { ALUNO: 'Aluno', PROFESSOR: 'Professor', SECRETARIA: 'Secretaria' }

/** Botão com o nome da pessoa; ao clicar, abre o menu com o Sair. */
function MenuDoPerfil({ sessao, aoSair }) {
  const [aberto, setAberto] = useState(false)
  const caixa = useRef(null)

  useEffect(() => {
    if (!aberto) return
    const fecharFora = (e) => !caixa.current?.contains(e.target) && setAberto(false)
    const fecharEsc = (e) => e.key === 'Escape' && setAberto(false)
    document.addEventListener('mousedown', fecharFora)
    document.addEventListener('keydown', fecharEsc)
    return () => {
      document.removeEventListener('mousedown', fecharFora)
      document.removeEventListener('keydown', fecharEsc)
    }
  }, [aberto])

  return (
    <div className="perfil" ref={caixa}>
      <button
        type="button"
        className="perfil-botao"
        aria-expanded={aberto}
        aria-haspopup="menu"
        onClick={() => setAberto(!aberto)}
      >
        <span className="avatar avatar-escuro" aria-hidden="true">
          {iniciais(sessao.nome)}
        </span>
        <span className="perfil-nome">
          <b>{sessao.nome}</b>
          <span>{PAPEIS[sessao.perfil]}</span>
        </span>
        <CaretDown size={16} weight="bold" aria-hidden="true" />
      </button>
      {aberto && (
        <div className="perfil-menu" role="menu">
          <p className="perfil-menu-quem">
            Entrou como
            <b>{sessao.nome}</b>
          </p>
          <button type="button" role="menuitem" onClick={aoSair}>
            <SignOut size={18} aria-hidden="true" />
            Sair
          </button>
        </div>
      )}
    </div>
  )
}

/**
 * Topo de todas as telas.
 * - publico: navegação da página inicial e botão Entrar
 * - entrar: voltar (sempre à esquerda) e ajuda
 * - app: menu do perfil com o Sair
 */
export default function Topo({ variante = 'publico', sessao, aoSair }) {
  return (
    <header className="topo">
      <div className="topo-esquerda">
        {variante === 'entrar' && (
          <Link to="/" className="voltar">
            <ArrowLeft size={18} aria-hidden="true" />
            Voltar ao início
          </Link>
        )}
        <Marca />
      </div>

      {variante === 'publico' && (
        <div className="topo-direita">
          <nav aria-label="Seções da página">
            <a href="#perfis">Para quem é</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#regras">Regras</a>
          </nav>
          <Link to="/entrar" className="botao botao-escuro">
            <SignIn size={18} weight="bold" aria-hidden="true" />
            Entrar
          </Link>
        </div>
      )}

      {variante === 'entrar' && (
        <p className="topo-ajuda">
          <Question size={18} aria-hidden="true" />
          Precisa de ajuda? Fale com a secretaria.
        </p>
      )}

      {variante === 'app' && <MenuDoPerfil sessao={sessao} aoSair={aoSair} />}
    </header>
  )
}
