import { Router } from 'express';
import { z } from 'zod';
import type { IntentService } from '../services/intent/index.ts';
import type { ConversationContext, ApiResponse, ParsedIntent } from '../../../../packages/shared/src/index.ts';

const intentBodySchema = z.object({
  text: z.string().trim().min(1, 'text is required'),
  context: z
    .object({
      state: z.enum([
        'IDLE',
        'LISTENING',
        'PROCESSING',
        'AWAITING_CLARIFICATION',
        'READY_FOR_CONFIRMATION',
        'SAVING',
        'INVOICE_CREATED',
        'ERROR',
      ]),
      draftId: z.string().optional(),
      draft_id: z.string().optional(),
      pendingQuestion: z.string().optional(),
      pending_product: z.string().optional(),
      pending_customer: z.string().optional(),
      pending_items: z
        .array(
          z.object({
            product_name: z.string(),
            quantity: z.number(),
            unit_price: z.number().nullable(),
          }),
        )
        .optional(),
    })
    .optional(),
});

export function createIntentRouter(intentService: IntentService): Router {
  const router = Router();

  router.get('/mode', (_req, res) => {
    res.json({ data: { mode: intentService.mode } });
  });

  router.post('/', async (req, res, next) => {
    try {
      const parsed = intentBodySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(422).json({
          error: 'Validation error',
          details: parsed.error.flatten().fieldErrors,
        } satisfies ApiResponse<never>);
        return;
      }

      const context: ConversationContext = parsed.data.context ?? { state: 'IDLE' };
      const result = await intentService.interpret(parsed.data.text, context);
      res.json({ data: result } satisfies ApiResponse<ParsedIntent>);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
