const bcrypt = require('bcrypt');
const prisma = require('../src/config/prisma');

async function main() {
  const senha = await bcrypt.hash('123456', 10);

  await prisma.membros.upsert({
    where: { apelido: 'admin' },
    update: {},
    create: {
      apelido: 'admin',
      nome_completo: 'Administrador',
      hierarquia: 'Decano',
      status: 'Ativo',
      data_entrada: new Date(),
      senha,
    },
  });

  console.log('✅ Admin criado (apelido: admin / senha: 123456)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());