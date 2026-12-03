# Sistema de Matrículas

> [!NOTE]
> Protótipo acadêmico para a disciplina de Desenvolvimento e Integração de Aplicações Web (Engenharia de Software, PUC Minas), Laboratório 03. Alunos fazem matrícula, professores consultam as turmas e a secretaria administra o semestre.

## Índice
- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Modelos](#modelos)
- [Histórias de usuário](docs/historias-de-usuario.md)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Instalação e execução](#instalação-e-execução)
- [Testes](#testes)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Limitações](#limitações)

## Sobre o projeto

Uma universidade quer informatizar as matrículas. A secretaria gera o currículo de cada semestre; durante o período de matrículas, o aluno escolhe e cancela disciplinas; no fim, cada disciplina é confirmada ou cancelada conforme o número de inscritos.

## Funcionalidades

| Perfil | O que faz |
|---|---|
| Aluno | Vê as ofertas do curso, matricula-se (até 4 de 1ª opção e 2 alternativas) e cancela, dentro do período |
| Professor | Consulta os alunos matriculados nas próprias disciplinas |
| Secretaria | Mantém cursos, disciplinas, professores e alunos; gera currículos; abre e encerra períodos; acompanha as notificações de cobrança |

Regras automáticas: máximo de 60 alunos por disciplina; no encerramento, 3 ou mais inscritos confirmam a disciplina e menos que isso a cancela; a cobrança é notificada a cada mudança.

## Modelos

Os diagramas estão em PlantUML, uma pasta por versão (`docs/uml/v1`, `v2`...). Ao corrigir com o feedback das aulas, crie uma versão nova e mantenha as anteriores.

| Versão | Casos de uso | Classes | Componentes |
|---|---|---|---|
| v1 | [casos-de-uso.puml](docs/uml/v1/casos-de-uso.puml) | [classes.puml](docs/uml/v1/classes.puml) | [arquitetura.puml](docs/uml/v1/arquitetura.puml) |

A descrição dos casos de uso está nas [histórias de usuário](docs/historias-de-usuario.md), junto das decisões sobre os pontos que o enunciado deixa em aberto.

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
| `APP_LOGIN_RAPIDO` | Opcional (padrão `false`): com `true`, as telas mostram a área **Para testar · Cenários de uso**, que entra sem senha nas contas de exemplo. Só aceita pedidos do próprio computador; não ligue em servidor publicado |
| `APP_DEMO_SENHA` | Opcional: em banco sem cursos, monta os cenários de exemplo (veja abaixo). Também libera o botão **Restaurar cenários**, que **apaga os dados do banco configurado** (menos a conta da secretaria) e monta tudo de novo |

O arquivo `backend/.env` não é versionado.

### Cenários de uso

Com `APP_DEMO_SENHA` e `APP_LOGIN_RAPIDO=true`, cada conta de exemplo mostra uma situação:

| Conta | Perfil | O que mostra |
|---|---|---|
| `ana` | Aluno | Grade pela metade, com uma alternativa em turma que pode ser cancelada |
| `bruno` | Aluno | Primeiro acesso, sem nenhuma disciplina |
| `diego` | Aluno | Grade completa (4 + 2) |
| `helena` | Professor | Turma cheia (DIAW, 60 alunos) e turma em risco (IHC) |
| `carla` | Professor | Turma sem ninguém matriculado |
| `secretaria` | Secretaria | Três momentos do semestre: começo do zero, matrículas abertas e matrículas encerradas |

Em um banco que já tinha os dados de exemplo antigos, clique em **Restaurar cenários** para montar estes.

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

## Testes

```bash
docker compose up -d
cd backend
mvn test
```

São testes de integração das regras de matrícula (incluindo disputa simultânea por vaga), do encerramento, do login e das permissões. Eles apagam os dados do banco `matriculas_test` e usam sempre o endereço local, nunca o Atlas.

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
  pages/        uma tela por arquivo (aluno, professor, visão geral da secretaria...)
  componentes/  peças repetidas: topo, rodapé, barra de busca e filtro
  estilos/      CSS separado dos componentes
    base.css        cores, tamanhos e texto
    layout.css      moldura, topo, rodapé e colunas
    componentes.css botões, campos, selos e cartões
    lista.css       tabelas e a barra de busca/filtro/ordem
    paginas/        um arquivo por tela
  api.js        chamadas à API
  comum.jsx     funções e peças pequenas usadas em várias telas
docs/           histórias de usuário e diagramas
```

## Limitações

- O sistema de cobranças é simulado: as notificações ficam registradas no banco. Se o registro falhar, a matrícula é mantida e o erro vai para o log, sem reenvio automático.
- Vaga e matrícula são gravadas em duas operações, sem transação. Há compensação quando a segunda falha, mas não se o servidor cair entre elas.
- O login não limita tentativas repetidas.
- Não há tela para o usuário trocar a própria senha; a secretaria redefine senhas de alunos e professores.

## Autor

Christiano · [github.com/christiano-gonara](https://github.com/christiano-gonara)

## Agradecimentos

[Prof. Dr. João Paulo Aramuni](https://github.com/joaopauloaramuni), pela disciplina e pelo [template deste README](https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/blob/main/TEMPLATES/template_README.md).
