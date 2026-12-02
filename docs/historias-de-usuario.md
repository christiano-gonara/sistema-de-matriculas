# Histórias de Usuário

Derivadas da descrição do Product Owner. Os códigos UC referem-se ao [diagrama de casos de uso](uml/v1/casos-de-uso.puml).

## Todos os usuários

### HU01 - Entrar no sistema (UC01)
Como **usuário** (aluno, professor ou secretaria), quero entrar com usuário e senha para acessar as funções do meu perfil.

- Sem login, nenhuma função fica disponível.
- Usuário ou senha incorretos geram a mesma mensagem, sem revelar qual dos dois está errado.
- Cada perfil acessa somente as próprias funções.
- A senha é armazenada apenas como hash.

## Aluno

### HU02 - Ver as disciplinas ofertadas (UC02)
Como **aluno**, quero ver as disciplinas do currículo do meu curso para escolher em quais me matricular.

- Cada oferta mostra disciplina, créditos, professor, vagas ocupadas e situação.

### HU03 - Matricular-se em disciplina (UC03)
Como **aluno**, quero me matricular em uma disciplina como 1ª opção ou como alternativa.

- Só é possível com o período de matrículas aberto.
- No máximo 4 disciplinas como 1ª opção (obrigatórias) e 2 alternativas (optativas).
- A mesma disciplina não pode ser escolhida duas vezes.
- A disciplina precisa estar no currículo do curso do aluno.
- Com 60 alunos inscritos, as matrículas daquela disciplina são encerradas.

### HU04 - Cancelar matrícula (UC04)
Como **aluno**, quero cancelar uma matrícula feita anteriormente para rever minhas escolhas.

- Só é possível com o período de matrículas aberto.
- A vaga é liberada imediatamente.

### HU05 - Cobrança das disciplinas (UC05)
Como **universidade**, quero que o sistema de cobranças seja notificado das disciplinas de cada aluno no semestre para que ele seja cobrado corretamente.

- A cada inclusão ou cancelamento, é enviada a lista **completa** e atual do aluno no semestre. A notificação mais recente substitui as anteriores.
- Disciplinas canceladas no fechamento do período saem da cobrança.

## Professor

### HU06 - Ver meus alunos (UC06)
Como **professor**, quero ver os alunos matriculados em cada disciplina que leciono.

- O professor vê somente as próprias disciplinas.

## Secretaria

### HU07 - Manter cursos (UC07)
Como **secretaria**, quero cadastrar, alterar e excluir cursos, com nome, número de créditos e disciplinas.

- Um curso com alunos ou currículo não pode ser excluído.

### HU08 - Manter disciplinas (UC08)
Como **secretaria**, quero cadastrar, alterar e excluir disciplinas.

- O código da disciplina é único.
- Uma disciplina usada em curso ou oferta não pode ser excluída.

### HU09 - Manter professores (UC09)
Como **secretaria**, quero cadastrar, alterar e excluir professores, com usuário e senha de acesso.

- Um professor com ofertas não pode ser excluído.

### HU10 - Manter alunos (UC10)
Como **secretaria**, quero cadastrar, alterar e excluir alunos, informando curso, usuário e senha.

- Um aluno com matrículas não pode ser excluído nem trocar de curso.

### HU11 - Gerar o currículo do semestre (UC11)
Como **secretaria**, quero gerar o currículo de um curso para um semestre, escolhendo as disciplinas e os professores.

- Só entram disciplinas do próprio curso.
- Uma disciplina compartilhada por vários cursos tem **uma única oferta** no semestre; o mínimo e o máximo de alunos valem para ela.

### HU12 - Abrir período de matrículas (UC12)
Como **secretaria**, quero definir início e fim do período de matrículas de um semestre.

- Existe no máximo um período não encerrado por vez.
- Só há um período por semestre.

### HU13 - Encerrar o período (UC13 e UC14)
Como **secretaria**, quero encerrar o período para definir quais disciplinas vão ocorrer.

- Com 3 alunos ou mais, a disciplina fica **ativa**; com menos de 3, é **cancelada**.
- O sistema também encerra sozinho um período cuja data final já passou.
- A cobrança dos alunos afetados é atualizada.

## Pontos em aberto com o Product Owner

| Dúvida | Decisão adotada na v1 |
|---|---|
| Uma alternativa substitui automaticamente uma 1ª opção cancelada? | Não. O enunciado não pede essa troca. |
| Quando a cobrança é notificada? | A cada mudança, com a lista completa do semestre. |
| O sistema de cobranças tem uma API real? | É externo. No protótipo, a notificação é registrada no banco (simulação). |
