const User = require('../models/User');

async function listUsers(req, res) {
  const users = await User.find().select('name email').sort({ name: 1 });
  res.json(users.map((user) => ({ id: user._id, name: user.name, email: user.email })));
}

module.exports = { listUsers };