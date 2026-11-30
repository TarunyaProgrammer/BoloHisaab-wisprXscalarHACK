import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.ts';
import type { ApiResponse, BusinessSettings } from '../../../../packages/shared/src/index.ts';

const router = Router();

const updateSettingsSchema = z.object({
  name: z.string().trim().min(1, 'Business name is required').max(120),
  address: z.string().trim().max(250).nullable().optional(),
  gstin: z.string().trim().max(20).nullable().optional(),
  default_tax_rate: z.number().min(0).max(0.5).default(0.18),
  voice_lang: z.enum(['hi-IN', 'en-IN']).default('hi-IN'),
});

router.get('/', async (_req, res, next) => {
  try {
    const profile = await prisma.businessProfile.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default' },
    });

    const data: BusinessSettings = {
      id: profile.id,
      name: profile.name,
      address: profile.address,
      gstin: profile.gstin,
      currency: profile.currency,
      default_tax_rate: Number(profile.default_tax_rate),
      voice_lang: profile.voice_lang,
    };

    res.json({ data } satisfies ApiResponse<BusinessSettings>);
  } catch (err) {
    next(err);
  }
});

router.put('/', async (req, res, next) => {
  try {
    const parsed = updateSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({
        error: 'Validation error',
        details: parsed.error.flatten().fieldErrors,
      } satisfies ApiResponse<never>);
      return;
    }

    const profile = await prisma.businessProfile.upsert({
      where: { id: 'default' },
      update: {
        name: parsed.data.name,
        address: parsed.data.address ?? null,
        gstin: parsed.data.gstin ?? null,
        default_tax_rate: parsed.data.default_tax_rate,
        voice_lang: parsed.data.voice_lang,
      },
      create: {
        id: 'default',
        name: parsed.data.name,
        address: parsed.data.address ?? null,
        gstin: parsed.data.gstin ?? null,
        default_tax_rate: parsed.data.default_tax_rate,
        voice_lang: parsed.data.voice_lang,
      },
    });

    const data: BusinessSettings = {
      id: profile.id,
      name: profile.name,
      address: profile.address,
      gstin: profile.gstin,
      currency: profile.currency,
      default_tax_rate: Number(profile.default_tax_rate),
      voice_lang: profile.voice_lang,
    };

    res.json({ data } satisfies ApiResponse<BusinessSettings>);
  } catch (err) {
    next(err);
  }
});

export default router;
