import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.ts';
import type { ApiResponse, PaymentRecord } from '../../../../packages/shared/src/index.ts';

const router = Router();

const createPaymentSchema = z.object({
  invoice_id: z.string().min(1, 'invoice_id is required'),
  amount: z.number().positive('Amount must be greater than 0'),
  method: z.enum(['CASH', 'UPI', 'BANK_TRANSFER', 'CHEQUE']).default('UPI'),
  reference: z.string().trim().max(100).optional(),
});

router.get('/', async (_req, res, next) => {
  try {
    const rows = await prisma.payment.findMany({
      orderBy: { paidAt: 'desc' },
      take: 100,
      include: {
        invoice: {
          include: { customer: true },
        },
      },
    });

    const data: PaymentRecord[] = rows.map((p) => ({
      id: p.id,
      invoice_id: p.invoiceId,
      amount: Number(p.amount),
      method: p.method,
      reference: p.reference,
      paid_at: p.paidAt.toISOString(),
      customer_name: p.invoice.customer.name,
    }));

    res.json({ data } satisfies ApiResponse<PaymentRecord[]>);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = createPaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({
        error: 'Validation error',
        details: parsed.error.flatten().fieldErrors,
      } satisfies ApiResponse<never>);
      return;
    }

    const { invoice_id, amount, method, reference } = parsed.data;
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoice_id },
      include: { payments: true, customer: true },
    });

    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found' } satisfies ApiResponse<never>);
      return;
    }

    if (invoice.status !== 'CONFIRMED') {
      res.status(422).json({
        error: 'Payments can only be recorded for confirmed invoices',
      } satisfies ApiResponse<never>);
      return;
    }

    const paidSoFar = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const balanceDue = Math.max(0, Number(invoice.total) - paidSoFar);

    if (amount > balanceDue + 0.01) {
      res.status(422).json({
        error: `Amount exceeds remaining balance (₹${balanceDue.toLocaleString('en-IN')})`,
      } satisfies ApiResponse<never>);
      return;
    }

    const created = await prisma.payment.create({
      data: {
        invoiceId: invoice_id,
        amount,
        method,
        reference: reference || null,
      },
    });

    const record: PaymentRecord = {
      id: created.id,
      invoice_id: created.invoiceId,
      amount: Number(created.amount),
      method: created.method,
      reference: created.reference,
      paid_at: created.paidAt.toISOString(),
      customer_name: invoice.customer.name,
    };

    res.status(201).json({ data: record } satisfies ApiResponse<PaymentRecord>);
  } catch (err) {
    next(err);
  }
});

export default router;
