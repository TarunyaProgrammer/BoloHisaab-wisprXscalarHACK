import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { z } from 'zod';
import { InvoiceService } from '../services/invoice.service.ts';
import { generateInvoicePdf, getPdfPath, getUploadsDir } from '../services/pdf.service.ts';
import type { ApiResponse, InvoiceDraft } from '../../../../packages/shared/src/index.ts';

const router = Router();
const invoiceService = new InvoiceService();

const draftBodySchema = z.object({
  customer_name: z.string().trim().min(1, 'customer_name is required'),
  items: z
    .array(
      z.object({
        product_name: z.string().trim().min(1, 'product_name is required'),
        quantity: z.number().int().positive('quantity must be a positive integer'),
      }),
    )
    .min(1, 'At least one item is required'),
});

router.post('/draft', async (req, res, next) => {
  try {
    const parsed = draftBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({
        error: 'Validation error',
        details: parsed.error.flatten().fieldErrors,
      } satisfies ApiResponse<never>);
      return;
    }

    const draft = await invoiceService.createDraft(parsed.data);
    res.status(201).json({ data: draft } satisfies ApiResponse<InvoiceDraft>);
  } catch (err) {
    next(err);
  }
});

router.post('/confirm/:id', async (req, res, next) => {
  try {
    const confirmed = await invoiceService.confirmInvoice(req.params.id);
    res.json({ data: confirmed } satisfies ApiResponse<InvoiceDraft>);
  } catch (err) {
    next(err);
  }
});

router.post('/cancel/:id', async (req, res, next) => {
  try {
    const cancelled = await invoiceService.cancelInvoice(req.params.id);
    res.json({ data: cancelled } satisfies ApiResponse<InvoiceDraft>);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const rawLimit = Number(req.query.limit ?? 50);
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 50;
    const invoices = await invoiceService.listInvoices(limit);
    res.json({ data: invoices } satisfies ApiResponse<InvoiceDraft[]>);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const invoice = await invoiceService.getInvoice(req.params.id);
    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found' } satisfies ApiResponse<never>);
      return;
    }
    res.json({ data: invoice } satisfies ApiResponse<InvoiceDraft>);
  } catch (err) {
    next(err);
  }
});

router.get('/:id/pdf', async (req, res, next) => {
  try {
    const invoice = await invoiceService.getInvoice(req.params.id);
    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found' } satisfies ApiResponse<never>);
      return;
    }

    const expectedDir = path.resolve(getUploadsDir());
    const pdfPath = path.resolve(getPdfPath(invoice.id));
    if (!pdfPath.startsWith(expectedDir + path.sep)) {
      res.status(400).json({ error: 'Invalid invoice id' } satisfies ApiResponse<never>);
      return;
    }

    if (!fs.existsSync(pdfPath)) {
      if (invoice.status !== 'CONFIRMED') {
        res.status(404).json({ error: 'PDF not generated yet' } satisfies ApiResponse<never>);
        return;
      }
      // On serverless (e.g. Vercel /tmp), regenerate confirmed invoice PDF on demand
      await generateInvoicePdf(invoice);
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="invoice-${invoice.id.slice(-8)}.pdf"`);
    res.sendFile(pdfPath);
  } catch (err) {
    next(err);
  }
});

export default router;
