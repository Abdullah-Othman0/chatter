import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();
  console.log('USERS:', JSON.stringify(users, null, 2));
  const conversations = await prisma.conversation.findMany();
  console.log('CONVERSATIONS:', JSON.stringify(conversations, null, 2));
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
