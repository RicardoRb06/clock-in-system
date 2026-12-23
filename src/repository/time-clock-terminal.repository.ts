import type { DbClient } from "../database/db-client.js";
import { TimeClockTerminal } from "../model/TimeClockTerminal.js";
import { type Result, ok, err } from '../utils/result.js';
import { mapError } from "../utils/prisma.errors.js";
import { prisma } from "../database/prisma.js";

export class TimeClockTerminalRepository {

    private readonly prisma: DbClient;

    constructor(prisma: DbClient) {
        this.prisma = prisma;
    }

    public async save(terminal: TimeClockTerminal): Promise<Result<TimeClockTerminal, Error>> {
        try {
            const terminalResponse = await this.prisma.timeClockTerminal.create({ data: terminal.toPersistence() });

            return ok(TimeClockTerminal.restore(terminalResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async update(terminal: TimeClockTerminal): Promise<Result<TimeClockTerminal, Error>> {
        try {
            const { id, createdAt, ...data } = terminal.toPersistence();
            const terminalResponse = await this.prisma.timeClockTerminal.update({ where: { id }, data });

            return ok(TimeClockTerminal.restore(terminalResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findById(id: string): Promise<Result<TimeClockTerminal | null, Error>> {
        try {
            const terminalResponse = await this.prisma.timeClockTerminal.findUnique({ where: { id } });

            return ok(terminalResponse ? TimeClockTerminal.restore(terminalResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByTokenHash(tokenHash: string): Promise<Result<TimeClockTerminal | null, Error>> {
        try {
            const terminalResponse = await this.prisma.timeClockTerminal.findUnique({ where: { tokenHash } });

            return ok(terminalResponse ? TimeClockTerminal.restore(terminalResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findMany(onlyActive: boolean = true): Promise<Result<TimeClockTerminal[], Error>> {
        try {
            const terminalResponse = await this.prisma.timeClockTerminal.findMany({
                where: onlyActive ? { revokedAt: null } : {},
                orderBy: { name: 'asc' },
            });

            return ok(terminalResponse.map((terminal) => TimeClockTerminal.restore(terminal)));
        } catch (e) {
            return err(mapError(e));
        }
    }
}

export const timeClockTerminalRepository = new TimeClockTerminalRepository(prisma);
