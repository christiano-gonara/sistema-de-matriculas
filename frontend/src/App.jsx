import {
  BookOpen,
  CalendarBlank,
  ChalkboardTeacher,
  GraduationCap,
  House,
  ListChecks,
  Student,
} from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Navigate, NavLink, Route, Routes, useNavigate } from 'react-router'
import { api } from './api.js'
import CenariosDeTeste from './componentes/CenariosDeTeste.jsx'
import Pagina from './componentes/Pagina.jsx'
import Aluno from './pages/Aluno.jsx'
import Cadastro from './pages/Cadastro.jsx'
import { CADASTROS } from './pages/cadastros.js'
import Curriculos from './pages/Curriculos.jsx'
import Inicio from './pages/Inicio.jsx'
import Login from './pages/Login.jsx'
import Periodos from './pages/Periodos.jsx'
import Professor from './pages/Professor.jsx'
import VisaoGeral from './pages/VisaoGeral.jsx'

const ICONES_CADASTRO = {
  disciplinas: BookOpen,
  cursos: GraduationCap,
  professores: ChalkboardTeacher,
  alunos: Student,
}

const MENU_SECRETARIA = [
  ['/painel', 'Visão geral', House],
  ['/periodos', 'Períodos', CalendarBlank],
  ['/curriculos', 'Currículos', ListChecks],
  ...CADASTROS.map((cadastro) => [`/${cadastro.recurso}`, cadastro.titulo, ICONES_CADASTRO[cadastro.recurso]]),
]

const INICIO = { ALUNO: '/matriculas', PROFESSOR: '/turmas', SECRETARIA: '/painel' }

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

  const aoEntrar = (nova) => {
    setSessao(nova)
    window.scrollTo({ top: 0, behavior: 'instant' })
    navegar(INICIO[nova.perfil], { replace: true })
  }

  if (sessao === null) {
    return (
      <Routes>
        <Route
          path="/"
          element={
            <Pagina variante="publico">
              <Inicio />
            </Pagina>
          }
        />
        <Route
          path="/entrar"
          element={
            <Pagina variante="entrar">
              <Login aoEntrar={aoEntrar} />
            </Pagina>
          }
        />
        <Route path="*" element={<Navigate to="/entrar" replace />} />
      </Routes>
    )
  }

  async function sair() {
    try {
      await api('/auth/logout', { metodo: 'POST' })
    } finally {
      setSessao(null)
      navegar('/', { replace: true })
    }
  }

  const rotas = (
    <Routes>
      {sessao.perfil === 'ALUNO' && <Route path="/matriculas" element={<Aluno />} />}
      {sessao.perfil === 'PROFESSOR' && <Route path="/turmas" element={<Professor />} />}
      {sessao.perfil === 'SECRETARIA' && (
        <>
          <Route path="/painel" element={<VisaoGeral />} />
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
      <Route path="*" element={<Navigate to={INICIO[sessao.perfil]} replace />} />
    </Routes>
  )

  return (
    <Pagina variante="app" sessao={sessao} aoSair={sair}>
      {sessao.perfil === 'SECRETARIA' ? (
        <div className="com-menu">
          <nav className="cartao cartao-liso menu-lateral" aria-label="Áreas da secretaria">
            {MENU_SECRETARIA.map(([rota, texto, Icone]) => (
              <NavLink key={rota} to={rota}>
                <Icone size={20} aria-hidden="true" />
                {texto}
              </NavLink>
            ))}
          </nav>
          <main key={`tela-${sessao.login}`} className="conteudo">
            {rotas}
          </main>
        </div>
      ) : (
        <main key={`tela-${sessao.login}`} className="conteudo">
          {rotas}
        </main>
      )}
      <CenariosDeTeste key={sessao.login} sessao={sessao} aoEntrar={aoEntrar} />
    </Pagina>
  )
}
