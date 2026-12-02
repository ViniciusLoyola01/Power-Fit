
ALTER TABLE "Treino" DROP CONSTRAINT "Treino_alunoId_fkey";

-- AlterTable
ALTER TABLE "Treino" DROP COLUMN "alunoId",
ADD COLUMN     "personalId" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "AlunoTreino" (
    "id" SERIAL NOT NULL,
    "alunoId" INTEGER NOT NULL,
    "treinoId" INTEGER NOT NULL,
    "atribuidoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AlunoTreino_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AlunoTreino_alunoId_treinoId_key" ON "AlunoTreino"("alunoId", "treinoId");

-- AddForeignKey
ALTER TABLE "Treino" ADD CONSTRAINT "Treino_personalId_fkey" FOREIGN KEY ("personalId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AlunoTreino" ADD CONSTRAINT "AlunoTreino_alunoId_fkey" FOREIGN KEY ("alunoId") REFERENCES "Aluno"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AlunoTreino" ADD CONSTRAINT "AlunoTreino_treinoId_fkey" FOREIGN KEY ("treinoId") REFERENCES "Treino"("id") ON DELETE CASCADE ON UPDATE CASCADE;
