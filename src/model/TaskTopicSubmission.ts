import { type Result, ok, err } from "../utils/result.js";
import { SubmissionStatus } from "./submission-status.js";

export interface TaskTopicSubmissionProps {
    id: string;
    topicId: string;
    submittedBy: string;
    submittedAt: Date;
    status: SubmissionStatus;
    reviewedBy: string | null;
    reviewedAt: Date | null;
    reviewNote: string | null;
}

export type CreateTaskTopicSubmissionInput = {
    topicId: string;
    submittedBy: string;
    now: Date;
};

export class TaskTopicSubmission {

    private constructor(private props: TaskTopicSubmissionProps) {}

    private validate(): Result<void> {
        if (this.props.topicId.length === 0) return err(new Error("Tópico do envio é obrigatório."));
        if (this.props.submittedBy.length === 0) return err(new Error("Autor do envio é obrigatório."));

        return ok();
    }

    static create(input: CreateTaskTopicSubmissionInput): Result<TaskTopicSubmission> {
        const submission = new TaskTopicSubmission({
            id: crypto.randomUUID(),
            topicId: input.topicId,
            submittedBy: input.submittedBy,
            submittedAt: input.now,
            status: SubmissionStatus.PENDING,
            reviewedBy: null,
            reviewedAt: null,
            reviewNote: null,
        });

        const validation = submission.validate();
        if (!validation.success) return err(validation.error);

        return ok(submission);
    }

    static restore(props: TaskTopicSubmissionProps): TaskTopicSubmission {
        return new TaskTopicSubmission(props);
    }

    get id() { return this.props.id; }
    get topicId() { return this.props.topicId; }
    get submittedBy() { return this.props.submittedBy; }
    get submittedAt() { return this.props.submittedAt; }
    get status() { return this.props.status; }
    get reviewedBy() { return this.props.reviewedBy; }
    get reviewedAt() { return this.props.reviewedAt; }
    get reviewNote() { return this.props.reviewNote; }

    private canBeReviewedBy(reviewerId: string): Result<void> {
        if (this.props.status !== SubmissionStatus.PENDING) return err(new Error("Envio não está aguardando revisão."));
        if (reviewerId === this.props.submittedBy) return err(new Error("Ninguém pode revisar o próprio envio."));

        return ok();
    }

    confirm(reviewerId: string, now: Date): Result<void> {
        const check = this.canBeReviewedBy(reviewerId);
        if (!check.success) return check;

        this.props.status = SubmissionStatus.CONFIRMED;
        this.props.reviewedBy = reviewerId;
        this.props.reviewedAt = now;
        return ok();
    }

    reject(reviewerId: string, now: Date, note?: string | null): Result<void> {
        const check = this.canBeReviewedBy(reviewerId);
        if (!check.success) return check;

        this.props.status = SubmissionStatus.REJECTED;
        this.props.reviewedBy = reviewerId;
        this.props.reviewedAt = now;
        this.props.reviewNote = note?.trim() || null;
        return ok();
    }

    cancel(userId: string, now: Date): Result<void> {
        if (this.props.status !== SubmissionStatus.PENDING) return err(new Error("Envio não está aguardando revisão."));
        if (userId !== this.props.submittedBy) return err(new Error("Somente quem marcou pode desmarcar."));

        this.props.status = SubmissionStatus.CANCELED;
        this.props.reviewedAt = now;
        return ok();
    }

    toPersistence(): TaskTopicSubmissionProps {
        return { ...this.props };
    }
}
