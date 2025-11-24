import prisma from "../src/prismaClient.js";

async function main() {
  const defaultRoles = [
    { name: "Admin" },
    { name: "WebsiteUser" },
    { name: "Manager" },
    { name: "Vendor" },
    { name: "Staff" },
  ];

  for (const role of defaultRoles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role,
    });
  }

  console.log("Default roles added successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
