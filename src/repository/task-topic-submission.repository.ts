import type { DbClient } from "../database/db-client.js";
import { TaskTopicSubmission } from "../model/TaskTopicSubmission.js";
import { SubmissionStatus } from "../model/submission-status.js";
import { type Result, ok, err } from '../utils/result.js';
import { mapError } from "../utils/prisma.errors.js";
import { prisma } from "../database/prisma.js";

export class TaskTopicSubmissionRepository {

    private readonly prisma: DbClient;

    constructor(prisma: DbClient) {
        this.prisma = prisma;
    }

    public async save(submission: TaskTopicSubmission): Promise<Result<TaskTopicSubmission, Error>> {
        try {
            const submissionResponse = await this.prisma.taskTopicSubmission.create({ data: submission.toPersistence() });

            return ok(TaskTopicSubmission.restore(submissionResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async update(submission: TaskTopicSubmission): Promise<Result<TaskTopicSubmission, Error>> {
        try {
            const { id, ...data } = submission.toPersistence();
            const submissionResponse = await this.prisma.taskTopicSubmission.update({ where: { id }, data });

            return ok(TaskTopicSubmission.restore(submissionResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findPendingByTopicId(topicId: string): Promise<Result<TaskTopicSubmission | null, Error>> {
        try {
            const submissionResponse = await this.prisma.taskTopicSubmission.findFirst({
                where: { topicId, status: SubmissionStatus.PENDING },
                orderBy: { submittedAt: 'desc' },
            });

            return ok(submissionResponse ? TaskTopicSubmission.restore(submissionResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByTopicId(topicId: string): Promise<Result<TaskTopicSubmission[], Error>> {
        try {
            const submissionResponse = await this.prisma.taskTopicSubmission.findMany({
                where: { topicId },
                orderBy: { submittedAt: 'desc' },
            });

            return ok(submissionResponse.map((submission) => TaskTopicSubmission.restore(submission)));
        } catch (e) {
            return err(mapError(e));
        }
    }
}

export const taskTopicSubmissionRepository = new TaskTopicSubmissionRepository(prisma);
