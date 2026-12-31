const express = require('express');
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { validate } = require('../middleware/validate');
const { listUsersQuerySchema } = require('../validators/user.validator');

const router = express.Router();

router.get(
  '/',
  authenticate,
  authorize('admin'),
  validate(listUsersQuerySchema, 'query'),
  userController.listUsers
);

module.exports = router;
