import { type Result, ok, err } from "../utils/result.js";

export interface TimeClockTerminalProps {
    id: string;
    name: string;
    tokenHash: string;
    createdBy: string;
    createdAt: Date;
    revokedAt: Date | null;
}

export type CreateTimeClockTerminalInput = {
    name: string;
    tokenHash: string;
    createdBy: string;
    now: Date;
};

export class TimeClockTerminal {

    private constructor(private props: TimeClockTerminalProps) {}

    private validate(): Result<void> {
        if (this.props.name.length === 0) return err(new Error("Nome do terminal é obrigatório."));
        if (this.props.tokenHash.length === 0) return err(new Error("Token do terminal é obrigatório."));
        if (this.props.createdBy.length === 0) return err(new Error("Responsável pela autorização é obrigatório."));

        return ok();
    }

    static create(input: CreateTimeClockTerminalInput): Result<TimeClockTerminal> {
        const terminal = new TimeClockTerminal({
            id: crypto.randomUUID(),
            name: input.name.trim(),
            tokenHash: input.tokenHash,
            createdBy: input.createdBy,
            createdAt: input.now,
            revokedAt: null,
        });

        const validation = terminal.validate();
        if (!validation.success) return err(validation.error);

        return ok(terminal);
    }

    static restore(props: TimeClockTerminalProps): TimeClockTerminal {
        return new TimeClockTerminal(props);
    }

    get id() { return this.props.id; }
    get name() { return this.props.name; }
    get tokenHash() { return this.props.tokenHash; }
    get createdBy() { return this.props.createdBy; }
    get createdAt() { return this.props.createdAt; }
    get revokedAt() { return this.props.revokedAt; }

    isRevoked(): boolean {
        return this.props.revokedAt !== null;
    }

    revoke(now: Date): Result<void> {
        if (this.isRevoked()) return err(new Error("Terminal já está revogado."));

        this.props.revokedAt = now;
        return ok();
    }

    toPersistence(): TimeClockTerminalProps {
        return { ...this.props };
    }
}
