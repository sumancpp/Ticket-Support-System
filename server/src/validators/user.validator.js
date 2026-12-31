const { z } = require('zod');
const { USER_ROLES } = require('../models/User');

const listUsersQuerySchema = z
  .object({
    role: z.enum(USER_ROLES).optional(),
  })
  .strict();

module.exports = {
  listUsersQuerySchema,
};
