const { insertOne } = require('../mongodb_microservice/controller/mongo');
const { mongoURI, dbName, userCollection } = require('../mongodb_microservice/config');
const { MongoClient } = require('mongodb');

const client = new MongoClient(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true });

beforeAll(async () => {
  await client.connect();
});

afterAll(async () => {
  await client.close();
});

test('Should insert a document successfully with valid data', async () => {
  const data = { name: 'Test User', email: 'testuser@example.com' };
  const result = await insertOne(data, userCollection);
  expect(result.insertedCount).toBe(1);
  const insertedUser = await client.db(dbName).collection(userCollection).findOne({ email: 'testuser@example.com' });
  expect(insertedUser).toMatchObject(data);
});

describe('insertOne function', () => {
  it('should handle concurrent insertions by ensuring data integrity', async () => {
    const data1 = { name: 'Test User 1' };
    const data2 = { name: 'Test User 2' };

    const insertPromise1 = insertOne(data1, userCollection);
    const insertPromise2 = insertOne(data2, userCollection);

    const result1 = await insertPromise1;
    const result2 = await insertPromise2;

    expect(result1.insertedCount).toBe(1);
    expect(result2.insertedCount).toBe(1);

    const collection = client.db(dbName).collection(userCollection);
    const count = await collection.countDocuments({ $or: [data1, data2] });

    expect(count).toBe(2);
  });
});

test('Should return an error when trying to insert a document with duplicate key', async () => {
  const duplicateData = { _id: 'duplicate_id', name: 'John Doe' };
  const duplicateCollection = client.db(dbName).collection(userCollection);

  await duplicateCollection.insertOne(duplicateData);

  await expect(insertOne(duplicateData, userCollection)).rejects.toThrow('E11000 duplicate key error collection');
});