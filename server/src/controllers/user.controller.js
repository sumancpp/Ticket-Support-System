const User = require('../models/User');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * List users, optionally filtered by role (e.g. ?role=agent).
 */
async function listUsers(req, res, next) {
  try {
    const filter = {};
    if (req.query.role) {
      filter.role = req.query.role;
    }

    const users = await User.find(filter)
      .select('name email role createdAt updatedAt')
      .sort({ name: 1 });

    return sendSuccess(res, users, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listUsers,
};
