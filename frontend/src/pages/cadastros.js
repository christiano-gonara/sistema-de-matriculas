import {
  BookOpen,
  ChalkboardTeacher,
  GraduationCap,
  Hash,
  IdentificationCard,
  Lock,
  Student,
  Tag,
  TextAa,
  User,
} from '@phosphor-icons/react'

// `colunas` é a largura no formulário, numa grade de 12. `grupo` abre um subtítulo antes do campo.
const nome = (dica, colunas) => ({ nome: 'nome', rotulo: 'Nome', Icone: TextAa, dica, colunas })
const registro = (dica) => ({ nome: 'registro', rotulo: 'Registro', Icone: IdentificationCard, dica, colunas: 4 })
const creditos = (dica, colunas) => ({ nome: 'creditos', rotulo: 'Créditos', tipo: 'number', Icone: Hash, dica, colunas })
const acesso = [
  { nome: 'login', rotulo: 'Usuário', Icone: User, dica: 'Ex.: ana.ribeiro', colunas: 6, grupo: 'Acesso ao sistema' },
  { nome: 'senha', rotulo: 'Senha', tipo: 'password', Icone: Lock, dica: '8 caracteres ou mais', colunas: 6 },
]

export const CADASTROS = [
  {
    recurso: 'disciplinas',
    titulo: 'Disciplinas',
    Icone: BookOpen,
    frase: 'As disciplinas da universidade.',
    novo: 'Nova disciplina',
    campos: [
      { nome: 'codigo', rotulo: 'Código', Icone: Tag, dica: 'Ex.: BD', colunas: 3 },
      nome('Ex.: Banco de Dados', 6),
      creditos('Ex.: 4', 3),
    ],
    colunas: ['codigo', 'nome', 'creditos'],
  },
  {
    recurso: 'cursos',
    titulo: 'Cursos',
    Icone: GraduationCap,
    frase: 'Os cursos e o que cada um tem.',
    novo: 'Novo curso',
    campos: [
      nome('Ex.: Engenharia de Software', 9),
      creditos('Ex.: 192', 3),
      { nome: 'disciplinaIds', rotulo: 'Disciplinas do curso', tipo: 'varias', opcoes: 'disciplinas', colunas: 12 },
    ],
    colunas: ['nome', 'creditos', 'disciplinaIds'],
  },
  {
    recurso: 'professores',
    titulo: 'Professores',
    Icone: ChalkboardTeacher,
    frase: 'Quem dá as aulas.',
    novo: 'Novo cadastro de professor',
    campos: [nome('Ex.: Helena Prado', 8), registro('Ex.: P004'), ...acesso],
    colunas: ['registro', 'nome', 'login'],
  },
  {
    recurso: 'alunos',
    titulo: 'Alunos',
    Icone: Student,
    frase: 'Quem estuda aqui.',
    novo: 'Novo cadastro de aluno',
    campos: [
      nome('Ex.: Ana Ribeiro', 8),
      registro('Ex.: A004'),
      { nome: 'cursoId', rotulo: 'Curso', tipo: 'uma', opcoes: 'cursos', Icone: GraduationCap, colunas: 12 },
      ...acesso,
    ],
    colunas: ['registro', 'nome', 'cursoId', 'login'],
  },
]
