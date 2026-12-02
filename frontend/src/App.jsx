import { SignOut } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Navigate, NavLink, Route, Routes, useNavigate } from 'react-router'
import { api } from './api.js'
import Aluno from './pages/Aluno.jsx'
import Cadastro from './pages/Cadastro.jsx'
import { CADASTROS } from './pages/cadastros.js'
import Curriculos from './pages/Curriculos.jsx'
import Inicio from './pages/Inicio.jsx'
import Login from './pages/Login.jsx'
import Periodos from './pages/Periodos.jsx'
import Professor from './pages/Professor.jsx'

const PERFIS = {
  ALUNO: { inicio: '/matriculas', menu: [['/matriculas', 'Matrículas']] },
  PROFESSOR: { inicio: '/turmas', menu: [['/turmas', 'Minhas disciplinas']] },
  SECRETARIA: {
    inicio: '/periodos',
    menu: [
      ['/periodos', 'Períodos'],
      ['/curriculos', 'Currículos'],
      ...CADASTROS.map((cadastro) => [`/${cadastro.recurso}`, cadastro.titulo]),
    ],
  },
}

export default function App() {
  // undefined: verificando; null: sem sessão.
  const [sessao, setSessao] = useState(undefined)
  const navegar = useNavigate()

  useEffect(() => {
    api('/auth/eu').then(setSessao, () => setSessao(null))
    const expirar = () => setSessao(null)
    window.addEventListener('sessao-expirada', expirar)
    return () => window.removeEventListener('sessao-expirada', expirar)
  }, [])

  if (sessao === undefined) return <p className="carregando">Carregando…</p>

  if (sessao === null) {
    const aoEntrar = (nova) => {
      setSessao(nova)
      navegar(PERFIS[nova.perfil].inicio, { replace: true })
    }
    return (
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/entrar" element={<Login aoEntrar={aoEntrar} />} />
        <Route path="*" element={<Navigate to="/entrar" replace />} />
      </Routes>
    )
  }

  const perfil = PERFIS[sessao.perfil]

  async function sair() {
    try {
      await api('/auth/logout', { metodo: 'POST' })
    } finally {
      setSessao(null)
      navegar('/', { replace: true })
    }
  }

  return (
    <>
      <header className="topo largura">
        <div className="topo-linha">
          <span className="marca">
            <img src="/logo.svg" alt="" width="32" height="32" />
            Matrículas
          </span>
          <nav aria-label="Principal">
            {perfil.menu.map(([rota, texto]) => (
              <NavLink key={rota} to={rota}>
                {texto}
              </NavLink>
            ))}
          </nav>
          <span className="usuario">Olá, {sessao.nome}</span>
          <button className="botao botao-leve" onClick={sair}>
            <SignOut size={18} aria-hidden="true" />
            Sair
          </button>
        </div>
      </header>
      <main className="largura">
        <Routes>
          {sessao.perfil === 'ALUNO' && <Route path="/matriculas" element={<Aluno />} />}
          {sessao.perfil === 'PROFESSOR' && <Route path="/turmas" element={<Professor />} />}
          {sessao.perfil === 'SECRETARIA' && (
            <>
              <Route path="/periodos" element={<Periodos />} />
              <Route path="/curriculos" element={<Curriculos />} />
              {CADASTROS.map((cadastro) => (
                <Route
                  key={cadastro.recurso}
                  path={`/${cadastro.recurso}`}
                  element={<Cadastro key={cadastro.recurso} config={cadastro} />}
                />
              ))}
            </>
          )}
          <Route path="*" element={<Navigate to={perfil.inicio} replace />} />
        </Routes>
      </main>
    </>
  )
}
