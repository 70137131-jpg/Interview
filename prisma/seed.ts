import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Role } from "../src/generated/prisma/client";
import { hash } from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL must be set.");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function seedUser(email: string, name: string, role: Role, password: string) {
  const passwordHash = await hash(password, 10);
  await prisma.user.upsert({
    where: { email },
    update: { name, role, passwordHash },
    create: { email, name, role, passwordHash },
  });
}

async function main() {
  await seedUser("admin@warmbox.test", "Warmbox Admin", "ADMIN", "Admin123!");
  await seedUser("customer@warmbox.test", "Demo Customer", "CUSTOMER", "Customer123!");
  console.log("Seeded admin@warmbox.test and customer@warmbox.test");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
