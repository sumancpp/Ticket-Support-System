const express = require('express');
const ticketController = require('../controllers/ticket.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { validate } = require('../middleware/validate');
const {
  objectIdParamSchema,
  createTicketSchema,
  updateTicketSchema,
  updateStatusSchema,
  assignTicketSchema,
  createReplySchema,
} = require('../validators/ticket.validator');

const router = express.Router();

router.use(authenticate);

router.get('/', ticketController.listTickets);

router.post(
  '/',
  authorize('customer'),
  validate(createTicketSchema),
  ticketController.createTicket
);

router.get(
  '/:id',
  validate(objectIdParamSchema, 'params'),
  ticketController.getTicket
);

router.patch(
  '/:id',
  authorize('customer', 'admin'),
  validate(objectIdParamSchema, 'params'),
  validate(updateTicketSchema),
  ticketController.updateTicket
);

router.patch(
  '/:id/status',
  authorize('agent', 'admin'),
  validate(objectIdParamSchema, 'params'),
  validate(updateStatusSchema),
  ticketController.updateStatus
);

router.patch(
  '/:id/assign',
  authorize('admin'),
  validate(objectIdParamSchema, 'params'),
  validate(assignTicketSchema),
  ticketController.assignTicket
);

router.get(
  '/:id/replies',
  validate(objectIdParamSchema, 'params'),
  ticketController.listReplies
);

router.post(
  '/:id/replies',
  validate(objectIdParamSchema, 'params'),
  validate(createReplySchema),
  ticketController.createReply
);

module.exports = router;
