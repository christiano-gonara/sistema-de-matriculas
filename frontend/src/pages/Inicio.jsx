import {
  ArrowRight,
  ArrowsLeftRight,
  Buildings,
  CalendarBlank,
  ChalkboardTeacher,
  CheckCircle,
  Star,
  Student,
  UsersThree,
} from '@phosphor-icons/react'
import { Link } from 'react-router'

// Frases curtas que vão se revezando na capa. Uma a cada 4 segundos.
const MENSAGENS = [
  [Star, 'Escolha 4 + 2.', 'Quatro disciplinas de 1ª opção e duas alternativas, caso alguma não aconteça.'],
  [UsersThree, 'Veja as vagas na hora.', 'Cada turma vai até 60 alunos. Quando enche, ela fecha.'],
  [ArrowsLeftRight, 'Mudou de ideia? Troque.', 'Até o último dia das matrículas, a grade é sua para mexer.'],
  [CheckCircle, 'Com 3 alunos, a turma acontece.', 'Se não chegar a 3, a sua alternativa entra no lugar.'],
]

const PERFIS = [
  [Student, 'Aluno', 'Escolhe as disciplinas, acompanha as vagas e cancela enquanto as matrículas estão abertas.'],
  [ChalkboardTeacher, 'Professor', 'Vê quem está matriculado em cada uma das suas disciplinas.'],
  [Buildings, 'Secretaria', 'Cadastra cursos e pessoas, monta o currículo e abre ou fecha as matrículas.'],
]

const ETAPAS = [
  ['Currículo', 'A secretaria define as disciplinas do semestre e quem vai dar cada uma.'],
  ['Matrículas', 'Com as matrículas abertas, cada aluno monta a sua grade e pode trocar quando quiser.'],
  ['Cobrança', 'A cada mudança na grade, o setor de cobrança recebe a lista atualizada.'],
  ['Encerramento', 'O sistema conta os inscritos e confirma ou cancela cada disciplina.'],
]

const REGRAS = [
  ['4 + 2', 'Cada aluno escolhe', 'até 4 disciplinas de 1ª opção', 'e mais 2 alternativas.'],
  ['3', 'É o', 'mínimo de alunos', 'no fim das matrículas. Com menos, a disciplina é cancelada.'],
  ['60', 'É o', 'máximo de vagas', '. Quando enche, ninguém mais entra nela.'],
]

function Carrossel() {
  return (
    <div
      className="cartao carrossel"
      role="region"
      aria-roledescription="carrossel"
      aria-label="O sistema em poucas palavras"
    >
      <div className="carrossel-topo">
        <p className="rotulo">Em poucas palavras</p>
        <div className="carrossel-pontos" aria-hidden="true">
          {MENSAGENS.map(([, titulo], i) => (
            <span key={titulo} style={{ '--ordem': i }} />
          ))}
        </div>
      </div>
      <div className="carrossel-palco">
        {MENSAGENS.map(([Icone, titulo, texto], i) => (
          <div key={titulo} className="carrossel-msg" style={{ '--ordem': i }}>
            <span className="tile tile-grande" aria-hidden="true">
              <Icone size={28} />
            </span>
            <p className="carrossel-titulo">{titulo}</p>
            <p className="carrossel-texto">{texto}</p>
          </div>
        ))}
      </div>
      <p className="carrossel-rodape">
        <CalendarBlank size={18} aria-hidden="true" />
        Entre com o usuário que a secretaria te passou.
      </p>
    </div>
  )
}

export default function Inicio() {
  return (
    <main className="inicio">
      <section className="capa">
        <div className="capa-texto">
          <p className="sobrelinha">Sistema de matrículas</p>
          <h1>Seu próximo semestre começa aqui.</h1>
          <p className="apoio">
            Escolha suas disciplinas, veja quantas vagas sobram e mude de ideia enquanto as matrículas estiverem
            abertas.
          </p>
          <div className="capa-acoes">
            <Link to="/entrar" className="botao botao-grande">
              Acessar o sistema
              <ArrowRight size={18} weight="bold" aria-hidden="true" />
            </Link>
            <a href="#como-funciona" className="botao botao-grande botao-leve">
              Ver como funciona
            </a>
          </div>
        </div>
        <Carrossel />
      </section>

      <section id="perfis" className="secao">
        <h2>Cada um com o seu acesso</h2>
        <ul className="trio">
          {PERFIS.map(([Icone, nome, texto]) => (
            <li key={nome}>
              <span className="tile tile-grande" aria-hidden="true">
                <Icone size={26} />
              </span>
              <h3>{nome}</h3>
              <p>{texto}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="como-funciona" className="secao secao-lado">
        <h2>Como funciona o semestre</h2>
        <ol className="etapas">
          {ETAPAS.map(([titulo, texto], i) => (
            <li key={titulo}>
              <span aria-hidden="true">{i + 1}</span>
              <div>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="regras" className="secao">
        <h2>Os números que importam</h2>
        <ul className="numeros">
          {REGRAS.map(([numero, antes, destaque, depois]) => (
            <li key={numero}>
              <b>{numero}</b>
              <p>
                {antes} <strong>{destaque}</strong>
                {depois.startsWith('.') ? depois : ` ${depois}`}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="cartao chamada">
        <div>
          <h2>Pronto para montar o seu semestre?</h2>
          <p>Use o usuário e a senha que a secretaria te passou.</p>
        </div>
        <Link to="/entrar" className="botao botao-grande">
          Entrar no sistema
        </Link>
      </section>
    </main>
  )
}
