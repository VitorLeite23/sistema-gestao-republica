SISTEMA: Sistema de Gestão da República Monastério
CLIENTE: Guilherme Dornelmas (Morador responsável pela organização da República Monastério)
EQUIPE: Vitor de Souza Leite, Gustavo Dias Miranda, Davi Zanotti Costa Melo
DISCIPLINA: CSI410 - Engenharia de Software II - 2026/2 (UFOP / ICEA)

ACESSO E INSTALAÇÃO
Repositório: https://github.com/VitorLeite23/sistema-gestao-republica
Release: v1.0 (https://github.com/VitorLeite23/sistema-gestao-republica/releases/tag/v1.0)
Execução local (comando único no Windows): .\iniciar.bat

Requisitos de software e hardware:
- Node.js v20 ou superior e npm
- Docker e Docker Compose (para o banco PostgreSQL 16)
- 4 GB de RAM livres e portas 5440 (PostgreSQL), 3001 (Backend) e 5173 (Frontend) disponíveis

Passo a passo (manual, caso prefira executar etapa por etapa ou em Linux/macOS):
1. Clone o repositório:
   git clone https://github.com/VitorLeite23/sistema-gestao-republica.git
   cd sistema-gestao-republica
2. Suba o banco de dados PostgreSQL via Docker:
   docker compose up -d
3. Configure o arquivo backend/.env com:
   DATABASE_URL="postgresql://republica:republica123@localhost:5440/republica?schema=public"
   JWT_SECRET="chave_republica_monasterio"
   PORT=3001
   MULTA_VALOR_BASE=15
   MULTA_ACRESCIMO_PERCENTUAL=0.25
4. Instale as dependências, sincronize o banco e inicie o backend:
   cd backend
   npm install
   npx prisma generate
   npx prisma db push
   npm start
5. Em outro terminal, inicie o frontend:
   cd frontend
   npm install
   npm run dev
6. Acesse o sistema em http://localhost:5173

Primeiro acesso (criar usuário administrador):
Como o banco de dados no Docker inicia vazio e a tela de login não possui cadastro público, com o backend rodando execute este comando no terminal (CMD) uma única vez para criar o usuário inicial `admin`:

curl -X POST http://localhost:3001/membros -H "Content-Type: application/json" -d "{\"apelido\":\"admin\",\"nome_completo\":\"Administrador\",\"email\":\"admin@republica.com\",\"curso\":\"Sistemas de Informacao\",\"hierarquia\":\"Decano\",\"status\":\"Ativo\",\"data_entrada\":\"2026-01-01\",\"senha\":\"123456\"}"

Depois, acesse http://localhost:5173 e faça login com:
- Apelido: admin
- Senha: 123456

COMO EXECUTAR OS TESTES
Comando (a partir da pasta backend):
- Suíte de testes unitários: npm test
- Suíte com relatório de cobertura: npm run test:coverage
Pipeline CI (GitHub Actions): https://github.com/VitorLeite23/sistema-gestao-republica/actions

COMO TESTAR O SISTEMA
Histórias implementadas:
- H01: Gestão de moradores, hierarquias (Bixo, Semi-bixo, Morador, Decano, Ex-morador, Agregado) e status.
- H02: Cadastro e atribuição de tarefas domésticas compartilhadas (N:M) com validação de prazos.
- H03: Monitoramento automático de atrasos (Cron Job) e aplicação automática de punições em lote.
- H04: Gestão de inventário patrimonial por categoria e estado de conservação.
- H05: Controle de empréstimos e devoluções com atualização automática de disponibilidade do item.
- H06: Painel consolidado (Dashboard) de tarefas pendentes, punições e itens emprestados.

Mudança implementada (Etapa 4):
- M02: Multa por atraso configurável (via variáveis MULTA_VALOR_BASE e MULTA_ACRESCIMO_PERCENTUAL) e escalonada por reincidência mensal no módulo services (padrão Strategy), com exibição do valor na tabela de punições e preservação do histórico de multas anteriores.

Roteiro sugerido para o avaliador:
1. Crie o usuário inicial via comando `curl` acima, acesse http://localhost:5173 e faça login com `admin` / `123456`.
2. No menu "Membros", cadastre ou edite um morador verificando hierarquia e status (H01).
3. No menu "Tarefas", crie uma tarefa atribuída a dois moradores com prazo próximo (H02).
4. Ao vencer o prazo (ou ao executar os testes automatizados em backend/tests/multaStrategy.test.js), verifique em "Punições" que a multa é gerada automaticamente com o valor base no 1º atraso (R$ 15,00) e com acréscimo de 25% no 2º atraso do mesmo morador no mesmo mês (R$ 18,75) (H03 e M02).
5. No menu "Inventário" e "Empréstimos", cadastre um item, registre um empréstimo e confirme que o status muda automaticamente para "Emprestado" e retorna para "Disponível" na devolução (H04 e H05).
6. Abra o "Dashboard" para visualizar o resumo consolidado da república (H06).

Dados fictícios disponíveis:
- Acesso inicial (criado via comando curl): apelido `admin`, senha `123456`.
- Moradores fictícios sugeridos para cadastro no menu "Membros": Guilherme Dornelmas (Dako), Diogo Braga (Biku), Cesar Maciel (Pinoquio), Gustavo Sampaio (01) — senha padrão de teste: 123456.
- Todos os dados utilizados são exclusivamente fictícios.

LIMITAÇÕES CONHECIDAS
- O protótipo executa localmente (não implantado em nuvem de produção).
- O módulo de rateio financeiro de contas (água/luz) foi substituído pelo controle de inventário e empréstimos conforme registro de mudança M01.
- A reconfiguração dos valores de multa (MULTA_VALOR_BASE e MULTA_ACRESCIMO_PERCENTUAL) é feita por variáveis de ambiente e exige reinício do servidor backend.

CONTATO
- Vitor de Souza Leite: vitordesouzaleite2005@gmail.com (GitHub: VitorLeite23)
- Gustavo Dias Miranda (GitHub: Gustavo7754)
- Davi Zanotti Costa Melo (GitHub: DaviZ2399)