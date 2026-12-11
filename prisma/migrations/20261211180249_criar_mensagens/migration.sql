-- CreateEnum
CREATE TYPE "Categoria" AS ENUM ('novo_pedido', 'orcamento', 'status_pedido', 'reclamacao', 'duvida', 'spam');

-- CreateEnum
CREATE TYPE "Urgencia" AS ENUM ('baixa', 'media', 'alta');

-- CreateEnum
CREATE TYPE "StatusTriagem" AS ENUM ('ok', 'revisao_humana');

-- CreateTable
CREATE TABLE "mensagens" (
    "id" SERIAL NOT NULL,
    "texto" TEXT NOT NULL,
    "status" "StatusTriagem" NOT NULL,
    "categoria" "Categoria",
    "urgencia" "Urgencia",
    "respostaSugerida" TEXT,
    "motivoRevisao" TEXT,
    "tentativas" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mensagens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "mensagens_criadoEm_idx" ON "mensagens"("criadoEm");
