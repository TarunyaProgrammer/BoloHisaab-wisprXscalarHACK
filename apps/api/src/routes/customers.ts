import { Router } from 'express';
import prisma from '../lib/prisma.ts';
import type { ApiResponse, Customer } from '../../../../packages/shared/src/index.ts';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const customers = await prisma.customer.findMany({
      orderBy: { name: 'asc' },
    });
    res.json({ data: customers } satisfies ApiResponse<Customer[]>);
  } catch (err) {
    next(err);
  }
});

export default router;
