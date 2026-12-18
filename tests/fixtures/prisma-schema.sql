-- The schema as created by Prisma, before upstream moved to drizzle. Generated from the prisma/migrations folder
-- at commit c38560b, the last upstream commit before NRK forked.

CREATE TABLE "_prisma_migrations" (
    "id" VARCHAR(36) PRIMARY KEY NOT NULL,
    "checksum" VARCHAR(64) NOT NULL,
    "finished_at" TIMESTAMPTZ,
    "migration_name" VARCHAR(255) NOT NULL,
    "logs" TEXT,
    "rolled_back_at" TIMESTAMPTZ,
    "started_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "applied_steps_count" INTEGER NOT NULL DEFAULT 0
);

-- prisma/migrations/20230127074610_initial/migration.sql
-- CreateTable
CREATE TABLE "Team" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL,
    "postDay" INTEGER NOT NULL,
    "postHour" INTEGER NOT NULL,
    "revealDay" INTEGER NOT NULL,
    "revealHour" INTEGER NOT NULL,
    "questions" JSONB NOT NULL,

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asked" (
    "id" SERIAL NOT NULL,
    "messageTs" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "questions" JSONB NOT NULL,
    "revealed" BOOLEAN NOT NULL,

    CONSTRAINT "Asked_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Answer" (
    "answeredAt" TIMESTAMP(3) NOT NULL,
    "askedId" INTEGER NOT NULL,
    "answers" JSONB NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Answer_pkey" PRIMARY KEY ("userId","askedId")
);

-- AddForeignKey
ALTER TABLE "Asked" ADD CONSTRAINT "Asked_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Answer" ADD CONSTRAINT "Answer_askedId_fkey" FOREIGN KEY ("askedId") REFERENCES "Asked"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- prisma/migrations/20230310101943_added_nagged_column_to_asked/migration.sql
-- AlterTable
ALTER TABLE "Asked" ADD COLUMN     "nagged" BOOLEAN NOT NULL DEFAULT false;

-- prisma/migrations/20230417122320_added_skipped_column_to_asked/migration.sql
-- AlterTable
ALTER TABLE "Asked" ADD COLUMN     "skipped" BOOLEAN NOT NULL DEFAULT false;

-- prisma/migrations/20230530140523_clean_up_data/migration.sql
-- Delete team that bugged out and posted a million health checks
DELETE FROM "Asked" WHERE "teamId" = 'C059Y900V6H';
DELETE FROM "Team" WHERE id = 'C059Y900V6H';

-- Delete teams that were never used
DELETE FROM "Asked" WHERE "teamId" = 'C04MJLUG3QW';
DELETE FROM "Team" WHERE id = 'C04MJLUG3QW';
DELETE FROM "Asked" WHERE "teamId" = 'C0253PFTEFP';
DELETE FROM "Team" WHERE id = 'C0253PFTEFP';
DELETE FROM "Asked" WHERE "teamId" = 'C054UU58FS4';
DELETE FROM "Team" WHERE id = 'C054UU58FS4';

-- prisma/migrations/20230531093543_mark_skipped/migration.sql
-- Migration that marks every previous Asked with 2 or less responses as skipped
UPDATE "Asked"
SET skipped = true
WHERE id IN (SELECT id
             FROM (SELECT A.id as id, count(A.id) as answerCount
                   FROM "Asked" A
                            LEFT JOIN "Answer" ON A.id = "Answer"."askedId"
                   GROUP BY A.id) as iaC
             WHERE answerCount <= 2);

-- prisma/migrations/20230914123412_clean_up_out_of_sync_archived/migration.sql
UPDATE "Team"
SET active = false
WHERE id = 'C05P53WBGJY';

-- prisma/migrations/20231027135254_add_ad_group_assosiation/migration.sql
-- AlterTable
ALTER TABLE "Team" ADD COLUMN     "assosiatedGroup" TEXT;

-- prisma/migrations/20231031125122_mark_broken_skipped_skipped/migration.sql
-- Migration that marks every previous Asked with 2 or less responses as skipped
UPDATE "Asked"
SET skipped = true
WHERE id IN (SELECT id
             FROM (SELECT A.id as id, count(A.id) as answerCount
                   FROM "Asked" A
                            LEFT JOIN "Answer" ON A.id = "Answer"."askedId"
                   GROUP BY A.id) as iaC
             WHERE answerCount <= 2);

-- prisma/migrations/20231031162305_add_frequency/migration.sql
-- AlterTable
ALTER TABLE "Team" ADD COLUMN     "frequency" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "weekSkew" INTEGER NOT NULL DEFAULT 0;
