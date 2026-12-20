import { type Result, ok, err } from "../utils/result.js";

export interface PasswordResetCodeProps {
    id: string;
    userId: string;
    codeHash: string;
    expiresAt: Date;
    usedAt: Date | null;
    createdAt: Date;
}

export type CreatePasswordResetCodeInput = {
    userId: string;
    codeHash: string;
    expiresAt: Date;
    now: Date;
};

export class PasswordResetCode {

    private constructor(private props: PasswordResetCodeProps) {}

    private validate(): Result<void> {
        if (this.props.userId.length === 0) return err(new Error("Usuário é obrigatório."));
        if (this.props.codeHash.length === 0) return err(new Error("Código é obrigatório."));
        if (this.props.expiresAt.getTime() <= this.props.createdAt.getTime()) {
            return err(new Error("Validade do código deve ser posterior à criação."));
        }

        return ok();
    }

    static create(input: CreatePasswordResetCodeInput): Result<PasswordResetCode> {
        const code = new PasswordResetCode({
            id: crypto.randomUUID(),
            userId: input.userId,
            codeHash: input.codeHash,
            expiresAt: input.expiresAt,
            usedAt: null,
            createdAt: input.now,
        });

        const validation = code.validate();
        if (!validation.success) return err(validation.error);

        return ok(code);
    }

    static restore(props: PasswordResetCodeProps): PasswordResetCode {
        return new PasswordResetCode(props);
    }

    get id() { return this.props.id; }
    get userId() { return this.props.userId; }
    get codeHash() { return this.props.codeHash; }
    get expiresAt() { return this.props.expiresAt; }
    get usedAt() { return this.props.usedAt; }
    get createdAt() { return this.props.createdAt; }

    isExpired(now: Date): boolean {
        return now.getTime() >= this.props.expiresAt.getTime();
    }

    isUsed(): boolean {
        return this.props.usedAt !== null;
    }

    use(now: Date): Result<void> {
        if (this.isUsed()) return err(new Error("Código já foi usado."));
        if (this.isExpired(now)) return err(new Error("Código expirado."));

        this.props.usedAt = now;
        return ok();
    }

    toPersistence(): PasswordResetCodeProps {
        return { ...this.props };
    }
}
