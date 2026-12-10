/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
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
    console.warn('\n[server] The database looks empty. Run "npm run setup" first (see README.md).\n');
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
