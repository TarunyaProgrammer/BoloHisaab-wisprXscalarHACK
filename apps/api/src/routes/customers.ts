import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.ts';
import type { ApiResponse, Customer, CustomerSummary } from '../../../../packages/shared/src/index.ts';

const router = Router();

const createCustomerSchema = z.object({
  name: z.string().trim().min(1, 'Customer name is required').max(120),
  phone: z.string().trim().max(25).nullable().optional(),
  address: z.string().trim().max(200).nullable().optional(),
  gstin: z.string().trim().max(20).nullable().optional(),
});

router.get('/', async (_req, res, next) => {
  try {
    const customers = await prisma.customer.findMany({
      orderBy: { name: 'asc' },
      include: {
        invoices: {
          where: { status: 'CONFIRMED' },
          include: { payments: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    const data: CustomerSummary[] = customers.map((c) => {
      const total_billed = c.invoices.reduce((sum, inv) => sum + Number(inv.total), 0);
      const total_received = c.invoices.reduce(
        (sum, inv) => sum + inv.payments.reduce((pSum, p) => pSum + Number(p.amount), 0),
        0,
      );
      const outstanding = Math.max(0, Number((total_billed - total_received).toFixed(2)));

      return {
        id: c.id,
        name: c.name,
        phone: c.phone,
        address: c.address,
        gstin: c.gstin,
        total_billed: Number(total_billed.toFixed(2)),
        total_received: Number(total_received.toFixed(2)),
        outstanding,
        invoice_count: c.invoices.length,
        last_activity_at: c.invoices[0]?.createdAt.toISOString() ?? null,
      };
    });

    res.json({ data } satisfies ApiResponse<CustomerSummary[]>);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = createCustomerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({
        error: 'Validation error',
        details: parsed.error.flatten().fieldErrors,
      } satisfies ApiResponse<never>);
      return;
    }

    const existing = await prisma.customer.findFirst({
      where: { name: { equals: parsed.data.name, mode: 'insensitive' } },
    });
    if (existing) {
      res.status(409).json({
        error: `Customer "${parsed.data.name}" already exists`,
      } satisfies ApiResponse<never>);
      return;
    }

    const created = await prisma.customer.create({
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone ?? null,
        address: parsed.data.address ?? null,
        gstin: parsed.data.gstin ?? null,
      },
    });

    const data: Customer = {
      id: created.id,
      name: created.name,
      phone: created.phone,
      address: created.address,
      gstin: created.gstin,
    };

    res.status(201).json({ data } satisfies ApiResponse<Customer>);
  } catch (err) {
    next(err);
  }
});

export default router;
