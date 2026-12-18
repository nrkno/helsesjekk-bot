import { logger } from '@navikt/next-logger'
import { sql } from 'drizzle-orm'
import type { MigrationConfig } from 'drizzle-orm/migrator'
import { migrate } from 'drizzle-orm/node-postgres/migrator'

import { drizzle } from './db'

const migrationConfig: MigrationConfig = { migrationsFolder: './drizzle', migrationsSchema: 'public' }

export async function migrateDb(): Promise<void> {
    logger.info('Running database migrations...')

    await baselinePrismaDb()

    const db = drizzle()
    await migrate(db, migrationConfig)

    logger.info('Database migrations completed.')
}

/**
 * NRK: Our database was created by Prisma, before upstream moved to drizzle. The first drizzle migration creates the
 * same tables Prisma did, so it has to be marked as applied without being run. `init` is the same mechanism
 * `drizzle-kit pull --init` uses, it is not part of the public MigrationConfig type.
 */
async function baselinePrismaDb(): Promise<void> {
    const db = drizzle()
    const [tables] = await db.execute<{ prisma: boolean; drizzle: boolean }>(
        sql`select to_regclass('public._prisma_migrations') is not null as prisma, to_regclass('public.__drizzle_migrations') is not null as drizzle`,
        'objects',
    )
    if (!tables.prisma) return
    if (tables.drizzle) {
        const [applied] = await db.execute<{ count: number }>(
            sql`select count(*)::int as count from public.__drizzle_migrations`,
            'objects',
        )
        if (applied.count > 0) return
    }

    logger.info('Found Prisma database without drizzle migrations, marking initial drizzle migration as applied')
    const initResult = await migrate(db, { ...migrationConfig, init: true } as MigrationConfig)
    if (initResult) {
        throw new Error(`Unable to baseline Prisma database for drizzle, init failed with ${initResult.exitCode}`)
    }
}
