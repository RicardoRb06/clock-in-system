import { type Result, ok, err } from "../utils/result.js";

export interface TimeEntryProps {
    id: string;
    userId: string;
    clockIn: Date;
    clockOut: Date | null;
    clockInTerminalId: string;
    clockOutTerminalId: string | null;
}

export type CreateTimeEntryInput = {
    userId: string;
    terminalId: string;
    now: Date;
};

export class TimeEntry {

    private constructor(private props: TimeEntryProps) {}

    private validate(): Result<void> {
        if (this.props.userId.length === 0) return err(new Error("Usuário é obrigatório."));
        if (this.props.clockInTerminalId.length === 0) return err(new Error("Terminal de entrada é obrigatório."));

        return ok();
    }

    static create(input: CreateTimeEntryInput): Result<TimeEntry> {
        const entry = new TimeEntry({
            id: crypto.randomUUID(),
            userId: input.userId,
            clockIn: input.now,
            clockOut: null,
            clockInTerminalId: input.terminalId,
            clockOutTerminalId: null,
        });

        const validation = entry.validate();
        if (!validation.success) return err(validation.error);

        return ok(entry);
    }

    static restore(props: TimeEntryProps): TimeEntry {
        return new TimeEntry(props);
    }

    get id() { return this.props.id; }
    get userId() { return this.props.userId; }
    get clockIn() { return this.props.clockIn; }
    get clockOut() { return this.props.clockOut; }
    get clockInTerminalId() { return this.props.clockInTerminalId; }
    get clockOutTerminalId() { return this.props.clockOutTerminalId; }

    isOpen(): boolean {
        return this.props.clockOut === null;
    }

    clockOutAt(terminalId: string, now: Date): Result<void> {
        if (!this.isOpen()) return err(new Error("Ponto já está fechado."));
        if (now.getTime() < this.props.clockIn.getTime()) return err(new Error("Saída não pode ser anterior à entrada."));

        this.props.clockOut = now;
        this.props.clockOutTerminalId = terminalId;
        return ok();
    }

    closeAutomatically(now: Date): Result<void> {
        if (!this.isOpen()) return err(new Error("Ponto já está fechado."));
        if (now.getTime() < this.props.clockIn.getTime()) return err(new Error("Saída não pode ser anterior à entrada."));

        this.props.clockOut = now;
        this.props.clockOutTerminalId = null;
        return ok();
    }

    getDuration(): number | null {
        if (this.props.clockOut === null) return null;

        return (this.props.clockOut.getTime() - this.props.clockIn.getTime()) / 1000;
    }

    toPersistence(): TimeEntryProps {
        return { ...this.props };
    }
}
