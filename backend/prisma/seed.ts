import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  await prisma.dailySnapshot.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: hashedPassword,
    },
  });
  console.log(`✅ Usuario creado: ${user.email}`);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const salesData: { amount: number; date: Date; description: string }[] = [];
  const snapshotsData: { date: Date; totalSales: number; transactionCount: number; averageAmount: number }[] = [];

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    const transactionCount = Math.floor(Math.random() * 11) + 5;
    let dailyTotal = 0;

    for (let j = 0; j < transactionCount; j++) {
      const amount = Math.round((Math.random() * 450 + 50) * 100) / 100;
      dailyTotal += amount;

      const saleDate = new Date(date);
      saleDate.setHours(Math.floor(Math.random() * 12) + 8); // Entre 8am y 8pm
      saleDate.setMinutes(Math.floor(Math.random() * 60));

      salesData.push({
        amount,
        date: saleDate,
        description: getRandomDescription(),
      });
    }

    snapshotsData.push({
      date,
      totalSales: Math.round(dailyTotal * 100) / 100,
      transactionCount,
      averageAmount: Math.round((dailyTotal / transactionCount) * 100) / 100,
    });
  }

  await prisma.sale.createMany({
    data: salesData,
  });
  console.log(`✅ ${salesData.length} ventas creadas`);

  await prisma.dailySnapshot.createMany({
    data: snapshotsData,
  });
  console.log(`✅ ${snapshotsData.length} snapshots diarios creados`);

  console.log('🎉 Seed completado exitosamente!');
}

function getRandomDescription(): string {
  const descriptions = [
    'Venta de producto A',
    'Servicio de consultoría',
    'Venta de producto B',
    'Suscripción mensual',
    'Venta de producto C',
    'Servicio técnico',
    'Venta de accesorios',
    'Licencia de software',
    'Mantenimiento anual',
    'Venta de producto D',
  ];
  return descriptions[Math.floor(Math.random() * descriptions.length)];
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
