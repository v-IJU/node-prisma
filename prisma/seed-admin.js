import prisma from "../src/prismaClient.js";
import bcrypt from "bcryptjs";

async function main() {
  console.log("Seeding admin user...");

  // 1. Fetch the Admin role
  const adminRole = await prisma.role.findUnique({
    where: { name: "Admin" },
  });

  if (!adminRole) {
    throw new Error("Admin role not found. Run the role seed first!");
  }

  const adminEmail = "admin@example.com";

  // 2. Check if admin user exists
  let adminUser = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  // 3. Create user if not exists
  if (!adminUser) {
    adminUser = await prisma.user.create({
      data: {
        name: "Super Admin",
        email: adminEmail,
        password: await bcrypt.hash("Admin@123", 10),
        phone: "9999999999",
        isActive: true,

        // Assign Admin role using the pivot table
        roles: {
          create: [
            {
              roleId: adminRole.id,
            },
          ],
        },
      },
      include: { roles: true },
    });

    console.log("Admin user created.");
  } else {
    console.log("Admin user already exists.");
  }

  // 4. Ensure role is attached even if user existed
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: adminRole.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: adminRole.id,
    },
  });

  console.log("Admin role attached to user successfully.");
}

main()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
