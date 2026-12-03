import {
  ArrowRight,
  Buildings,
  ChalkboardTeacher,
  Eye,
  EyeSlash,
  Lock,
  SignIn,
  Student,
  User,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { api } from '../api.js'
import CenariosDeTeste from '../componentes/CenariosDeTeste.jsx'
import { Aviso } from '../comum.jsx'

const PERFIS = {
  ALUNO: ['Aluno', Student, 'monta e muda a grade'],
  PROFESSOR: ['Professor', ChalkboardTeacher, 'vê quem está em cada turma'],
  SECRETARIA: ['Secretaria', Buildings, 'organiza o semestre todo'],
}

export default function Login({ aoEntrar }) {
  const [erro, setErro] = useState(null)
  const [senhaVisivel, setSenhaVisivel] = useState(false)
  const [enviando, setEnviando] = useState(false)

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
      <div className="login-texto">
        <p className="sobrelinha">Sistema de matrículas</p>
        <h1>Que bom ter você aqui.</h1>
        <p className="apoio">
          Entre com o usuário e a senha que a secretaria te passou. A gente já abre a tela certa para você.
        </p>
        <ul className="login-perfis">
          {Object.entries(PERFIS).map(([perfil, [nome, Icone, texto]]) => (
            <li key={perfil}>
              <span className="tile" aria-hidden="true">
                <Icone size={22} />
              </span>
              <span>
                <b>{nome}:</b> {texto}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="login-lado">
        <form className="cartao formulario login-form" onSubmit={entrar}>
          <div className="login-form-topo">
            <span className="faixa-icone" aria-hidden="true">
              <SignIn size={22} weight="bold" />
            </span>
            <h2>Entrar</h2>
          </div>
          <Aviso>{erro}</Aviso>
          <label>
            Usuário
            <span className="campo-icone">
              <User size={18} aria-hidden="true" />
              <input name="login" autoComplete="username" placeholder="Ex.: ana.ribeiro" required autoFocus />
            </span>
          </label>
          <label>
            Senha
            <span className="campo-icone">
              <Lock size={18} aria-hidden="true" />
              <input
                name="senha"
                type={senhaVisivel ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Sua senha"
                required
              />
              <button
                type="button"
                className="botao-icone"
                aria-label={senhaVisivel ? 'Esconder senha' : 'Mostrar senha'}
                onClick={() => setSenhaVisivel(!senhaVisivel)}
              >
                {senhaVisivel ? <EyeSlash size={20} /> : <Eye size={20} />}
              </button>
            </span>
          </label>
          <button className="botao botao-grande" disabled={enviando}>
            {enviando ? 'Entrando…' : 'Entrar'}
            {!enviando && <ArrowRight size={18} weight="bold" aria-hidden="true" />}
          </button>
          <p className="miudo login-ajuda">Esqueceu a senha? Fale com a secretaria.</p>
        </form>

      </div>
      <div className="login-cenarios">
        <CenariosDeTeste aoEntrar={aoEntrar} />
      </div>
    </main>
  )
}
