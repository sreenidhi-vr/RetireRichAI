const { MongoClient } = require('mongodb');
const {mongoURI,dbName, userCollection, userQuery, userQueryResult, userReferralCode} = require('../config.js');

const client = new MongoClient(mongoURI);

async function connectToDb(collectionName) {
  try {
    await client.connect();
    return client.db(dbName).collection(collectionName);
  } catch (err) {
    if (err.code === 'ENOTFOUND' && err.syscall === 'querySrv') {
      console.error('Error: Unable to resolve DNS SRV record for MongoDB. Make sure you are using the correct connection string and your DNS is configured properly.');
    } else {
      console.error('Error connecting to MongoDB:', err);
    }
    throw err;
  }
}

async function insertOne(data,collectionName ) {
  const collection = await connectToDb(collectionName);
  const result = await collection.insertOne(data);
  return result;
}

//This query will return the last saved result for the user
async function findUserResults(query) {
  console.log('findUserResults', query);
  const collection = await connectToDb(userQueryResult);
  const result = await collection.findOne(query, {sort: {$natural: -1} , limit: 1});
  console.log('result', result);
  return result;
}


/**
 * Retrieves a user's referral code from the database based on the provided query.
 *
 * @param {object} query - The query object used to find the user's referral code.
 * @return {object} The user's referral code document.
 */
async function getReferralCodeByUserId(query) {
  const collection = await connectToDb(userReferralCode);
  const result = await collection.findOne(query);
  return result;
}


async function findOne(query) {
  const collection = await connectToDb();
  const result = await collection.findOne(query);
  return result;
}

async function updateOne(filter, update) {
  const collection = await connectToDb();
  const result = await collection.updateOne(filter, update);
  return result;
}

async function deleteOne(filter) {
  const collection = await connectToDb();
  const result = await collection.deleteOne(filter);
  return result;
}

module.exports = {
  insertOne,
  deleteOne,
  findOne,
  updateOne,
  findUserResults,
  getReferralCodeByUserId,
};

module.exports.default = module.exports; 