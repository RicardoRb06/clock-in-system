import { UserRole } from "../../model/role.js";
import type { RegisterRequest } from "../../dto/auth/register.dto.js";
import { User, type CreateUserInput } from "../../model/User.js";
import type { UserRepository } from "../../repository/user.repository.js";
import type { PasswordService } from "../../service/password.service.js";
import type { TokenService } from '../../service/token.service.js';
import { type Result, err, ok } from "../../utils/result.js";
import { BaseUseCase } from "../base.use-case.js";

export type RegisterUseCaseInput = RegisterRequest;

export class RegisterUseCase extends BaseUseCase<RegisterUseCaseInput> {

    private userRepository: UserRepository;
    private passwordService: PasswordService;

    constructor(userRepository: UserRepository, passwordService: PasswordService) {
        super();
        this.userRepository = userRepository;
        this.passwordService = passwordService;
    }

    async execute(input: RegisterUseCaseInput): Promise<Result<void, Error>> {
        const password = this.passwordService.generateDefaultPassword(input.registration);
        const hash = await this.passwordService.hash(password);

        const userProps: CreateUserInput = { 
            name: input.name, 
            email: input.email, 
            registration: input.registration, 
            passwordHash: hash, 
            role: input.role ?? UserRole.MEMBER,
            teamId: input.teamId,
            now: new Date()
        }

        const userCreateResponse = User.create(userProps);

        if(!userCreateResponse.success) { 
            return err(userCreateResponse.error);
        }

        const user = userCreateResponse.data;

        const result = await this.userRepository.save(user);

        if(!result.success) { 
            return err(result.error);
        }

        return ok();
    }
}