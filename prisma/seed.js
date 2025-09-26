const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();



async function main() {
    console.log("🌱 Seeding database...");
    await Promise.all(
        Array.from({ length: 10 }).map(async (_, i) => {
            const passwordHash = await bcrypt.hash("test", 10);
            return prisma.user.create({
                data: {
                    email: `user${i}@example.com`,
                    password: passwordHash,
                    firstName: `User${i}`,
                    lastName: "Test",
                },
            });
        })
    );

    console.log("✅ Users seeded!");

}

main()
    .catch((e) => {
        console.error("❌ Seeding error:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
