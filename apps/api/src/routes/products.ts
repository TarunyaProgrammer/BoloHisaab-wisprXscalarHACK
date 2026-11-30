import { Router } from 'express';
import prisma from '../lib/prisma.ts';
import type { ApiResponse, Product } from '../../../../packages/shared/src/index.ts';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const rows = await prisma.product.findMany({
      orderBy: { name: 'asc' },
    });
    const products: Product[] = rows.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      unit_price: Number(p.unit_price),
      unit: p.unit,
    }));
    res.json({ data: products } satisfies ApiResponse<Product[]>);
  } catch (err) {
    next(err);
  }
});

export default router;
