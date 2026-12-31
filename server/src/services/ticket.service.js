const Ticket = require('../models/Ticket');
const Reply = require('../models/Reply');
const User = require('../models/User');
const ApiError = require('../utils/apiError');

const USER_POPULATE = 'name email role';

const ALLOWED_STATUS_TRANSITIONS = {
  open: ['in_progress'],
  in_progress: ['resolved'],
  resolved: ['closed', 'in_progress'],
  closed: [],
};

/**
 * Extract the string ID from either a raw ObjectId or a populated document.
 */
function extractId(ref) {
  if (!ref) return null;
  return ref._id ? ref._id.toString() : ref.toString();
}

/**
 * Fetch a ticket and enforce role-based visibility.
 * Throws 404 (never 403) when missing or outside the user's scope so existence is not leaked.
 */
async function getScopedTicketOrThrow(user, ticketId, { populate = false } = {}) {
  let query = Ticket.findById(ticketId);
  if (populate) {
    query = query
      .populate('customer', USER_POPULATE)
      .populate('assignee', USER_POPULATE);
  }

  const ticket = await query;
  if (!ticket) {
    throw ApiError.notFound('Ticket not found');
  }

  const userId = user._id.toString();
  if (user.role === 'customer' && extractId(ticket.customer) !== userId) {
    throw ApiError.notFound('Ticket not found');
  }

  if (user.role === 'agent' && extractId(ticket.assignee) !== userId) {
    throw ApiError.notFound('Ticket not found');
  }

  return ticket;
}

/**
 * Create a new support ticket owned by the authenticated customer.
 */
async function createTicket(user, payload) {
  if (user.role !== 'customer') {
    throw ApiError.forbidden('Only customers can create tickets');
  }

  const ticket = await Ticket.create({
    title: payload.title,
    description: payload.description,
    priority: payload.priority,
    customer: user._id,
    status: 'open',
    assignee: null,
  });

  await ticket.populate([
    { path: 'customer', select: USER_POPULATE },
    { path: 'assignee', select: USER_POPULATE },
  ]);

  return ticket;
}

/**
 * List tickets visible to the authenticated user, newest first.
 */
async function listTickets(user) {
  const filter = {};
  if (user.role === 'customer') {
    filter.customer = user._id;
  } else if (user.role === 'agent') {
    filter.assignee = user._id;
  }

  return Ticket.find(filter)
    .populate('customer', USER_POPULATE)
    .populate('assignee', USER_POPULATE)
    .sort({ createdAt: -1 });
}

/**
 * Get a single ticket by ID if the user has access to it.
 */
async function getTicketById(user, ticketId) {
  return getScopedTicketOrThrow(user, ticketId, { populate: true });
}

/**
 * Update ticket details (title, description, priority).
 * Only the owning customer or an admin may edit, and only while status is 'open'.
 */
async function updateTicket(user, ticketId, payload) {
  if (user.role === 'agent') {
    throw ApiError.forbidden('Agents cannot edit ticket details');
  }

  const ticket = await getScopedTicketOrThrow(user, ticketId);

  if (ticket.status !== 'open') {
    throw ApiError.badRequest('Only open tickets can be edited', 'TICKET_NOT_OPEN');
  }

  if (payload.title !== undefined) ticket.title = payload.title;
  if (payload.description !== undefined) ticket.description = payload.description;
  if (payload.priority !== undefined) ticket.priority = payload.priority;

  await ticket.save();
  await ticket.populate([
    { path: 'customer', select: USER_POPULATE },
    { path: 'assignee', select: USER_POPULATE },
  ]);

  return ticket;
}

/**
 * Transition a ticket's status according to ALLOWED_STATUS_TRANSITIONS.
 * Only the assigned agent or an admin may update status.
 */
async function updateTicketStatus(user, ticketId, newStatus) {
  if (user.role === 'customer') {
    throw ApiError.forbidden('Customers cannot change ticket status');
  }

  const ticket = await getScopedTicketOrThrow(user, ticketId);
  const allowedNext = ALLOWED_STATUS_TRANSITIONS[ticket.status] || [];

  if (!allowedNext.includes(newStatus)) {
    throw ApiError.badRequest(
      `Invalid status transition from '${ticket.status}' to '${newStatus}'`,
      'INVALID_STATUS_TRANSITION'
    );
  }

  ticket.status = newStatus;
  await ticket.save();
  await ticket.populate([
    { path: 'customer', select: USER_POPULATE },
    { path: 'assignee', select: USER_POPULATE },
  ]);

  return ticket;
}

/**
 * Assign a ticket to an agent (admin-only).
 */
async function assignTicket(ticketId, agentId) {
  const agent = await User.findById(agentId);
  if (!agent || agent.role !== 'agent') {
    throw ApiError.badRequest('Target user must be an agent', 'INVALID_AGENT');
  }

  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    throw ApiError.notFound('Ticket not found');
  }

  ticket.assignee = agent._id;
  await ticket.save();
  await ticket.populate([
    { path: 'customer', select: USER_POPULATE },
    { path: 'assignee', select: USER_POPULATE },
  ]);

  return ticket;
}

/**
 * List chronological replies for a ticket the user can access.
 */
async function listReplies(user, ticketId) {
  await getScopedTicketOrThrow(user, ticketId);

  return Reply.find({ ticket: ticketId })
    .populate('author', USER_POPULATE)
    .sort({ createdAt: 1 });
}

/**
 * Add a reply to a ticket the user can access, unless the ticket is closed.
 */
async function createReply(user, ticketId, message) {
  const ticket = await getScopedTicketOrThrow(user, ticketId);

  if (ticket.status === 'closed') {
    throw ApiError.badRequest('Cannot reply to a closed ticket', 'TICKET_CLOSED');
  }

  const reply = await Reply.create({
    ticket: ticket._id,
    author: user._id,
    message,
  });

  await reply.populate('author', USER_POPULATE);
  return reply;
}

module.exports = {
  createTicket,
  listTickets,
  getTicketById,
  updateTicket,
  updateTicketStatus,
  assignTicket,
  listReplies,
  createReply,
};
