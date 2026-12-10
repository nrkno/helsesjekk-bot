import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql'
import { sql } from 'drizzle-orm'
import { readFile } from 'node:fs/promises'
import { expect, beforeAll, afterAll, test } from 'vitest'

import { drizzle } from './db'
import { migrateDb } from './migrate'
import * as schema from './schema'

/**
 * NRK: Verifies that our existing Prisma created database is baselined for drizzle without losing any data.
 */
let container: StartedPostgreSqlContainer | null = null

beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:18-alpine').withDatabase('helsesjekk-bot').start()
    process.env.NAIS_DATABASE_HELSESJEKK_BOT_HELSESJEKK_BOT_URL = container.getConnectionUri()

    const prismaSchema = await readFile('./tests/fixtures/prisma-schema.sql', 'utf-8')
    await drizzle().$client.query(prismaSchema)
    await drizzle().$client.query(`
        INSERT INTO "_prisma_migrations" (id, checksum, migration_name, finished_at, applied_steps_count)
        VALUES ('prisma-migration', 'checksum', '20231031162305_add_frequency', now(), 1);
        INSERT INTO "Team" (id, name, active, "postDay", "postHour", "revealDay", "revealHour", questions, "assosiatedGroup")
        VALUES ('C1', 'Team One', true, 1, 9, 2, 14, '[]', 'some-group');
        INSERT INTO "Asked" ("messageTs", "teamId", timestamp, questions, revealed)
        VALUES ('123.456', 'C1', now(), '[]', true);
        INSERT INTO "Answer" ("answeredAt", "askedId", answers, "userId")
        VALUES (now(), 1, '[]', 'U1');
    `)
}, 120_000)

afterAll(async () => {
    await drizzle().$client.end()
    await container?.stop()
})

test('baselines an existing Prisma database without touching the data', async () => {
    await migrateDb()

    const teams = await drizzle().select().from(schema.team)
    expect(teams).toHaveLength(1)
    expect(teams[0]).toMatchObject({ id: 'C1', name: 'Team One', assosiatedGroup: 'some-group', frequency: 1 })
    expect(await drizzle().select().from(schema.asked)).toHaveLength(1)
    expect(await drizzle().select().from(schema.answer)).toHaveLength(1)

    const [applied] = await drizzle().execute<{ count: number }>(
        sql`select count(*)::int as count from public.__drizzle_migrations`,
        'objects',
    )
    expect(applied.count).toBe(1)
})

test('migrating again after the baseline is a no-op', async () => {
    await migrateDb()

    const [applied] = await drizzle().execute<{ count: number }>(
        sql`select count(*)::int as count from public.__drizzle_migrations`,
        'objects',
    )
    expect(applied.count).toBe(1)
    expect(await drizzle().select().from(schema.team)).toHaveLength(1)
})
