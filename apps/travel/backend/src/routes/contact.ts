import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';

export const contactRouter = Router();

const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().max(15).optional(),
  message: z.string().min(10).max(2000),
});

// POST /api/contact — Gửi liên hệ
contactRouter.post('/', async (req, res, next) => {
  try {
    const body = contactSchema.parse(req.body);

    const contact = await prisma.contactMessage.create({ data: body });

    res.status(201).json({ data: { id: contact.id }, message: 'Đã nhận thông tin liên hệ' });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: err.errors });
      return;
    }
    next(err);
  }
});
