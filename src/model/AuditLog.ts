import { type Result, ok, err } from "../utils/result.js";
import { AuditAction } from "./audit-action.js";
import type { AuditEntity } from "./audit-entity.js";

export type AuditValue = Record<string, unknown>;

export interface AuditLogProps {
    id: string;
    actorUserId: string;
    entity: AuditEntity;
    entityId: string;
    action: AuditAction;
    oldValue: AuditValue | null;
    newValue: AuditValue | null;
    createdAt: Date;
}

export type CreateAuditLogInput = {
    actorUserId: string;
    entity: AuditEntity;
    entityId: string;
    action: AuditAction;
    oldValue?: AuditValue | null;
    newValue?: AuditValue | null;
    now: Date;
};

export class AuditLog {

    private constructor(private readonly props: AuditLogProps) {}

    private validate(): Result<void> {
        if (this.props.actorUserId.length === 0) return err(new Error("Autor da alteração é obrigatório."));
        if (this.props.entityId.length === 0) return err(new Error("Registro alterado é obrigatório."));
        if (this.props.action === AuditAction.CREATE && this.props.oldValue !== null) {
            return err(new Error("Criação não pode ter valor anterior."));
        }

        return ok();
    }

    static create(input: CreateAuditLogInput): Result<AuditLog> {
        const log = new AuditLog({
            id: crypto.randomUUID(),
            actorUserId: input.actorUserId,
            entity: input.entity,
            entityId: input.entityId,
            action: input.action,
            oldValue: input.oldValue ?? null,
            newValue: input.newValue ?? null,
            createdAt: input.now,
        });

        const validation = log.validate();
        if (!validation.success) return err(validation.error);

        return ok(log);
    }

    static restore(props: AuditLogProps): AuditLog {
        return new AuditLog(props);
    }

    get id() { return this.props.id; }
    get actorUserId() { return this.props.actorUserId; }
    get entity() { return this.props.entity; }
    get entityId() { return this.props.entityId; }
    get action() { return this.props.action; }
    get oldValue() { return this.props.oldValue; }
    get newValue() { return this.props.newValue; }
    get createdAt() { return this.props.createdAt; }

    toPersistence(): AuditLogProps {
        return { ...this.props };
    }
}
