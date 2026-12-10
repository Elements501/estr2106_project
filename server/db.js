/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * MongoDB connection helper shared by the web server and the import script.
 */
const mongoose = require('mongoose');
const config = require('./config');

mongoose.set('strictQuery', true);

async function connect(uri = config.mongoUri) {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  } catch (err) {
    console.error(`\n[db] Could not connect to MongoDB at ${uri}`);
    console.error('[db] Is the MongoDB server running? (e.g. "mongod --dbpath <folder>")\n');
    throw err;
  }
  return mongoose.connection;
}

async function disconnect() {
  await mongoose.disconnect();
}

module.exports = { connect, disconnect, mongoose };
