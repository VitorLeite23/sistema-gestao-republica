-- M02: Adiciona coluna valor na tabela punicoes preservando o historico de registros antigos
ALTER TABLE "punicoes"
ADD COLUMN IF NOT EXISTS "valor" DECIMAL(10, 2) NOT NULL DEFAULT 0.00;