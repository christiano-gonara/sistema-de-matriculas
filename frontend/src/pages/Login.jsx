import {
  ArrowLeft,
  Buildings,
  ChalkboardTeacher,
  Eye,
  EyeSlash,
  SignIn,
  Student,
} from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import { Aviso } from '../comum.jsx'

const ACESSOS = {
  ALUNO: ['Aluno', Student],
  PROFESSOR: ['Professor', ChalkboardTeacher],
  SECRETARIA: ['Secretaria', Buildings],
}

export default function Login({ aoEntrar }) {
  const [erro, setErro] = useState(null)
  const [senhaVisivel, setSenhaVisivel] = useState(false)
  const [enviando, setEnviando] = useState(false)
  // Vazio quando o acesso rápido está desligado na API.
  const [contas, setContas] = useState([])

  useEffect(() => {
    api('/auth/login-rapido').then(setContas, () => setContas([]))
  }, [])

  async function autenticar(caminho, corpo) {
    setEnviando(true)
    setErro(null)
    try {
      aoEntrar(await api(caminho, { metodo: 'POST', corpo }))
    } catch (e) {
      setErro(e.message)
      setEnviando(false)
    }
  }

  function entrar(evento) {
    evento.preventDefault()
    autenticar('/auth/login', Object.fromEntries(new FormData(evento.currentTarget)))
  }

  return (
    <main className="login">
      <div className="bloco login-lado">
        <Link to="/" className="voltar">
          <ArrowLeft size={20} aria-hidden="true" />
          Voltar ao início
        </Link>
        <h1>Que bom ter você aqui.</h1>
        <p className="sobrelinha">Sistema de Matrículas · PUC Minas</p>
      </div>
      <form className="login-form" onSubmit={entrar}>
        <img src="/logo.svg" alt="" width="48" height="48" />
        <h2>Entrar</h2>
        <label>
          Usuário
          <input name="login" autoComplete="username" required autoFocus />
        </label>
        <div className="campo">
          <label htmlFor="senha">Senha</label>
          <div className="campo-senha">
            <input
              id="senha"
              name="senha"
              type={senhaVisivel ? 'text' : 'password'}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="botao-icone"
              aria-label="Mostrar senha"
              aria-pressed={senhaVisivel}
              onClick={() => setSenhaVisivel(!senhaVisivel)}
            >
              {senhaVisivel ? <EyeSlash size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>
        <Aviso>{erro}</Aviso>
        <button className="botao botao-grande" disabled={enviando}>
          <SignIn size={20} weight="bold" aria-hidden="true" />
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
        <p className="miudo">Esqueceu a senha? Fale com a secretaria.</p>
        {contas.length > 0 && (
          <div className="acesso-rapido" role="group" aria-label="Acesso rápido de teste">
            <p className="miudo">Acesso rápido de teste</p>
            {contas.map(({ login, perfil }) => {
              const [texto, Icone] = ACESSOS[perfil]
              return (
                <button
                  key={login}
                  type="button"
                  className="botao botao-leve"
                  disabled={enviando}
                  onClick={() => autenticar(`/auth/login-rapido/${login}`)}
                >
                  <Icone size={20} aria-hidden="true" />
                  {texto}
                </button>
              )
            })}
          </div>
        )}
      </form>
    </main>
  )
}
