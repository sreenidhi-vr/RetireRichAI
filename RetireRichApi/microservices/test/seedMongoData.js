// seedMongoData.js - Script to seed MongoDB with test data for integration tests

const { MongoClient } = require('mongodb');

// MongoDB connection details
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/Retirerich';
const dbName = 'Retirerich';

/**
 * Seed assumptions collection with default test data
 */
async function seedAssumptions(db) {
  const assumptionsCollection = db.collection('assumptions');
  
  // Check if assumptions already exist
  const existingAssumptions = await assumptionsCollection.findOne({ userId: 'default' });
  
  if (!existingAssumptions) {
    const defaultAssumptions = {
      userId: 'default',
      inflationRate: 6, // 6% inflation rate
      lifeExpectancy: 85, // Life expectancy of 85 years
      safeWithdrawalRate: 4, // 4% safe withdrawal rate
      equityReturns: 12, // 12% equity returns
      debtReturns: 7, // 7% debt returns
      goldReturns: 8, // 8% gold returns
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await assumptionsCollection.insertOne(defaultAssumptions);
    console.log('✓ Inserted default assumptions');
  } else {
    console.log('✓ Default assumptions already exist');
  }
}

/**
 * Seed test user data
 */
async function seedTestUsers(db) {
  const usersCollection = db.collection('User');
  
  // Check if test user exists
  const existingUser = await usersCollection.findOne({ email: 'test@retirerich.com' });
  
  if (!existingUser) {
    const testUser = {
      email: 'test@retirerich.com',
      name: 'Test User',
      password: 'hashed_password_here', // In real scenario, this should be properly hashed
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await usersCollection.insertOne(testUser);
    console.log('✓ Inserted test user');
  } else {
    console.log('✓ Test user already exists');
  }
}

/**
 * Main seed function
 */
async function seedDatabase() {
  let client;
  
  try {
    console.log('Connecting to MongoDB...');
    console.log(`Connection URI: ${mongoURI}`);
    
    client = new MongoClient(mongoURI, {
      maxPoolSize: 10,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    
    await client.connect();
    console.log('✓ Connected to MongoDB');
    
    const db = client.db(dbName);
    
    // Seed collections
    console.log('\nSeeding collections...');
    await seedAssumptions(db);
    await seedTestUsers(db);
    
    console.log('\n✅ Database seeding completed successfully!');
    
  } catch (error) {
    console.error('✗ Error seeding database:', error.message);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('✓ MongoDB connection closed');
    }
  }
}

// Run the seed function if executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, seedAssumptions, seedTestUsers };
