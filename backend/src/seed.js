import bcrypt from 'bcryptjs';
import { connectDB, pool } from './config/db.js';
import { computeDebtStatus, generateLinkCode } from './utils/format.js';

function daysFromNow(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date;
}

async function seed() {
  await connectDB();

  await pool.query(
    'TRUNCATE TABLE email_verifications, debts, customers, users RESTART IDENTITY CASCADE'
  );

  const [adminPasswordHash, userPasswordHash] = await Promise.all([
    bcrypt.hash('admin123', 10),
    bcrypt.hash('dokon123', 10),
  ]);

  const usersToCreate = [
    ['Platforma Admini', 'admin@nasiya.uz', '+998901000000', 'Nasiya Daftar HQ', adminPasswordHash, 'admin', generateLinkCode('u')],
    ['Sardor Karimov', 'baraka@nasiya.uz', '+998901000001', 'Baraka Market', userPasswordHash, 'user', generateLinkCode('u')],
    ['Dilshod Rahimov', 'oqtepa@nasiya.uz', '+998901000002', 'Oqtepa Savdo', userPasswordHash, 'user', generateLinkCode('u')],
  ];

  const createdUsers = [];
  for (const [name, email, phone, shopName, passwordHash, role, linkCode] of usersToCreate) {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, phone, shop_name, password_hash, role, email_verified, telegram_link_code)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE, $7)
       RETURNING id, email, phone`,
      [name, email, phone, shopName, passwordHash, role, linkCode]
    );
    createdUsers.push(rows[0]);
  }

  const [, shopOwner, secondOwner] = createdUsers;

  const customersData = [
    ['Azizbek Tursunov', '+998931112201', '12-uy, doimiy xaridor'],
    ['Madina Alimova', '+998931112202', 'Qo‘shni ko‘cha'],
    ['Jasur Nematov', '+998931112203', 'Oylikda to‘laydi'],
    ['Gulnora Saidova', '+998931112204', ''],
    ['Otabek Qodirov', '+998931112205', 'Usta'],
    ['Feruza Xolmatova', '+998931112206', ''],
    ['Bobur Toshmatov', '+998931112207', '24-xonadon'],
    ['Kamola Ergasheva', '+998931112208', ''],
    ['Rustam Vohidov', '+998931112209', 'Haydovchi'],
    ['Nilufar Ismoilova', '+998931112210', ''],
  ];

  const createdCustomers = [];
  for (const [fullName, phone, note] of customersData) {
    const { rows } = await pool.query(
      `INSERT INTO customers (owner_id, full_name, phone, note, telegram_link_code)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [shopOwner.id, fullName, phone, note, generateLinkCode('c')]
    );
    createdCustomers.push(rows[0]);
  }

  const secondShopCustomerRes = await pool.query(
    `INSERT INTO customers (owner_id, full_name, phone, note, telegram_link_code)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [secondOwner.id, 'Shuhrat Mamatov', '+998944445566', 'Qurilish mollari', generateLinkCode('c')]
  );
  const secondShopCustomer = secondShopCustomerRes.rows[0];

  const debtSamples = [
    [shopOwner.id, createdCustomers[0].id, 'Un 10kg, yog‘ 2L', 185000, 50000, daysFromNow(-3)],
    [shopOwner.id, createdCustomers[0].id, 'Choy, shakar, non', 64000, 0, daysFromNow(4)],
    [shopOwner.id, createdCustomers[1].id, 'Sut mahsulotlari', 92000, 92000, daysFromNow(-1)],
    [shopOwner.id, createdCustomers[2].id, 'Oziq-ovqat to‘plami', 340000, 100000, daysFromNow(-5)],
    [shopOwner.id, createdCustomers[3].id, 'Kir yuvish kukuni', 120000, 0, daysFromNow(6)],
    [shopOwner.id, createdCustomers[4].id, 'Ichimliklar va non', 75000, 0, daysFromNow(2)],
    [shopOwner.id, createdCustomers[5].id, 'Guruch 5kg, sabzavot', 150000, 150000, daysFromNow(-2)],
    [shopOwner.id, createdCustomers[6].id, 'Tovuq go‘shti va yog‘', 210000, 0, daysFromNow(-1)],
    [shopOwner.id, createdCustomers[7].id, 'Shirinliklar', 58000, 20000, daysFromNow(7)],
    [shopOwner.id, createdCustomers[8].id, 'Kolbasa, pishloq', 135000, 0, daysFromNow(10)],
    [secondOwner.id, secondShopCustomer.id, 'Sement 2 qop', 160000, 0, daysFromNow(5)],
  ];

  for (const [ownerId, customerId, title, amount, paidAmount, dueDate] of debtSamples) {
    await pool.query(
      `INSERT INTO debts (owner_id, customer_id, title, amount, paid_amount, due_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [ownerId, customerId, title, amount, paidAmount, dueDate, computeDebtStatus(amount, paidAmount)]
    );
  }

  console.log('Seed muvaffaqiyatli yakunlandi:');
  console.log('Admin:', createdUsers[0].email, '/', createdUsers[0].phone, '/ admin123');
  console.log('Do‘konchi:', createdUsers[1].email, '/', createdUsers[1].phone, '/ dokon123');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed xatosi:', err);
  process.exit(1);
});
