import { z } from "zod";

export const ReceiptLineItemSchema = z.object({
  name: z.string().trim().min(1),
  amount: z.number().finite(),
});

export const ReceiptExtractedSchema = z.object({
  merchant: z.string().trim().min(1),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD"),
  items: z.array(ReceiptLineItemSchema).default([]),
  total: z.number().finite(),
});

export const ReceiptSaveBodySchema = ReceiptExtractedSchema;

