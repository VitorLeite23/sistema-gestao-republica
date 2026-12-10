# Análise de impacto da mudança M02 — Previsão e Realizado

Sistema de Gestão da República Monastério — CSI410, UFOP/ICEA.
Previsão registrada antes do código da mudança no PR #14 (commit `c3ca52b`), enviada originalmente em 04/12/2026 (E3-4).
Medição real realizada na Etapa 4 após a integração da mudança no PR #15 (commit `28c7ca5`).

## Pedido de mudança

**ID no registro de mudanças (Template 19):** M02

**Descrição:** tornar o valor da multa por atraso de tarefa configurável e escalonado por reincidência. Na modelagem anterior do banco (tabela `punicoes`), a punição registrava o motivo e a data de aplicação, mas não um valor; passou a registrar também o valor, calculado a partir de um valor base e de um acréscimo percentual aplicado a partir do 2º atraso do mesmo morador no mesmo mês. O valor base (`MULTA_VALOR_BASE`) e o percentual (`MULTA_ACRESCIMO_PERCENTUAL`) ficam em configuração, fora do código. Multas já geradas mantêm o valor e o histórico.

**Origem:** (X) cliente — na entrevista de 03/11, o cliente informou que as regras de multa mudam a cada ano, quando a diretoria troca (RN01).

**Tipo de manutenção:** (X) adição ou modificação de funcionalidade

**Cenário de modificabilidade relacionado:** C01 — a alteração do valor padrão da multa por atraso deve ser feita por configuração ou em módulo isolado, em até 1 pessoa-dia, afetando no máximo 2 módulos e mantendo 100% dos testes críticos de regressão aprovados, com o histórico preservado. Relaciona-se também à RN01 e ao risco R02.

**Segredo que deveria conter a mudança:** módulo `services`; segredo: a lógica de cálculo de punição e avaliação de atrasos (Template 15), que protege o cenário C01. A regra de negócio correspondente é a RN01. O padrão Strategy do Template 16 é o mecanismo previsto para variar o cálculo.

## Previsão × Realizado

| Elemento | Previsto | Realizado | Explicação da diferença |
|---|---|---|---|
| Módulos afetados | 2 módulos do backend: `services` (o cálculo do valor entra em `processarAtrasoDeTarefa`, segredo da mudança) e `models` (`punicoesModel` passa a gravar o valor e a consultar reincidência, com nova migration do Prisma). Não devem ser afetados: `jobs` (`verificarAtrasos.js` só dispara o service) e `routes/controllers`. No frontend, apenas a exibição do valor. | Exatamente os 2 módulos previstos no backend (`services` e `models`, mais `config/multas.js` e migration do Prisma) e apenas o componente `PunicoesTable.jsx` no frontend. `jobs`, `routes` e `controllers` não foram tocados. | Sem desvio estrutural. O isolamento de `services` e `models` conteve a mudança exatamente nos módulos planejados. |
| Arquivos alterados (quantidade e principais) | 9 arquivos: 5 alterados e 4 novos. Alterados: `services/tarefasService.js`, `models/punicoesModel.js`, `prisma/schema.prisma`, `backend/package.json` (script `test` deixa de ser placeholder) e `PunicoesTable.jsx`. Novos: `services/multaStrategy.js`, `config/multas.js`, migration do Prisma e arquivo de testes do cálculo. | **9 arquivos da mudança M02** (exatamente os 5 alterados e 4 novos previstos: `backend/src/services/tarefasService.js`, `backend/src/models/punicoesModel.js`, `backend/prisma/schema.prisma`, `backend/package.json`, `frontend/src/components/PunicoesTable.jsx`; novos: `backend/src/services/multaStrategy.js`, `backend/src/config/multas.js`, `backend/prisma/migrations/migration.sql` e `backend/tests/multaStrategy.test.js`). No mesmo PR #15 entraram ainda 3 arquivos de entrega/CI (`.github/workflows/ci.yml`, `LEIAME.md`, `iniciar.bat`), totalizando 12 arquivos no PR. | A quantidade e os nomes dos arquivos da M02 bateram 100% com a previsão. Os 3 arquivos extras no PR #15 referem-se apenas à preparação da release `v1.0` e do pipeline de cobertura/artefato. |
| Linhas alteradas (aproximado) | Cerca de 145 linhas: 40 no service e na estratégia, 12 de configuração, 18 no model, 14 em schema e migration, 8 no frontend, 2 no `package.json` e 50 de testes. | **386 linhas nos 9 arquivos da M02** (218 em `multaStrategy.test.js`, 52 em `tarefasService.js`, 42 em `punicoesModel.js`, 24 em `multaStrategy.js`, 23 em `PunicoesTable.jsx`, 12 em `package.json`, 11 em `config/multas.js`, 3 em `migration.sql` e 1 em `schema.prisma`). Contando os 3 arquivos de CI/release no PR #15, o diff total foi de 475 inserções e 37 deleções. | A diferença (+241 linhas na M02) veio principalmente da suíte de testes (`multaStrategy.test.js` teve 218 linhas em vez das 50 estimadas) devido à criação dos dublês em memória (`prismaFake` e `punicoesModelFake`) para rodar os 6 cenários sem banco real, além da injeção de dependências em `tarefasService.js` e das consultas de período mensal e duplicidade em `punicoesModel.js`. |
| Testes existentes que quebram | Nenhum. O repositório ainda não tem suíte de testes automatizados: o script `test` do backend é um placeholder e o CI roda `npm test --if-present`, que passa mesmo sem testes. Não há teste existente para quebrar. | **0 testes quebrados.** | Confirmou a previsão: não havia testes automatizados anteriores para quebrar. |
| Testes novos | 6 testes, mais a configuração da suíte com runner nativo do Node (`node --test`), sem nova dependência, unitários e sem banco. | **6 testes novos** em `backend/tests/multaStrategy.test.js` usando `node --test`, todos aprovados (`pass 6, fail 0`), com **95,40% de cobertura de linhas** (`100%` em `multaStrategy.js` e `tarefasService.js`), executados em TDD (commit vermelho `b3f31ff` antes do commit verde `c5d9c82`). | Exatamente os 6 casos previstos foram implementados e passaram no pipeline de CI. |
| Registros de decisão afetados | Nenhum ADR revertido. O ADR-001 (Prisma/PostgreSQL) ganha nota sobre a nova migration. Possível ADR novo registrando que valores de multa ficam em configuração e não no código (C01, R02). | Nenhum ADR revertido. O ADR-001 recebeu nota da nova migration (`punicoes.valor`) e o cálculo configurável seguiu diretamente o padrão Strategy previsto no Template 16. | Conforme previsto: a arquitetura definida na Etapa 2 não precisou ser alterada. |
| Esforço (horas) | 8 horas (1 pessoa-dia, limite do C01). | **3 horas** no total (implementação em TDD, migration, componente frontend, ajuste de CI e revisão do PR). | O esforço real foi 62,5% menor que o limite do C01 porque o desenho prévio da estratégia e o isolamento em `tarefasService.js` eliminaram retrabalho e o uso do runner nativo `node --test` evitou tempo de configuração de frameworks externos. |

## Como o impacto foi medido

* **Pull requests da mudança:** PR #14 (`docs/impacto-previsto`, registro prévio antes do código) e PR #15 (`mudanca/m02-multa-escalonada`, implementação em TDD com commits `b3f31ff` [vermelho] e `c5d9c82` [verde], pipeline CI verde `1/1`).
* **Comandos executados:**
  * `git diff --stat 1ff2f11..28c7ca5` (medição de arquivos e linhas alteradas no PR #15).
  * `cd backend && npm run test:coverage` (execução dos 6 testes unitários e relatório de cobertura: 6/6 aprovados, 95,40% de cobertura de linhas).
* **Esforço:** cronometrado pela equipe durante a implementação e revisão dos PRs (~3 horas).

## A mudança ficou contida? Por quê?

Sim. A mudança ficou contida nos **2 módulos previstos do backend (`services` e `models`)** e em um único componente de exibição no frontend (`PunicoesTable.jsx`), respeitando integralmente o limite do cenário **C01** (máximo de 2 módulos e até 1 pessoa-dia). O módulo `jobs/verificarAtrasos.js`, as `routes` e os `controllers` não sofreram nenhuma alteração porque toda a regra de avaliação de atraso e cálculo de multa estava encapsulada no segredo do módulo `services` (`tarefasService.js` + `multaStrategy.js`), e os parâmetros de valor/percentual foram externalizados para `config/multas.js` via variáveis de ambiente.

## O que faríamos diferente na Etapa 2 sabendo disso

Na Etapa 2, já teríamos previsto a **injeção de dependências** nas assinaturas das funções da camada `services` (como `processarAtrasoDeTarefa`) desde o esqueleto inicial. Como `tarefasService.js` importava o `prisma` diretamente no topo do arquivo, foi necessário refatorar sua assinatura na Etapa 4 para aceitar `prisma`, `punicoesModel`, `estrategiaMulta` e `agora` como parâmetros opcionais de dependência, permitindo testar os 6 cenários de forma determinística (sem banco real e sem relógio real).