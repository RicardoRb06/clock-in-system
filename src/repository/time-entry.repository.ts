import { Prisma } from "@prisma/client";
import type { DbClient } from "../database/db-client.js";
import { TimeEntry } from "../model/TimeEntry.js";
import { type Result, ok, err } from '../utils/result.js';
import { mapError } from "../utils/prisma.errors.js";
import { prisma } from "../database/prisma.js";

export class TimeEntryRepository {

    private readonly prisma: DbClient;

    constructor(prisma: DbClient) {
        this.prisma = prisma;
    }

    public async save(timeEntry: TimeEntry): Promise<Result<TimeEntry, Error>> {
        try {
            const timeEntryResponse = await this.prisma.timeEntry.create({ data: timeEntry.toPersistence() });

            return ok(TimeEntry.restore(timeEntryResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async update(timeEntry: TimeEntry): Promise<Result<TimeEntry, Error>> {
        try {
            const { id, ...data } = timeEntry.toPersistence();
            const timeEntryResponse = await this.prisma.timeEntry.update({ where: { id }, data });

            return ok(TimeEntry.restore(timeEntryResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findById(id: string): Promise<Result<TimeEntry | null, Error>> {
        try {
            const timeEntryResponse = await this.prisma.timeEntry.findUnique({ where: { id } });

            return ok(timeEntryResponse ? TimeEntry.restore(timeEntryResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findOpenByUserId(userId: string): Promise<Result<TimeEntry | null, Error>> {
        try {
            const timeEntryResponse = await this.prisma.timeEntry.findFirst({
                where: { userId, clockOut: null },
                orderBy: { clockIn: 'desc' },
            });

            return ok(timeEntryResponse ? TimeEntry.restore(timeEntryResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findAllOpen(): Promise<Result<TimeEntry[], Error>> {
        try {
            const timeEntryResponse = await this.prisma.timeEntry.findMany({
                where: { clockOut: null },
                orderBy: { clockIn: 'asc' },
            });

            return ok(timeEntryResponse.map((timeEntry) => TimeEntry.restore(timeEntry)));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByUserAndPeriod(userId: string, start: Date, end: Date): Promise<Result<TimeEntry[], Error>> {
        try {
            const timeEntryResponse = await this.prisma.timeEntry.findMany({
                where: { userId, clockIn: { gte: start, lt: end } },
                orderBy: { clockIn: 'asc' },
            });

            return ok(timeEntryResponse.map((timeEntry) => TimeEntry.restore(timeEntry)));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async sumSecondsByUserAndPeriod(userId: string, start: Date, end: Date): Promise<Result<number, Error>> {
        try {
            const rows = await this.prisma.$queryRaw<{ total: number }[]>(Prisma.sql`
                SELECT COALESCE(SUM(EXTRACT(EPOCH FROM (clock_out - clock_in))), 0)::float8 AS total
                FROM time_entries
                WHERE user_id = ${userId}::uuid
                  AND clock_out IS NOT NULL
                  AND clock_in >= ${start}
                  AND clock_in < ${end}
            `);

            return ok(Math.round(rows[0]?.total ?? 0));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async sumSecondsByUsersAndPeriod(userIds: string[], start: Date, end: Date): Promise<Result<Map<string, number>, Error>> {
        try {
            const totals = new Map<string, number>(userIds.map((userId) => [userId, 0]));

            if (userIds.length === 0) {
                return ok(totals);
            }

            const rows = await this.prisma.$queryRaw<{ userId: string; total: number }[]>(Prisma.sql`
                SELECT user_id::text AS "userId",
                       COALESCE(SUM(EXTRACT(EPOCH FROM (clock_out - clock_in))), 0)::float8 AS total
                FROM time_entries
                WHERE user_id = ANY(${userIds}::uuid[])
                  AND clock_out IS NOT NULL
                  AND clock_in >= ${start}
                  AND clock_in < ${end}
                GROUP BY user_id
            `);

            for (const row of rows) {
                totals.set(row.userId, Math.round(row.total));
            }

            return ok(totals);
        } catch (e) {
            return err(mapError(e));
        }
    }
}

export const timeEntryRepository = new TimeEntryRepository(prisma);
