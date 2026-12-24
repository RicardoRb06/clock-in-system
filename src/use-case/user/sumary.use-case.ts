import type { UserRepository } from "../../repository/user.repository.js";
import { type Result, err, ok } from "../../utils/result.js";
import { BaseUseCase } from "../base.use-case.js";
import { taskRepository } from '../../repository/task.repository.js';
import type { TaskRepository } from "../../repository/task.repository.js";
import type { Task } from "../../model/Task.js";
import { TaskTopic } from '../../model/TaskTopic.js';
import type { SummaryResponse } from "../../dto/user/summary.dto.js";
import { TaskTopicRepository } from '../../repository/task-topic.repository.js';

export type SummaryUseCaseInput = { userId: string };
export type SummaryUseCaseOutput = SummaryResponse;

export class LoginUseCase extends BaseUseCase<SummaryUseCaseInput, SummaryUseCaseOutput> {

    private userRepository: UserRepository;
    private taskRepository: TaskRepository;
    private taskTopicRepository: TaskTopicRepository;

    constructor(userRepository: UserRepository, taskRepository: TaskRepository, taskTopicRepository: TaskTopicRepository) {
        super();
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
        this.taskTopicRepository = taskTopicRepository;
    }

    async execute(input: SummaryUseCaseInput): Promise<Result<SummaryUseCaseOutput, Error>> {
        const userResult = await this.userRepository.findById(input.userId);

        if(!userResult.success) return err(userResult.error);
        if(userResult.data === null) return err(new Error("Usuário não encontrado"));

        const taskResult = await this.taskRepository.findByAssignee(input.userId);
        
        if(!taskResult.success) return err(taskResult.error);

        const user = userResult.data;
        const tasks = taskResult.data;

        
    }
}