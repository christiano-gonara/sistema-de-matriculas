# <img src="frontend/public/logo.svg" alt="" width="32"> Sistema de Matrículas

> [!NOTE]
> Protótipo acadêmico para a disciplina de Desenvolvimento e Integração de Aplicações Web (Engenharia de Software, PUC Minas), Laboratório 03. Alunos fazem matrícula, professores consultam as turmas e a secretaria administra o semestre.

![Java](https://img.shields.io/badge/Java-25-1f4e9c?style=for-the-badge&logo=openjdk&logoColor=white) ![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.0.10-1f4e9c?style=for-the-badge&logo=springboot&logoColor=white) ![React](https://img.shields.io/badge/React-19-1f4e9c?style=for-the-badge&logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-8-1f4e9c?style=for-the-badge&logo=vite&logoColor=white) ![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-1f4e9c?style=for-the-badge&logo=mongodb&logoColor=white)

## Índice

- [Links úteis](#links-úteis)
- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Histórias de usuário](#histórias-de-usuário)
- [Modelos](#modelos)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Instalação e execução](#instalação-e-execução)
- [Deploy](#deploy)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Demonstração](#demonstração)
- [Testes](#testes)
- [Limitações](#limitações)
- [Documentações utilizadas](#documentações-utilizadas)
- [Autor](#autor)
- [Contribuição](#contribuição)
- [Agradecimentos](#agradecimentos)
- [Licença](#licença)

## Links úteis

- [Diagramas UML por versão](docs/uml)
- [Template deste README](https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/blob/main/TEMPLATES/template_README.md)

## Sobre o projeto

Uma universidade quer informatizar as matrículas. A secretaria gera o currículo de cada semestre; durante o período de matrículas, o aluno escolhe e cancela disciplinas; no fim, cada disciplina é confirmada ou cancelada conforme o número de inscritos.

## Funcionalidades

| Perfil | O que faz |
|---|---|
| Aluno | Vê as ofertas do curso, matricula-se (até 4 de 1ª opção e 2 alternativas) e cancela, dentro do período |
| Professor | Consulta os alunos matriculados nas próprias disciplinas |
| Secretaria | Mantém cursos, disciplinas, professores e alunos; gera currículos; abre e encerra períodos; acompanha as notificações de cobrança |

Regras automáticas: máximo de 60 alunos por disciplina; no encerramento, 3 ou mais inscritos confirmam a disciplina e menos que isso a cancela; a cobrança é notificada a cada mudança.

## Histórias de usuário

Derivadas da descrição do Product Owner. Os códigos UC referem-se ao [diagrama de casos de uso](#casos-de-uso).

### Todos os usuários

#### HU01 - Entrar no sistema (UC01)
Como **usuário** (aluno, professor ou secretaria), quero entrar com usuário e senha para acessar as funções do meu perfil.

- Sem login, nenhuma função fica disponível.
- Usuário ou senha incorretos geram a mesma mensagem, sem revelar qual dos dois está errado.
- Cada perfil acessa somente as próprias funções.
- A senha é armazenada apenas como hash.

### Aluno

#### HU02 - Ver as disciplinas ofertadas (UC02)
Como **aluno**, quero ver as disciplinas do currículo do meu curso para escolher em quais me matricular.

- Cada oferta mostra disciplina, créditos, professor, vagas ocupadas e situação.

#### HU03 - Matricular-se em disciplina (UC03)
Como **aluno**, quero me matricular em uma disciplina como 1ª opção ou como alternativa.

- Só é possível com o período de matrículas aberto.
- No máximo 4 disciplinas como 1ª opção (obrigatórias) e 2 alternativas (optativas).
- A mesma disciplina não pode ser escolhida duas vezes.
- A disciplina precisa estar no currículo do curso do aluno.
- Com 60 alunos inscritos, as matrículas daquela disciplina são encerradas.

#### HU04 - Cancelar matrícula (UC04)
Como **aluno**, quero cancelar uma matrícula feita anteriormente para rever minhas escolhas.

- Só é possível com o período de matrículas aberto.
- A vaga é liberada imediatamente.

#### HU05 - Cobrança das disciplinas (UC05)
Como **universidade**, quero que o sistema de cobranças seja notificado das disciplinas de cada aluno no semestre para que ele seja cobrado corretamente.

- A cada inclusão ou cancelamento, é enviada a lista **completa** e atual do aluno no semestre. A notificação mais recente substitui as anteriores.
- Disciplinas canceladas no fechamento do período saem da cobrança.

### Professor

#### HU06 - Ver meus alunos (UC06)
Como **professor**, quero ver os alunos matriculados em cada disciplina que leciono.

- O professor vê somente as próprias disciplinas.

### Secretaria

#### HU07 - Manter cursos (UC07)
Como **secretaria**, quero cadastrar, alterar e excluir cursos, com nome, número de créditos e disciplinas.

- Um curso com alunos ou currículo não pode ser excluído.

#### HU08 - Manter disciplinas (UC08)
Como **secretaria**, quero cadastrar, alterar e excluir disciplinas.

- O código da disciplina é único.
- Uma disciplina usada em curso ou oferta não pode ser excluída.

#### HU09 - Manter professores (UC09)
Como **secretaria**, quero cadastrar, alterar e excluir professores, com usuário e senha de acesso.

- Um professor com ofertas não pode ser excluído.

#### HU10 - Manter alunos (UC10)
Como **secretaria**, quero cadastrar, alterar e excluir alunos, informando curso, usuário e senha.

- Um aluno com matrículas não pode ser excluído nem trocar de curso.

#### HU11 - Gerar o currículo do semestre (UC11)
Como **secretaria**, quero gerar o currículo de um curso para um semestre, escolhendo as disciplinas e os professores.

- Só entram disciplinas do próprio curso.
- Uma disciplina compartilhada por vários cursos tem **uma única oferta** no semestre; o mínimo e o máximo de alunos valem para ela.

#### HU12 - Abrir período de matrículas (UC12)
Como **secretaria**, quero definir início e fim do período de matrículas de um semestre.

- Existe no máximo um período não encerrado por vez.
- Só há um período por semestre.

#### HU13 - Encerrar o período (UC13 e UC14)
Como **secretaria**, quero encerrar o período para definir quais disciplinas vão ocorrer.

- Com 3 alunos ou mais, a disciplina fica **ativa**; com menos de 3, é **cancelada**.
- O sistema também encerra sozinho um período cuja data final já passou.
- A cobrança dos alunos afetados é atualizada.

### Pontos em aberto com o Product Owner

| Dúvida | Decisão adotada na v1 |
|---|---|
| Uma alternativa substitui automaticamente uma 1ª opção cancelada? | Não. O enunciado não pede essa troca. |
| Quando a cobrança é notificada? | A cada mudança, com a lista completa do semestre. |
| O sistema de cobranças tem uma API real? | É externo. No protótipo, a notificação é registrada no banco (simulação). |

## Modelos

Os diagramas são escritos em Mermaid, com uma pasta por versão em `docs/uml`; abaixo está a versão atual. Ao corrigir com o feedback das aulas, é criada uma versão nova e as anteriores são mantidas.

### Casos de uso

```mermaid
flowchart LR
  Usuario["«ator»<br/>Usuário"]
  Aluno["«ator»<br/>Aluno"]
  Professor["«ator»<br/>Professor"]
  Secretaria["«ator»<br/>Secretaria"]
  Relogio["Relógio<br/>«tempo»"]
  Cobranca["Sistema de Cobranças<br/>«sistema externo»"]

  Aluno -. é um .-> Usuario
  Professor -. é um .-> Usuario
  Secretaria -. é um .-> Usuario

  subgraph Sistema["Sistema de Matrículas"]
    UC01(["UC01 Autenticar-se"])
    UC02(["UC02 Consultar ofertas do currículo"])
    UC03(["UC03 Matricular-se em disciplina"])
    UC04(["UC04 Cancelar matrícula"])
    UC05(["UC05 Notificar cobrança"])
    UC06(["UC06 Consultar alunos matriculados"])
    UC07(["UC07 Manter cursos"])
    UC08(["UC08 Manter disciplinas"])
    UC09(["UC09 Manter professores"])
    UC10(["UC10 Manter alunos"])
    UC11(["UC11 Gerar currículo do semestre"])
    UC12(["UC12 Abrir período de matrículas"])
    UC13(["UC13 Encerrar período de matrículas"])
    UC14(["UC14 Ativar ou cancelar disciplinas"])
  end

  Usuario --- UC01
  Aluno --- UC02 & UC03 & UC04
  Professor --- UC06
  Secretaria --- UC07 & UC08 & UC09 & UC10 & UC11 & UC12 & UC13
  Relogio --- UC13
  UC05 --- Cobranca

  UC03 -. «include» .-> UC05
  UC04 -. «include» .-> UC05
  UC13 -. «include» .-> UC14
  UC14 -. «include» .-> UC05
```

### Classes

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

## Tecnologias

- **Back-end:** Java 25, Spring Boot 4.0.10, Spring Security, Spring Data MongoDB, Maven
- **Front-end:** React 19, Vite 8, React Router, Phosphor Icons, Plus Jakarta Sans
- **Banco:** MongoDB Atlas (MongoDB 8 local para desenvolvimento e testes)

## Arquitetura

Aplicação em camadas: o React consome a API REST; os controllers chamam os serviços, onde ficam as regras; os repositórios acessam o MongoDB. A cobrança fica atrás da interface `SistemaCobranca`, então a simulação pode ser trocada pela integração real.

Decisões principais:

- **Autenticação por sessão:** cookie HttpOnly, senhas com BCrypt, proteção CSRF, troca do id de sessão no login e autorização por perfil. A identidade vem sempre da sessão.
- **Limite de 60 alunos:** a vaga é ocupada em uma única escrita condicional no MongoDB, segura contra acessos simultâneos.
- **Limite de 4 + 2:** validado no domínio e protegido por controle de versão (`@Version`) e índice único por aluno e semestre.
- **Encerramento:** manual pela secretaria ou automático quando o prazo vence (verificação a cada minuto).

```mermaid
flowchart LR
  subgraph Navegador
    Web["React + Vite"]
  end
  subgraph API["API Spring Boot"]
    Seg["Segurança<br/>(sessão e CSRF)"]
    Ctl["Controllers"]
    Svc["Services"]
    Rep["Repositories"]
    Porta(("SistemaCobranca"))
    Sim["CobrancaSimulada"]
  end
  Db[("MongoDB Atlas")]

  Web -- "JSON /api" --> Seg
  Seg --> Ctl --> Svc --> Rep --> Db
  Svc --> Porta
  Sim -. implementa .-> Porta
  Sim --> Rep
```

## Instalação e execução

**Pré-requisitos:** JDK 25, Maven 3.9+, Node 22+ e uma conta no MongoDB Atlas. Docker é necessário para os testes e para usar o banco local.

### 1. Configuração

```bash
cp backend/.env.example backend/.env
```

| Variável | Descrição |
|---|---|
| `MONGODB_URI` | Conexão do Atlas. Sem ela, usa o Mongo local na porta 27027 |
| `APP_SECRETARIA_SENHA` | Cria o usuário `secretaria` no primeiro uso (8 caracteres ou mais) |
| `APP_LOGIN_RAPIDO` | Opcional (padrão `false`): com `true`, o login mostra acesso rápido aos três perfis e cada tela ganha uma faixa para trocar de cenário, sem senha. Só aceita pedidos do próprio computador; não ligue em servidor publicado |
| `APP_DEMO_SENHA` | Opcional: em banco sem cursos, monta os cenários de exemplo (veja abaixo). Também libera **Restaurar dados** e os cenários da secretaria, que **apagam os dados do banco configurado** (menos a conta da secretaria) |

O arquivo `backend/.env` não é versionado.

#### Cenários de uso

Com `APP_DEMO_SENHA` e `APP_LOGIN_RAPIDO=true`, cada conta de exemplo mostra uma situação:

| Conta | Perfil | O que mostra |
|---|---|---|
| `ana` | Aluno | Grade pela metade, com uma alternativa em turma que pode ser cancelada |
| `bruno` | Aluno | Primeiro acesso, sem nenhuma disciplina |
| `diego` | Aluno | Grade completa (4 + 2) |
| `helena` | Professor | Turma cheia (DIAW, 60 alunos) e turma em risco (IHC) |
| `carla` | Professor | Turma sem ninguém matriculado |
| `secretaria` | Secretaria | Começo do zero, matrículas abertas e matrículas encerradas |

Se o banco não for local, o sistema pede confirmação antes de apagar. Em um banco com os dados de exemplo antigos, use **Restaurar dados**.

### 2. Banco local (opcional com Atlas)

```bash
docker compose up -d
```

### 3. Back-end

```bash
cd backend
mvn spring-boot:run
```

### 4. Front-end

```bash
cd frontend
npm install
npm run dev
```

Acesse <http://localhost:5173>. A API usa a porta 8080; para outra, defina `API_URL` ao iniciar o front-end.

## Deploy

O protótipo roda localmente e não está publicado. Para gerar os pacotes de produção:

```bash
cd backend && mvn package        # gera target/matriculas-0.0.1-SNAPSHOT.jar (os testes exigem o Mongo local)
cd ../frontend && npm run build  # gera os arquivos estáticos em dist/
```

Em um servidor, os arquivos de `dist/` e o caminho `/api` precisam ficar na mesma origem (por exemplo, com um proxy reverso), por causa do cookie de sessão. Use HTTPS, defina `COOKIE_SEGURO=true` e mantenha `APP_LOGIN_RAPIDO=false`.

## Estrutura de pastas

```
backend/src/main/java/br/pucminas/matriculas/
  controller/   endpoints REST
  service/      regras de negócio
  repository/   acesso ao MongoDB
  model/        classes de domínio
  security/     login e permissões
  billing/      fronteira com o sistema de cobranças
  exception/    erros e respostas
  config/       carga inicial
frontend/src/
  pages/        uma tela por arquivo
  componentes/  topo, rodapé, busca e filtro, páginas e cenários de teste
  estilos/      CSS por assunto e por tela
  api.js        chamadas à API
docs/           diagramas UML (Mermaid) e prints do README
```

## Demonstração

Telas com dados de demonstração.

### Página inicial

![Página inicial](docs/imagens/inicio.png)

### Login

![Login](docs/imagens/login.png)

### Aluno: matrículas

![Aluno: matrículas](docs/imagens/aluno.png)

### Professor: alunos da turma

![Professor: alunos da turma](docs/imagens/professor.png)

### Secretaria: visão geral

![Secretaria: visão geral](docs/imagens/secretaria-visao-geral.png)

### Secretaria: períodos e cobrança

![Secretaria: períodos e cobrança](docs/imagens/secretaria-periodos.png)

### Secretaria: cadastro de alunos

![Secretaria: cadastro de alunos](docs/imagens/secretaria-cadastro.png)

## Testes

```bash
docker compose up -d
cd backend
mvn test
```

São testes de integração das regras de matrícula (incluindo disputa simultânea por vaga), do encerramento, do login e das permissões. Eles apagam os dados do banco `matriculas_test` e usam sempre o endereço local, nunca o Atlas.

## Limitações

- O sistema de cobranças é simulado: as notificações ficam registradas no banco. Se o registro falhar, a matrícula é mantida e o erro vai para o log, sem reenvio automático.
- Vaga e matrícula são gravadas em duas operações, sem transação. Há compensação quando a segunda falha, mas não se o servidor cair entre elas.
- O login não limita tentativas repetidas.
- Não há tela para o usuário trocar a própria senha; a secretaria redefine senhas de alunos e professores.

## Documentações utilizadas

- [Spring Boot](https://docs.spring.io/spring-boot/)
- [Spring Security](https://docs.spring.io/spring-security/reference/)
- [Spring Data MongoDB](https://docs.spring.io/spring-data/mongodb/reference/)
- [MongoDB Atlas](https://www.mongodb.com/docs/atlas/)
- [React](https://react.dev/)
- [Vite](https://vite.dev/guide/)
- [Mermaid](https://mermaid.js.org/)

## Autor

Christiano · [github.com/christiano-gonara](https://github.com/christiano-gonara)

## Contribuição

Trabalho acadêmico individual. Sugestões podem ser abertas como issues no repositório.

## Agradecimentos

[Prof. Dr. João Paulo Aramuni](https://github.com/joaopauloaramuni), pela disciplina e pelo [template deste README](https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/blob/main/TEMPLATES/template_README.md).

## Licença

Projeto acadêmico, sem licença de reutilização definida.
