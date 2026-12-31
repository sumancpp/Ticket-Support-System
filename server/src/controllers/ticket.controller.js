const ticketService = require('../services/ticket.service');
const { sendSuccess } = require('../utils/apiResponse');

async function listTickets(req, res, next) {
  try {
    const tickets = await ticketService.listTickets(req.user);
    return sendSuccess(res, tickets, 200);
  } catch (err) {
    return next(err);
  }
}

async function createTicket(req, res, next) {
  try {
    const ticket = await ticketService.createTicket(req.user, req.body);
    return sendSuccess(res, ticket, 201);
  } catch (err) {
    return next(err);
  }
}

async function getTicket(req, res, next) {
  try {
    const ticket = await ticketService.getTicketById(req.user, req.params.id);
    return sendSuccess(res, ticket, 200);
  } catch (err) {
    return next(err);
  }
}

async function updateTicket(req, res, next) {
  try {
    const ticket = await ticketService.updateTicket(req.user, req.params.id, req.body);
    return sendSuccess(res, ticket, 200);
  } catch (err) {
    return next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const ticket = await ticketService.updateTicketStatus(
      req.user,
      req.params.id,
      req.body.status
    );
    return sendSuccess(res, ticket, 200);
  } catch (err) {
    return next(err);
  }
}

async function assignTicket(req, res, next) {
  try {
    const ticket = await ticketService.assignTicket(req.params.id, req.body.agentId);
    return sendSuccess(res, ticket, 200);
  } catch (err) {
    return next(err);
  }
}

async function listReplies(req, res, next) {
  try {
    const replies = await ticketService.listReplies(req.user, req.params.id);
    return sendSuccess(res, replies, 200);
  } catch (err) {
    return next(err);
  }
}

async function createReply(req, res, next) {
  try {
    const reply = await ticketService.createReply(
      req.user,
      req.params.id,
      req.body.message
    );
    return sendSuccess(res, reply, 201);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listTickets,
  createTicket,
  getTicket,
  updateTicket,
  updateStatus,
  assignTicket,
  listReplies,
  createReply,
};
