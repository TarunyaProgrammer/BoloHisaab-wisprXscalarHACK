import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding BoloHisaab database...');

  // ── Customers ──────────────────────────────────────────────────────────────
  const customers = [
    { name: 'Gupta Enterprises', phone: '+91-9876543210' },
    { name: 'Sharma Hardware', phone: '+91-9876543211' },
    { name: 'Mehta Brothers', phone: '+91-9876543212' },
    { name: 'Patel Traders', phone: '+91-9876543213' },
    { name: 'Singh & Sons', phone: '+91-9876543214' },
  ];

  for (const c of customers) {
    await prisma.customer.upsert({
      where: { name: c.name } as never,
      update: { phone: c.phone },
      create: c,
    });
    console.log(`  ✅ Customer: ${c.name}`);
  }

  // ── Products ───────────────────────────────────────────────────────────────
  const products = [
    { name: '1200mm Ceiling Fan', description: 'High-speed 1200mm ceiling fan, 3-blade', unit_price: 2000, unit: 'piece' },
    { name: '900mm Ceiling Fan', description: 'Standard 900mm ceiling fan, 3-blade', unit_price: 1500, unit: 'piece' },
    { name: 'LED Tube Light 20W', description: 'Energy-efficient 20W LED tube light, 4ft', unit_price: 350, unit: 'piece' },
    { name: 'Switch Board 6-outlet', description: '6-outlet modular switch board with ISI mark', unit_price: 850, unit: 'piece' },
    { name: 'Extension Cord 5m', description: '5-metre heavy-duty extension cord, 3-pin', unit_price: 450, unit: 'piece' },
    { name: 'LED Bulb 9W', description: '9W LED bulb, E27 base, cool white', unit_price: 120, unit: 'piece' },
    { name: 'Exhaust Fan 150mm', description: '150mm exhaust fan for kitchens & bathrooms', unit_price: 900, unit: 'piece' },
    { name: 'Voltage Stabilizer 5kVA', description: '5kVA automatic voltage stabilizer for AC units', unit_price: 4500, unit: 'piece' },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { name: p.name } as never,
      update: { unit_price: p.unit_price, description: p.description, unit: p.unit },
      create: { ...p, unit_price: p.unit_price },
    });
    console.log(`  ✅ Product: ${p.name} @ ₹${p.unit_price}`);
  }

  console.log('✅ Seed complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
