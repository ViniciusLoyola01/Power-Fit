-- CreateEnum
CREATE TYPE "TipoComentario" AS ENUM ('EVOLUCAO', 'DUVIDA');

-- CreateTable
CREATE TABLE "Comentario" (
    "id" SERIAL NOT NULL,
    "alunoId" INTEGER NOT NULL,
    "tipo" "TipoComentario" NOT NULL,
    "mensagem" TEXT NOT NULL,
    "lido" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Comentario_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Comentario" ADD CONSTRAINT "Comentario_alunoId_fkey" FOREIGN KEY ("alunoId") REFERENCES "Aluno"("id") ON DELETE CASCADE ON UPDATE CASCADE;
