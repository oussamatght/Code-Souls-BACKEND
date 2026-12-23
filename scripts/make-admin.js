/**
 * Grant (or revoke) the admin role.
 *   npm run make-admin -- someone@example.com
 *   npm run make-admin -- someone@example.com --revoke
 */
const { connectDB, disconnectDB } = require('../config/db');
const { User } = require('../models/User');

(async () => {
  const email = (process.argv[2] || '').trim().toLowerCase();
  if (!email || email.startsWith('--')) {
    console.error('Usage: npm run make-admin -- <email> [--revoke]');
    process.exit(1);
  }
  const role = process.argv.includes('--revoke') ? 'player' : 'admin';
  await connectDB();
  const user = await User.findOneAndUpdate({ email }, { $set: { role } }, { new: true });
  console.log(user ? `${email} is now ${role}` : `No user with email ${email}`);
  await disconnectDB();
  process.exit(user ? 0 : 1);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
