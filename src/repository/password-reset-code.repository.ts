import type { DbClient } from "../database/db-client.js";
import { PasswordResetCode } from "../model/PasswordResetCode.js";
import { type Result, ok, err } from '../utils/result.js';
import { mapError } from "../utils/prisma.errors.js";
import { prisma } from "../database/prisma.js";

export class PasswordResetCodeRepository {

    private readonly prisma: DbClient;

    constructor(prisma: DbClient) {
        this.prisma = prisma;
    }

    public async save(code: PasswordResetCode): Promise<Result<PasswordResetCode, Error>> {
        try {
            const codeResponse = await this.prisma.passwordResetCode.create({ data: code.toPersistence() });

            return ok(PasswordResetCode.restore(codeResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async update(code: PasswordResetCode): Promise<Result<PasswordResetCode, Error>> {
        try {
            const { id, createdAt, ...data } = code.toPersistence();
            const codeResponse = await this.prisma.passwordResetCode.update({ where: { id }, data });

            return ok(PasswordResetCode.restore(codeResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findLatestByUserId(userId: string): Promise<Result<PasswordResetCode | null, Error>> {
        try {
            const codeResponse = await this.prisma.passwordResetCode.findFirst({
                where: { userId },
                orderBy: { createdAt: 'desc' },
            });

            return ok(codeResponse ? PasswordResetCode.restore(codeResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }
}

export const passwordResetCodeRepository = new PasswordResetCodeRepository(prisma);
