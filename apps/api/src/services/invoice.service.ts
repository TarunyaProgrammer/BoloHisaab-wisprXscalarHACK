import prisma from '../lib/prisma.ts';
import type {
  InvoiceDraft,
  CreateDraftBody,
} from '../../../../packages/shared/src/index.ts';
import { generateInvoicePdf, getPdfPath } from './pdf.service.ts';
import type {
  Invoice as PrismaInvoice,
  LineItem as PrismaLineItem,
  Customer as PrismaCustomer,
  Product as PrismaProduct,
} from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library.js';

const TAX_RATE = 0.18;

// ── Error helpers ─────────────────────────────────────────────────────────────

class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// ── Type for Prisma invoice with relations ────────────────────────────────────

type PrismaInvoiceFull = PrismaInvoice & {
  customer: PrismaCustomer;
  lineItems: (PrismaLineItem & { product: PrismaProduct })[];
};

// ── InvoiceService ────────────────────────────────────────────────────────────

export class InvoiceService {
  // ── createDraft ─────────────────────────────────────────────────────────────
  async createDraft(body: CreateDraftBody): Promise<InvoiceDraft> {
    // 1. Fuzzy-find customer by name
    const customer = await prisma.customer.findFirst({
      where: {
        name: { mode: 'insensitive', contains: body.customer_name },
      },
    });

    if (!customer) {
      const knownCustomers = await prisma.customer.findMany({ select: { name: true }, orderBy: { name: 'asc' } });
      const names = knownCustomers.map((c) => c.name).join(', ');
      throw new AppError(`Customer not found: "${body.customer_name}". Known customers: ${names}`, 422);
    }

    // 2. Resolve products & build line items
    const allProducts = await prisma.product.findMany({ orderBy: { name: 'asc' } });

    type ResolvedItem = {
      product: PrismaProduct;
      quantity: number;
      unit_price: Decimal;
      subtotal: Decimal;
    };

    const resolvedItems: ResolvedItem[] = [];

    for (const reqItem of body.items) {
      const product = allProducts.find((p) =>
        p.name.toLowerCase().includes(reqItem.product_name.toLowerCase()) ||
        reqItem.product_name.toLowerCase().includes(p.name.toLowerCase()),
      );

      if (!product) {
        const availableNames = allProducts.map((p) => p.name).join(', ');
        throw new AppError(
          `Product not found: "${reqItem.product_name}". Available products: ${availableNames}`,
          422,
        );
      }

      // Always use catalogue price — ignore user-stated price
      const unit_price = product.unit_price;
      const subtotal = new Decimal(unit_price).mul(reqItem.quantity);

      resolvedItems.push({ product, quantity: reqItem.quantity, unit_price, subtotal });
    }

    // 3. Calculate totals
    const invoiceSubtotal = resolvedItems.reduce((acc, item) => acc.add(item.subtotal), new Decimal(0));
    const tax_amount = invoiceSubtotal.mul(TAX_RATE).toDecimalPlaces(2);
    const total = invoiceSubtotal.add(tax_amount).toDecimalPlaces(2);

    // 4. Persist invoice + line items in a transaction
    const invoice = await prisma.invoice.create({
      data: {
        customerId: customer.id,
        subtotal: invoiceSubtotal,
        tax_rate: TAX_RATE,
        tax_amount,
        total,
        status: 'DRAFT',
        lineItems: {
          create: resolvedItems.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
            unit_price: item.unit_price,
            subtotal: item.subtotal,
          })),
        },
      },
      include: {
        customer: true,
        lineItems: { include: { product: true } },
      },
    });

    return this.mapToDto(invoice as PrismaInvoiceFull);
  }

  // ── confirmInvoice ──────────────────────────────────────────────────────────
  async confirmInvoice(id: string): Promise<InvoiceDraft> {
    const existing = await prisma.invoice.findUnique({
      where: { id },
      include: { customer: true, lineItems: { include: { product: true } } },
    });

    if (!existing) {
      throw new AppError(`Invoice not found: ${id}`, 404);
    }

    if (existing.status !== 'DRAFT') {
      throw new AppError(`Invoice ${id} is already ${existing.status} and cannot be confirmed`, 422);
    }

    const dto = this.mapToDto(existing as PrismaInvoiceFull);

    // Generate PDF
    const pdfBuffer = await generateInvoicePdf(dto);
    const pdfPath = getPdfPath(id);

    // Update status + pdf_path
    const confirmed = await prisma.invoice.update({
      where: { id },
      data: {
        status: 'CONFIRMED',
        confirmedAt: new Date(),
        pdf_path: pdfPath,
      },
      include: { customer: true, lineItems: { include: { product: true } } },
    });

    // Satisfy TypeScript — buffer used to persist file inside generateInvoicePdf
    void pdfBuffer;

    return this.mapToDto(confirmed as PrismaInvoiceFull);
  }

  // ── listInvoices ────────────────────────────────────────────────────────────
  async listInvoices(limit = 50): Promise<InvoiceDraft[]> {
    const invoices = await prisma.invoice.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { customer: true, lineItems: { include: { product: true } } },
    });
    return invoices.map((inv) => this.mapToDto(inv as PrismaInvoiceFull));
  }

  // ── getInvoice ──────────────────────────────────────────────────────────────
  async getInvoice(id: string): Promise<InvoiceDraft | null> {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: { customer: true, lineItems: { include: { product: true } } },
    });
    if (!invoice) return null;
    return this.mapToDto(invoice as PrismaInvoiceFull);
  }

  // ── mapToDto ────────────────────────────────────────────────────────────────
  private mapToDto(invoice: PrismaInvoiceFull): InvoiceDraft {
    return {
      id: invoice.id,
      customer: {
        id: invoice.customer.id,
        name: invoice.customer.name,
        phone: invoice.customer.phone,
      },
      line_items: invoice.lineItems.map((li) => ({
        id: li.id,
        product: {
          id: li.product.id,
          name: li.product.name,
          description: li.product.description,
          unit_price: Number(li.product.unit_price),
          unit: li.product.unit,
        },
        quantity: li.quantity,
        unit_price: Number(li.unit_price),
        subtotal: Number(li.subtotal),
      })),
      subtotal: Number(invoice.subtotal),
      tax_rate: Number(invoice.tax_rate),
      tax_amount: Number(invoice.tax_amount),
      total: Number(invoice.total),
      status: invoice.status,
      created_at: invoice.createdAt.toISOString(),
      confirmed_at: invoice.confirmedAt?.toISOString() ?? null,
      pdf_url: invoice.pdf_path ? `/api/invoices/${invoice.id}/pdf` : null,
    };
  }
}

export const invoiceService = new InvoiceService();
