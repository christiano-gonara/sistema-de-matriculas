# Casos de uso (v1)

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
