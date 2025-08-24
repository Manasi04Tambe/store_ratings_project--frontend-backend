// seed.js - Create initial users for testing
const bcrypt = require('bcryptjs');
const sequelize = require('./db');
const User = require('./models/user');
const Store = require('./models/store');
const Rating = require('./models/rating');

// Import models to ensure associations are loaded
require('./models/index');

const seedData = async () => {
  try {
    // Sync database (create tables)
    await sequelize.sync({ force: true }); // force: true will drop and recreate tables
    console.log('Database synced successfully');

    // Create admin user
    const adminPassword = await bcrypt.hash('AdminPass123!', 10);
    const admin = await User.create({
      name: 'System Administrator User',
      email: 'admin@example.com',
      password: adminPassword,
      address: '123 Admin Street, Admin City, Admin State 12345',
      role: 'admin'
    });
    console.log('Admin user created');

    // Create normal user
    const userPassword = await bcrypt.hash('UserPass123!', 10);
    const normalUser = await User.create({
      name: 'Normal User For Testing',
      email: 'user@example.com',
      password: userPassword,
      address: '456 User Avenue, User City, User State 67890',
      role: 'user'
    });
    console.log('Normal user created');

    // Create store owner
    const ownerPassword = await bcrypt.hash('OwnerPass123!', 10);
    const storeOwner = await User.create({
      name: 'Store Owner For Testing',
      email: 'owner@example.com',
      password: ownerPassword,
      address: '789 Owner Boulevard, Owner City, Owner State 54321',
      role: 'owner'
    });
    console.log('Store owner created');

    // Create another store owner
    const owner2Password = await bcrypt.hash('Owner2Pass123!', 10);
    const storeOwner2 = await User.create({
      name: 'Second Store Owner For Testing',
      email: 'owner2@example.com',
      password: owner2Password,
      address: '321 Second Owner Street, Owner City, Owner State 98765',
      role: 'owner'
    });
    console.log('Second store owner created');

    // Create stores
    const store1 = await Store.create({
      name: 'Tech Electronics Store For Testing',
      email: 'tech@store.com',
      address: '789 Owner Boulevard, Owner City, Owner State 54321',
      ownerId: storeOwner.id
    });
    console.log('Tech store created');

    const store2 = await Store.create({
      name: 'Fashion Hub Store For Testing',
      email: 'fashion@store.com',
      address: '321 Second Owner Street, Owner City, Owner State 98765',
      ownerId: storeOwner2.id
    });
    console.log('Fashion store created');

    // Create some ratings
    await Rating.create({
      rating: 5,
      userId: normalUser.id,
      storeId: store1.id
    });

    await Rating.create({
      rating: 4,
      userId: normalUser.id,
      storeId: store2.id
    });

    console.log('Sample ratings created');
    console.log('\n=== SEED DATA CREATED SUCCESSFULLY ===');
    console.log('Login credentials:');
    console.log('Admin: admin@example.com / AdminPass123!');
    console.log('User: user@example.com / UserPass123!');
    console.log('Owner: owner@example.com / OwnerPass123!');
    console.log('Owner2: owner2@example.com / Owner2Pass123!');
    console.log('=====================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
