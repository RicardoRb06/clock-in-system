import type { MeResponse } from "../../dto/auth/me.dto.js";
import type { UserRepository } from "../../repository/user.repository.js";
import type { PasswordService } from "../../service/password.service.js";
import type { TokenService } from '../../service/token.service.js';
import { type Result, err, ok } from "../../utils/result.js";
import { BaseUseCase } from "../base.use-case.js";

export type MeUseCaseInput = { userId: string };
export type MeUseCaseOutput = MeResponse;

export class MeUseCase extends BaseUseCase<MeUseCaseInput, MeUseCaseOutput> {

    private userRepository: UserRepository;

    constructor(userRepository: UserRepository) {
        super();
        this.userRepository = userRepository;
    }

    async execute(input: MeUseCaseInput): Promise<Result<MeUseCaseOutput, Error>> {
        const result = await this.userRepository.findById(input.userId);

        if(!result.success || result.data == null) {
            return err(new Error("Não foi possível encontrar o usuário"));
        }

        const user = result.data;

        return ok({ name: user.name, role: user.role, teamId: user.teamId })
    }
}