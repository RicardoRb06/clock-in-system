import type { DbClient } from "../database/db-client.js";
import { User } from "../model/User.js";
import { type Result, ok, err } from '../utils/result.js';
import { mapError } from "../utils/prisma.errors.js";
import { prisma } from "../database/prisma.js";

const DEFAULT_PAGE_SIZE = 30;

export class UserRepository {

    private readonly prisma: DbClient;

    constructor(prisma: DbClient) {
        this.prisma = prisma;
    }

    public async save(user: User): Promise<Result<User, Error>> {
        try {
            const userResponse = await this.prisma.user.create({ data: user.toPersistence() });

            return ok(User.restore(userResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async update(user: User): Promise<Result<User, Error>> {
        try {
            const { id, createdAt, ...data } = user.toPersistence();
            const userResponse = await this.prisma.user.update({ where: { id }, data });

            return ok(User.restore(userResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findById(id: string): Promise<Result<User | null, Error>> {
        try {
            const userResponse = await this.prisma.user.findUnique({ where: { id } });

            return ok(userResponse ? User.restore(userResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByEmail(email: string): Promise<Result<User | null, Error>> {
        try {
            const userResponse = await this.prisma.user.findUnique({ where: { email } });

            return ok(userResponse ? User.restore(userResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByRegistration(registration: string): Promise<Result<User | null, Error>> {
        try {
            const userResponse = await this.prisma.user.findUnique({ where: { registration } });

            return ok(userResponse ? User.restore(userResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByTeamId(teamId: string, onlyActive: boolean = true): Promise<Result<User[], Error>> {
        try {
            const userResponse = await this.prisma.user.findMany({
                where: onlyActive ? { teamId, isActive: true } : { teamId },
                orderBy: { name: 'asc' },
            });

            return ok(userResponse.map((user) => User.restore(user)));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findMany(page: number = 1, pageSize: number = DEFAULT_PAGE_SIZE, onlyActive: boolean = true): Promise<Result<User[], Error>> {
        try {
            const userResponse = await this.prisma.user.findMany({
                where: onlyActive ? { isActive: true } : {},
                orderBy: { name: 'asc' },
                take: pageSize,
                skip: (page - 1) * pageSize,
            });

            return ok(userResponse.map((user) => User.restore(user)));
        } catch (e) {
            return err(mapError(e));
        }
    }
}

export const userRepository = new UserRepository(prisma);
