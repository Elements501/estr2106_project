/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Entry point: `npm start` -> connects to MongoDB, then serves the app on http://localhost:3000
 */
const config = require('./config');
const db = require('./db');
const { createApp } = require('./app');
const { Location, User } = require('./models');

async function main() {
  await db.connect();
  const [locations, users] = await Promise.all([Location.countDocuments(), User.countDocuments()]);
  if (!locations || !users) {
    console.warn('\n[server] The database looks empty. Run "npm run setup" first (see readme.txt).\n');
  }
  const app = createApp();
  app.listen(config.port, () => {
    console.log(`[server] CourtSide HK running at http://localhost:${config.port}`);
    console.log(`[server] ${locations} locations, ${users} users in ${config.mongoUri}`);
  });
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
