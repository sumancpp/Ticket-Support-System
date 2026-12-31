const mongoose = require('mongoose');
const { z } = require('zod');
const { TICKET_PRIORITIES, TICKET_STATUSES } = require('../models/Ticket');

const objectIdSchema = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid ObjectId',
  });

const objectIdParamSchema = z
  .object({
    id: objectIdSchema,
  })
  .strict();

const createTicketSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(5, 'Title must be at least 5 characters')
      .max(120, 'Title cannot exceed 120 characters'),
    description: z.string().trim().min(1, 'Description is required'),
    priority: z.enum(TICKET_PRIORITIES).default('medium'),
  })
  .strict();

const updateTicketSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(5, 'Title must be at least 5 characters')
      .max(120, 'Title cannot exceed 120 characters')
      .optional(),
    description: z.string().trim().min(1, 'Description cannot exceed empty').optional(),
    priority: z.enum(TICKET_PRIORITIES).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const updateStatusSchema = z
  .object({
    status: z.enum(TICKET_STATUSES),
  })
  .strict();

const assignTicketSchema = z
  .object({
    agentId: objectIdSchema,
  })
  .strict();

const createReplySchema = z
  .object({
    message: z
      .string()
      .trim()
      .min(1, 'Message cannot be empty')
      .max(2000, 'Message cannot exceed 2000 characters'),
  })
  .strict();

module.exports = {
  objectIdParamSchema,
  createTicketSchema,
  updateTicketSchema,
  updateStatusSchema,
  assignTicketSchema,
  createReplySchema,
};
