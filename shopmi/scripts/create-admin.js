// Cria o usuário administrador, ou redefine a senha se ele já existir.
// Uso: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run db:seed
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    console.error('Defina ADMIN_EMAIL e ADMIN_PASSWORD (mínimo 12 caracteres).');
    process.exitCode = 1;
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: 'ADMIN' },
    create: { email, name: 'Administrador', passwordHash, role: 'ADMIN', emailVerified: new Date() },
  });
  console.log('Admin pronto:', admin.email, '→ /admin/signin');
}

main()
  .catch((e) => {
    console.error('Erro ao criar administrador:', e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
