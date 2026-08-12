import { z } from "zod";

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD")
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "Invalid date");

export const promiseToPaySchema = z.object({
  customer_id: z.string().min(1).max(120),
  call_id: z.string().min(1).max(120),
  amount: z.number().positive().max(1000000),
  promise_date: isoDateSchema
});

export const sendPaymentLinkSchema = z.object({
  customer_id: z.string().min(1).max(120),
  call_id: z.string().min(1).max(120),
  channel: z.enum(["sms", "whatsapp", "email"]).default("sms")
});

export type PromiseToPayInput = z.infer<typeof promiseToPaySchema>;
export type SendPaymentLinkInput = z.infer<typeof sendPaymentLinkSchema>;
