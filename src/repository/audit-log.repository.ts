import { Prisma } from "@prisma/client";
import type { DbClient } from "../database/db-client.js";
import { AuditLog, type AuditLogProps, type AuditValue } from "../model/AuditLog.js";
import type { AuditEntity } from "../model/audit-entity.js";
import { type Result, ok, err } from '../utils/result.js';
import { mapError } from "../utils/prisma.errors.js";
import { prisma } from "../database/prisma.js";

const DEFAULT_PAGE_SIZE = 30;

type AuditLogRow = Omit<AuditLogProps, "oldValue" | "newValue"> & {
    oldValue: Prisma.JsonValue | null;
    newValue: Prisma.JsonValue | null;
};

function toJsonInput(value: AuditValue | null): Prisma.InputJsonValue | typeof Prisma.DbNull {
    return value === null ? Prisma.DbNull : (value as Prisma.InputJsonValue);
}

function restore(row: AuditLogRow): AuditLog {
    return AuditLog.restore({
        ...row,
        oldValue: row.oldValue as AuditValue | null,
        newValue: row.newValue as AuditValue | null,
    });
}

export class AuditLogRepository {

    private readonly prisma: DbClient;

    constructor(prisma: DbClient) {
        this.prisma = prisma;
    }

    public async save(auditLog: AuditLog): Promise<Result<AuditLog, Error>> {
        try {
            const { oldValue, newValue, ...data } = auditLog.toPersistence();
            const auditLogResponse = await this.prisma.auditLog.create({
                data: { ...data, oldValue: toJsonInput(oldValue), newValue: toJsonInput(newValue) },
            });

            return ok(restore(auditLogResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByEntity(entity: AuditEntity, entityId: string): Promise<Result<AuditLog[], Error>> {
        try {
            const auditLogResponse = await this.prisma.auditLog.findMany({
                where: { entity, entityId },
                orderBy: { createdAt: 'desc' },
            });

            return ok(auditLogResponse.map((auditLog) => restore(auditLog)));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findMany(page: number = 1, pageSize: number = DEFAULT_PAGE_SIZE): Promise<Result<AuditLog[], Error>> {
        try {
            const auditLogResponse = await this.prisma.auditLog.findMany({
                orderBy: { createdAt: 'desc' },
                take: pageSize,
                skip: (page - 1) * pageSize,
            });

            return ok(auditLogResponse.map((auditLog) => restore(auditLog)));
        } catch (e) {
            return err(mapError(e));
        }
    }
}

export const auditLogRepository = new AuditLogRepository(prisma);
