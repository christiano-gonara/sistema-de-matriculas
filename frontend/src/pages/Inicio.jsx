import { Buildings, ChalkboardTeacher, SignIn, Student } from '@phosphor-icons/react'
import { Link } from 'react-router'

const PERFIS = [
  {
    Icone: Student,
    nome: 'Aluno',
    texto: 'Escolhe as disciplinas, acompanha as vagas e cancela enquanto o período está aberto.',
  },
  {
    Icone: ChalkboardTeacher,
    nome: 'Professor',
    texto: 'Consulta quem está matriculado em cada uma das suas disciplinas.',
  },
  {
    Icone: Buildings,
    nome: 'Secretaria',
    texto: 'Cuida dos cadastros, monta o currículo do semestre e define o período de matrículas.',
  },
]

const ETAPAS = [
  ['Currículo', 'A secretaria define as disciplinas do semestre e quem vai lecionar cada uma.'],
  ['Matrículas', 'No período aberto, cada aluno monta a sua grade e pode mudar de ideia.'],
  ['Cobrança', 'A cada matrícula ou cancelamento, o sistema de cobranças recebe a lista atualizada.'],
  ['Encerramento', 'O sistema confere os inscritos e confirma ou cancela cada disciplina.'],
]

const REGRAS = [
  ['4 + 2', 'Cada aluno escolhe até 4 disciplinas de 1ª opção e 2 alternativas.'],
  ['3', 'É o mínimo de inscritos no encerramento. Com menos que isso, a disciplina é cancelada.'],
  ['60', 'É o máximo de alunos. Chegando lá, a disciplina não aceita novas matrículas.'],
]

export default function Inicio() {
  return (
    <div>
      <header className="topo largura">
        <div className="topo-linha">
          <span className="marca">
            <img src="/logo.svg" alt="" width="32" height="32" />
            Matrículas
          </span>
          <nav aria-label="Seções da página">
            <a href="#perfis">Para quem é</a>
            <a href="#vagas">Vagas</a>
          </nav>
          <Link to="/entrar" className="botao">
            <SignIn size={20} weight="bold" aria-hidden="true" />
            Entrar
          </Link>
        </div>
      </header>

      <main>
        <section className="largura capa">
          <div className="capa-texto">
            <p className="sobrelinha">Engenharia de Software · PUC Minas</p>
            <h1>Seu próximo semestre começa aqui.</h1>
            <p className="apoio">
              Um sistema de matrículas para a universidade: alunos, professores e secretaria no mesmo
              lugar, cada um com o seu acesso.
            </p>
            <Link to="/entrar" className="botao botao-grande">
              Acessar o sistema
            </Link>
          </div>
          <div className="bloco painel">
            <h2>Como funciona</h2>
            <ol className="numerada">
              {ETAPAS.map(([titulo, texto], i) => (
                <li key={titulo}>
                  <span aria-hidden="true">{i + 1}</span>
                  <div>
                    {titulo}
                    <p>{texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="perfis" className="largura secao">
          <h2>Cada um com o seu acesso</h2>
          <ul className="trio">
            {PERFIS.map(({ Icone, nome, texto }) => (
              <li key={nome}>
                <Icone size={32} aria-hidden="true" />
                <h3>{nome}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="vagas" className="largura secao">
          <h2>Quando uma disciplina acontece</h2>
          <ul className="numeros">
            {REGRAS.map(([numero, texto]) => (
              <li key={numero}>
                <b>{numero}</b>
                <span>{texto}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="rodape largura">
        Protótipo acadêmico do Laboratório 03 de DIAW, em Engenharia de Software.
      </footer>
    </div>
  )
}
