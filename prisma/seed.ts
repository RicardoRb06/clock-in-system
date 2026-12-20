import { prisma } from "../src/database/prisma.js";
import { env } from "../src/config/env.js";
import { User } from "../src/model/User.js";
import { UserRole } from "../src/model/role.js";
import { PasswordService } from "../src/service/password.service.js";

async function main() {
    const passwordService = new PasswordService();
    const passwordHash = await passwordService.hash(env.COORDINATOR_PASSWORD);

    const result = User.create({
        name: env.COORDINATOR_NAME,
        email: env.COORDINATOR_EMAIL,
        registration: env.COORDINATOR_REGISTRATION,
        passwordHash,
        role: UserRole.COORDINATOR,
        now: new Date(),
    });

    if (!result.success) throw result.error;
    if (!result.data) throw new Error("Falha ao criar o coordenador.");

    const coordinator = result.data.toPersistence();

    await prisma.user.upsert({
        where: { email: coordinator.email },
        update: {},
        create: coordinator,
    });

    console.log(`Coordenador "${coordinator.name}" garantido no banco.`);
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
