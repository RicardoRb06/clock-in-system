import type { LoginRequest, LoginResponse } from "../../dto/auth/login.dto.js";
import type { UserRepository } from "../../repository/user.repository.js";
import type { PasswordService } from "../../service/password.service.js";
import type { TokenService } from '../../service/token.service.js';
import { type Result, err, ok } from "../../utils/result.js";
import { BaseUseCase } from "../base.use-case.js";

export type LoginUseCaseInput = LoginRequest;
export type LoginUseCaseOutput = LoginResponse;

export class LoginUseCase extends BaseUseCase<LoginUseCaseInput, LoginUseCaseOutput> {

    private userRepository: UserRepository;
    private passwordService: PasswordService;
    private tokenService: TokenService;

    constructor(userRepository: UserRepository, passwordService: PasswordService, tokenService: TokenService) {
        super();
        this.userRepository = userRepository;
        this.passwordService = passwordService;
        this.tokenService = tokenService;
    }

    async execute(input: LoginUseCaseInput): Promise<Result<LoginUseCaseOutput, Error>> {
        const result = await this.userRepository.findByEmail(input.email);

        if(!result.success) {
            return err(result.error);
        }

        const user = result.data;

        if(!user) {
            return err(new Error("E-mail ou senha incorretos"));
        }

        const isPasswordValid = await this.passwordService.compare(input.password, user.passwordHash);
        
        if(!isPasswordValid) {
            return err(new Error("E-mail ou senha incorretos"))
        }

        const token = this.tokenService.signUser(user.id, user.name, user.role);

        return ok({ token });
    }
}