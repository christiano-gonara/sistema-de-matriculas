const registro = { nome: 'registro', rotulo: 'Registro' }
const nome = { nome: 'nome', rotulo: 'Nome' }
const acesso = [
  { nome: 'login', rotulo: 'Usuário' },
  { nome: 'senha', rotulo: 'Senha (8 caracteres ou mais)', tipo: 'password' },
]

export const CADASTROS = [
  {
    recurso: 'disciplinas',
    titulo: 'Disciplinas',
    numero: 3,
    frase: 'As disciplinas da universidade.',
    novo: 'Nova disciplina',
    campos: [{ nome: 'codigo', rotulo: 'Código' }, nome, { nome: 'creditos', rotulo: 'Créditos', tipo: 'number' }],
    colunas: ['codigo', 'nome', 'creditos'],
  },
  {
    recurso: 'cursos',
    titulo: 'Cursos',
    numero: 4,
    frase: 'Os cursos e o que cada um tem.',
    novo: 'Novo curso',
    campos: [
      nome,
      { nome: 'creditos', rotulo: 'Créditos', tipo: 'number' },
      { nome: 'disciplinaIds', rotulo: 'Disciplinas', tipo: 'varias', opcoes: 'disciplinas' },
    ],
    colunas: ['nome', 'creditos', 'disciplinaIds'],
  },
  {
    recurso: 'professores',
    titulo: 'Professores',
    numero: 5,
    frase: 'Quem dá as aulas.',
    novo: 'Novo cadastro de professor',
    campos: [nome, registro, ...acesso],
    colunas: ['registro', 'nome', 'login'],
  },
  {
    recurso: 'alunos',
    titulo: 'Alunos',
    numero: 6,
    frase: 'Quem estuda aqui.',
    novo: 'Novo cadastro de aluno',
    campos: [nome, registro, { nome: 'cursoId', rotulo: 'Curso', tipo: 'uma', opcoes: 'cursos' }, ...acesso],
    colunas: ['registro', 'nome', 'cursoId', 'login'],
  },
]
