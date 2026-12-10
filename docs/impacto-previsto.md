# Análise de impacto da mudança M02 — Previsão

Sistema de Gestão da República Monastério — CSI410, UFOP/ICEA.
Previsão feita antes de qualquer código da mudança (Template 22, coluna "Previsto"), enviada em 04/12/2026 (E3-4).
As colunas "Realizado" e "Explicação da diferença" são preenchidas na Etapa 4, depois da implementação.

## Pedido de mudança

**ID no registro de mudanças (Template 19):** M02

**Descrição:** tornar o valor da multa por atraso de tarefa configurável e escalonado por reincidência. Na modelagem atual do banco (tabela `punicoes`), a punição registra o motivo e a data de aplicação, mas não um valor; passa a registrar também o valor, calculado a partir de um valor base e de um acréscimo percentual aplicado a partir do 2º atraso do mesmo morador no mesmo mês. O valor base e o percentual ficam em configuração, fora do código. Multas já geradas mantêm o valor e o histórico.

**Origem:** (X) cliente — na entrevista de 03/11, o cliente informou que as regras de multa mudam a cada ano, quando a diretoria troca (RN01).

**Tipo de manutenção:** (X) adição ou modificação de funcionalidade

**Cenário de modificabilidade relacionado:** C01 — a alteração do valor padrão da multa por atraso deve ser feita por configuração ou em módulo isolado, em até 1 pessoa-dia, afetando no máximo 2 módulos e mantendo 100% dos testes críticos de regressão aprovados, com o histórico preservado. Relaciona-se também à RN01 e ao risco R02.

**Segredo que deveria conter a mudança:** módulo `services`; segredo: a lógica de cálculo de punição e avaliação de atrasos (Template 15), que protege o cenário C01. A regra de negócio correspondente é a RN01. O padrão Strategy do Template 16 é o mecanismo previsto para variar o cálculo.

## Previsão de impacto

| Elemento | Previsto | Realizado | Explicação da diferença |
|---|---|---|---|
| Módulos afetados | 2 módulos do backend: `services` (o cálculo do valor entra em `processarAtrasoDeTarefa`, segredo da mudança) e `models` (`punicoesModel` passa a gravar o valor e a consultar reincidência, com nova migration do Prisma). Não devem ser afetados: `jobs` (`verificarAtrasos.js` só dispara o service) e `routes/controllers`. No frontend, apenas a exibição do valor. | — | — |
| Arquivos alterados (quantidade e principais) | 9 arquivos: 5 alterados e 4 novos. Alterados: `services/tarefasService.js`, `models/punicoesModel.js`, `prisma/schema.prisma`, `backend/package.json` (script `test` deixa de ser placeholder) e `PunicoesTable.jsx`. Novos: `services/multaStrategy.js`, `config/multas.js`, migration do Prisma e arquivo de testes do cálculo. | — | — |
| Linhas alteradas (aproximado) | Cerca de 145 linhas: 40 no service e na estratégia, 12 de configuração, 18 no model, 14 em schema e migration, 8 no frontend, 2 no `package.json` e 50 de testes. | — | — |
| Testes existentes que quebram | Nenhum. O repositório ainda não tem suíte de testes automatizados: o script `test` do backend é um placeholder e o CI roda `npm test --if-present`, que passa mesmo sem testes. Não há teste existente para quebrar. | — | — |
| Testes novos | 6 testes, mais a configuração da suíte: o runner nativo do Node (`node --test`) evita nova dependência, e os testes do cálculo são unitários, sem banco, para rodar no CI. Casos: valor base no 1º atraso do mês; acréscimo percentual no 2º atraso; reincidência de mês anterior não conta; mudar a configuração não altera multas já geradas; uma única multa por responsável e tarefa; tarefa com vários responsáveis gera uma multa para cada um. | — | — |
| Registros de decisão afetados | Nenhum ADR revertido. O ADR-001 (Prisma/PostgreSQL) ganha nota sobre a nova migration. Possível ADR novo registrando que valores de multa ficam em configuração e não no código (C01, R02). | — | — |
| Esforço (horas) | 8 horas (1 pessoa-dia, limite do C01): 1 h de desenho da estratégia e da configuração, 2,5 h de implementação em service e model, 1 h de migration, 2,5 h de testes (incluindo 0,5 h para configurar a suíte) e 1 h de PR e revisão. | — | — |

## Como o impacto será medido

Pull requests da mudança: a preencher na Etapa 4 (um PR por issue, com `Closes #N`).

Comandos: `git diff --stat <commit-base>...<branch-da-mudança>` (arquivos e linhas alteradas); `npm test` no backend antes e depois da mudança (testes que quebram e testes novos); horas registradas no cartão da issue no GitHub Projects.

## A mudança ficou contida? Por quê?

A preencher na Etapa 4, à luz dos segredos e das regras de dependência da Etapa 2.

## O que faríamos diferente na Etapa 2 sabendo disso

A preencher na Etapa 4.
