import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

export const tourRouter = Router();

// GET /api/tours — Danh sách tour
tourRouter.get('/', async (req, res, next) => {
  try {
    const { region, search, featured } = req.query;

    const tours = await prisma.tour.findMany({
      where: {
        isActive: true,
        ...(region && typeof region === 'string' ? { destination: { region: region as any } } : {}),
        ...(featured === 'true' ? { isFeatured: true } : {}),
        ...(search && typeof search === 'string'
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { destination: { name: { contains: search, mode: 'insensitive' } } },
              ],
            }
          : {}),
      },
      include: {
        destination: { select: { name: true, province: true, region: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ data: tours, total: tours.length });
  } catch (err) {
    next(err);
  }
});

// GET /api/tours/:slug — Chi tiết tour
tourRouter.get('/:slug', async (req, res, next) => {
  try {
    const tour = await prisma.tour.findUnique({
      where: { slug: req.params.slug, isActive: true },
      include: {
        destination: true,
        itineraries: { orderBy: { dayNumber: 'asc' } },
        reviews: { where: { isVisible: true }, orderBy: { createdAt: 'desc' }, take: 10 },
      },
    });

    if (!tour) {
      res.status(404).json({ error: 'Tour not found' });
      return;
    }

    res.json({ data: tour });
  } catch (err) {
    next(err);
  }
});

// GET /api/tours/:slug/reviews — Reviews của tour
tourRouter.get('/:slug/reviews', async (req, res, next) => {
  try {
    const tour = await prisma.tour.findUnique({ where: { slug: req.params.slug } });
    if (!tour) {
      res.status(404).json({ error: 'Tour not found' });
      return;
    }

    const reviews = await prisma.review.findMany({
      where: { tourId: tour.id, isVisible: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ data: reviews });
  } catch (err) {
    next(err);
  }
});
