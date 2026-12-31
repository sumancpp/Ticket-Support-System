const bcrypt = require('bcryptjs');
const { connectDB, disconnectDB } = require('../src/config/db');
const User = require('../src/models/User');

const BCRYPT_COST = 10;

const SEED_USERS = [
  {
    name: 'Admin User',
    email: 'admin@helpdesk.local',
    password: 'Password123!',
    role: 'admin',
  },
  {
    name: 'Support Agent',
    email: 'agent@helpdesk.local',
    password: 'Password123!',
    role: 'agent',
  },
  {
    name: 'Alice Customer',
    email: 'alice@helpdesk.local',
    password: 'Password123!',
    role: 'customer',
  },
  {
    name: 'Bob Customer',
    email: 'bob@helpdesk.local',
    password: 'Password123!',
    role: 'customer',
  },
];

async function seed() {
  await connectDB();

  try {
    for (const userData of SEED_USERS) {
      const existing = await User.findOne({ email: userData.email });

      if (existing) {
        console.log(`Skipped existing ${existing.role}: ${existing.email}`);
        continue;
      }

      const passwordHash = await bcrypt.hash(userData.password, BCRYPT_COST);
      const created = await User.create({
        name: userData.name,
        email: userData.email,
        passwordHash,
        role: userData.role,
      });

      console.log(`Created ${created.role}: ${created.email}`);
    }

    console.log('Seed completed.');
  } finally {
    await disconnectDB();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exit(1);
});
