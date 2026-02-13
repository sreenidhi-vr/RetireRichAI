 
const  mongoURI  = process.env.DATABASE_URL || "mongodb://rrDbAdmin:A%7D6J%21%25%3A%7Bz-%26kn%3FXtE5f%23BK@127.0.0.1:38836/Retirerich";
const dbName = 'Retirerich';
const userCollection = 'User';
const userQuery = 'UserQuery';
const userQueryResult = 'QueryResult';
const userSession = 'UserSession';  // Collection to store user sessions in MongoDB.
const userReferralCode = 'UserReferralCode'; // Collection to store UserReferralCode
const rrEntitlements = 'rr_entitlements'; // Collection to store user entitlements for RR Actions API

module.exports = {
    mongoURI,
    dbName,
    userCollection,
    userQuery,
    userQueryResult,
    userSession,
    userReferralCode,
    rrEntitlements
}

module.exports.default = module.exports;