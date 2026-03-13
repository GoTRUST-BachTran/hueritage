import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import crypto from 'crypto';

export const bookingRouter = Router();

const createBookingSchema = z.object({
  tourId: z.string().min(1),
  customerName: z.string().min(2).max(100),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(9).max(15),
  numAdults: z.number().int().min(1).max(50),
  numChildren: z.number().int().min(0).max(50).default(0),
  travelDate: z.string().datetime(),
  note: z.string().max(500).optional(),
});

// POST /api/bookings — Tạo booking
bookingRouter.post('/', async (req, res, next) => {
  try {
    const body = createBookingSchema.parse(req.body);

    const tour = await prisma.tour.findUnique({ where: { id: body.tourId } });
    if (!tour) {
      res.status(404).json({ error: 'Tour not found' });
      return;
    }

    const totalPrice = tour.price * body.numAdults + Math.round(tour.price * 0.5) * body.numChildren;
    const bookingCode = `BK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const booking = await prisma.booking.create({
      data: {
        bookingCode,
        tourId: body.tourId,
        customerName: body.customerName,
        customerEmail: body.customerEmail,
        customerPhone: body.customerPhone,
        numAdults: body.numAdults,
        numChildren: body.numChildren,
        totalPrice,
        travelDate: new Date(body.travelDate),
        note: body.note,
      },
    });

    res.status(201).json({ data: booking });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: err.errors });
      return;
    }
    next(err);
  }
});

// GET /api/bookings/:code — Tra cứu booking
bookingRouter.get('/:code', async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { bookingCode: req.params.code },
      include: { tour: { select: { title: true, duration: true, imageUrl: true } } },
    });

    if (!booking) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }

    res.json({ data: booking });
  } catch (err) {
    next(err);
  }
});
