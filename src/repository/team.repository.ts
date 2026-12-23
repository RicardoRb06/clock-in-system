import type { DbClient } from "../database/db-client.js";
import { Team } from "../model/Team.js";
import { type Result, ok, err } from '../utils/result.js';
import { mapError } from "../utils/prisma.errors.js";
import { prisma } from "../database/prisma.js";

export class TeamRepository {

    private readonly prisma: DbClient;

    constructor(prisma: DbClient) {
        this.prisma = prisma;
    }

    public async save(team: Team): Promise<Result<Team, Error>> {
        try {
            const teamResponse = await this.prisma.team.create({ data: team.toPersistence() });

            return ok(Team.restore(teamResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async update(team: Team): Promise<Result<Team, Error>> {
        try {
            const { id, createdAt, ...data } = team.toPersistence();
            const teamResponse = await this.prisma.team.update({ where: { id }, data });

            return ok(Team.restore(teamResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findById(id: string): Promise<Result<Team | null, Error>> {
        try {
            const teamResponse = await this.prisma.team.findUnique({ where: { id } });

            return ok(teamResponse ? Team.restore(teamResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByManagerId(managerId: string): Promise<Result<Team | null, Error>> {
        try {
            const teamResponse = await this.prisma.team.findUnique({ where: { managerId } });

            return ok(teamResponse ? Team.restore(teamResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findMany(onlyActive: boolean = true): Promise<Result<Team[], Error>> {
        try {
            const teamResponse = await this.prisma.team.findMany({
                where: onlyActive ? { isActive: true } : {},
                orderBy: { name: 'asc' },
            });

            return ok(teamResponse.map((team) => Team.restore(team)));
        } catch (e) {
            return err(mapError(e));
        }
    }
}

export const teamRepository = new TeamRepository(prisma);
