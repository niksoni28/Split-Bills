require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Group = require('./models/Group');
const Expense = require('./models/Expense');

const demoUsers = [
  { name: 'Nikhil', email: 'nikhil@gmail.com' },
  { name: 'Pragati', email: 'pragati@gmail.com' },
  { name: 'Harshita', email: 'harshita@gmail.com' },
];

const DEMO_PASSWORD = 'password123';

async function seed() {
  await connectDB();

  await Expense.deleteMany({});
  await Group.deleteMany({});
  await User.deleteMany({});

  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);
  const users = demoUsers.map((user) => ({ ...user, password: hashedPassword }));
  await User.insertMany(users);

  console.log('Seeded users:');
  demoUsers.forEach((user) => console.log(`${user.name} - ${user.email}`));
  console.log(`Password for all users: ${DEMO_PASSWORD}`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});