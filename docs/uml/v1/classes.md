# Classes (v1)

```mermaid
classDiagram
  direction TB
  class Usuario {
    <<abstract>>
    -String id
    -String nome
    -String login
    -String senhaHash
    -Perfil perfil
  }
  class Aluno {
    -String registro
    -String cursoId
  }
  class Professor {
    -String registro
  }
  class Secretaria
  class Perfil {
    <<enumeration>>
    ALUNO
    PROFESSOR
    SECRETARIA
  }
  class Curso {
    -String id
    -String nome
    -int creditos
    -Set~String~ disciplinaIds
    +possuiDisciplina(disciplinaId) boolean
  }
  class Disciplina {
    -String id
    -String codigo
    -String nome
    -int creditos
  }
  class Curriculo {
    -String id
    -String semestre
    -String cursoId
    -Set~String~ ofertaIds
  }
  class Oferta {
    +int MINIMO_ALUNOS = 3$
    +int MAXIMO_ALUNOS = 60$
    -String id
    -String semestre
    -String disciplinaId
    -String professorId
    -Set~String~ alunoIds
    -SituacaoOferta situacao
    +temVaga() boolean
    +aceitaMatriculas() boolean
    +atingiuMinimo() boolean
  }
  class SituacaoOferta {
    <<enumeration>>
    ABERTA
    ATIVA
    CANCELADA
  }
  class Matricula {
    +int MAXIMO_OBRIGATORIAS = 4$
    +int MAXIMO_OPTATIVAS = 2$
    -String id
    -String alunoId
    -String semestre
    -List~ItemMatricula~ itens
    -Long versao
    +adicionar(ofertaId, tipo) void
    +remover(ofertaId) void
    +possui(ofertaId) boolean
  }
  class ItemMatricula {
    -String ofertaId
    -TipoEscolha tipo
  }
  class TipoEscolha {
    <<enumeration>>
    OBRIGATORIA
    OPTATIVA
  }
  class PeriodoMatricula {
    -String id
    -String semestre
    -Instant inicio
    -Instant fim
    -boolean encerrado
    +estaAberto(agora) boolean
    +venceu(agora) boolean
    +encerrar() void
  }
  class NotificacaoCobranca {
    -String id
    -String alunoId
    -String semestre
    -List~String~ disciplinaIds
    -Instant enviadaEm
  }
  class MatriculaService {
    +matricular(aluno, ofertaId, tipo) Matricula
    +cancelar(aluno, ofertaId) Matricula
  }
  class PeriodoService {
    +abrir(semestre, inicio, fim) PeriodoMatricula
    +encerrar(periodoId) PeriodoMatricula
    +encerrarVencidos() void
  }
  class CurriculoService {
    +gerar(semestre, cursoId, professorPorDisciplina) Curriculo
  }
  class CadastroService {
    +salvarDisciplina(id, codigo, nome, creditos) Disciplina
    +excluirDisciplina(id) void
    +salvarCurso(id, nome, creditos, disciplinaIds) Curso
    +excluirCurso(id) void
    +salvarAluno(id, nome, login, senha, registro, cursoId) Aluno
    +salvarProfessor(id, nome, login, senha, registro) Professor
    +excluirUsuario(id, perfil) void
  }
  class CobrancaService {
    +notificar(matricula) void
  }
  class SistemaCobranca {
    <<interface>>
    +notificar(alunoId, semestre, disciplinaIds) void
  }
  class CobrancaSimulada
  class VagaRepository {
    <<interface>>
    +ocuparVaga(ofertaId, alunoId) boolean
    +liberarVaga(ofertaId, alunoId) boolean
    +apurar(semestre) void
  }
  Usuario <|-- Aluno
  Usuario <|-- Professor
  Usuario <|-- Secretaria
  Curso "1" o-- "*" Disciplina
  Curriculo "*" --> "1" Curso
  Curriculo "*" o-- "1..*" Oferta
  Oferta "*" --> "1" Disciplina
  Oferta "*" --> "1" Professor
  Oferta "*" --> "0..60" Aluno
  Aluno "*" --> "1" Curso
  Aluno "1" -- "*" Matricula
  Matricula "1" *-- "0..6" ItemMatricula
  ItemMatricula "*" --> "1" Oferta
  ItemMatricula ..> TipoEscolha
  Oferta ..> SituacaoOferta
  Usuario ..> Perfil
  NotificacaoCobranca "*" --> "1" Aluno
  SistemaCobranca <|.. CobrancaSimulada
  CobrancaService --> SistemaCobranca
  MatriculaService --> CobrancaService
  MatriculaService --> VagaRepository
  PeriodoService --> CobrancaService
  PeriodoService --> VagaRepository
  CobrancaSimulada ..> NotificacaoCobranca
```
