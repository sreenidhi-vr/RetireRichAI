// Math functions are all included in this 
const math = require('mathjs');


//initate MongoDB client here 
const { MongoClient } = require('mongodb');
const uri = process.env.DATABASE_URL || "mongodb://rrDbAdmin:A%7D6J%21%25%3A%7Bz-%26kn%3FXtE5f%23BK@127.0.0.1:38836/Retirerich"
const client = new MongoClient(uri);

//configure log4js here
const log4js = require('log4js');
const log4jsConfig = require('../../log4js.config.json');
log4js.configure(log4jsConfig);



module.exports = {
    math , MongoClient, client, log4js
}