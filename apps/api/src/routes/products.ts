import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.ts';
import type { ApiResponse, Product } from '../../../../packages/shared/src/index.ts';

const router = Router();

const productSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(120),
  sku: z.string().trim().max(40).nullable().optional(),
  description: z.string().trim().max(250).nullable().optional(),
  unit_price: z.number().positive('Selling price must be greater than 0'),
  unit: z.string().trim().min(1).max(24).default('piece'),
  tax_rate: z.number().min(0).max(0.5).default(0.18),
});

router.get('/', async (_req, res, next) => {
  try {
    const rows = await prisma.product.findMany({
      orderBy: { name: 'asc' },
    });
    const products: Product[] = rows.map((p) => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      description: p.description,
      unit_price: Number(p.unit_price),
      unit: p.unit,
      tax_rate: Number(p.tax_rate),
    }));
    res.json({ data: products } satisfies ApiResponse<Product[]>);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({
        error: 'Validation error',
        details: parsed.error.flatten().fieldErrors,
      } satisfies ApiResponse<never>);
      return;
    }

    const existing = await prisma.product.findFirst({
      where: { name: { equals: parsed.data.name, mode: 'insensitive' } },
    });
    if (existing) {
      res.status(409).json({
        error: `Product "${parsed.data.name}" already exists`,
      } satisfies ApiResponse<never>);
      return;
    }

    const created = await prisma.product.create({
      data: {
        name: parsed.data.name,
        sku: parsed.data.sku ?? null,
        description: parsed.data.description ?? null,
        unit_price: parsed.data.unit_price,
        unit: parsed.data.unit,
        tax_rate: parsed.data.tax_rate,
      },
    });

    const data: Product = {
      id: created.id,
      name: created.name,
      sku: created.sku,
      description: created.description,
      unit_price: Number(created.unit_price),
      unit: created.unit,
      tax_rate: Number(created.tax_rate),
    };

    res.status(201).json({ data } satisfies ApiResponse<Product>);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const parsed = productSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({
        error: 'Validation error',
        details: parsed.error.flatten().fieldErrors,
      } satisfies ApiResponse<never>);
      return;
    }

    const updated = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.sku !== undefined ? { sku: parsed.data.sku } : {}),
        ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {}),
        ...(parsed.data.unit_price !== undefined ? { unit_price: parsed.data.unit_price } : {}),
        ...(parsed.data.unit !== undefined ? { unit: parsed.data.unit } : {}),
        ...(parsed.data.tax_rate !== undefined ? { tax_rate: parsed.data.tax_rate } : {}),
      },
    });

    const data: Product = {
      id: updated.id,
      name: updated.name,
      sku: updated.sku,
      description: updated.description,
      unit_price: Number(updated.unit_price),
      unit: updated.unit,
      tax_rate: Number(updated.tax_rate),
    };

    res.json({ data } satisfies ApiResponse<Product>);
  } catch (err) {
    next(err);
  }
});

export default router;
