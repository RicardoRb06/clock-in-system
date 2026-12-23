import type { PrismaClient } from "@prisma/client";
import type { DbClient } from "../database/db-client.js";
import { AuditLogRepository } from "./audit-log.repository.js";
import { PasswordResetCodeRepository } from "./password-reset-code.repository.js";
import { TaskAssigneeRepository } from "./task-assignee.repository.js";
import { TaskTopicSubmissionRepository } from "./task-topic-submission.repository.js";
import { TaskTopicRepository } from "./task-topic.repository.js";
import { TaskRepository } from "./task.repository.js";
import { TeamRepository } from "./team.repository.js";
import { TimeClockTerminalRepository } from "./time-clock-terminal.repository.js";
import { TimeEntryRepository } from "./time-entry.repository.js";
import { UserRepository } from "./user.repository.js";
import { type Result, ok, err } from '../utils/result.js';
import { mapError } from "../utils/prisma.errors.js";
import { prisma } from "../database/prisma.js";

export type Repositories = {
    user: UserRepository;
    team: TeamRepository;
    timeClockTerminal: TimeClockTerminalRepository;
    timeEntry: TimeEntryRepository;
    auditLog: AuditLogRepository;
    passwordResetCode: PasswordResetCodeRepository;
    task: TaskRepository;
    taskAssignee: TaskAssigneeRepository;
    taskTopic: TaskTopicRepository;
    taskTopicSubmission: TaskTopicSubmissionRepository;
};

function createRepositories(db: DbClient): Repositories {
    return {
        user: new UserRepository(db),
        team: new TeamRepository(db),
        timeClockTerminal: new TimeClockTerminalRepository(db),
        timeEntry: new TimeEntryRepository(db),
        auditLog: new AuditLogRepository(db),
        passwordResetCode: new PasswordResetCodeRepository(db),
        task: new TaskRepository(db),
        taskAssignee: new TaskAssigneeRepository(db),
        taskTopic: new TaskTopicRepository(db),
        taskTopicSubmission: new TaskTopicSubmissionRepository(db),
    };
}

class TransactionAborted extends Error {
    constructor(public readonly reason: Error) {
        super(reason.message);
    }
}

export class TransactionManager {

    private readonly prisma: PrismaClient;

    constructor(prisma: PrismaClient) {
        this.prisma = prisma;
    }

    public async run<T>(work: (repos: Repositories) => Promise<Result<T, Error>>): Promise<Result<T, Error>> {
        try {
            const data = await this.prisma.$transaction(async (tx) => {
                const result = await work(createRepositories(tx));

                if (!result.success) {
                    throw new TransactionAborted(result.error);
                }

                return result.data;
            });

            return ok(data);
        } catch (e) {
            if (e instanceof TransactionAborted) {
                return err(e.reason);
            }

            return err(mapError(e));
        }
    }
}

export const transactionManager = new TransactionManager(prisma);
