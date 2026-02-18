# Avaliação do schema do banco (Neon + Drizzle)

## O que existe hoje

| Parte | Função no projeto |
|-------|-------------------|
| **users** | Login, roles (student / admin). |
| **questions** | Base única de questões: oficiais (dos PDFs) + novas criadas no mesmo formato. Campos: section, topic, difficulty, type, passage, questionText, correctAnswer, explanation, source. |
| **answer_options** | Alternativas A/B/C/D (ou grid-in) por questão. |
| **daily_assignments** | Um “assignment” por dia (ex.: 5 questões, 90s cada). |
| **daily_assignment_questions** | Quais questões entram no assignment do dia e em que ordem (position 1–5). |
| **attempts** | Resposta do aluno por (user, assignment do dia, question): studentAnswer, isCorrect, timeSpent. |
| **settings** | Key-value para config do app. |
| **practice_tests** | *(adição)* Cadastro de cada prova oficial (ex.: “PSAT 10 Practice Test 1”, “PSAT/NMSQT Practice Test 1”). |
| **practice_test_questions** | *(adição)* Para cada prova oficial: quais questões fazem parte e em que ordem (section, module 1/2, position_in_module). |

Ou seja: o Claude definiu usuários, base de questões, assignments diários e tentativas; foi adicionada a modelagem das **provas oficiais** como entidade própria.

---

## Objetivo do projeto (resumo)

- As questões dos PDFs oficiais são a **base** da base de questões.
- Essas provas também são o **modelo** para criar novas questões (mesma estrutura e direcionamento da prova).
- O app já tem (ou terá) quiz diário (5 questões) e área admin para CRUD/import de questões.

---

## Recomendação: **manter** `practice_tests` e `practice_test_questions`

### Por quê?

1. **Separação clara de conceitos**
   - **Base de questões** = tabela `questions` (tanto oficiais quanto criadas por você).
   - **Provas oficiais** = `practice_tests` + `practice_test_questions`: representam cada exame (PSAT 10 Test 1, Test 2, NMSQT Test 1) e a ordem real das questões (Reading & Writing módulo 1/2, Math módulo 1/2).
   - **Uso no dia a dia** = `daily_assignments` + `daily_assignment_questions` (ex.: 5 questões por dia).

2. **Alinhamento com os PDFs**
   - Quando você importar dos PDFs, faz sentido: criar o `practice_test` (ex.: “PSAT 10 Practice Test 1”), inserir as questões em `questions` (com `source` opcional) e em `practice_test_questions` com section, module e position. Assim o banco reflete a estrutura real da prova.

3. **Modo “prova completa” no futuro**
   - Para um fluxo “fazer a prova inteira” (98 questões, 2 módulos R&W + 2 módulos Math, com tempo por módulo), você precisa saber **qual prova** e **em que ordem** as questões aparecem. Isso vem naturalmente de `practice_tests` + `practice_test_questions`. Sem essas tabelas, você teria que recriar essa lógica em outro lugar.

4. **Criar novas questões no mesmo “direcionamento”**
   - O direcionamento está nos campos de `questions` (section, topic, difficulty, questionType, passage, explanation, etc.). As tabelas de practice test **não substituem** isso; elas só dizem “esta questão faz parte desta prova oficial, nesta posição”. Ou seja: novas questões continuam entrando só em `questions` (e opcionalmente em algum `practice_test` se você montar uma prova nova no mesmo formato).

5. **Custo baixo**
   - São duas tabelas e uma migration. Se não quiser usar “prova completa” logo, você pode só popular `practice_tests` / `practice_test_questions` quando fizer a importação dos PDFs. Nada do que já existe (daily quiz, attempts, admin) quebra.

### O que não muda com isso

- Quiz diário continua usando só `daily_assignments` + `daily_assignment_questions` + `questions`.
- `attempts` continua ligado a `daily_assignments`. Se no futuro você quiser “tentativa de prova completa”, aí sim pode estender (ex.: campo opcional `practice_test_id` em attempts ou tabela separada de “test attempts”). Isso pode ficar para uma próxima etapa.

---

## Próximo passo sugerido

1. **Manter** no schema as tabelas `practice_tests` e `practice_test_questions` (como estão hoje).
2. **Rodar a migration** no Neon para criar essas duas tabelas no banco:
   - `npx drizzle-kit generate` (gera a migration)
   - `npx drizzle-kit migrate` (ou aplicar o SQL no Neon)
3. Quando for importar dos PDFs (ou de um JSON derivado deles), além de inserir em `questions` e `answer_options`, criar o registro em `practice_tests` e os vínculos em `practice_test_questions`.

Assim o projeto fica consistente com o que você descreveu: provas oficiais como base e como referência de estrutura, sem conflitar com o que o Claude já definiu para usuários, questões e quiz diário.
