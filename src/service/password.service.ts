import bcrypt from "bcryptjs";

const saltRounds = 10;

export class PasswordService {

    async hash(password: string): Promise<string> {
        return await bcrypt.hash(password, saltRounds);
    }

    async compare(password: string, hash: string): Promise<boolean> {
        return await bcrypt.compare(password, hash);
    }

    async generateDefaultPassword(registration: string): Promise<string>  {
        return registration;
    }

}